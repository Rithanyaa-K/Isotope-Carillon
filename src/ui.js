import { LevelManager, TOTAL_LEVELS } from './systems/LevelManager.js';
import { ObstacleManager } from './systems/ObstacleManager.js';
import { ScoreManager } from './systems/ScoreManager.js';

/**
 * Manages DOM HUD updates, 10-level progression selection grid, and state overlays.
 */
export class UIManager {
  constructor() {
    this.hudTop = document.getElementById('hud-top');
    this.controlGuide = document.getElementById('control-guide');
    this.overflowBanner = document.getElementById('overflow-banner');
    this.overflowBannerText = document.getElementById('overflow-banner-text');

    this.screens = {
      MAIN_MENU: document.getElementById('screen-main-menu'),
      TUTORIAL: document.getElementById('screen-tutorial'),
      PAUSED: document.getElementById('screen-paused'),
      LEVEL_COMPLETE: document.getElementById('screen-level-complete'),
      GAME_OVER: document.getElementById('screen-game-over'),
      GAME_COMPLETE: document.getElementById('screen-game-complete')
    };

    // HUD fields
    this.elLevel = document.getElementById('hud-level-value');
    this.elDiff = document.getElementById('hud-diff-value');
    this.elTime = document.getElementById('hud-time-value');
    this.elScore = document.getElementById('hud-score-value');
    this.elVesselsContainer = document.getElementById('hud-vessels-container');
    this.elFlow = document.getElementById('hud-flow-value');
    this.elPressure = document.getElementById('hud-pressure-value');
    this.elRain = document.getElementById('hud-rain-value');
    this.elMirror = document.getElementById('hud-mirror-value');
    this.elGates = document.getElementById('hud-gates-value');
    this.elObstacles = document.getElementById('hud-obstacles-value');
    this.runoffText = document.getElementById('hud-runoff-text');
    this.runoffFill = document.getElementById('hud-runoff-fill');

    // Menu progression elements
    this.levelSelectGrid = document.getElementById('level-select-grid');
    this.menuCompletionPct = document.getElementById('menu-completion-pct');
    this.menuTotalStars = document.getElementById('menu-total-stars');

    // Summary containers
    this.completeStars = document.getElementById('complete-stars-display');
    this.completeTitle = document.getElementById('complete-title');
    this.completeSubtitle = document.getElementById('complete-subtitle');
    this.unlockNotice = document.getElementById('unlock-notice');
    this.completeStats = document.getElementById('complete-stats');

    this.gameoverReason = document.getElementById('gameover-reason');
    this.gameoverStats = document.getElementById('gameover-stats');

    this.finalStars = document.getElementById('final-stars-display');
    this.finalStats = document.getElementById('final-stats');

    this.btnMuteHud = document.getElementById('btn-hud-mute');
    this.btnMuteMenu = document.getElementById('btn-menu-mute');
    this.vesselCardCache = new Map();
    this.lastVesselLevelKey = null;
  }

  setScreen(state) {
    Object.entries(this.screens).forEach(([key, el]) => {
      el.classList.toggle('hidden', key !== state);
    });

    const showHud = state !== 'MAIN_MENU' && state !== 'GAME_COMPLETE';
    this.hudTop.classList.toggle('hidden', !showHud);
    this.controlGuide.classList.toggle('hidden', state !== 'PLAYING');

    if (state !== 'PLAYING') {
      this.overflowBanner.classList.add('hidden');
    }
  }

  updateMuteState(muted) {
    this.btnMuteHud.textContent = muted ? '🔇' : '🔊';
    this.btnMuteHud.setAttribute('aria-pressed', String(muted));
    this.btnMuteMenu.textContent = muted ? 'Sound: OFF' : 'Sound: ON';
  }

  formatStars(count) {
    const filled = Math.max(0, Math.min(3, count));
    return '★'.repeat(filled) + '☆'.repeat(3 - filled);
  }

  renderLevelSelect(progression, selectedLevel, onSelectLevel) {
    const levels = LevelManager.getAllLevels();
    this.menuCompletionPct.textContent = `${progression.getCompletionPercentage()}% Complete`;
    this.menuTotalStars.textContent = `★ ${progression.getTotalStars()} / ${TOTAL_LEVELS * 3}`;

    this.levelSelectGrid.innerHTML = '';
    for (const lvl of levels) {
      const unlocked = progression.isLevelUnlocked(lvl.id);
      const stars = progression.getBestStars(lvl.id);
      const bestScore = progression.getBestScore(lvl.id);

      const badgeClass =
        lvl.difficulty === 'Legendary'
          ? 'legendary'
          : lvl.difficulty === 'Hard' || lvl.difficulty === 'Very Hard' || lvl.difficulty === 'Extreme'
            ? 'hard'
            : '';

      const card = document.createElement('button');
      card.type = 'button';
      card.dataset.level = String(lvl.id);
      card.disabled = !unlocked;
      card.className = `level-card${unlocked ? '' : ' locked'}${lvl.id === selectedLevel ? ' selected' : ''}`;
      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-badge ${badgeClass}">${lvl.difficulty.toUpperCase()}</span>
          <span>${unlocked ? '' : '🔒'}</span>
        </div>
        <strong>${lvl.shortName}</strong>
        <small>${lvl.vessels.length}V • ${lvl.mirrors.length}M • ${lvl.gates.length}G • ${lvl.timeLimit}s</small>
        <div class="level-card-meta">
          <span class="level-stars">${this.formatStars(stars)}</span>
          <span class="level-best">${bestScore > 0 ? bestScore : unlocked ? 'Ready' : 'Locked'}</span>
        </div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => onSelectLevel(lvl.id));
      }
      this.levelSelectGrid.appendChild(card);
    }
  }

  updateLevelSelection(levelNum) {
    document.querySelectorAll('.level-card').forEach((card) => {
      card.classList.toggle('selected', Number(card.dataset.level) === levelNum);
    });
  }

  formatTime(seconds) {
    const clamped = Math.max(0, Math.ceil(seconds));
    const mins = Math.floor(clamped / 60);
    const secs = clamped % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  ensureVesselMeters(sim) {
    const key = `${sim.levelNum}:${sim.vessels.map((v) => v.id).join(',')}`;
    if (this.lastVesselLevelKey === key) return;

    this.lastVesselLevelKey = key;
    this.vesselCardCache.clear();
    this.elVesselsContainer.innerHTML = '';

    for (const vessel of sim.vessels) {
      const card = document.createElement('div');
      card.className = 'hud-meter-card hud-vessel-mini';
      const band = vessel.getTargetBand();
      const leftPct = (band.min / vessel.capacity) * 100;
      const widthPct = ((band.max - band.min) / vessel.capacity) * 100;

      card.innerHTML = `
        <div class="meter-header">
          <span class="hud-label">${vessel.id}</span>
          <span class="hud-value" data-role="text">0%</span>
        </div>
        <div class="meter-track">
          <div class="meter-target-band" style="left:${leftPct}%;width:${widthPct}%"></div>
          <div class="meter-fill" data-role="fill"></div>
        </div>
      `;
      this.elVesselsContainer.appendChild(card);
      this.vesselCardCache.set(vessel.id, {
        text: card.querySelector('[data-role="text"]'),
        fill: card.querySelector('[data-role="fill"]')
      });
    }
  }

  applySeverityClass(el, severity, prefix = 'status-') {
    el.classList.remove(`${prefix}safe`, `${prefix}warning`, `${prefix}critical`, `${prefix}danger`);
    el.classList.add(`${prefix}${severity}`);
  }

  updateHUD(sim, selectedEntity) {
    if (!sim) return;

    this.ensureVesselMeters(sim);

    this.elLevel.textContent = `${sim.levelNum} / ${TOTAL_LEVELS}`;
    this.elDiff.textContent = sim.definition.difficulty;
    this.elTime.textContent = this.formatTime(sim.timeRemaining);
    const starPreview = this.formatStars(ScoreManager.previewStars(sim));
    this.elScore.textContent = `${sim.score} • ${starPreview}`;
    this.elFlow.textContent = `${sim.totalFlowRate.toFixed(1)}%/s`;

    // Vessels
    for (const vessel of sim.vessels) {
      const refs = this.vesselCardCache.get(vessel.id);
      if (!refs) continue;
      const fillPct = Math.max(0, Math.min(100, (vessel.level / vessel.capacity) * 100));
      const sev = vessel.getSeverity();

      refs.text.textContent =
        vessel.deliveryState === 'irrigated'
          ? 'OK ✓'
          : `${Math.round(vessel.level)}/${vessel.targetLevel}`;
      refs.fill.style.width = `${fillPct}%`;
      this.applySeverityClass(refs.text, sev, 'status-');
      this.applySeverityClass(refs.fill, vessel.isInTargetZone() ? 'safe' : sev, 'fill-');
    }

    // Water pressure
    const pressure = Math.round(sim.waterPressure ?? 30);
    const pSev = pressure >= 82 ? 'danger' : pressure >= 65 ? 'critical' : pressure >= 48 ? 'warning' : 'safe';
    this.elPressure.textContent = `${pressure} kPa`;
    this.applySeverityClass(this.elPressure, pSev, 'status-');

    // Rainfall
    const rain = sim.rainfallIntensity ?? 0.2;
    const rainLabel = rain >= 1.3 ? 'Severe' : rain >= 0.9 ? 'Heavy' : rain >= 0.4 ? 'Moderate' : 'Calm';
    this.elRain.textContent = `${rainLabel} (${Math.round(rain * 100)}%)`;

    // Mirrors
    if (sim.mirrors.length === 0) {
      this.elMirror.textContent = 'None (L1)';
    } else if (selectedEntity && selectedEntity.type === 'mirror') {
      this.elMirror.textContent = `${selectedEntity.id}:${selectedEntity.angle}°`;
    } else {
      this.elMirror.textContent = sim.mirrors.slice(0, 3).map((m) => `${m.id}:${m.angle}°`).join(' ');
    }

    // Gate Status
    const openGates = sim.gates.filter((g) => g.isOpen).map((g) => g.id);
    const jammedGates = sim.gates.filter((g) => g.isBroken()).map((g) => g.id);
    if (jammedGates.length > 0) {
      this.elGates.textContent = `JAM: ${jammedGates.join(',')}`;
      this.applySeverityClass(this.elGates, 'danger', 'status-');
    } else {
      this.elGates.textContent = openGates.length > 0 ? `OPEN: ${openGates.join(',')}` : 'All Shut';
      this.applySeverityClass(this.elGates, 'safe', 'status-');
    }

    // Active Obstacles
    const activeObs = ObstacleManager.getActiveObstacleLabels(sim);
    this.elObstacles.textContent = activeObs.length > 0 ? activeObs.slice(0, 2).join(' • ') : 'Clear';
    this.applySeverityClass(
      this.elObstacles,
      activeObs.length > 0 ? 'critical' : 'safe',
      'status-'
    );

    // Runoff Pressure
    const runoffPct = Math.round(sim.runoffPressure);
    const rSev = runoffPct >= 82 ? 'danger' : runoffPct >= 65 ? 'critical' : runoffPct >= 45 ? 'warning' : 'safe';
    this.runoffText.textContent = `${runoffPct}%`;
    this.runoffFill.style.width = `${runoffPct}%`;
    this.applySeverityClass(this.runoffText, rSev, 'status-');

    // Warning banner
    const criticalVessel = sim.vessels.find(
      (v) => v.isNearOverflow() && v.deliveryState !== 'irrigating'
    );
    const criticalRunoff = sim.runoffPressure >= 80;

    if (criticalVessel) {
      this.overflowBanner.classList.remove('hidden');
      this.overflowBannerText.textContent = `OVERFLOW DANGER — ${criticalVessel.label} at ${Math.round(criticalVessel.level)}/${criticalVessel.capacity}!`;
    } else if (criticalRunoff) {
      this.overflowBanner.classList.remove('hidden');
      this.overflowBannerText.textContent = `MONSOON RUNOFF CRITICAL (${runoffPct}%) — Open Relief Gate or Route to Drain!`;
    } else {
      this.overflowBanner.classList.add('hidden');
    }
  }

  renderStats(container, rows) {
    container.innerHTML = rows
      .map(
        (r) => `
        <div class="stat-box">
          <span>${r.label}</span>
          <strong>${r.value}</strong>
        </div>`
      )
      .join('');
  }

  showLevelComplete(sim, summary, unlockInfo = {}) {
    this.completeStars.textContent = this.formatStars(summary.stars);
    this.completeTitle.textContent = `Level ${sim.levelNum} Complete!`;
    this.completeSubtitle.textContent = sim.definition.completionMessage;

    if (unlockInfo.newlyUnlocked) {
      this.unlockNotice.textContent = `🔓 Level ${unlockInfo.newlyUnlocked} Unlocked!`;
      this.unlockNotice.classList.remove('hidden');
    } else {
      this.unlockNotice.classList.add('hidden');
    }

    this.renderStats(this.completeStats, [
      { label: 'Total Level Score', value: summary.score },
      { label: 'Time + Runoff Bonus', value: `+${summary.timeBonus + summary.runoffBonus}` },
      { label: 'Zero-Overflow & Efficiency', value: `+${summary.zeroOverflowBonus + summary.noLeakBonus + summary.efficiencyBonus}` },
      { label: 'Penalties', value: `-${summary.penalties}` }
    ]);

    document.getElementById('btn-next-level').classList.toggle('hidden', sim.levelNum >= TOTAL_LEVELS);
  }

  showGameOver(sim, reason) {
    this.gameoverReason.textContent = reason;
    this.renderStats(this.gameoverStats, [
      { label: 'Level', value: `Level ${sim.levelNum} (${sim.definition.difficulty})` },
      { label: 'Current Score', value: sim.score },
      { label: 'Time Remaining', value: this.formatTime(sim.timeRemaining) },
      { label: 'Runoff Pressure', value: `${Math.round(sim.runoffPressure)}%` }
    ]);
  }

  showGameComplete(sim, summary, progression) {
    this.finalStars.textContent = this.formatStars(summary.stars);
    this.renderStats(this.finalStats, [
      { label: 'Level 10 Score', value: summary.score },
      { label: 'Campaign Total Best', value: progression.getTotalBestScore() },
      { label: 'Total Stars Earned', value: `${progression.getTotalStars()} / ${TOTAL_LEVELS * 3}` },
      { label: 'Campaign Completion', value: `${progression.getCompletionPercentage()}%` }
    ]);
  }
}
