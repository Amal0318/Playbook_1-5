/**
 * sounds.js — Web Audio API sound effects (no external files needed)
 * All sounds are synthesized on the fly using the AudioContext API.
 */

let _ctx = null;

/** Lazy-create a shared AudioContext (browsers require user gesture first) */
const getCtx = () => {
  if (!_ctx) {
    _ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume if suspended (autoplay policy)
  if (_ctx.state === 'suspended') _ctx.resume();
  return _ctx;
};

/**
 * playClick — Short pop/ping on any click.
 * A quick frequency sweep from 400 Hz → 700 Hz over 0.08 s.
 */
export const playClick = () => {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.12);
  } catch (_) {
    // Silently ignore if AudioContext is unavailable
  }
};

/**
 * playSave — Cheerful ascending chime (C4 → E4 → G4 → C5) fanfare on save.
 * Each note lasts ~0.14 s with a short gap; total ~0.65 s.
 */
export const playSave = () => {
  try {
    const ctx = getCtx();
    // Frequencies: C4, E4, G4, C5
    const notes = [261.63, 329.63, 392.0, 523.25];
    const noteDuration = 0.14;
    const gap = 0.02;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'triangle';
      osc.frequency.value = freq;

      const start = ctx.currentTime + i * (noteDuration + gap);
      const end = start + noteDuration;

      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.22, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, end);

      osc.start(start);
      osc.stop(end + 0.05);
    });
  } catch (_) {
    // Silently ignore
  }
};

/**
 * playWhoosh — Soft swoosh for page transitions.
 * A noise-like tone that sweeps from high → low over 0.3 s.
 */
export const playWhoosh = () => {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.35);
  } catch (_) {
    // Silently ignore
  }
};
