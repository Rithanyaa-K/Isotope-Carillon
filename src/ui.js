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
