import { addCallout, updateWaterParticles } from '../water.js';
import { ObstacleManager } from './ObstacleManager.js';
import { ScoreManager } from './ScoreManager.js';

/**
 * Generalized graph-based hydraulic network solver and delta-time simulation step.
 * Works uniformly across all 10 levels via data-driven definitions.
 */
export function resolveWaterNetwork(sim, dt = 0.016) {
  const { definition, mirrors, gates } = sim;
  const sourceMap = Object.fromEntries(definition.sources.map((s) => [s.id, s]));
  const mirrorMap = Object.fromEntries(mirrors.map((m) => [m.id, m]));
  const gateMap = Object.fromEntries(gates.map((g) => [g.id, g]));

  // Compute dynamic water pressure (0..100+)
  const surgeBonus = sim.obstacleState?.pressureSurge?.phase === 'active' ? 28 : 0;
  const blockedCount = sim.channelBlockedIds ? sim.channelBlockedIds.size : 0;
  const barrierCount = sim.barrierClosedChannelIds ? sim.barrierClosedChannelIds.size : 0;
  const openReliefCount = gates.filter((g) => g.kind === 'relief' && g.isOpen).length;

  const targetPressure = Math.max(
    18,
    Math.min(
      100,
      26 +
        sim.rainfallIntensity * 26 +
        surgeBonus +
        (blockedCount + barrierCount) * 12 -
        openReliefCount * 20
    )
  );
  sim.waterPressure += (targetPressure - sim.waterPressure) * Math.min(1, dt * 4);

  const pressureFlowMult = 0.85 + (sim.waterPressure / 100) * 0.42;

  const channelFlows = {};
  const mirrorInputs = {};
  const junctionInputs = {};
  const siphonInputs = {};
  let runoffDelta = 0;
  let spilledFlow = 0;
  let drainedFlow = 0;

  // Seed direct source channels
  for (const ch of definition.channels) {
    if (!ch.sourceId) continue;
    const src = sourceMap[ch.sourceId];
    if (!src) continue;

    const isBlocked =
      sim.channelBlockedIds?.has(ch.id) || sim.barrierClosedChannelIds?.has(ch.id);
    if (isBlocked) {
      channelFlows[ch.id] = 0;
      runoffDelta += 2.2;
      spilledFlow += src.baseFlow * 0.4;
    } else {
      channelFlows[ch.id] = src.baseFlow * pressureFlowMult;
    }
  }

  // Propagate through mirrors and junctions iteratively (up to 6 hops)
  for (let pass = 0; pass < 6; pass++) {
    Object.keys(mirrorInputs).forEach((k) => delete mirrorInputs[k]);
    Object.keys(junctionInputs).forEach((k) => delete junctionInputs[k]);

    for (const ch of definition.channels) {
      const flow = channelFlows[ch.id] ?? 0;
      if (flow <= 0) continue;

      const isReversed = sim.reversedChannelIds?.has(ch.id);
      const targetMirror = isReversed ? ch.reverseTargetMirrorId : ch.targetMirrorId;
      const targetJunction = isReversed ? ch.reverseTargetJunctionId : ch.targetJunctionId;

      if (targetMirror) {
        mirrorInputs[targetMirror] = (mirrorInputs[targetMirror] || 0) + flow;
      }
      if (targetJunction) {
        junctionInputs[targetJunction] = (junctionInputs[targetJunction] || 0) + flow;
      }
    }

    // Update junction outgoing channels
    for (const ch of definition.channels) {
      if (!ch.junctionId) continue;
      const jFlow = junctionInputs[ch.junctionId] || 0;
      const isBlocked =
        sim.channelBlockedIds?.has(ch.id) || sim.barrierClosedChannelIds?.has(ch.id);
      if (isBlocked) {
        channelFlows[ch.id] = 0;
      } else {
        channelFlows[ch.id] = jFlow * (ch.junctionShare ?? 1);
      }
    }

    // Update mirror outgoing channels
    for (const mirror of mirrors) {
      const incoming = mirrorInputs[mirror.id] || 0;
      mirror.incomingFlow = incoming;
      mirror.incomingActive = incoming > 0.05;
      const deflection = mirror.getDeflection();

      const outgoing = definition.channels.filter(
        (c) => c.mirrorId === mirror.id && c.mirrorDir === deflection
      );

      // Clear non-matching mirror channels first
      for (const ch of definition.channels) {
        if (ch.mirrorId === mirror.id && ch.mirrorDir !== deflection) {
          channelFlows[ch.id] = 0;
        }
      }

      if (outgoing.length > 0 && incoming > 0) {
        const share = incoming / outgoing.length;
        for (const ch of outgoing) {
          const isBlocked =
            sim.channelBlockedIds?.has(ch.id) || sim.barrierClosedChannelIds?.has(ch.id);
          if (isBlocked) {
            channelFlows[ch.id] = 0;
          } else {
            channelFlows[ch.id] = share;
          }
        }
      }
    }
  }

  // Final pass: tally spills, drains, siphon inputs, and gate outflow streams
  for (const mirror of mirrors) {
    const incoming = mirrorInputs[mirror.id] || 0;
    if (incoming <= 0.05) continue;
    const deflection = mirror.getDeflection();
    const matching = definition.channels.filter(
      (c) => c.mirrorId === mirror.id && c.mirrorDir === deflection
    );
    const activeMatched = matching.some((c) => (channelFlows[c.id] || 0) > 0.05);

    if (!activeMatched) {
      spilledFlow += incoming;
      runoffDelta += Math.min(4.5, incoming * 0.45);
    } else {
      for (const ch of matching) {
        const f = channelFlows[ch.id] || 0;
        if (ch.isDrain && f > 0) {
          drainedFlow += f;
          runoffDelta -= Math.min(1.4, f * 0.14);
        }
      }
    }
  }

  // Accumulate siphon inputs
  for (const ch of definition.channels) {
    const flow = channelFlows[ch.id] || 0;
    if (flow <= 0) continue;
    const isReversed = sim.reversedChannelIds?.has(ch.id);
    const siphonId = isReversed ? ch.reverseTargetSiphonId : ch.targetSiphonId;
    if (siphonId) {
      siphonInputs[siphonId] = (siphonInputs[siphonId] || 0) + flow;
    }
  }

  // Relief gates & terrace outflow channels
  for (const gate of gates) {
    if (gate.kind === 'relief') {
      const reliefOutCh = definition.channels.find((c) => c.gateId === gate.id);
      if (gate.isOpen) {
        const ventAmount = 4.2 + (sim.waterPressure / 100) * 2.5;
        runoffDelta -= ventAmount;
        drainedFlow += ventAmount;
        if (reliefOutCh) channelFlows[reliefOutCh.id] = 12;
      } else if (reliefOutCh) {
        channelFlows[reliefOutCh.id] = 0;
      }
    } else {
      const vessel = sim.vessels.find((v) => v.id === gate.vesselId);
      const outCh = definition.channels.find((c) => c.gateId === gate.id);
      if (outCh) {
        channelFlows[outCh.id] =
          gate.isOpen && vessel && (vessel.level > 1 || vessel.deliveryState === 'irrigating')
            ? 16
            : 0;
      }
    }
  }

  // Visual pipe connectors
  for (const ch of definition.channels) {
    if (ch.alwaysFlow) {
      channelFlows[ch.id] = ch.visualFlow ?? 5;
    }
  }

  sim.siphonInputs = siphonInputs;
  sim.channelFlows = channelFlows;

  return { runoffDelta, spilledFlow, drainedFlow, openReliefCount };
}

/**
 * Main delta-time simulation step across all 10 levels.
 */
export function stepSimulation(sim, dt, callbacks = {}) {
  const emit = (name, payload) => {
    if (typeof callbacks[name] === 'function') callbacks[name](payload);
  };

  sim.elapsed += dt;

  // Brief overflow animation before GAME_OVER
  if (sim.overflowTriggered) {
    sim.overflowTimer += dt;
    for (const m of sim.mirrors) m.update(dt);
    for (const g of sim.gates) g.update(dt);
    for (const v of sim.vessels) v.updateVisuals(dt);
    updateWaterParticles(sim, dt);
    if (sim.overflowTimer >= 0.95) {
      emit('onGameOver', { reason: sim.gameOverReason });
    }
    return;
  }

  // Countdown timer
  sim.timeRemaining = Math.max(0, sim.timeRemaining - dt);
  if (sim.timeRemaining <= 0) {
    ScoreManager.addPenalty(sim, 150, 'timeout');
    sim.gameOverReason = 'Timer expired before all paddy terraces were irrigated.';
    emit('onGameOver', { reason: sim.gameOverReason });
    return;
  }

  // Monsoon gust & dynamic rainfall intensity
  const { gustInterval, gustDuration, gustExtraRunoff, baseRainRunoff, rainIntensity } = sim.definition;
  let dynamicRain = rainIntensity;
  if (gustInterval > 0) {
    const cyclePos = sim.elapsed % gustInterval;
    const wasGust = sim.gustActive;
    sim.gustActive = cyclePos >= gustInterval - gustDuration;
    if (sim.gustActive) {
      dynamicRain = Math.min(1.6, rainIntensity * 1.45);
    }
    if (!wasGust && sim.gustActive) {
      addCallout(sim, 640, 96, '⛈ MONSOON GUST! Manage Relief & Drains!', '#ffd166');
    }
  }
  if (sim.definition.fluctuatingRain) {
    dynamicRain *= 0.8 + 0.35 * (0.5 + 0.5 * Math.sin(sim.elapsed * 0.55));
  }
  sim.rainfallIntensity = dynamicRain;

  // Update Obstacles & Entities
  ObstacleManager.update(sim, dt);
  for (const mirror of sim.mirrors) mirror.update(dt);
  for (const gate of sim.gates) gate.update(dt);

  // Solve Water Network
  const { runoffDelta, spilledFlow, drainedFlow, openReliefCount } = resolveWaterNetwork(sim, dt);

  const reliefDampening = openReliefCount > 0 ? 0.84 : 1.0;

