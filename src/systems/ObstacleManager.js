import { addCallout } from '../water.js';

/**
 * Manages progressive hydraulic and mechanical obstacles with telegraph warnings.
 */
export class ObstacleManager {
  static initObstacles(sim) {
    const cfg = sim.definition.obstacles || {};
    sim.obstacleState = {
      pressureSurge: cfg.pressureSurge ? { ...cfg.pressureSurge, timer: 4, phase: 'idle' } : null,
      channelBlockage: cfg.channelBlockage ? { ...cfg.channelBlockage, timer: 6, phase: 'idle', activeChannelId: null } : null,
      brokenGate: cfg.brokenGate ? { ...cfg.brokenGate, timer: 7, phase: 'idle', targetGateId: null } : null,
      mirrorMalfunction: cfg.mirrorMalfunction ? { ...cfg.mirrorMalfunction, timer: 8, phase: 'idle', targetMirrorId: null } : null,
      vesselLeak: cfg.vesselLeak ? { ...cfg.vesselLeak, timer: 5, active: false } : null,
      reverseFlow: cfg.reverseFlow ? { ...cfg.reverseFlow, timer: 5, phase: 'idle', reversed: false } : null,
      movingBarrier: cfg.movingBarrier ? { ...cfg.movingBarrier, elapsed: 0, closed: false } : null,
      sideOverflow: Boolean(cfg.sideOverflow)
    };

    sim.channelBlockedIds = new Set();
    sim.reversedChannelIds = new Set();
    sim.barrierClosedChannelIds = new Set();
    sim.sideOverflowLevel = 0;
  }

  static update(sim, dt) {
    const st = sim.obstacleState;
    if (!st) return;

    // 1. Moving Barrier (oscillating flood barrier across designated channels)
    if (st.movingBarrier) {
      const mb = st.movingBarrier;
      mb.elapsed += dt;
      const cycle = mb.period || 10;
      const pos = (mb.elapsed % cycle) / cycle;
      const openRatio = mb.openRatio ?? 0.6;
      const closed = pos >= openRatio;
      mb.closed = closed;
      sim.barrierClosedChannelIds.clear();
      if (closed) {
        for (const chId of mb.channelIds || []) {
          sim.barrierClosedChannelIds.add(chId);
        }
      }
    }

    // 2. Reverse-Flow Currents
    if (st.reverseFlow) {
      const rf = st.reverseFlow;
      rf.timer -= dt;
      if (rf.phase === 'idle' && rf.timer <= 3) {
        rf.phase = 'warning';
        addCallout(sim, 640, 128, '⚠ REVERSE CURRENT INCOMING!', '#ffd166');
      }
      if (rf.timer <= 0) {
        rf.reversed = !rf.reversed;
        rf.phase = 'idle';
        rf.timer = rf.reversed ? (rf.duration || 8) : (rf.interval || 12);
        sim.reversedChannelIds.clear();
        if (rf.reversed) {
          for (const chId of rf.channelIds || []) {
            sim.reversedChannelIds.add(chId);
          }
          addCallout(sim, 640, 134, '⇄ FLOW REVERSED!', '#f77f00');
        } else {
          addCallout(sim, 640, 134, '→ Normal Flow Restored', '#72efdd');
        }
      }
    }

    // 3. Water-Pressure Surges
    if (st.pressureSurge) {
      const ps = st.pressureSurge;
      ps.timer -= dt;
      if (ps.phase === 'idle' && ps.timer <= 3) {
        ps.phase = 'warning';
        addCallout(sim, 640, 108, '⚠ WATER PRESSURE SURGE IN 3s!', '#ffd166');
      } else if (ps.phase === 'warning' && ps.timer <= 0) {
        ps.phase = 'active';
        ps.timer = ps.duration || 6;
        addCallout(sim, 640, 108, '⚡ PRESSURE SURGE ACTIVE!', '#f77f00');
      } else if (ps.phase === 'active' && ps.timer <= 0) {
        ps.phase = 'idle';
        ps.timer = ps.interval || 14;
      }
    }

    // 4. Temporary Channel Blockage
    if (st.channelBlockage) {
      const cb = st.channelBlockage;
      cb.timer -= dt;
      if (cb.phase === 'idle' && cb.timer <= 3) {
        cb.phase = 'warning';
        const candidates = cb.channelIds || [];
        cb.activeChannelId = candidates[Math.floor((sim.elapsed * 3) % candidates.length)] || null;
        addCallout(sim, 640, 148, `⚠ DEBRIS WARNING: ${cb.activeChannelId}`, '#ffd166');
      } else if (cb.phase === 'warning' && cb.timer <= 0) {
        cb.phase = 'active';
        cb.timer = cb.duration || 6;
        if (cb.activeChannelId) sim.channelBlockedIds.add(cb.activeChannelId);
        addCallout(sim, 640, 148, '🪨 CHANNEL BLOCKED! Click channel or reroute!', '#ef476f');
      } else if (cb.phase === 'active' && cb.timer <= 0) {
        cb.phase = 'idle';
        cb.timer = cb.interval || 16;
        sim.channelBlockedIds.clear();
        cb.activeChannelId = null;
      }
    }

    // 5. Temporary Broken Sluice Gate
