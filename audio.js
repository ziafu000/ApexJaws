// Procedural Web Audio API Sound Engine for APEX JAWS 3D
// Zero external audio assets — real-time synthesized oceanic acoustics

export class SoundSystem {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.ambientGain = null;
    this.ambientFilter = null;
    this.heartbeatTimer = 0;
    this._noiseBufferCache = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this._buildSharedNoiseBuffer();
    this.startUnderwaterAmbience();
  }

  _buildSharedNoiseBuffer() {
    if (!this.ctx) return;
    const length = this.ctx.sampleRate * 2;
    this._noiseBufferCache = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = this._noiseBufferCache.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(
        this.enabled ? 0.085 : 0,
        this.ctx.currentTime,
        0.15
      );
    }
    return this.enabled;
  }

  startUnderwaterAmbience() {
    if (!this.ctx) return;
    const bufferSize = 3 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.045;
      output[i] = (b0 + b1 + b2) * 0.65;
    }

    const deepNoise = this.ctx.createBufferSource();
    deepNoise.buffer = noiseBuffer;
    deepNoise.loop = true;

    this.ambientFilter = this.ctx.createBiquadFilter();
    this.ambientFilter.type = 'lowpass';
    this.ambientFilter.frequency.value = 155;
    this.ambientFilter.Q.value = 1.15;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = this.enabled ? 0.085 : 0;

    deepNoise.connect(this.ambientFilter);
    this.ambientFilter.connect(this.ambientGain);
    this.ambientGain.connect(this.ctx.destination);
    deepNoise.start(0);
  }

  updateAmbience(depthFactor = 0.3, isAirborne = false, isFrenzy = false) {
    if (!this.ctx || !this.ambientFilter || !this.ambientGain || !this.enabled) return;
    const now = this.ctx.currentTime;
    const targetFreq = isAirborne
      ? 620
      : isFrenzy
      ? 240
      : 210 - depthFactor * 115;
    this.ambientFilter.frequency.setTargetAtTime(targetFreq, now, 0.2);
  }

  playBite(hit = false, isCrit = false) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. Sub-bass jaw snap impact
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = hit ? 'sawtooth' : 'triangle';
    const startFreq = isCrit ? 240 : hit ? 195 : 135;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.19);

    gain.gain.setValueAtTime(hit ? 0.38 : 0.19, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);

    // 2. Visceral crunch & cavitation burst on hit
    if (hit) {
      this._burstNoise(isCrit ? 0.22 : 0.15, isCrit ? 1280 : 960, isCrit ? 0.34 : 0.26, 1.4);
      if (isCrit) {
        const sub = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(92, now + 0.03);
        sub.frequency.exponentialRampToValueAtTime(24, now + 0.28);
        subGain.gain.setValueAtTime(0.32, now + 0.03);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        sub.connect(subGain);
        subGain.connect(this.ctx.destination);
        sub.start(now + 0.03);
        sub.stop(now + 0.31);
      }
    }
  }

  playBoostDash() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    this._burstNoise(0.28, 520, 0.18, 0.8);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(75, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playSkillActivate(speciesKey = 'greatwhite') {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;

    if (speciesKey === 'hammerhead') {
      // Bio-electric EMP discharge
      [880, 1320, 660, 1760].forEach((freq, i) => {
        const t = now + i * 0.045;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(180, t + 0.18);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.2);
      });
      this._burstNoise(0.32, 1650, 0.24, 2.2);
    } else if (speciesKey === 'megalodon') {
      // Deep primordial roar
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(86, now);
      osc.frequency.linearRampToValueAtTime(52, now + 0.35);
      osc.frequency.exponentialRampToValueAtTime(22, now + 0.75);
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.8);
      this._burstNoise(0.65, 280, 0.35, 0.9);
    } else if (speciesKey === 'mecha') {
      // Hydro-jet plasma turbine spool up
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.26);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.52);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.56);
      this._burstNoise(0.45, 1100, 0.25, 1.5);
    } else if (speciesKey === 'goblin') {
      // High-velocity jaw slingshot snap
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.16);
      gain.gain.setValueAtTime(0.34, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
      this._burstNoise(0.18, 1350, 0.28, 1.8);
    } else {
      // Hydrothermal / Phantom / Apex surge
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.22);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.45);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
      this._burstNoise(0.36, 780, 0.25, 1.1);
    }
  }

  playSplash(intensity = 1.0, isExit = true) {
    if (!this.enabled || !this.ctx) return;
    const cutoff = isExit ? 780 * intensity : 460 * intensity;
    this._burstNoise(0.48, cutoff, 0.32 * Math.min(1.35, intensity), 0.75);

    if (!isExit) {
      // Heavy water plunge thud
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(26, now + 0.32);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    }
  }

  playSonar() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Primary ping + distant reef echo
    [
      { delay: 0, amp: 0.18, freqStart: 1420, freqEnd: 960, dur: 0.55 },
      { delay: 0.28, amp: 0.06, freqStart: 1420, freqEnd: 940, dur: 0.45 }
    ].forEach((cfg) => {
      const t = now + cfg.delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(cfg.freqStart, t);
      osc.frequency.exponentialRampToValueAtTime(cfg.freqEnd, t + cfg.dur);

      gain.gain.setValueAtTime(cfg.amp, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + cfg.dur + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + cfg.dur + 0.06);
    });
  }

  playLevelUp() {
    if (!this.enabled || !this.ctx) return;
    const notes = [220.0, 277.18, 329.63, 440.0, 554.37];
    notes.forEach((freq, idx) => {
      const now = this.ctx.currentTime + idx * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    });
  }

  playFrenzyStart() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = [110, 146.83, 220, 293.66];
    freqs.forEach((f, i) => {
      const t = now + i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.25, t + 0.35);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  playExplosion() {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(16, now + 0.68);
    gain.gain.setValueAtTime(0.48, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.74);

    this._burstNoise(0.62, 380, 0.44, 0.7);
  }

  _burstNoise(duration, cutoffFreq, volume, q = 0.9) {
    if (!this.ctx) return;
    if (!this._noiseBufferCache) this._buildSharedNoiseBuffer();

    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this._noiseBufferCache;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(cutoffFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }
}
