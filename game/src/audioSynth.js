// Sound: tiny WebAudio synth, no audio files. Every cue is a short
// oscillator envelope so the game stays silent on disk and loud in play.
// Created lazily on the first user gesture (browser autoplay rules).
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted || !ctx) return;
  const t0 = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function sfxJump() { tone(280, 0.14, 'triangle', 0.1, 620); }
export function sfxLand() { tone(140, 0.08, 'sine', 0.08, 70); }
export function sfxCorn() { tone(880, 0.09, 'square', 0.06, 1320); }
export function sfxFeather() { tone(660, 0.16, 'sine', 0.1, 990); tone(990, 0.2, 'sine', 0.07, 1480); }
export function sfxWhoosh() { tone(900, 0.22, 'sawtooth', 0.05, 220); }
export function sfxHit() { tone(180, 0.25, 'sawtooth', 0.14, 60); }
export function sfxSpotted() { tone(520, 0.1, 'square', 0.09, 780); tone(780, 0.14, 'square', 0.09, 1040); }
export function sfxSizzle() { tone(2400, 0.12, 'sawtooth', 0.03, 1800); }
export function sfxGobble() {
  tone(300, 0.07, 'square', 0.1, 420);
  setTimeout(() => tone(280, 0.07, 'square', 0.1, 400), 90);
  setTimeout(() => tone(260, 0.1, 'square', 0.1, 380), 180);
}
export function sfxEscape() {
  const notes = [523, 659, 784, 1046];
  notes.forEach((n, i) => setTimeout(() => tone(n, 0.22, 'triangle', 0.11), i * 120));
}
export function sfxCaught() {
  const notes = [392, 370, 349, 311];
  notes.forEach((n, i) => setTimeout(() => tone(n, 0.3, 'sawtooth', 0.09), i * 170));
}
