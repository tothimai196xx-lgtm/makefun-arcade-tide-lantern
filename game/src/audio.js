// All sound is synthesised in code with WebAudio: no audio files, no network.
// A soft pentatonic music loop, a bright pluck when a lantern is caught, a
// low thud when a wisp hits, a shimmer when a pulse banishes one.

import { SCALE } from './config.js';

const MUSIC_STEPS = [0, 2, 4, 7, 4, 2, 0, 3, 5, 7, 5, 3, 4, 2, 1, 0];
const MUSIC_INTERVAL = 0.34;

export class LanternAudio {
  constructor() {
    this.context = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.muted = false;
  }

  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return;
    this.context = new Ctor();
  }

  tone(freq, when, length, kind, gain) {
    if (!this.context || this.muted) return;
    const osc = this.context.createOscillator();
    const amp = this.context.createGain();
    osc.type = kind;
    osc.frequency.setValueAtTime(freq, when);
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.exponentialRampToValueAtTime(gain, when + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + length);
    osc.connect(amp);
    amp.connect(this.context.destination);
    osc.start(when);
    osc.stop(when + length + 0.05);
  }

  // One bright pluck, climbing the scale with the chain so a long chain
  // literally sounds higher.
  catchPluck(chain) {
    if (!this.context) return;
    const now = this.context.currentTime;
    const step = Math.min(SCALE.length - 1, 1 + chain);
    this.tone(SCALE[step], now, 0.35, 'sine', 0.22);
    this.tone(SCALE[step] * 2, now, 0.2, 'triangle', 0.08);
  }

  wispHit() {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.tone(110, now, 0.4, 'sawtooth', 0.16);
    this.tone(82, now + 0.05, 0.45, 'sawtooth', 0.12);
  }

  pulseShimmer() {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.tone(880, now, 0.25, 'sine', 0.1);
    this.tone(1318, now + 0.06, 0.3, 'sine', 0.07);
  }

  tideClear() {
    if (!this.context) return;
    const now = this.context.currentTime;
    [0, 4, 7].forEach((step, i) => {
      this.tone(SCALE[step], now + i * 0.12, 0.5, 'triangle', 0.14);
    });
  }

  gameOver(win) {
    if (!this.context) return;
    const now = this.context.currentTime;
    const notes = win ? [0, 2, 4, 7] : [4, 2, 1, 0];
    notes.forEach((step, i) => {
      this.tone(SCALE[step], now + i * 0.22, 0.6, 'triangle', 0.14);
    });
  }

  startMusic() {
    this.ensure();
    if (!this.context || this.musicTimer) return;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.context) return;
      const step = MUSIC_STEPS[this.musicStep % MUSIC_STEPS.length];
      this.musicStep += 1;
      this.tone(SCALE[step] / 2, this.context.currentTime, 0.5, 'sine', 0.05);
    }, MUSIC_INTERVAL * 1000);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
