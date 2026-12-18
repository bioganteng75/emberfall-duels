// Procedural WebAudio: plucks, thumps and chimes synthesised on the fly.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    const a = ac();
    const t = a.currentTime + delay;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* audio is decoration; never break the duel */ }
}

function noise(dur, vol = 0.12, delay = 0) {
  if (muted) return;
  try {
    const a = ac();
    const t = a.currentTime + delay;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource();
    src.buffer = buf;
    const gain = a.createGain();
    gain.gain.value = vol;
    const filter = a.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    src.connect(filter).connect(gain).connect(a.destination);
    src.start(t);
  } catch { /* ignore */ }
}

export const sfx = {
  draw: () => tone(620, 0.09, 'triangle', 0.07, 880),
  play: () => { tone(392, 0.16, 'triangle', 0.14); tone(587, 0.2, 'triangle', 0.12, null, 0.07); },
  spell: () => { tone(880, 0.3, 'sine', 0.13, 1760); tone(1320, 0.26, 'sine', 0.08, null, 0.09); },
  attack: () => { noise(0.16, 0.16); tone(160, 0.18, 'square', 0.07, 70); },
  hurt: () => tone(220, 0.22, 'sawtooth', 0.09, 110),
  heal: () => { tone(523, 0.22, 'sine', 0.11); tone(784, 0.3, 'sine', 0.11, null, 0.1); },
  death: () => { noise(0.3, 0.13); tone(340, 0.4, 'triangle', 0.11, 60); },
  turn: () => tone(494, 0.14, 'triangle', 0.09),
  error: () => tone(185, 0.16, 'square', 0.06),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.42, 'triangle', 0.14, null, i * 0.14)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.46, 'triangle', 0.12, null, i * 0.17)),
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
