// Synthesised sound effects for Taman Senja: small WebAudio bleeps, no audio
// files, created lazily on the first user gesture.

let audioCtx = null;

function context() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

/** Play one short oscillator note: frequency, seconds, waveform, volume. */
function blip(freq, seconds, type = 'sine', volume = 0.12, when = 0) {
  const ctx = context();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ctx.currentTime + when;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

/** A soft falling tone, like water pouring. */
function pourSound() {
  const ctx = context();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.35, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.25;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2400, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.35);
  const gain = ctx.createGain();
  gain.gain.value = 0.5;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
}

export const sounds = {
  plant() { blip(520, 0.12, 'triangle'); blip(780, 0.1, 'triangle', 0.08, 0.07); },
  water() { pourSound(); },
  harvest() { blip(660, 0.1, 'sine'); blip(880, 0.14, 'sine', 0.12, 0.08); },
  sell() { blip(880, 0.08, 'square', 0.06); blip(1174, 0.08, 'square', 0.06, 0.07); blip(1568, 0.12, 'square', 0.06, 0.14); },
  endDay() { blip(392, 0.2, 'sine', 0.1); blip(523, 0.25, 'sine', 0.1, 0.12); },
  error() { blip(160, 0.18, 'sawtooth', 0.07); },
  click() { blip(700, 0.05, 'triangle', 0.06); },
};
