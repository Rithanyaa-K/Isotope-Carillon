import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from './levels.js';
import { ObstacleManager } from './systems/ObstacleManager.js';
import { addCallout } from './water.js';

/**
 * Handles keyboard, mouse, and touch controls on the game canvas.
 */
export class ControlsManager {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;
    this.selectedId = null;
    this.hoverId = null;

    this.onKeyDown = this.onKeyDown.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onPointerDown = this.onPointerDown.bind(this);
    this.onPointerLeave = this.onPointerLeave.bind(this);

    window.addEventListener('keydown', this.onKeyDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerleave', this.onPointerLeave);
  }

  resetSelection(sim) {
    if (!sim || sim.interactables.length === 0) {
      this.selectedId = null;
      this.hoverId = null;
      return;
    }
    // Prefer first gate in Level 1, or first mirror in Level 2
    const preferred = sim.mirrors[0] || sim.gates[0] || sim.interactables[0];
    this.selectedId = preferred.id;
    this.hoverId = null;
  }

  getSelectedEntity(sim) {
    if (!sim) return null;
    return sim.interactables.find((item) => item.id === this.selectedId) || sim.interactables[0] || null;
  }

  cycleSelection(sim, dir = 1) {
    if (!sim || sim.interactables.length === 0) return;
    const list = sim.interactables;
    const idx = Math.max(0, list.findIndex((item) => item.id === this.selectedId));
    const nextIdx = (idx + dir + list.length) % list.length;
    this.selectedId = list[nextIdx].id;
  }

  navigateSpatial(sim, direction) {
    if (!sim || sim.interactables.length === 0) return;
    const current = this.getSelectedEntity(sim);
    if (!current) return;

    const dirVec = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1]
    }[direction];
    if (!dirVec) return;

    let best = null;
    let bestScore = Infinity;

    for (const candidate of sim.interactables) {
      if (candidate.id === current.id) continue;
      const dx = candidate.x - current.x;
      const dy = candidate.y - current.y;
      const dot = dx * dirVec[0] + dy * dirVec[1];
      if (dot <= 12) continue;

      const perp = Math.abs(dx * -dirVec[1] + dy * dirVec[0]);
      const score = dot + perp * 1.8;
      if (score < bestScore) {
        bestScore = score;
        best = candidate;
      }
    }

    if (best) {
      this.selectedId = best.id;
    } else {
      this.cycleSelection(sim, direction === 'ArrowLeft' || direction === 'ArrowUp' ? -1 : 1);
    }
  }

  toLogicalCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT
    };
  }

  findHitEntity(sim, lx, ly) {
    if (!sim) return null;
    // Check interactables in reverse draw order (gates -> siphons -> mirrors)
    for (let i = sim.interactables.length - 1; i >= 0; i--) {
      const entity = sim.interactables[i];
      if (entity.containsPoint(lx, ly)) {
        return entity;
      }
    }
    // Also check vessels (clicking a vessel selects its gate)
    for (const vessel of sim.vessels) {
      if (vessel.containsPoint(lx, ly)) {
        return vessel;
      }
    }
    return null;
  }

