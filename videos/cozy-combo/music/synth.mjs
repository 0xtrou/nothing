// A tiny offline synthesizer: every sound in the video is computed here from oscillators, noise and envelopes.
// No MIDI, no samples, no AI. Everything writes into stereo Float32 buses that render.mjs mixes into a WAV.

export const SR = 44100;

/** A stereo bus of `seconds` length. */
export function bus(seconds) {
  const n = Math.ceil(seconds * SR);
  return { L: new Float32Array(n), R: new Float32Array(n) };
}

/** Deterministic noise, so every render is identical. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  };
}

export const midiToHz = (m) => 440 * 2 ** ((m - 69) / 12);
const NAMES = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
/** "F4" -> MIDI note number. */
export function note(name) {
  const m = /^([A-G][b#]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  return 12 * (Number(m[2]) + 1) + NAMES[m[1]];
}

/** Attack / decay / sustain / release envelope, value at time t (s) for a note held `hold` seconds. */
export function adsr(t, hold, a, d, s, r) {
  const held = (u) => (u < a ? u / a : u < a + d ? 1 - (1 - s) * ((u - a) / d) : s);
  if (t < 0) return 0;
  if (t < hold) return held(t);
  const rt = t - hold;
  return rt < r ? held(hold) * (1 - rt / r) : 0;
}

const TAU = Math.PI * 2;
export const osc = {
  sine: (p) => Math.sin(TAU * p),
  tri: (p) => 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5),
  saw: (p) => 2 * (p % 1) - 1,
  square: (p, w = 0.5) => ((p % 1) < w ? 1 : -1),
};

/** Writes one voice into a bus. `fn(t, i)` returns the mono sample at time t since the start. */
export function voice(b, start, length, fn, { gain = 1, pan = 0 } = {}) {
  const i0 = Math.max(0, Math.floor(start * SR));
  const i1 = Math.min(b.L.length, Math.floor((start + length) * SR));
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4);
  const gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = i0; i < i1; i++) {
    const v = fn(i / SR - start, i - i0);
    b.L[i] += v * gl;
    b.R[i] += v * gr;
  }
}

/** One-pole low-pass state, for warm tones. */
export function lowpass(cutoffHz) {
  const a = 1 - Math.exp(-TAU * cutoffHz / SR);
  let y = 0;
  return (x, cutoff) => {
    const k = cutoff ? 1 - Math.exp(-TAU * cutoff / SR) : a;
    y += k * (x - y);
    return y;
  };
}

/** RBJ biquad band-pass (constant skirt gain), with a settable centre for sweeps. */
export function bandpass(q = 1) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x, f) => {
    const w = TAU * f / SR, alpha = Math.sin(w) / (2 * q), cs = Math.cos(w);
    const a0 = 1 + alpha;
    const y = ((alpha) * x + 0 * x1 - alpha * x2 - (-2 * cs) * y1 - (1 - alpha) * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
}

/** A small Schroeder reverb (4 combs, 2 all-passes per side), applied as a send. */
export function reverb(src, { mix = 0.25, size = 1 } = {}) {
  const out = { L: new Float32Array(src.L.length), R: new Float32Array(src.R.length) };
  const combs = [1116, 1188, 1277, 1356].map((n) => Math.floor(n * size));
  const aps = [556, 441];
  for (const [ch, spread] of [["L", 0], ["R", 23]]) {
    const x = src[ch], y = out[ch];
    const bufs = combs.map((n) => ({ d: new Float32Array(n + spread), i: 0, f: 0 }));
    const apb = aps.map((n) => ({ d: new Float32Array(n + spread), i: 0 }));
    for (let i = 0; i < x.length; i++) {
      let s = 0;
      for (const c of bufs) {
        const o = c.d[c.i];
        c.f = o * 0.8 + c.f * 0.2;
        c.d[c.i] = x[i] * 0.015 + c.f * 0.82;
        c.i = (c.i + 1) % c.d.length;
        s += o;
      }
      for (const a of apb) {
        const o = a.d[a.i];
        a.d[a.i] = s + o * 0.5;
        s = o - s * 0.5;
        a.i = (a.i + 1) % a.d.length;
      }
      y[i] = s;
    }
  }
  for (let i = 0; i < src.L.length; i++) {
    out.L[i] = src.L[i] + out.L[i] * mix;
    out.R[i] = src.R[i] + out.R[i] * mix;
  }
  return out;
}

/** Adds `src` into `dst` with a gain. */
export function mixInto(dst, src, gain = 1) {
  for (let i = 0; i < dst.L.length; i++) { dst.L[i] += src.L[i] * gain; dst.R[i] += src.R[i] * gain; }
}

/** Ducks a bus under a trigger list (sidechain feel): gain dips at each time and recovers over `release` s. */
export function duck(b, times, depth = 0.5, release = 0.25) {
  for (const t of times) {
    const i0 = Math.floor(t * SR), n = Math.floor(release * SR);
    for (let k = 0; k < n && i0 + k < b.L.length; k++) {
      const g = 1 - depth * (1 - k / n) ** 2;
      b.L[i0 + k] *= g; b.R[i0 + k] *= g;
    }
  }
}

/** Soft limiter, then normalise the peak to `ceiling`. */
export function master(b, ceiling = 0.89) {
  const sat = (x) => Math.tanh(x * 1.2) / Math.tanh(1.2);
  let peak = 0;
  for (let i = 0; i < b.L.length; i++) {
    b.L[i] = sat(b.L[i]); b.R[i] = sat(b.R[i]);
    peak = Math.max(peak, Math.abs(b.L[i]), Math.abs(b.R[i]));
  }
  const g = peak > 0 ? ceiling / peak : 1;
  for (let i = 0; i < b.L.length; i++) { b.L[i] *= g; b.R[i] *= g; }
  // 20 ms fades so the file never clicks.
  const f = Math.floor(0.02 * SR);
  for (let k = 0; k < f; k++) {
    const g2 = k / f;
    b.L[k] *= g2; b.R[k] *= g2;
    b.L[b.L.length - 1 - k] *= g2; b.R[b.R.length - 1 - k] *= g2;
  }
  return b;
}

/** 16-bit PCM stereo WAV. */
export function wav(b) {
  const n = b.L.length, data = n * 4;
  const buf = Buffer.alloc(44 + data);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + data, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(data, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b.L[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, b.R[i])) * 32767), 46 + i * 4);
  }
  return buf;
}
