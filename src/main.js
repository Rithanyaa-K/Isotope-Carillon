import { TerraceSluiceGame } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;
  const game = new TerraceSluiceGame(canvas);
  game.start();

  // Expose read-only debug handle for automated verification if needed
  window.__CLEPSYDRA_GAME__ = game;
});
