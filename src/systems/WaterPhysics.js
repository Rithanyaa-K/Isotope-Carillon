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

  // Update Siphons
  let totalFlow = 0;
  for (const siphon of sim.siphons) {
    const input = sim.siphonInputs?.[siphon.id] ?? 0;
    siphon.update(dt, input, reliefDampening);
    totalFlow += siphon.actualDripRate;
  }
  sim.totalFlowRate = totalFlow;

  // Conservation tracking
  const rainInflow = sim.definition.rainAccumulation ? sim.rainfallIntensity * 0.55 : 0;
  sim.waterBudget.inflow += (totalFlow + rainInflow * sim.vessels.length) * dt;
  sim.waterBudget.spilled += spilledFlow * dt;
  sim.waterBudget.drained += drainedFlow * dt;

  // Update Side Overflow channel if enabled
  if (sim.obstacleState?.sideOverflow) {
    const sideGain = spilledFlow * 0.55;
    const sideRelief = openReliefCount * 11 + drainedFlow * 0.6;
    sim.sideOverflowLevel = Math.max(
      0,
      Math.min(100, sim.sideOverflowLevel + (sideGain - sideRelief) * dt)
    );
    if (sim.sideOverflowLevel >= 95) {
      runoffDelta += 3.5;
    }
  }

  // Update Vessels
  for (const vessel of sim.vessels) {
    const siphon = sim.siphons.find((s) => s.vesselId === vessel.id);
    const gate = sim.gates.find((g) => g.id === vessel.associatedGateId);
    const inflow = (siphon ? siphon.actualDripRate : 0) + (vessel.deliveryState === 'filling' ? rainInflow : 0);
    vessel.fillRate = inflow;

    if (vessel.deliveryState === 'irrigating') {
      const drainRate = 24;
      const before = vessel.level;
      vessel.level = Math.max(8, vessel.level - drainRate * dt);
      sim.waterBudget.delivered += Math.max(0, before - vessel.level);
      vessel.terraceFill = Math.min(100, vessel.terraceFill + 52 * dt);

      if (vessel.terraceFill >= 100) {
        vessel.deliveryState = 'irrigated';
        vessel.leakActive = false;
        vessel.leakRate = 0;
        vessel.setFeedback('IRRIGATED ✓', 2.4);
        if (gate) gate.setOpen(false);
        sim.runoffPressure = Math.max(0, sim.runoffPressure - 16);
        addCallout(sim, vessel.x, vessel.y - vessel.height / 2 - 14, `${vessel.label} Irrigated!`, '#6ee7b7');
        emit('onTerraceIrrigated', { vessel });
      }
    } else {
      let netDelta = inflow;

      if (vessel.leakActive && vessel.level > 2) {
        const leakAmount = Math.min(vessel.level, vessel.leakRate * dt);
        vessel.level -= leakAmount;
        vessel.totalLeaked += leakAmount;
        sim.waterBudget.leaked += leakAmount;
        sim.runoffPressure += vessel.leakRate * 0.45 * dt;
      }

      if (gate && gate.isOpen) {
        if (vessel.deliveryState === 'irrigated') {
          netDelta -= 24;
        } else {
          netDelta -= 18;
          sim.runoffPressure += 4.2 * dt;
          sim.waterBudget.spilled += 10 * dt;
        }
      }

      vessel.level = Math.max(0, vessel.level + netDelta * dt);

      if (vessel.level >= vessel.capacity) {
        vessel.level = vessel.capacity;
        vessel.deliveryState = 'overflowed';
        sim.overflowTriggered = true;
        sim.runoffPressure = 100;
        ScoreManager.addPenalty(sim, 250, 'overflow');
        sim.gameOverReason = `${vessel.label} overflowed beyond its ${vessel.capacity}% capacity!`;
        addCallout(sim, vessel.x, vessel.y - vessel.height / 2, 'OVERFLOW!', '#ef476f');
        emit('onOverflow', { vessel });
        return;
      }
    }

    vessel.updateVisuals(dt);
  }

  // Update Monsoon Runoff Pressure
  const gustBonus = sim.gustActive ? gustExtraRunoff : 0;
  sim.runoffPressure = Math.max(
    0,
    Math.min(100, sim.runoffPressure + (baseRainRunoff + gustBonus + runoffDelta) * dt)
  );

  if (sim.runoffPressure >= 100) {
    sim.overflowTriggered = true;
    ScoreManager.addPenalty(sim, 250, 'overflow');
    sim.gameOverReason = 'Monsoon runoff pressure breached the hillside embankments!';
    addCallout(sim, 640, 260, 'RUNOFF BREACH!', '#ef476f');
    emit('onOverflow', { vessel: null });
    return;
  }

  // Check if any incomplete terrace gate exhausted its limited activations
  for (const gate of sim.gates) {
    if (gate.kind === 'terrace' && gate.isExhausted() && !gate.isOpen) {
      const v = sim.vessels.find((vv) => vv.id === gate.vesselId);
      if (v && v.deliveryState === 'filling') {
        sim.gameOverReason = `${gate.label} ran out of gate activations before irrigating ${v.label}!`;
        emit('onGameOver', { reason: sim.gameOverReason });
        return;
      }
    }
  }

  // Warning audio tick
  const anyVesselNearOverflow = sim.vessels.some(
    (v) => v.isNearOverflow() && v.deliveryState !== 'irrigating'
  );
  if (anyVesselNearOverflow || sim.runoffPressure >= 82) {
    emit('onWarningTick', { runoff: sim.runoffPressure });
  }

  // Check Level Complete
  if (sim.vessels.every((v) => v.deliveryState === 'irrigated')) {
    const summary = ScoreManager.finalizeLevelScore(sim);
    emit('onLevelComplete', summary);
    return;
  }

  updateWaterParticles(sim, dt);
}

/**
 * Handles gate activation with Clepsydra timing, ordered sequence checks, and limited-latch checks.
 */
export function handleGateActivation(sim, gate, callbacks = {}) {
  const emit = (name, payload) => {
    if (typeof callbacks[name] === 'function') callbacks[name](payload);
  };

  // Repair jammed gate on click/activation
  if (gate.isBroken()) {
    gate.repairTick(1.8);
    addCallout(
      sim,
      gate.x,
      gate.y - 46,
      gate.isBroken() ? `Repairing ${gate.id}...` : `${gate.id} Repaired!`,
      gate.isBroken() ? '#ffd166' : '#6ee7b7'
    );
    return;
  }

  if (gate.kind === 'relief') {
    const isOpen = gate.toggle();
    addCallout(
      sim,
      gate.x,
      gate.y - 46,
      isOpen ? 'Relief Gate OPEN (-Runoff)' : 'Relief Gate CLOSED',
      isOpen ? '#72efdd' : '#ffd166'
    );
    emit('onGateToggle', { gate, isOpen });
    return;
  }

  const vessel = sim.vessels.find((v) => v.id === gate.vesselId);
  if (!vessel) return;

  if (vessel.deliveryState === 'irrigating') {
    addCallout(sim, gate.x, gate.y - 44, 'Irrigating Terrace...', '#6ee7b7');
    return;
  }

  // Enforce ordered gate sequence if configured
  if (!gate.isOpen && gate.sequenceOrder && vessel.deliveryState === 'filling') {
    const blockingEarlier = sim.gates.find((other) => {
      if (!other.sequenceOrder || other.sequenceOrder >= gate.sequenceOrder) return false;
      const otherVessel = sim.vessels.find((vv) => vv.id === other.vesselId);
      return otherVessel && otherVessel.deliveryState === 'filling';
    });
    if (blockingEarlier) {
      ScoreManager.addPenalty(sim, 100, 'sequence');
      addCallout(
        sim,
        gate.x,
        gate.y - 48,
        `WRONG ORDER! Irrigate #${blockingEarlier.sequenceOrder} (${blockingEarlier.id}) first (-100)`,
        '#ef476f'
      );
      emit('onTimingPenalty', { vessel, type: 'sequence' });
      return;
    }
  }

  if (!gate.isOpen && gate.isExhausted()) {
    addCallout(sim, gate.x, gate.y - 46, `${gate.id} LATCH EXHAUSTED!`, '#ef476f');
    emit('onTimingPenalty', { vessel, type: 'exhausted' });
    return;
  }

  const isOpen = gate.toggle();
  emit('onGateToggle', { gate, isOpen });

  if (!isOpen) {
    addCallout(sim, gate.x, gate.y - 44, 'Gate Closed — Refilling', '#b5c7bd');
    return;
  }

  if (vessel.deliveryState === 'irrigated') {
    addCallout(sim, gate.x, gate.y - 44, 'Drain Open', '#72efdd');
    return;
  }

  if (vessel.isInTargetZone()) {
    const error = Math.abs(vessel.level - vessel.targetLevel);
    const isBullseye = error <= 2.2;
    const points = isBullseye ? 500 : 350;
    ScoreManager.addTimingScore(sim, points, isBullseye);
    vessel.deliveryState = 'irrigating';
    vessel.setFeedback(isBullseye ? 'PERFECT!' : 'ON TARGET!', 2.0);
    addCallout(
      sim,
      vessel.x,
      vessel.y - vessel.height / 2 - 14,
      isBullseye ? `BULLSEYE! +${points}` : `TARGET HIT! +${points}`,
      '#6ee7b7'
    );
    emit('onTargetSuccess', { vessel, points, isBullseye });
  } else if (vessel.isBelowTargetZone()) {
    ScoreManager.addPenalty(sim, 50, 'early');
    vessel.setFeedback('TOO EARLY!', 1.8);
    addCallout(sim, gate.x, gate.y - 48, 'TOO EARLY! Close Gate (-50)', '#ffd166');
    emit('onTimingPenalty', { vessel, type: 'early' });
  } else {
    ScoreManager.addPenalty(sim, 100, 'late');
    sim.runoffPressure = Math.min(99, sim.runoffPressure + 14);
    vessel.level = Math.max(18, vessel.level - 38);
    gate.setOpen(false);
    vessel.setFeedback('SURGE LOSS!', 2.0);
    addCallout(sim, vessel.x, vessel.y - vessel.height / 2 - 12, 'TOO LATE! Surge Loss (-100)', '#ef476f');
    emit('onTimingPenalty', { vessel, type: 'late' });
  }
}
