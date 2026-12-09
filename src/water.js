import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from './levels.js';
export { resolveWaterNetwork } from './systems/WaterPhysics.js';

/**
 * Spawns and updates water droplets, mirror impact sprays, leak droplets, and monsoon rain particles.
 */
export function updateWaterParticles(sim, dt) {
  const { particles, raindrops, siphons, mirrors, vessels } = sim;

  // Drip droplets from active siphons into vessels
  for (const siphon of siphons) {
    if (siphon.actualDripRate > 0.2 && siphon.dripTimer >= siphon.mode.dripInterval) {
      siphon.dripTimer = 0;
      const vessel = vessels.find((v) => v.id === siphon.vesselId);
      const waterSurfaceY = vessel
        ? vessel.y + vessel.height / 2 - vessel.getFillRatio() * (vessel.height - 20)
        : siphon.y + 110;

      particles.push({
        kind: 'drop',
        x: siphon.x + (Math.random() - 0.5) * 6,
        y: siphon.y + 16,
        vx: (Math.random() - 0.5) * 8,
        vy: 150 + siphon.mode.multiplier * 45,
        radius: 3.0 + siphon.mode.multiplier * 1.0,
        life: 0,
        maxLife: Math.max(0.16, (waterSurfaceY - (siphon.y + 16)) / 220),
        color: siphon.mode.color
      });
    }
  }

  // Visual effects when water strikes a mirror (deflection spray or blocked splash)
  for (const mirror of mirrors) {
    if (!mirror.incomingActive) continue;
    const dir = mirror.getDeflection();
    if (dir === 'blocked' && Math.random() < dt * 28) {
      particles.push({
        kind: 'splash',
        x: mirror.x + (Math.random() - 0.5) * 18,
        y: mirror.y - 6,
        vx: (Math.random() - 0.5) * 150,
        vy: -40 - Math.random() * 90,
        radius: 2.8,
        life: 0,
        maxLife: 0.45,
        color: '#ff758f'
      });
    } else if (Math.random() < dt * 15) {
      const vxMap = { left: -75, right: 75, down: 0, up: 0 };
      const vyMap = { left: 10, right: 10, down: 75, up: -75 };
      particles.push({
        kind: 'splash',
        x: mirror.x,
        y: mirror.y,
        vx: (vxMap[dir] || 0) + (Math.random() - 0.5) * 28,
        vy: (vyMap[dir] || 0) + (Math.random() - 0.5) * 28,
        radius: 2.4,
        life: 0,
        maxLife: 0.34,
        color: '#caf0f8'
      });
    }
  }

  // Leak & overflow droplets on vessels
  for (const vessel of vessels) {
    if (vessel.leakActive && vessel.level > 2 && Math.random() < dt * 16) {
      particles.push({
        kind: 'splash',
        x: vessel.x + vessel.width / 2 - 2,
        y: vessel.y + 18,
        vx: 32 + Math.random() * 35,
        vy: 10 + Math.random() * 25,
        radius: 2.6,
        life: 0,
        maxLife: 0.48,
        color: '#72efdd'
      });
    }

    if (vessel.getFillRatio() >= 0.9 && Math.random() < dt * 24) {
      const side = Math.random() < 0.5 ? -1 : 1;
      particles.push({
        kind: 'splash',
        x: vessel.x + side * (vessel.width / 2 - 4),
        y: vessel.y - vessel.height / 2 + 6,
        vx: side * (45 + Math.random() * 65),
        vy: -40 - Math.random() * 60,
        radius: 3.1,
        life: 0,
        maxLife: 0.55,
        color: vessel.deliveryState === 'overflowed' ? '#ff6b6b' : '#48cae4'
      });
    }
  }

  // Update water particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'splash') {
      p.vy += 320 * dt;
    }
    if (p.life >= p.maxLife) {
      particles.splice(i, 1);
    }
  }

  // Rain streaks scaled by dynamic rainfall intensity
  const intensity = sim.rainfallIntensity ?? sim.definition.rainIntensity ?? 0.2;
  const targetRainCount = Math.min(200, Math.floor(intensity * 115));
  while (raindrops.length < targetRainCount) {
    raindrops.push({
      x: Math.random() * (LOGICAL_WIDTH + 180),
      y: Math.random() * LOGICAL_HEIGHT,
      len: 12 + Math.random() * 14,
      speed: 450 + Math.random() * 250
    });
  }
  if (raindrops.length > targetRainCount) {
    raindrops.length = targetRainCount;
  }

  const windX = sim.gustActive ? -165 : -80;
  for (const r of raindrops) {
    r.x += windX * dt;
    r.y += r.speed * dt;
    if (r.y > LOGICAL_HEIGHT + 20 || r.x < -30) {
      r.x = Math.random() * (LOGICAL_WIDTH + 200);
      r.y = -20;
    }
  }

  // Floating callouts
  for (let i = sim.callouts.length - 1; i >= 0; i--) {
    const c = sim.callouts[i];
    c.life += dt;
    c.y -= 26 * dt;
    if (c.life >= c.maxLife) {
      sim.callouts.splice(i, 1);
    }
  }
}

export function addCallout(sim, x, y, text, color = '#ffd166') {
  sim.callouts.push({
    x,
    y,
    text,
    color,
    life: 0,
    maxLife: 1.85
  });
}
