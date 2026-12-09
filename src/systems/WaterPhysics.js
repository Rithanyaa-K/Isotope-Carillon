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
