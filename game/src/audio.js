// Tiny sounds, all synthesized with WebAudio: no audio files, no network.
// A click blip, a low wooden clunk for pick-ups, a bright chime for wins.

let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = ac.currentTime + when;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function blip() {
  tone(660, 0.09, 'sine', 0.08);
}

export function clunk() {
  tone(180, 0.14, 'triangle', 0.12);
  tone(90, 0.18, 'sine', 0.1, 0.02);
}

export function chime() {
  tone(523, 0.35, 'sine', 0.09);
  tone(659, 0.35, 'sine', 0.09, 0.12);
  tone(784, 0.5, 'sine', 0.1, 0.24);
}

export function step() {
  tone(140, 0.05, 'triangle', 0.03);
}
