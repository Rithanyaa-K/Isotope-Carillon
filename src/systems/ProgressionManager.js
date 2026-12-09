const STORAGE_KEY = 'clepsydra_progression_v1';

/**
 * Manages sequential level unlocking, star ratings, best scores, and localStorage persistence.
 */
export class ProgressionManager {
  constructor(totalLevels = 10, storage = null) {
    this.totalLevels = totalLevels;
    this.storage = storage ?? this.resolveStorage();
    this.data = this.load();
  }

  resolveStorage() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch {
      return null;
    }
    return null;
  }

  createDefaultData() {
    return {
      unlockedLevel: 1,
      completedLevels: [],
      bestScores: {},
      bestStars: {}
    };
  }

  load() {
    if (!this.storage) return this.createDefaultData();
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return this.createDefaultData();
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: Math.min(this.totalLevels, Math.max(1, Number(parsed.unlockedLevel) || 1)),
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
        bestStars: parsed.bestStars && typeof parsed.bestStars === 'object' ? parsed.bestStars : {}
      };
    } catch {
      return this.createDefaultData();
    }
  }

  save() {
    if (!this.storage) return;
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore quota / privacy mode write errors
    }
  }

  isLevelUnlocked(levelNum) {
    return levelNum >= 1 && levelNum <= this.data.unlockedLevel;
  }

  isLevelCompleted(levelNum) {
    return this.data.completedLevels.includes(levelNum);
  }

  getBestScore(levelNum) {
    return this.data.bestScores[levelNum] || 0;
  }

  getBestStars(levelNum) {
    return this.data.bestStars[levelNum] || 0;
  }

  getTotalStars() {
    let total = 0;
    for (let i = 1; i <= this.totalLevels; i++) {
      total += this.getBestStars(i);
    }
    return total;
  }

  getTotalBestScore() {
    let total = 0;
    for (let i = 1; i <= this.totalLevels; i++) {
      total += this.getBestScore(i);
    }
    return total;
  }

  getCompletionPercentage() {
    return Math.round((this.data.completedLevels.length / this.totalLevels) * 100);
  }

  /**
   * Records a completed level, unlocks the next sequential level, and updates best scores/stars.
   * @returns {{ newlyUnlocked: number | null, isNewBest: boolean }}
   */
  recordLevelWin(levelNum, score, stars) {
    let newlyUnlocked = null;
    if (!this.data.completedLevels.includes(levelNum)) {
      this.data.completedLevels.push(levelNum);
      this.data.completedLevels.sort((a, b) => a - b);
    }

    if (levelNum >= this.data.unlockedLevel && levelNum < this.totalLevels) {
      this.data.unlockedLevel = levelNum + 1;
      newlyUnlocked = levelNum + 1;
    }

    const prevBest = this.data.bestScores[levelNum] || 0;
    const isNewBest = score > prevBest;
    if (isNewBest) {
      this.data.bestScores[levelNum] = score;
    }

    const prevStars = this.data.bestStars[levelNum] || 0;
    if (stars > prevStars) {
      this.data.bestStars[levelNum] = stars;
    }

    this.save();
    return { newlyUnlocked, isNewBest };
  }

  unlockAll() {
    this.data.unlockedLevel = this.totalLevels;
    this.save();
  }

  reset() {
    this.data = this.createDefaultData();
    this.save();
  }
}
