/**
 * Represents a graduated Clepsydra measuring vessel feeding a paddy terrace.
 */
export class Vessel {
  constructor(config) {
    this.id = config.id;
    this.label = config.label;
    this.type = 'vessel';
    this.x = config.x;
    this.y = config.y;
    this.width = config.width ?? 102;
    this.height = config.height ?? 176;
    this.capacity = config.capacity ?? 100;
    this.level = config.initialLevel ?? 15;
    this.targetLevel = config.targetLevel ?? 70;
    this.tolerance = config.tolerance ?? 7;
    this.associatedGateId = config.associatedGateId;
    this.terraceIndex = config.terraceIndex ?? 0;
    this.sequenceOrder = config.sequenceOrder ?? null;

    // Obstacle states
    this.leakRate = 0; // units per second
    this.leakActive = false;
    this.totalLeaked = 0;

    // 'filling' | 'irrigating' | 'irrigated' | 'overflowed'
    this.deliveryState = 'filling';
    this.terraceFill = 0;
    this.wavePhase = Math.random() * Math.PI * 2;
    this.feedbackText = '';
    this.feedbackTimer = 0;
    this.fillRate = 0;
  }

  getFillRatio() {
    return this.capacity > 0 ? this.level / this.capacity : 0;
  }

  getTargetBand() {
    return {
      min: Math.max(0, this.targetLevel - this.tolerance),
      max: Math.min(this.capacity, this.targetLevel + this.tolerance)
    };
  }

  isInTargetZone() {
    const band = this.getTargetBand();
    return this.level >= band.min && this.level <= band.max;
  }

  isBelowTargetZone() {
    return this.level < this.getTargetBand().min;
  }

  isAboveTargetZone() {
    return this.level > this.getTargetBand().max;
  }

  isNearOverflow() {
    return this.getFillRatio() >= 0.88;
  }

  /**
   * Returns warning severity color class: 'safe' | 'warning' | 'critical' | 'danger'.
   */
  getSeverity() {
    if (this.deliveryState === 'irrigated' || this.deliveryState === 'irrigating') return 'safe';
    const ratio = this.getFillRatio();
    if (ratio >= 0.92) return 'danger';
    if (ratio >= 0.85 || this.isAboveTargetZone()) return 'critical';
    if (ratio >= 0.78 && !this.isInTargetZone()) return 'warning';
    return 'safe';
  }

  startLeak(rate = 1.8) {
    this.leakActive = true;
    this.leakRate = rate;
  }

  patchLeak() {
    if (!this.leakActive) return false;
    this.leakActive = false;
    this.leakRate = 0;
    this.setFeedback('LEAK PATCHED!', 1.6);
    return true;
  }

  setFeedback(text, duration = 2.0) {
    this.feedbackText = text;
    this.feedbackTimer = duration;
  }

  updateVisuals(dt) {
    this.wavePhase += dt * (2.4 + Math.min(4, this.fillRate * 0.25));
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }
  }

  containsPoint(px, py) {
    const halfW = this.width / 2 + 12;
    const halfH = this.height / 2 + 12;
    return (
      px >= this.x - halfW &&
      px <= this.x + halfW &&
      py >= this.y - halfH &&
      py <= this.y + halfH
    );
  }
}
