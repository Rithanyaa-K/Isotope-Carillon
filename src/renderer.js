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
          const sx = x + 18 + c * 26 + (r % 2) * 10;
          const sy = y + 26 + r * 30;
          const sway = Math.sin(sim.elapsed * 2.2 + c * 0.5 + r) * (sim.gustActive ? 6 : 2.5);
          ctx.beginPath();
          ctx.moveTo(sx, sy + 12);
          ctx.quadraticCurveTo(sx + sway * 0.6, sy, sx + sway, sy - 10);
          ctx.stroke();
        }
      }

      // Terrace label & irrigation percentage pill
      ctx.fillStyle = 'rgba(11, 24, 19, 0.8)';
      this.roundRect(ctx, x + 12, y + height - 30, width - 24, 22, 8);
      ctx.fill();
      ctx.fillStyle = fillRatio >= 1 ? '#6ee7b7' : '#f2f5ef';
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const pct = Math.round(fillRatio * 100);
      ctx.fillText(
        fillRatio >= 1 ? `${label} — IRRIGATED ✓` : `${label} (${pct}%)`,
        x + width / 2,
        y + height - 19
      );

      ctx.restore();
    }
  }

  drawChannels(ctx, sim) {
    for (const ch of sim.definition.channels) {
      const [x1, y1] = ch.from;
      const [x2, y2] = ch.to;
      const flow = sim.channelFlows[ch.id] ?? 0;

      ctx.save();
      ctx.lineCap = 'round';

      // Outer stone/wood trough casing
      ctx.strokeStyle = ch.material === 'stone' ? '#5c6470' : '#6c4223';
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Inner trough bed
      ctx.strokeStyle = ch.material === 'stone' ? '#363b42' : '#4a2c16';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Animated flowing water stream if active
      const isBlocked = sim.channelBlockedIds?.has(ch.id);
      const isBarrierClosed = sim.barrierClosedChannelIds?.has(ch.id);
      const isReversed = sim.reversedChannelIds?.has(ch.id);

      if (flow > 0.1 && !isBlocked && !isBarrierClosed) {
        ctx.strokeStyle = isReversed ? '#7b2cbf' : '#0096c7';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Moving highlight dashes indicating speed & direction (reversed flips sign!)
        const dirSign = isReversed ? 1 : -1;
        const dashOffset = dirSign * (sim.elapsed * 90 * (ch.speed || 1));
        ctx.strokeStyle = isReversed ? '#f77f00' : '#90e0ef';
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 16]);
        ctx.lineDashOffset = dashOffset;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;

      // Render debris blockage
      if (isBlocked) {
        ctx.fillStyle = '#5c4738';
        ctx.strokeStyle = '#ef476f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(mx - 8, my, 10, 0, Math.PI * 2);
        ctx.arc(mx + 8, my + 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(13, 27, 22, 0.9)';
        this.roundRect(ctx, mx - 46, my - 28, 92, 18, 6);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.font = '800 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('DEBRIS (Click)', mx, my - 19);
      }

      // Render moving barrier across channel
      if (sim.obstacleState?.movingBarrier?.channelIds?.includes(ch.id)) {
        const closed = sim.obstacleState.movingBarrier.closed;
        ctx.fillStyle = closed ? '#ef476f' : '#43aa8b';
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 2;
        const barOffset = closed ? 0 : -18;
        this.roundRect(ctx, mx - 14, my - 10 + barOffset, 28, 20, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = '800 9px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(closed ? 'SHUT' : 'OPEN', mx, my + barOffset);
      }

      // Render reverse flow pill
      if (isReversed) {
        ctx.fillStyle = 'rgba(123, 44, 191, 0.9)';
        this.roundRect(ctx, mx - 28, my - 24, 56, 17, 6);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.font = '800 10px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⇄ REV', mx, my - 15.5);
      }

      ctx.restore();
    }
  }

  drawSources(ctx, sim) {
    for (const src of sim.definition.sources) {
      ctx.save();
      // Carved stone mountain spout
      ctx.fillStyle = '#6c757d';
      ctx.strokeStyle = '#adb5bd';
      ctx.lineWidth = 2;
      this.roundRect(ctx, src.x - 24, src.y - 20, 48, 34, 9);
      ctx.fill();
      ctx.stroke();

      // Glowing spring mouth
      ctx.fillStyle = '#48cae4';
      ctx.beginPath();
      ctx.arc(src.x, src.y + 4, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e2ece9';
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(src.label, src.x, src.y - 27);
      ctx.restore();
    }
  }

  drawMirror(ctx, mirror, interaction) {
    const isSelected = interaction.selectedId === mirror.id;
    const isHovered = interaction.hoverId === mirror.id;

    ctx.save();

    // Dashed route direction preview when hovered or selected
    const dir = mirror.getDeflection();
    if (isSelected || isHovered || mirror.incomingActive) {
      const vecMap = {
        left: [-60, 10],
        right: [60, 10],
        down: [0, 56],
        blocked: [0, -34]
      };
      const [vx, vy] = vecMap[dir];
      ctx.save();
      ctx.strokeStyle = dir === 'blocked' ? '#ef476f' : '#72efdd';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(mirror.x, mirror.y);
      ctx.lineTo(mirror.x + vx, mirror.y + vy);
      ctx.stroke();
      ctx.restore();
    }

    // Selection / hover halo
    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#ffd166' : 'rgba(255,255,255,0.65)';
      ctx.lineWidth = isSelected ? 3.5 : 2;
      ctx.beginPath();
      ctx.arc(mirror.x, mirror.y, mirror.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Astrolabe outer bronze ring with 45° notches
    ctx.fillStyle = 'rgba(23, 33, 43, 0.88)';
    ctx.strokeStyle = '#c89b54';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mirror.x, mirror.y, mirror.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let deg = 0; deg < 360; deg += 45) {
      const rad = (deg * Math.PI) / 180;
      const x1 = mirror.x + Math.cos(rad) * (mirror.radius - 6);
      const y1 = mirror.y + Math.sin(rad) * (mirror.radius - 6);
      const x2 = mirror.x + Math.cos(rad) * mirror.radius;
      const y2 = mirror.y + Math.sin(rad) * mirror.radius;
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Rotating bronze-and-jade mirror plate
    ctx.save();
    ctx.translate(mirror.x, mirror.y);
    ctx.rotate((mirror.visualAngle * Math.PI) / 180);

    ctx.fillStyle = '#8d5b34';
    this.roundRect(ctx, -mirror.radius + 4, -6, (mirror.radius - 4) * 2, 12, 5);
    ctx.fill();

    // Reflective polished crystal strip
    const bladeGrad = ctx.createLinearGradient(-mirror.radius, 0, mirror.radius, 0);
    bladeGrad.addColorStop(0, '#48cae4');
    bladeGrad.addColorStop(0.5, '#caf0f8');
    bladeGrad.addColorStop(1, '#48cae4');
    ctx.fillStyle = bladeGrad;
    this.roundRect(ctx, -mirror.radius + 6, -3.5, (mirror.radius - 6) * 2, 7, 3);
    ctx.fill();

    // Center brass pivot
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Attached Interactive Switch Lever
    const sx = mirror.x + mirror.switchOffsetX;
    const sy = mirror.y + mirror.switchOffsetY;
    ctx.strokeStyle = '#b07d3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mirror.x, mirror.y);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    ctx.fillStyle = mirror.isJammed() ? '#ef476f' : isHovered || isSelected ? '#ffd166' : '#264653';
    ctx.strokeStyle = '#c89b54';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cooldown ring on switch
    if (mirror.cooldownDuration > 0 && mirror.cooldownTimer > 0) {
      const ratio = mirror.cooldownTimer / mirror.cooldownDuration;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
    }

    ctx.fillStyle = isHovered || isSelected ? '#14241e' : '#f2f5ef';
    ctx.font = '800 10px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mirror.isJammed() ? 'JAM' : '45°', sx, sy);

    // Angle & Route Badge
    ctx.fillStyle = 'rgba(13, 27, 22, 0.88)';
    this.roundRect(ctx, mirror.x - 46, mirror.y + mirror.radius + 6, 92, 20, 7);
    ctx.fill();
    ctx.fillStyle = mirror.isJammed() ? '#ff758f' : dir === 'blocked' ? '#ff758f' : '#ffd166';
    ctx.font = '700 11px "Segoe UI", sans-serif';
    ctx.fillText(
      mirror.isJammed() ? `${mirror.id}: JAMMED!` : `${mirror.angle}° • ${mirror.getRouteLabel()}`,
      mirror.x,
      mirror.y + mirror.radius + 16
    );

    ctx.restore();
  }

  drawSiphon(ctx, siphon, interaction) {
    const isSelected = interaction.selectedId === siphon.id;
    const isHovered = interaction.hoverId === siphon.id;

    ctx.save();

    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#ffd166' : 'rgba(255,255,255,0.65)';
      ctx.lineWidth = isSelected ? 3.5 : 2;
      ctx.beginPath();
      ctx.arc(siphon.x, siphon.y, siphon.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Curved copper/bamboo siphon housing
    ctx.fillStyle = '#9c6644';
    ctx.strokeStyle = '#ddb892';
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, siphon.x - 22, siphon.y - 16, 44, 28, 10);
    ctx.fill();
    ctx.stroke();

    // Nozzle drip spout
    ctx.fillStyle = '#7f5539';
    ctx.fillRect(siphon.x - 6, siphon.y + 10, 12, 12);

    // Valve wheel indicator
    ctx.fillStyle = siphon.mode.color;
    ctx.beginPath();
    ctx.arc(siphon.x, siphon.y - 2, 9, 0, Math.PI * 2);
    ctx.fill();

    // Label pill
    ctx.fillStyle = 'rgba(12, 24, 20, 0.88)';
    this.roundRect(ctx, siphon.x - 42, siphon.y - 44, 84, 21, 7);
    ctx.fill();
    ctx.fillStyle = siphon.mode.color;
    ctx.font = '800 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`SIPHON: ${siphon.mode.name}`, siphon.x, siphon.y - 33.5);

    ctx.restore();
  }

  drawVessel(ctx, vessel, interaction) {
    const isSelected = interaction.selectedId === vessel.id;
    const isHovered = interaction.hoverId === vessel.id;
    const { x, y, width, height, level, capacity } = vessel;
    const left = x - width / 2;
    const top = y - height / 2;
    const innerPad = 10;
    const innerH = height - innerPad * 2;
    const innerW = width - innerPad * 2;
    const waterH = (level / capacity) * innerH;
    const band = vessel.getTargetBand();

    ctx.save();

    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#ffd166' : 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 3;
      this.roundRect(ctx, left - 6, top - 6, width + 12, height + 12, 22);
      ctx.stroke();
    }

    // Outer terracotta/stone vessel body
    const jarGrad = ctx.createLinearGradient(left, top, left + width, top);
    jarGrad.addColorStop(0, '#5e3c28');
    jarGrad.addColorStop(0.5, '#7f5539');
    jarGrad.addColorStop(1, '#4a2e1d');
    ctx.fillStyle = jarGrad;
    ctx.strokeStyle = vessel.isNearOverflow() ? '#ef476f' : '#c89b54';
    ctx.lineWidth = vessel.isNearOverflow() ? 4 : 3;
    this.roundRect(ctx, left, top, width, height, 18);
    ctx.fill();
    ctx.stroke();

    // Inner dark glass clepsydra viewing chamber
    ctx.save();
    this.roundRect(ctx, left + innerPad, top + innerPad, innerW, innerH, 10);
    ctx.fillStyle = '#0e1d26';
    ctx.fill();
    ctx.clip();

    // Target zone glowing band inside meter
    const targetTopY = top + innerPad + innerH * (1 - band.max / capacity);
    const targetBotY = top + innerPad + innerH * (1 - band.min / capacity);
    ctx.fillStyle = vessel.isInTargetZone()
      ? 'rgba(110, 231, 183, 0.34)'
      : 'rgba(255, 209, 102, 0.22)';
    ctx.fillRect(left + innerPad, targetTopY, innerW, targetBotY - targetTopY);

    // Animated sloshing water fill
    if (waterH > 0.5) {
      const surfaceY = top + innerPad + innerH - waterH;
      const wGrad = ctx.createLinearGradient(0, surfaceY, 0, top + innerPad + innerH);
      if (vessel.isNearOverflow()) {
        wGrad.addColorStop(0, '#ff758f');
        wGrad.addColorStop(1, '#c9184a');
      } else if (vessel.isInTargetZone()) {
        wGrad.addColorStop(0, '#72efdd');
        wGrad.addColorStop(1, '#2a9d8f');
      } else {
        wGrad.addColorStop(0, '#48cae4');
        wGrad.addColorStop(1, '#023e8a');
      }

      ctx.fillStyle = wGrad;
      ctx.beginPath();
      ctx.moveTo(left + innerPad, top + innerPad + innerH + 10);
      ctx.lineTo(left + innerPad, surfaceY);
      for (let wx = 0; wx <= innerW; wx += 6) {
        const wave = Math.sin(vessel.wavePhase + wx * 0.12) * 3;
        ctx.lineTo(left + innerPad + wx, surfaceY + wave);
      }
      ctx.lineTo(left + innerPad + innerW, top + innerPad + innerH + 10);
      ctx.closePath();
      ctx.fill();
    }

    // Graduated clepsydra scale lines (20, 40, 60, 80%)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    for (let pct = 20; pct <= 80; pct += 20) {
      const ty = top + innerPad + innerH * (1 - pct / 100);
      ctx.beginPath();
      ctx.moveTo(left + innerPad, ty);
      ctx.lineTo(left + innerPad + 16, ty);
      ctx.stroke();
    }

    // Exact target center line
    const exactTargetY = top + innerPad + innerH * (1 - vessel.targetLevel / capacity);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(left + innerPad, exactTargetY);
    ctx.lineTo(left + innerPad + innerW, exactTargetY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Danger overflow threshold line (90%)
    const dangerY = top + innerPad + innerH * 0.1;
    ctx.strokeStyle = 'rgba(239, 71, 111, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(left + innerPad, dangerY);
    ctx.lineTo(left + innerPad + innerW, dangerY);
    ctx.stroke();

    ctx.restore();

    // Target arrow pointer on side of vessel
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(left - 2, exactTargetY);
    ctx.lineTo(left - 12, exactTargetY - 6);
    ctx.lineTo(left - 12, exactTargetY + 6);
    ctx.closePath();
    ctx.fill();

    // Vessel numeric status pill below jar
    let statusText = `${Math.round(level)}% / ${vessel.targetLevel}%`;
    let statusColor = '#f2f5ef';
    if (vessel.deliveryState === 'irrigated') {
      statusText = 'IRRIGATED ✓';
      statusColor = '#6ee7b7';
    } else if (vessel.deliveryState === 'irrigating') {
      statusText = 'TRANSFERRING...';
      statusColor = '#72efdd';
    } else if (vessel.isNearOverflow()) {
      statusText = `DANGER ${Math.round(level)}%`;
      statusColor = '#ff758f';
    } else if (vessel.isInTargetZone()) {
      statusText = `OPEN GATE! (${Math.round(level)}%)`;
      statusColor = '#ffd166';
    }

    ctx.fillStyle = 'rgba(10, 22, 18, 0.9)';
    this.roundRect(ctx, x - 62, top + height + 8, 124, 24, 8);
    ctx.fill();
    ctx.fillStyle = statusColor;
    ctx.font = '800 11.5px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(statusText, x, top + height + 20);

    // Temporary feedback badge
    if (vessel.feedbackTimer > 0 && vessel.feedbackText) {
      ctx.fillStyle = 'rgba(13, 27, 22, 0.92)';
      this.roundRect(ctx, x - 52, top - 28, 104, 20, 7);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.font = '800 11px "Segoe UI", sans-serif';
      ctx.fillText(vessel.feedbackText, x, top - 18);
    }

    // Sequence order badge (#1, #2...) or Leak badge
    if (vessel.sequenceOrder) {
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(left + width - 4, top + 4, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#11221c';
      ctx.font = '900 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`#${vessel.sequenceOrder}`, left + width - 4, top + 4);
    }

    if (vessel.leakActive) {
      ctx.strokeStyle = '#72efdd';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(left + width - 10, y + 6);
      ctx.lineTo(left + width - 2, y + 16);
      ctx.lineTo(left + width - 8, y + 26);
      ctx.stroke();

      ctx.fillStyle = 'rgba(239, 71, 111, 0.92)';
      this.roundRect(ctx, x - 44, top - 24, 88, 18, 6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '800 10px "Segoe UI", sans-serif';
      ctx.fillText('LEAK! (Click)', x, top - 15);
    }

    ctx.restore();
  }

  drawGate(ctx, gate, interaction) {
    const isSelected = interaction.selectedId === gate.id;
    const isHovered = interaction.hoverId === gate.id;
    const { x, y, width, height, openProgress, isOpen, kind } = gate;
    const left = x - width / 2;
    const top = y - height / 2;

    ctx.save();

    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#ffd166' : 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 3;
      this.roundRect(ctx, left - 6, top - 6, width + 12, height + 12, 12);
      ctx.stroke();
    }

    // Heavy stone/timber frame pillars
    ctx.fillStyle = kind === 'relief' ? '#5c6470' : '#4a2e1d';
    ctx.strokeStyle = '#c89b54';
    ctx.lineWidth = 2;
    ctx.fillRect(left, top, 8, height);
    ctx.fillRect(left + width - 8, top, 8, height);
    ctx.fillRect(left - 3, top, width + 6, 9);

    // Water rushing through open gate opening
    if (openProgress > 0.08) {
      ctx.fillStyle = 'rgba(72, 202, 228, 0.72)';
      const openH = (height - 16) * openProgress;
      ctx.fillRect(left + 8, top + height - openH, width - 16, openH);
    }

    // Animated sliding wooden sluice plank
    const lift = openProgress * (height - 20);
    const plankY = top + 9 - lift;
    ctx.fillStyle = kind === 'relief' ? '#8d99ae' : '#9c6644';
    ctx.strokeStyle = '#3c2415';
    ctx.lineWidth = 2;
    this.roundRect(ctx, left + 7, plankY, width - 14, height - 14, 4);
    ctx.fill();
    ctx.stroke();

    // Iron handle crossbar
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - 10, plankY + (height - 14) / 2 - 2, 20, 4);

    // Gate status pill
    ctx.fillStyle = 'rgba(11, 23, 19, 0.92)';
    this.roundRect(ctx, x - 48, top + height + 6, 96, 20, 7);
    ctx.fill();
    ctx.fillStyle = gate.isBroken() ? '#ff758f' : isOpen ? '#6ee7b7' : '#f2f5ef';
    ctx.font = '800 10.5px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const rem = gate.getRemainingActivations();
    const actSuffix = Number.isFinite(rem) ? ` (${rem})` : '';
    ctx.fillText(
      gate.isBroken() ? `${gate.id}: JAMMED` : `${gate.id}: ${isOpen ? 'OPEN' : 'SHUT'}${actSuffix}`,
      x,
      top + height + 16
    );

    if (gate.sequenceOrder) {
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(left + width, top, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#11221c';
      ctx.font = '900 10px "Segoe UI", sans-serif';
      ctx.fillText(`${gate.sequenceOrder}`, left + width, top);
    }

    ctx.restore();
  }

  drawParticles(ctx, sim) {
    ctx.save();
    for (const p of sim.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawRain(ctx, sim) {
    if (sim.raindrops.length === 0) return;
    ctx.save();
    ctx.strokeStyle = sim.gustActive ? 'rgba(190, 233, 255, 0.42)' : 'rgba(180, 224, 248, 0.25)';
    ctx.lineWidth = sim.gustActive ? 1.8 : 1.2;
    ctx.beginPath();
    for (const r of sim.raindrops) {
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - (sim.gustActive ? 5 : 2.5), r.y + r.len);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawCallouts(ctx, sim) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 14px "Segoe UI", sans-serif';
    for (const c of sim.callouts) {
      const alpha = Math.max(0, 1 - c.life / c.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(8, 18, 15, 0.8)';
      const w = ctx.measureText(c.text).width + 18;
      this.roundRect(ctx, c.x - w / 2, c.y - 13, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x, c.y);
    }
    ctx.restore();
  }

  drawLevelOverlayLabel(ctx, sim) {
    ctx.save();
    ctx.fillStyle = 'rgba(11, 24, 20, 0.78)';
    this.roundRect(ctx, 18, 16, 330, 32, 10);
    ctx.fill();
    ctx.fillStyle = '#f2f5ef';
    ctx.font = '700 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${sim.definition.name} • [${sim.definition.difficulty}]`, 30, 32);

    // Moving water-pressure gauge indicator on canvas (top-right)
    if (sim.levelNum >= 3) {
      const gx = LOGICAL_WIDTH - 196;
      const gy = 16;
      ctx.fillStyle = 'rgba(11, 24, 20, 0.84)';
      this.roundRect(ctx, gx, gy, 178, 34, 10);
      ctx.fill();

      const p = Math.round(sim.waterPressure ?? 30);
      const pColor = p >= 80 ? '#ef476f' : p >= 62 ? '#f77f00' : p >= 45 ? '#ffd166' : '#6ee7b7';
      ctx.fillStyle = '#b5c7bd';
      ctx.font = '700 10px "Segoe UI", sans-serif';
      ctx.fillText(`PRESSURE: ${p} kPa`, gx + 12, gy + 11);

      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      this.roundRect(ctx, gx + 12, gy + 19, 154, 7, 4);
      ctx.fill();
      ctx.fillStyle = pColor;
      this.roundRect(ctx, gx + 12, gy + 19, Math.max(4, (154 * Math.min(100, p)) / 100), 7, 4);
      ctx.fill();
    }

    if (sim.obstacleState?.sideOverflow) {
      const sx = 18;
      const sy = 56;
      ctx.fillStyle = 'rgba(11, 24, 20, 0.8)';
      this.roundRect(ctx, sx, sy, 185, 24, 8);
      ctx.fill();
      const sPct = Math.round(sim.sideOverflowLevel || 0);
      ctx.fillStyle = sPct >= 75 ? '#ff758f' : '#72efdd';
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.fillText(`SIDE CHANNEL: ${sPct}%`, sx + 10, sy + 12);
    }

    if (sim.gustActive) {
      ctx.fillStyle = 'rgba(247, 127, 0, 0.9)';
      this.roundRect(ctx, LOGICAL_WIDTH - 220, 56, 202, 28, 9);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = '800 12px "Segoe UI", sans-serif';
      ctx.fillText('⛈ MONSOON SURGE ACTIVE', LOGICAL_WIDTH - 119, 70);
    }
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
