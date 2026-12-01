// Original oscillator score and procedural effects. No samples, network or audio files.
export class SynthAudio {
  constructor() { this.context = null; this.muted = false; this.beat = 0; this.nextBeat = 0; this.voices = 0; }
  unlock() {
    if (!this.context) {
      try {
        this.context = new (window.AudioContext || window.webkitAudioContext)();
        this.noise = this.context.createBuffer(1, Math.floor(this.context.sampleRate * 0.4), this.context.sampleRate);
        const samples = this.noise.getChannelData(0); let seed = 0x1729;
        for (let i = 0; i < samples.length; i++) { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; samples[i] = (seed / 2147483648 - 1) * (1 - i / samples.length); }
        this.master = this.context.createGain(); this.master.gain.value = 0.22;
        const compressor = this.context.createDynamicsCompressor();
        compressor.threshold.value = -22; compressor.ratio.value = 5;
        this.master.connect(compressor); compressor.connect(this.context.destination);
      } catch { return; }
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
  }
  toggle() { this.muted = !this.muted; if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.22, this.context.currentTime, 0.04); }
  noiseBurst(depth = 1, length = 0.16) {
    if (!this.context || this.muted || this.voices > 42) return;
    const ctx = this.context, source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = this.noise; source.playbackRate.value = 0.7 + Math.min(depth, 16) * 0.065;
    filter.type = 'bandpass'; filter.frequency.value = 500 + depth * 120; filter.Q.value = 0.8;
    gain.gain.setValueAtTime(0.14, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + length);
    source.connect(filter); filter.connect(gain); gain.connect(this.master); source.start(); source.stop(ctx.currentTime + length);
    this.voices++; source.onended = () => { this.voices--; source.disconnect(); filter.disconnect(); gain.disconnect(); };
  }
  tone(frequency, duration = 0.12, volume = 0.15, type = 'sine', end = frequency, delay = 0) {
    if (!this.context || this.muted || this.voices > 44) return;
    const ctx = this.context, start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator(), envelope = ctx.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(Math.max(25, frequency), start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(25, end), start + duration);
    envelope.gain.setValueAtTime(0, start); envelope.gain.linearRampToValueAtTime(volume, start + 0.006);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope); envelope.connect(this.master); oscillator.start(start); oscillator.stop(start + duration + 0.02);
    this.voices++; oscillator.onended = () => { this.voices--; oscillator.disconnect(); envelope.disconnect(); };
  }
  effect(name, depth = 1) {
    if (name === 'shot') this.tone(880, 0.065, 0.045, 'triangle', 260);
    if (name === 'rail') { this.tone(150, 0.23, 0.23, 'sawtooth', 1800); this.tone(55, 0.24, 0.15); }
    if (name === 'kill') { this.noiseBurst(depth); this.tone(100 + depth * 35, 0.13, 0.12, 'triangle', 45); this.tone(480 + depth * 70, 0.18, 0.05, 'sine', 180); }
    if (name === 'dash') this.tone(90, 0.19, 0.18, 'sawtooth', 900);
    if (name === 'graze') this.tone(1600, 0.06, 0.04, 'sine', 2100);
    if (name === 'hit') { this.tone(170, 0.4, 0.32, 'sawtooth', 30); this.tone(80, 0.45, 0.2, 'square', 35); }
    if (name === 'nova') { this.tone(75, 0.9, 0.4, 'sawtooth', 1800); this.tone(420, 0.75, 0.2, 'sine', 45); }
    if (name === 'wave' || name === 'draft') [0, 4, 7, 12].forEach((note, index) => this.tone(220 * 2 ** (note / 12), 0.3, 0.1, 'triangle', 220 * 2 ** (note / 12), index * 0.07));
    if (name === 'boss') { this.tone(55, 1.3, 0.25, 'sawtooth', 41); [0, 0.3, 0.6].forEach(delay => this.tone(330, 0.22, 0.14, 'triangle', 220, delay)); }
    if (name === 'victory') [0, 7, 12, 16, 19].forEach((note, i) => this.tone(220 * 2 ** (note / 12), 0.7, 0.15, 'triangle', 440, i * 0.12));
    if (name === 'over') [440, 330, 261.63, 164.81, 110].forEach((f, i) => this.tone(f, 0.55, 0.17, 'triangle', f * 0.9, i * 0.14));
  }
  music(dt, intensity = 0, active = true) {
    if (!this.context || !active) return;
    this.nextBeat -= dt;
    if (this.nextBeat > 0) return;
    this.nextBeat += 0.28;
    const sequence = [0, 0, 7, 0, 3, 0, 10, 7, -2, -2, 5, -2, 3, 5, 7, 10];
    const note = sequence[this.beat % sequence.length], f = 55 * 2 ** (note / 12);
    this.tone(f, 0.22, 0.07, 'triangle', f);
    if (this.beat % 2 === 0) this.tone(f * 8, 0.35, 0.018 + intensity * 0.01, 'sine', f * 8);
    if (this.beat % 4 === 0) this.tone(85, 0.1, 0.08, 'sine', 35);
    this.beat++;
  }
}
