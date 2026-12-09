/**
 * Provides progressive difficulty parameters across all 10 levels.
 */
export const DIFFICULTY_PROFILES = {
  1: { level: 1, rating: 'Easy', flowScale: 1.0, runoffScale: 1.0, capacity: 100, tolerance: 7, mirrorCooldown: 0, timeLimit: 120 },
  2: { level: 2, rating: 'Medium', flowScale: 1.0, runoffScale: 1.0, capacity: 100, tolerance: 5, mirrorCooldown: 0, timeLimit: 90 },
  3: { level: 3, rating: 'Medium-Hard', flowScale: 1.1, runoffScale: 1.15, capacity: 95, tolerance: 5, mirrorCooldown: 0.25, timeLimit: 95 },
  4: { level: 4, rating: 'Hard', flowScale: 1.2, runoffScale: 1.35, capacity: 88, tolerance: 5, mirrorCooldown: 0.4, timeLimit: 90 },
  5: { level: 5, rating: 'Hard', flowScale: 1.25, runoffScale: 1.4, capacity: 88, tolerance: 4.5, mirrorCooldown: 0.45, timeLimit: 98 },
  6: { level: 6, rating: 'Very Hard', flowScale: 1.32, runoffScale: 1.5, capacity: 86, tolerance: 4, mirrorCooldown: 0.5, timeLimit: 100 },
  7: { level: 7, rating: 'Very Hard', flowScale: 1.38, runoffScale: 1.65, capacity: 84, tolerance: 4, mirrorCooldown: 0.55, timeLimit: 95 },
  8: { level: 8, rating: 'Extreme', flowScale: 1.45, runoffScale: 1.75, capacity: 82, tolerance: 3.5, mirrorCooldown: 0.6, timeLimit: 108 },
  9: { level: 9, rating: 'Extreme', flowScale: 1.52, runoffScale: 1.85, capacity: 80, tolerance: 3.5, mirrorCooldown: 0.65, timeLimit: 118 },
  10: { level: 10, rating: 'Legendary', flowScale: 1.6, runoffScale: 2.0, capacity: 78, tolerance: 3, mirrorCooldown: 0.7, timeLimit: 128 }
};

export class DifficultyManager {
  static getProfile(levelNum) {
    return DIFFICULTY_PROFILES[levelNum] || DIFFICULTY_PROFILES[1];
  }

  static getDifficultyScore(levelNum) {
    const p = this.getProfile(levelNum);
    return Number((p.flowScale * 2 + p.runoffScale * 2 + (100 - p.capacity) * 0.1 + (8 - p.tolerance) * 0.5 + p.mirrorCooldown * 2).toFixed(2));
  }
}
