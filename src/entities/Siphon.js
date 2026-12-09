export const SIPHON_MODES = [
  { name: 'LOW', multiplier: 0.55, dripInterval: 0.34, color: '#72efdd' },
  { name: 'MED', multiplier: 1.0, dripInterval: 0.2, color: '#00b4d8' },
  { name: 'HIGH', multiplier: 1.55, dripInterval: 0.11, color: '#48cae4' }
];

/**
 * Represents a bamboo-and-brass drip siphon controlling water delivery into a vessel.
 */
export class Siphon {
  constructor(config) {
    this.id = config.id;
    this.label = config.label;
    this.type = 'siphon';
    this.x = config.x;
    this.y = config.y;
    this.radius = config.radius ?? 26;
    this.modeIndex = config.initialModeIndex ?? 1;
    this.vesselId = config.vesselId;
    this.associatedGateId = config.associatedGateId;
    this.incomingFlow = 0;
    this.actualDripRate = 0;
    this.dripTimer = 0;
  }

  get mode() {
    return SIPHON_MODES[this.modeIndex];
  }

  cycleMode() {
    this.modeIndex = (this.modeIndex + 1) % SIPHON_MODES.length;
    return this.mode;
  }

  update(dt, incomingFlow, pressureMultiplier = 1) {
    this.incomingFlow = incomingFlow;
    this.actualDripRate = incomingFlow * this.mode.multiplier * pressureMultiplier;
    this.dripTimer += dt;
  }

  containsPoint(px, py) {
    const dx = px - this.x;
    const dy = py - this.y;
    return dx * dx + dy * dy <= (this.radius + 10) * (this.radius + 10);
  }
}
