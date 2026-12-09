import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from './levels.js';

/**
 * Renders the hillside terraces, stone/wood channels, animated water streams,
 * Clepsydra vessels, drip siphons, wooden sluice gates, rotating mirrors, and weather.
 */
export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render(sim, interaction = {}) {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    this.drawBackdrop(ctx, sim);
    this.drawTerraces(ctx, sim);
    this.drawChannels(ctx, sim);
    this.drawSources(ctx, sim);

    for (const mirror of sim.mirrors) {
      this.drawMirror(ctx, mirror, interaction);
    }

    for (const vessel of sim.vessels) {
      this.drawVessel(ctx, vessel, interaction);
    }

    for (const siphon of sim.siphons) {
      this.drawSiphon(ctx, siphon, interaction);
    }

    for (const gate of sim.gates) {
      this.drawGate(ctx, gate, interaction);
    }

    this.drawParticles(ctx, sim);
    this.drawRain(ctx, sim);
    this.drawCallouts(ctx, sim);
    this.drawLevelOverlayLabel(ctx, sim);

    ctx.restore();
  }

  drawBackdrop(ctx, sim) {
    const isMonsoon = sim.definition.theme === 'monsoon';
    const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);

    if (isMonsoon) {
      sky.addColorStop(0, '#1c2b36');
      sky.addColorStop(0.5, '#2b444c');
      sky.addColorStop(1, '#1d352a');
    } else {
      sky.addColorStop(0, '#9bd1be');
      sky.addColorStop(0.45, '#68a691');
      sky.addColorStop(1, '#265341');
    }

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle lightning flash during monsoon gusts
    if (isMonsoon && sim.gustActive && Math.sin(sim.elapsed * 21) > 0.96) {
      ctx.fillStyle = 'rgba(210, 238, 255, 0.12)';
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }

    // Distant mountain ridges
    ctx.fillStyle = isMonsoon ? '#1f3636' : '#4a8572';
    ctx.beginPath();
    ctx.moveTo(0, 290);
    ctx.quadraticCurveTo(180, 140, 390, 235);
    ctx.quadraticCurveTo(610, 120, 860, 230);
    ctx.quadraticCurveTo(1080, 145, 1280, 240);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Mid-ground terraced hillside slopes
    ctx.fillStyle = isMonsoon ? '#234434' : '#397358';
    ctx.beginPath();
    ctx.moveTo(0, 360);
    ctx.bezierCurveTo(280, 280, 520, 330, 740, 290);
    ctx.bezierCurveTo(960, 255, 1140, 315, 1280, 305);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();

    // Foreground earthen terrace embankment
    const fg = ctx.createLinearGradient(0, 440, 0, LOGICAL_HEIGHT);
    fg.addColorStop(0, isMonsoon ? '#284b36' : '#356c4a');
    fg.addColorStop(1, isMonsoon ? '#162b1f' : '#1f442e');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(0, 485);
    ctx.quadraticCurveTo(320, 440, 640, 470);
    ctx.quadraticCurveTo(980, 495, 1280, 455);
    ctx.lineTo(1280, LOGICAL_HEIGHT);
    ctx.lineTo(0, LOGICAL_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Drifting clouds / mist ribbons
    ctx.fillStyle = isMonsoon ? 'rgba(200, 220, 235, 0.1)' : 'rgba(255, 255, 245, 0.2)';
    for (let i = 0; i < 4; i++) {
      const cx = ((sim.elapsed * (10 + i * 3) + i * 340) % (LOGICAL_WIDTH + 280)) - 140;
      const cy = 62 + i * 26;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 95 + i * 14, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawTerraces(ctx, sim) {
    for (const terrace of sim.definition.terraces) {
      const vessel = sim.vessels.find((v) => v.id === terrace.vesselId);
      const fillRatio = vessel ? vessel.terraceFill / 100 : 0;
      const { x, y, width, height, label } = terrace;

      // Stone bund outer wall
      ctx.save();
      ctx.fillStyle = '#4e3b2b';
      ctx.strokeStyle = '#78614c';
      ctx.lineWidth = 4;
      this.roundRect(ctx, x - 8, y - 6, width + 16, height + 16, 22);
      ctx.fill();
      ctx.stroke();

      // Paddy soil base blending toward vibrant irrigated emerald
      const paddyGrad = ctx.createLinearGradient(x, y, x, y + height);
      if (fillRatio > 0.05) {
        paddyGrad.addColorStop(0, '#2a9d8f');
        paddyGrad.addColorStop(0.55, '#40916c');
        paddyGrad.addColorStop(1, '#1b4332');
      } else {
        paddyGrad.addColorStop(0, '#5a6b47');
        paddyGrad.addColorStop(1, '#3b4a2e');
      }
      ctx.fillStyle = paddyGrad;
      this.roundRect(ctx, x, y, width, height, 16);
      ctx.fill();

      // Shimmering water layer inside paddy as terrace fills
      if (fillRatio > 0.01) {
        ctx.save();
        this.roundRect(ctx, x + 3, y + 3, width - 6, height - 6, 14);
        ctx.clip();

        const waterH = (height - 6) * fillRatio;
        const wy = y + height - 3 - waterH;
        const waterGrad = ctx.createLinearGradient(x, wy, x, y + height);
        waterGrad.addColorStop(0, 'rgba(72, 202, 228, 0.65)');
        waterGrad.addColorStop(1, 'rgba(0, 119, 182, 0.78)');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(x, wy, width, waterH + 4);

        // Water shimmer ripples
        ctx.strokeStyle = 'rgba(202, 240, 248, 0.55)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const rx = x + 36 + i * ((width - 72) / 3);
          const ry = y + height * 0.45 + Math.sin(sim.elapsed * 2.5 + i) * 6;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 24 + Math.sin(sim.elapsed * 3 + i) * 5, 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Swaying rice stalks
      const rows = 3;
      const cols = Math.floor(width / 28);
      ctx.strokeStyle = fillRatio > 0.7 ? '#95d5b2' : '#74c69d';
      ctx.lineWidth = 2;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
