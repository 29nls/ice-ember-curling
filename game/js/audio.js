// Generated sound only: granite clacks, brush hiss, slide rumble and chimes,
// all synthesized with WebAudio so the game ships no audio files.
export class RinkAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.slideGain = null;
    this.brushGain = null;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.slideGain = this.noiseLoop(320, 'lowpass');
    this.brushGain = this.noiseLoop(2400, 'bandpass');
  }

  noiseLoop(freq, type) {
    const len = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    return gain;
  }

  setSlide(level) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.slideGain.gain.setTargetAtTime(this.muted ? 0 : level * 0.16, t, 0.08);
  }

  setBrush(level) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.brushGain.gain.setTargetAtTime(this.muted ? 0 : level * 0.22, t, 0.05);
  }

  clack(strength) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    for (const [freq, gain, decay] of [[1900, 0.5, 0.09], [3100, 0.28, 0.05], [720, 0.35, 0.14]]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * (0.94 + Math.random() * 0.12), t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain * strength, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + decay + 0.02);
    }
  }

  chime(notes) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      const t = t0 + i * 0.13;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  click() {
    this.chime([660]);
  }

  // A short rink-side cheer: filtered noise swelling and fading.
  cheer(big = false) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = this.ctx.sampleRate * 1.2;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.linearRampToValueAtTime(1400, t + 0.25);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(big ? 0.2 : 0.11, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
    src.connect(filter).connect(g).connect(this.master);
    src.start(t);
    src.stop(t + 1.2);
  }
}
