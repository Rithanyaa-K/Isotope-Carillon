import { SoundEngine } from './audio.js';
import { ControlsManager } from './controls.js';
import { createLevelSimulation, LOGICAL_HEIGHT, LOGICAL_WIDTH, TOTAL_LEVELS } from './levels.js';
import { handleGateActivation, stepSimulation } from './physics.js';
import { GameRenderer } from './renderer.js';
import { ProgressionManager } from './systems/ProgressionManager.js';
import { ScoreManager } from './systems/ScoreManager.js';
import { UIManager } from './ui.js';
import { addCallout } from './water.js';

export const GAME_STATES = {
  MAIN_MENU: 'MAIN_MENU',
  TUTORIAL: 'TUTORIAL',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  GAME_OVER: 'GAME_OVER',
  GAME_COMPLETE: 'GAME_COMPLETE'
};

/**
 * Main game controller managing loop timing, states, progression, audio, UI, and responsive canvas scaling.
 */
export class TerraceSluiceGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.state = GAME_STATES.MAIN_MENU;
    this.previousState = GAME_STATES.MAIN_MENU;
    this.progression = new ProgressionManager(TOTAL_LEVELS);
    this.selectedStartLevel = Math.min(TOTAL_LEVELS, this.progression.data.unlockedLevel || 1);
    this.currentLevel = this.selectedStartLevel;

    this.sound = new SoundEngine();
    this.renderer = new GameRenderer(canvas);
    this.ui = new UIManager();
    this.controls = new ControlsManager(canvas, this);

    this.sim = createLevelSimulation(1);
    this.lastFrameTime = 0;
    this.rafId = null;

    this.bindUIEvents();
    this.refreshMenu();
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    this.setState(GAME_STATES.MAIN_MENU);
  }

  refreshMenu() {
    this.ui.renderLevelSelect(this.progression, this.selectedStartLevel, (lvlId) => {
      this.selectedStartLevel = lvlId;
      this.ui.updateLevelSelection(lvlId);
    });
  }

  bindUIEvents() {
    document.getElementById('btn-start-game').addEventListener('click', () => {
      this.sound.ensureContext();
      if (!this.progression.isLevelUnlocked(this.selectedStartLevel)) {
        this.selectedStartLevel = this.progression.data.unlockedLevel;
      }
      if (this.selectedStartLevel === 1 && !this.progression.isLevelCompleted(1)) {
        this.previousState = GAME_STATES.MAIN_MENU;
        this.currentLevel = 1;
        this.setState(GAME_STATES.TUTORIAL);
      } else {
        this.startLevel(this.selectedStartLevel);
      }
    });

    document.getElementById('btn-instructions').addEventListener('click', () => {
      this.previousState = GAME_STATES.MAIN_MENU;
      this.setState(GAME_STATES.TUTORIAL);
    });

    document.getElementById('btn-tutorial-play').addEventListener('click', () => {
      this.sound.ensureContext();
      if (this.previousState === GAME_STATES.PAUSED) {
        this.setState(GAME_STATES.PLAYING);
      } else {
        this.startLevel(this.selectedStartLevel);
      }
    });

    document.getElementById('btn-tutorial-back').addEventListener('click', () => {
      this.closeTutorial();
    });

    document.getElementById('btn-hud-help').addEventListener('click', () => {
      if (this.state === GAME_STATES.PLAYING) {
        this.previousState = GAME_STATES.PAUSED;
        this.setState(GAME_STATES.TUTORIAL);
      }
    });

    document.getElementById('btn-hud-mute').addEventListener('click', () => this.toggleMute());
    document.getElementById('btn-menu-mute').addEventListener('click', () => this.toggleMute());

    document.getElementById('btn-hud-restart').addEventListener('click', () => this.restartLevel());
    document.getElementById('btn-hud-pause').addEventListener('click', () => {
      this.setState(this.state === GAME_STATES.PAUSED ? GAME_STATES.PLAYING : GAME_STATES.PAUSED);
    });

    document.getElementById('btn-resume').addEventListener('click', () => this.setState(GAME_STATES.PLAYING));
    document.getElementById('btn-pause-restart').addEventListener('click', () => this.restartLevel());
    document.getElementById('btn-pause-instructions').addEventListener('click', () => {
      this.previousState = GAME_STATES.PAUSED;
      this.setState(GAME_STATES.TUTORIAL);
    });
    document.getElementById('btn-pause-menu').addEventListener('click', () => {
      this.refreshMenu();
      this.setState(GAME_STATES.MAIN_MENU);
    });

    document.getElementById('btn-next-level').addEventListener('click', () => {
      const next = Math.min(TOTAL_LEVELS, this.currentLevel + 1);
      this.startLevel(next);
    });
    document.getElementById('btn-replay-level').addEventListener('click', () => this.restartLevel());
    document.getElementById('btn-complete-menu').addEventListener('click', () => {
      this.refreshMenu();
      this.setState(GAME_STATES.MAIN_MENU);
    });

    document.getElementById('btn-gameover-restart').addEventListener('click', () => this.restartLevel());
    document.getElementById('btn-gameover-menu').addEventListener('click', () => {
      this.refreshMenu();
      this.setState(GAME_STATES.MAIN_MENU);
    });

    document.getElementById('btn-play-again').addEventListener('click', () => {
      this.startLevel(TOTAL_LEVELS);
    });
    document.getElementById('btn-final-menu').addEventListener('click', () => {
      this.refreshMenu();
      this.setState(GAME_STATES.MAIN_MENU);
    });

    // Touch / Mobile quick action buttons
    document.getElementById('btn-touch-prev').addEventListener('click', () => {
      this.controls.cycleSelection(this.sim, -1);
    });
    document.getElementById('btn-touch-next').addEventListener('click', () => {
      this.controls.cycleSelection(this.sim, 1);
    });
    document.getElementById('btn-touch-activate').addEventListener('click', () => {
      const entity = this.controls.getSelectedEntity(this.sim);
      if (entity) this.activateEntity(entity);
    });
  }

  handleResize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const availW = Math.max(320, parent.clientWidth - 12);
    const availH = Math.max(200, parent.clientHeight - 12);
    const aspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;

    let cssW = availW;
    let cssH = cssW / aspect;
    if (cssH > availH) {
      cssH = availH;
      cssW = cssH * aspect;
    }

    this.canvas.style.width = `${Math.floor(cssW)}px`;
    this.canvas.style.height = `${Math.floor(cssH)}px`;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(LOGICAL_WIDTH * dpr);
    this.canvas.height = Math.round(LOGICAL_HEIGHT * dpr);
    this.renderer.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

