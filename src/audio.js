/**
 * Procedural Web Audio synthesizer for Clepsydra hydraulic and mechanical SFX.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastWarningAt = 0;
    this.lastDripAt = 0;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  playTone(freqStart, freqEnd, duration, type = 'sine', gainPeak = 0.14) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playDrip(pitchBoost = 1) {
    const nowMs = performance.now();
    if (nowMs - this.lastDripAt < 180) return;
    this.lastDripAt = nowMs;
    this.playTone(580 * pitchBoost, 960 * pitchBoost, 0.08, 'sine', 0.045);
  }

  playMirrorRotate() {
    this.playTone(320, 510, 0.09, 'triangle', 0.12);
    setTimeout(() => this.playTone(620, 440, 0.07, 'sine', 0.06), 35);
  }

  playGateToggle(isOpen) {
    if (isOpen) {
      this.playTone(150, 260, 0.14, 'sawtooth', 0.09);
    } else {
      this.playTone(220, 110, 0.12, 'triangle', 0.11);
    }
  }

  playSiphonCycle(multiplier) {
    this.playTone(420 * multiplier, 660 * multiplier, 0.1, 'sine', 0.09);
  }

  playTargetSuccess() {
    this.playTone(523.25, 523.25, 0.14, 'triangle', 0.14);
    setTimeout(() => this.playTone(659.25, 659.25, 0.16, 'triangle', 0.14), 90);
    setTimeout(() => this.playTone(783.99, 1046.5, 0.28, 'sine', 0.16), 180);
  }

  playPenalty() {
    this.playTone(260, 140, 0.22, 'sawtooth', 0.11);
  }

  playWarning() {
    const nowMs = performance.now();
    if (nowMs - this.lastWarningAt < 950) return;
    this.lastWarningAt = nowMs;
    this.playTone(740, 620, 0.15, 'square', 0.06);
  }

  playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, n * 1.01, 0.25, 'triangle', 0.14), idx * 105);
    });
  }

  playGameOver() {
    this.playTone(240, 90, 0.45, 'sawtooth', 0.14);
    setTimeout(() => this.playTone(170, 68, 0.55, 'triangle', 0.14), 160);
  }
}
