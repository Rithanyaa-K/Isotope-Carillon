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
    if (st.brokenGate) {
      const bg = st.brokenGate;
      bg.timer -= dt;
      if (bg.phase === 'idle' && bg.timer <= 2.5) {
        bg.phase = 'warning';
        const activeGates = sim.gates.filter((g) => {
          if (g.kind === 'relief') return false;
          const v = sim.vessels.find((vv) => vv.id === g.vesselId);
          return v && v.deliveryState === 'filling';
        });
        const pick = activeGates[0] || sim.gates[0];
        if (pick) {
          bg.targetGateId = pick.id;
          pick.brokenWarningTimer = 2.5;
          addCallout(sim, pick.x, pick.y - 48, `⚠ ${pick.id} LATCH STRAINED!`, '#ffd166');
        }
      } else if (bg.phase === 'warning' && bg.timer <= 0) {
        bg.phase = 'active';
        bg.timer = bg.duration || 4.5;
        const gate = sim.gates.find((g) => g.id === bg.targetGateId);
        if (gate) {
          gate.brokenTimer = bg.duration || 4.5;
          addCallout(sim, gate.x, gate.y - 48, `🔧 ${gate.id} JAMMED! Click to repair`, '#ef476f');
        }
      } else if (bg.phase === 'active' && bg.timer <= 0) {
        bg.phase = 'idle';
        bg.timer = bg.interval || 17;
        bg.targetGateId = null;
      }
    }

    // 6. Temporary Mirror Malfunction
    if (st.mirrorMalfunction && sim.mirrors.length > 0) {
      const mm = st.mirrorMalfunction;
      mm.timer -= dt;
      if (mm.phase === 'idle' && mm.timer <= 2.5) {
        mm.phase = 'warning';
        const pick = sim.mirrors[Math.floor(sim.elapsed) % sim.mirrors.length];
        mm.targetMirrorId = pick.id;
        pick.malfunctionWarningTimer = 2.5;
        addCallout(sim, pick.x, pick.y - 46, `⚠ ${pick.id} GEAR SLIPPING!`, '#ffd166');
      } else if (mm.phase === 'warning' && mm.timer <= 0) {
        mm.phase = 'active';
        mm.timer = mm.duration || 4.2;
        const mirror = sim.mirrors.find((m) => m.id === mm.targetMirrorId);
        if (mirror) {
          mirror.malfunctionTimer = mm.duration || 4.2;
          addCallout(sim, mirror.x, mirror.y - 46, `⚙ ${mirror.id} JAMMED! Click to free`, '#ef476f');
        }
      } else if (mm.phase === 'active' && mm.timer <= 0) {
        mm.phase = 'idle';
        mm.timer = mm.interval || 18;
        mm.targetMirrorId = null;
      }
    }

    // 7. Leaking Vessel
    if (st.vesselLeak) {
      const vl = st.vesselLeak;
      vl.timer -= dt;
      if (vl.timer <= 0) {
        vl.timer = vl.interval || 16;
        const filling = sim.vessels.filter((v) => v.deliveryState === 'filling' && !v.leakActive);
        if (filling.length > 0) {
          const pick = filling[Math.floor(sim.elapsed) % filling.length];
          pick.startLeak(vl.rate || 1.6);
          addCallout(sim, pick.x, pick.y - pick.height / 2 - 12, `💧 ${pick.id} LEAKING! Click vessel to patch`, '#f77f00');
        }
      }
    }
  }

  /**
   * Allows clearing a blocked channel by clicking near it on the canvas.
   */
  static tryClearChannelAt(sim, lx, ly) {
    if (!sim.channelBlockedIds || sim.channelBlockedIds.size === 0) return false;
    for (const ch of sim.definition.channels) {
      if (!sim.channelBlockedIds.has(ch.id)) continue;
      const mx = (ch.from[0] + ch.to[0]) / 2;
      const my = (ch.from[1] + ch.to[1]) / 2;
      if (Math.hypot(lx - mx, ly - my) <= 42) {
        sim.channelBlockedIds.delete(ch.id);
        if (sim.obstacleState?.channelBlockage) {
          sim.obstacleState.channelBlockage.phase = 'idle';
          sim.obstacleState.channelBlockage.timer = sim.obstacleState.channelBlockage.interval || 16;
        }
        addCallout(sim, mx, my - 20, 'Debris Cleared!', '#6ee7b7');
        return true;
      }
    }
    return false;
  }

  static getActiveObstacleLabels(sim) {
    const labels = [];
    const st = sim.obstacleState;
    if (!st) return labels;

    if (sim.gustActive) labels.push('MONSOON GUST');
    if (st.pressureSurge?.phase === 'active') labels.push('PRESSURE SURGE');
    if (st.pressureSurge?.phase === 'warning') labels.push('SURGE WARNING');
    if (sim.channelBlockedIds?.size > 0) labels.push('CHANNEL BLOCKED');
    if (sim.reversedChannelIds?.size > 0) labels.push('REVERSE FLOW');
    if (sim.barrierClosedChannelIds?.size > 0) labels.push('BARRIER CLOSED');
    if (sim.gates.some((g) => g.isBroken())) labels.push('GATE JAMMED');
    if (sim.mirrors.some((m) => m.isJammed())) labels.push('MIRROR JAMMED');
    if (sim.vessels.some((v) => v.leakActive)) labels.push('VESSEL LEAK');
    if (sim.sideOverflowLevel >= 65) labels.push('SIDE OVERFLOW');

    return labels;
  }
}
