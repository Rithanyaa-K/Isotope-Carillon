/**
 * Tracks detailed scoring, bonuses, penalties, and 1-3 star performance ratings.
 */
export class ScoreManager {
  static addTimingScore(sim, points, isBullseye) {
    sim.score += points;
    sim.scoreBreakdown.timingPoints += points;
    if (isBullseye) {
      sim.scoreBreakdown.bullseyes += 1;
      sim.scoreBreakdown.accuracyBonus += 150;
    }
  }

  static addMirrorRoutingScore(sim, points = 20) {
    sim.score += points;
    sim.scoreBreakdown.mirrorRoutingBonus += points;
  }

  static addPenalty(sim, amount, reason = 'penalty') {
    sim.score = Math.max(0, sim.score - amount);
    sim.penalties += amount;
    sim.scoreBreakdown.penalties += amount;
    if (reason === 'overflow') {
      sim.scoreBreakdown.overflowCount += 1;
    }
  }

  /**
   * Computes final level bonuses and 1-3 star rating upon irrigating all terraces.
   */
  static finalizeLevelScore(sim) {
    const timeBonus = Math.round(sim.timeRemaining * 10);
    const runoffBonus = Math.round((100 - sim.runoffPressure) * 5);
    const zeroOverflowBonus = sim.scoreBreakdown.overflowCount === 0 ? 250 : 0;
    const noLeakBonus = sim.waterBudget.leaked < 3 ? 150 : 0;
    const efficiencyBonus = sim.waterBudget.spilled < 12 ? 150 : 0;

    const totalBonus = timeBonus + runoffBonus + zeroOverflowBonus + noLeakBonus + efficiencyBonus;
    sim.score += totalBonus;

    sim.scoreBreakdown.timeBonus = timeBonus;
    sim.scoreBreakdown.runoffBonus = runoffBonus;
    sim.scoreBreakdown.zeroOverflowBonus = zeroOverflowBonus;
    sim.scoreBreakdown.noLeakBonus = noLeakBonus;
    sim.scoreBreakdown.efficiencyBonus = efficiencyBonus;

    const stars = this.computeStars(sim);
    return {
      score: sim.score,
      stars,
      timeBonus,
      runoffBonus,
      zeroOverflowBonus,
      noLeakBonus,
      efficiencyBonus,
      penalties: sim.penalties
    };
  }

  static computeStars(sim) {
    if (sim.penalties <= 50 && sim.scoreBreakdown.overflowCount === 0) {
      return 3;
    }
    if (sim.penalties <= 220) {
      return 2;
    }
    return 1;
  }

  static previewStars(sim) {
    return this.computeStars(sim);
  }
}
