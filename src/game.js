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

  toggleMute() {
    const muted = this.sound.toggleMute();
    this.ui.updateMuteState(muted);
  }

  setState(nextState) {
    this.state = nextState;
    this.ui.setScreen(nextState);
    if (nextState === GAME_STATES.PLAYING) {
      this.canvas.focus();
    }
  }

  closeTutorial() {
    if (this.previousState === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PAUSED);
    } else {
      this.refreshMenu();
      this.setState(GAME_STATES.MAIN_MENU);
    }
  }

  startLevel(levelNum) {
    this.currentLevel = levelNum;
    this.selectedStartLevel = levelNum;
    this.sim = createLevelSimulation(levelNum);
    this.controls.resetSelection(this.sim);
    this.setState(GAME_STATES.PLAYING);
    this.ui.updateHUD(this.sim, this.controls.getSelectedEntity(this.sim));
  }

  restartLevel() {
    this.startLevel(this.currentLevel);
  }

  activateEntity(entity) {
    if (!entity || this.state !== GAME_STATES.PLAYING) return;
    this.sound.ensureContext();

    if (entity.type === 'mirror') {
      if (entity.isJammed()) {
        entity.repairTick(1.8);
        this.sound.playSiphonCycle(0.9);
        addCallout(
          this.sim,
          entity.x,
          entity.y - 46,
          entity.isJammed() ? `Freeing ${entity.id}...` : `${entity.id} Freed!`,
          entity.isJammed() ? '#ffd166' : '#6ee7b7'
        );
        return;
      }
      if (entity.isOnCooldown()) {
        addCallout(this.sim, entity.x, entity.y - 46, `${entity.id} Cooling...`, '#b5c7bd');
        return;
      }
      const newAngle = entity.rotate45();
      if (newAngle !== null) {
        this.sound.playMirrorRotate();
        if (entity.getDeflection() !== 'blocked') {
          ScoreManager.addMirrorRoutingScore(this.sim, 15);
        }
        addCallout(
          this.sim,
          entity.x,
          entity.y - 46,
          `${entity.id}: ${newAngle}° (${entity.getRouteLabel()})`,
          '#ffd166'
        );
      }
      return;
    }

    if (entity.type === 'siphon') {
      const mode = entity.cycleMode();
      this.sound.playSiphonCycle(mode.multiplier);
      addCallout(this.sim, entity.x, entity.y - 48, `${entity.id}: ${mode.name}`, mode.color);
      return;
    }

    if (entity.type === 'gate') {
      handleGateActivation(this.sim, entity, {
        onGateToggle: ({ isOpen }) => this.sound.playGateToggle(isOpen),
        onTargetSuccess: () => this.sound.playTargetSuccess(),
        onTimingPenalty: () => this.sound.playPenalty()
      });
    }
  }

  activateSelectedGate() {
    const selected = this.controls.getSelectedEntity(this.sim);
    let gate = null;

    if (selected && selected.type === 'gate') {
      gate = selected;
    } else if (selected && selected.associatedGateId) {
      gate = this.sim.gates.find((g) => g.id === selected.associatedGateId);
    } else {
      gate = this.sim.gates[0];
    }

    if (gate) {
      this.controls.selectedId = gate.id;
      this.activateEntity(gate);
    }
  }

  activateSelectedMirror() {
    if (this.sim.mirrors.length === 0) {
      addCallout(this.sim, 640, 120, 'Mirrors unlock in Level 2!', '#ffd166');
      return;
    }
    const selected = this.controls.getSelectedEntity(this.sim);
    const mirror = selected && selected.type === 'mirror' ? selected : this.sim.mirrors[0];
    if (mirror) {
      this.controls.selectedId = mirror.id;
      this.activateEntity(mirror);
    }
  }

  start() {
    this.lastFrameTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;

      if (this.state === GAME_STATES.PLAYING) {
        stepSimulation(this.sim, dt, {
          onTerraceIrrigated: () => this.sound.playTargetSuccess(),
          onWarningTick: () => this.sound.playWarning(),
          onOverflow: () => this.sound.playGameOver(),
          onLevelComplete: (summary) => {
            const unlockInfo = this.progression.recordLevelWin(
              this.currentLevel,
              summary.score,
              summary.stars
            );
            this.selectedStartLevel = unlockInfo.newlyUnlocked || this.currentLevel;
            this.sound.playLevelComplete();

            if (this.currentLevel >= TOTAL_LEVELS) {
              this.ui.showGameComplete(this.sim, summary, this.progression);
              this.setState(GAME_STATES.GAME_COMPLETE);
            } else {
              this.ui.showLevelComplete(this.sim, summary, unlockInfo);
              this.setState(GAME_STATES.LEVEL_COMPLETE);
            }
          },
          onGameOver: ({ reason }) => {
            this.sound.playGameOver();
            this.ui.showGameOver(this.sim, reason);
            this.setState(GAME_STATES.GAME_OVER);
          }
        });
      }

      const selected = this.controls.getSelectedEntity(this.sim);
      this.renderer.render(this.sim, {
        selectedId: this.controls.selectedId,
        hoverId: this.controls.hoverId
      });

      if (this.state === GAME_STATES.PLAYING) {
        this.ui.updateHUD(this.sim, selected);
      }

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }
}
