import { useGame } from '../store/gameStore.js';

let ctx = null;
let lastClickTone = 0;

function audio() {
  if (ctx) return ctx;
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (C) ctx = new C();
  } catch (e) { ctx = null; }
  return ctx;
}

export function unlockAudio() {
  const c = audio();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

function tone(freq, dur, type, vol, delay) {
  const st = useGame.getState().settings;
  if (!st.sound || st.volume <= 0) return;
  const c = audio();
  if (!c || c.state !== 'running') return;
  try {
    const t = c.currentTime + (delay || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * st.volume * 0.3), t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  } catch (e) { /* audio is optional */ }
}

export function sfx(kind) {
  if (kind === 'click') {
    const now = Date.now();
    if (now - lastClickTone < 45) return;
    lastClickTone = now;
    tone(520, 0.06, 'triangle', 0.6);
  } else if (kind === 'crit') {
    tone(740, 0.08, 'triangle', 0.8);
    tone(990, 0.12, 'triangle', 0.8, 0.06);
  } else if (kind === 'buy') {
    tone(440, 0.08, 'sine', 0.7);
    tone(660, 0.1, 'sine', 0.7, 0.07);
  } else if (kind === 'reward') {
    tone(523, 0.1, 'sine', 0.8);
    tone(659, 0.1, 'sine', 0.8, 0.09);
    tone(784, 0.18, 'sine', 0.8, 0.18);
  } else if (kind === 'error') {
    tone(180, 0.12, 'square', 0.4);
  }
}

export function haptic(pattern) {
  if (!useGame.getState().settings.haptics) return;
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* optional */ }
}
