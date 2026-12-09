/**
 * Represents a rotating 45-degree bronze water-deflecting mirror baffle with toggle switch.
 */
export class Mirror {
  constructor(config) {
    this.id = config.id;
    this.label = config.label;
    this.type = 'mirror';
    this.x = config.x;
    this.y = config.y;
    this.radius = config.radius ?? 30;
    this.angle = ((config.initialAngle ?? 45) % 360 + 360) % 360;
    this.targetVisualAngle = this.angle;
    this.visualAngle = this.angle;
    this.switchOffsetX = config.switchOffsetX ?? 0;
    this.switchOffsetY = config.switchOffsetY ?? -42;
    this.incomingDir = config.incomingDir ?? 'down'; // 'down' | 'right' | 'left'
    this.incomingActive = false;
    this.incomingFlow = 0;
    this.routes = config.routes ?? {};

    // Advanced mirror mechanics
    this.cooldownDuration = config.cooldownDuration ?? 0;
    this.cooldownTimer = 0;
    this.malfunctionTimer = 0;
    this.malfunctionWarningTimer = 0;
  }

  isJammed() {
    return this.malfunctionTimer > 0;
  }

  isOnCooldown() {
    return this.cooldownTimer > 0;
  }

  canRotate() {
    return !this.isJammed() && !this.isOnCooldown();
  }

  repairTick(amount = 1.6) {
    if (this.malfunctionTimer <= 0) return false;
    this.malfunctionTimer = Math.max(0, this.malfunctionTimer - amount);
    return true;
  }

  /**
   * Rotates the mirror clockwise by exactly 45 degrees.
   * @returns {number | null} New angle in degrees (0..315), or null if jammed/cooling down.
   */
  rotate45() {
    if (!this.canRotate()) return null;
    this.angle = (this.angle + 45) % 360;
    this.targetVisualAngle += 45;
    if (this.cooldownDuration > 0) {
      this.cooldownTimer = this.cooldownDuration;
    }
    return this.angle;
  }

  /**
   * Computes hydraulic deflection direction for incoming stream orientation.
   * Supports downward ('down'), rightward ('right'), and leftward ('left') streams.
   * @returns {'left' | 'right' | 'down' | 'up' | 'blocked'}
   */
  getDeflection() {
    const norm = this.angle % 180;
    if (this.incomingDir === 'right') {
      if (norm === 45) return 'down';
      if (norm === 135) return 'up';
      if (norm === 0) return 'right';
      return 'blocked';
    }
    if (this.incomingDir === 'left') {
      if (norm === 135) return 'down';
      if (norm === 45) return 'up';
      if (norm === 0) return 'left';
      return 'blocked';
    }
    // Default downward incoming stream
    if (norm === 45) return 'right';
    if (norm === 90) return 'down';
    if (norm === 135) return 'left';
    return 'blocked';
  }

  getRouteLabel() {
    const dir = this.getDeflection();
    return this.routes[dir] ?? dir.toUpperCase();
  }

  update(dt) {
    if (this.cooldownTimer > 0) {
      this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
    }
    if (this.malfunctionWarningTimer > 0) {
      this.malfunctionWarningTimer = Math.max(0, this.malfunctionWarningTimer - dt);
    }
    if (this.malfunctionTimer > 0) {
      this.malfunctionTimer = Math.max(0, this.malfunctionTimer - dt);
    }

    const diff = this.targetVisualAngle - this.visualAngle;
    if (Math.abs(diff) < 0.25) {
      this.visualAngle = this.targetVisualAngle;
    } else {
      this.visualAngle += diff * Math.min(1, dt * 12);
    }
  }

  containsPoint(px, py) {
    const dx = px - this.x;
    const dy = py - this.y;
    if (dx * dx + dy * dy <= (this.radius + 14) * (this.radius + 14)) {
      return true;
    }
    const sx = this.x + this.switchOffsetX;
    const sy = this.y + this.switchOffsetY;
    const sdx = px - sx;
    const sdy = py - sy;
    return sdx * sdx + sdy * sdy <= 22 * 22;
  }
}
