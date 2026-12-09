/**
 * Represents a wooden and iron sluice gate controlling water discharge.
 */
export class Gate {
  constructor(config) {
    this.id = config.id;
    this.label = config.label;
    this.type = 'gate';
    this.kind = config.kind ?? 'terrace'; // 'terrace' | 'relief'
    this.x = config.x;
    this.y = config.y;
    this.width = config.width ?? 48;
    this.height = config.height ?? 68;
    this.vesselId = config.vesselId ?? null;
    this.direction = config.direction ?? 'right';
    this.isOpen = Boolean(config.initialOpen);
    this.openProgress = this.isOpen ? 1 : 0;

    // Advanced constraints & obstacles
    this.sequenceOrder = config.sequenceOrder ?? null;
    this.maxActivations = config.maxActivations ?? Infinity;
    this.activationsUsed = 0;
    this.brokenTimer = 0;
    this.brokenWarningTimer = 0;
  }

  getRemainingActivations() {
    if (!Number.isFinite(this.maxActivations)) return Infinity;
    return Math.max(0, this.maxActivations - this.activationsUsed);
  }

  isBroken() {
    return this.brokenTimer > 0;
  }

  isExhausted() {
    return Number.isFinite(this.maxActivations) && this.activationsUsed >= this.maxActivations;
  }

  toggle() {
    if (this.isBroken() || (!this.isOpen && this.isExhausted())) return this.isOpen;
    this.isOpen = !this.isOpen;
    if (Number.isFinite(this.maxActivations) && this.isOpen) {
      this.activationsUsed += 1;
    }
    return this.isOpen;
  }

  setOpen(open) {
    this.isOpen = open;
  }

  repairTick(amount = 1.6) {
    if (this.brokenTimer <= 0) return false;
    this.brokenTimer = Math.max(0, this.brokenTimer - amount);
    return true;
  }

  update(dt) {
    if (this.brokenWarningTimer > 0) {
      this.brokenWarningTimer = Math.max(0, this.brokenWarningTimer - dt);
    }
    if (this.brokenTimer > 0) {
      this.brokenTimer = Math.max(0, this.brokenTimer - dt);
    }

    const target = this.isOpen ? 1 : 0;
    const speed = 7.5;
    if (Math.abs(this.openProgress - target) < 0.01) {
      this.openProgress = target;
    } else {
      this.openProgress += (target - this.openProgress) * Math.min(1, dt * speed);
    }
  }

  containsPoint(px, py) {
    const halfW = this.width / 2 + 14;
    const halfH = this.height / 2 + 14;
    return (
      px >= this.x - halfW &&
      px <= this.x + halfW &&
      py >= this.y - halfH &&
      py <= this.y + halfH
    );
  }
}
