// Tiny synthesized sound effects (Web Audio). No audio files, nothing to license or download.
let ctx = null;
let master = null;
let on = true;
try {
  on = localStorage.getItem('omda_sound') !== '0';
} catch {
  /* storage blocked: stay on */
}
let lastTap = 0;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

// One note: a short oscillator with an attack/decay envelope.
function tone(freq, start, dur, { type = 'sine', gain = 0.3, slideTo = 0 } = {}) {
  const t0 = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(master);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

const SOUNDS = {
  // Tap on the mayor: tiny coin tick, a little different every time.
  tap: () => tone(700 + Math.random() * 300, 0, 0.07, { type: 'triangle', gain: 0.18, slideTo: 1200 }),
  click: () => tone(520, 0, 0.05, { type: 'square', gain: 0.07 }),
  buy: () => {
    tone(523, 0, 0.1, { type: 'triangle' });
    tone(784, 0.08, 0.16, { type: 'triangle' });
  },
  upgrade: () => {
    tone(440, 0, 0.09, { type: 'square', gain: 0.12 });
    tone(660, 0.07, 0.09, { type: 'square', gain: 0.12 });
    tone(880, 0.14, 0.18, { type: 'square', gain: 0.12 });
  },
  coins: () => {
    [1318, 1568, 1976, 2349].forEach((f, i) => tone(f, i * 0.06, 0.12, { type: 'sine', gain: 0.22 }));
  },
  jackpot: () => {
    [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.07, 0.22, { type: 'triangle', gain: 0.28 }));
    tone(2093, 0.45, 0.5, { type: 'sine', gain: 0.2 });
  },
  levelup: () => {
    [392, 392, 392, 523].forEach((f, i) => tone(f, i * 0.16, i === 3 ? 0.6 : 0.14, { type: 'sawtooth', gain: 0.14 }));
    tone(784, 0.64, 0.7, { type: 'triangle', gain: 0.25 });
  },
  error: () => tone(220, 0, 0.22, { type: 'sawtooth', gain: 0.12, slideTo: 140 }),
  dodge: () => tone(600, 0, 0.18, { type: 'sine', gain: 0.18, slideTo: 250 }),
  toast: () => tone(880, 0, 0.09, { type: 'sine', gain: 0.1 }),
};

export function play(name) {
  if (!on) return;
  if (name === 'tap') {
    const now = performance.now();
    if (now - lastTap < 60) return; // fast tapping: don't pile up sounds
    lastTap = now;
  }
  if (!ensure()) return;
  try {
    SOUNDS[name]?.();
  } catch {
    /* audio is optional */
  }
}
export const isOn = () => on;
export function setOn(v) {
  on = v;
  try {
    localStorage.setItem('omda_sound', v ? '1' : '0');
  } catch {
    /* ignore */
  }
  if (v) play('click');
}
// Browsers only allow sound after a touch: wake the audio engine on the first one.
window.addEventListener('pointerdown', () => ensure(), { once: true });
