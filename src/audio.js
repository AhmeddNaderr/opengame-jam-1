// Placeholder sound effects made in code (WebAudio). Real sound is an open question.

let ctx = null;
let master = null;
export const audio = { volume: 0.5, muted: false };

export function unlockAudio() {
  if (ctx) { ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = audio.volume;
  master.connect(ctx.destination);
}

export function setVolume(v) {
  audio.volume = v;
  if (master) master.gain.value = audio.muted ? 0 : v;
}

function tone(freq, dur, { type = 'sine', vol = 0.3, slide = 0, delay = 0 } = {}) {
  if (!ctx || audio.muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur, { vol = 0.2, freq = 1200, q = 0.8, delay = 0 } = {}) {
  if (!ctx || audio.muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  hop: () => tone(520 + Math.random() * 80, 0.07, { type: 'triangle', vol: 0.12, slide: 1.4 }),
  flap: () => noise(0.18, { vol: 0.35, freq: 700 + Math.random() * 300, q: 0.6 }),
  land: () => noise(0.08, { vol: 0.2, freq: 400 }),
  pickup: () => { tone(880, 0.12, { type: 'triangle', vol: 0.2 }); tone(1320, 0.18, { type: 'triangle', vol: 0.18, delay: 0.08 }); },
  deliver: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, { type: 'triangle', vol: 0.2, delay: i * 0.09 })),
  hit: () => { tone(220, 0.3, { type: 'square', vol: 0.12, slide: 0.4 }); noise(0.2, { vol: 0.3, freq: 300 }); },
  smash: () => { noise(0.35, { vol: 0.45, freq: 900, q: 0.4 }); tone(160, 0.2, { type: 'square', vol: 0.08, slide: 0.5 }); },
  warn: () => tone(1200, 0.06, { type: 'square', vol: 0.05 }),
  meow: () => tone(700, 0.35, { type: 'sawtooth', vol: 0.06, slide: 0.55 }),
  tick: () => tone(1500, 0.03, { type: 'square', vol: 0.05 }),
  fail: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, { type: 'triangle', vol: 0.18, delay: i * 0.14 })),
};
