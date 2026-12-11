// Composes the soundtrack of the 10-second demo and writes public/music.wav.
// Key of F major, 120 BPM. Fmaj7 (title) -> Dm7 -> Bbmaj7 (combos) -> C sus (charge) -> F (goal fanfare).
// Every hit lines up with src/timeline.json, which the video reads too.
import { readFileSync, writeFileSync } from "node:fs";
import { SR, adsr, bandpass, bus, duck, lowpass, master, midiToHz, mixInto, note, osc, reverb, rng, voice, wav } from "./synth.mjs";

const T = JSON.parse(readFileSync(new URL("../src/timeline.json", import.meta.url), "utf8"));
const LEN = T.duration;
const BEAT = 60 / T.bpm;
const BAR = BEAT * 4;
const C = T.cues;
const noise = rng(7);

const music = bus(LEN), drums = bus(LEN), sfx = bus(LEN), wet = bus(LEN);

// ---- instruments -------------------------------------------------------------------------------------------

/** Warm electric-piano-ish chord tone: two detuned sines with a soft FM bell on top. */
function keys(b, start, len, midi, { gain = 0.12, pan = 0 } = {}) {
  const f = midiToHz(midi);
  voice(b, start, len + 0.6, (t) => {
    const env = adsr(t, len, 0.01, 0.6, 0.45, 0.6);
    const fm = Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 6) * 1.2;
    return env * (osc.sine(f * t + fm / (2 * Math.PI)) * 0.7 + osc.sine(f * 1.003 * t) * 0.3);
  }, { gain, pan });
}

/** Soft pad: three detuned triangles through a low-pass that opens slowly. */
function pad(b, start, len, midi, { gain = 0.05, pan = 0 } = {}) {
  const f = midiToHz(midi), lp = lowpass(800);
  voice(b, start, len + 0.8, (t) => {
    const env = adsr(t, len, 0.4, 0.3, 0.8, 0.8);
    const x = osc.tri(f * t) + osc.tri(f * 1.006 * t + 0.3) + osc.tri(f * 0.994 * t + 0.6);
    return env * lp(x / 3, 500 + 1500 * Math.min(1, t / len));
  }, { gain, pan });
}

/** Chiptune pluck: a narrow pulse with a fast decay. */
function pluck(b, start, midi, { gain = 0.07, pan = 0, len = 0.18, width = 0.25 } = {}) {
  const f = midiToHz(midi), lp = lowpass(3000);
  voice(b, start, len + 0.2, (t) => adsr(t, len, 0.003, 0.12, 0.2, 0.15) * lp(osc.square(f * t, width)), { gain, pan });
}

/** Round bass: a triangle with a little sine sub. */
function bass(b, start, len, midi, { gain = 0.22 } = {}) {
  const f = midiToHz(midi);
  voice(b, start, len + 0.08, (t) => adsr(t, len, 0.005, 0.1, 0.7, 0.06) * (osc.tri(f * t) * 0.7 + osc.sine(f * 0.5 * t) * 0.3), { gain });
}

/** Music-box bell: FM with a long ring. */
function bell(b, start, midi, { gain = 0.09, pan = 0, len = 1.2 } = {}) {
  const f = midiToHz(midi);
  voice(b, start, len, (t) => Math.exp(-t * 3.5) * Math.sin(2 * Math.PI * f * t + 2.2 * Math.exp(-t * 5) * Math.sin(2 * Math.PI * f * 3.5 * t)), { gain, pan });
}

function kick(b, start, gain = 0.55) {
  voice(b, start, 0.35, (t) => {
    const f = 45 + 110 * Math.exp(-t * 35);
    return Math.exp(-t * 9) * Math.sin(2 * Math.PI * (45 * t + (110 / 35) * (1 - Math.exp(-t * 35)))) * (f > 0 ? 1 : 0);
  }, { gain });
}
function snare(b, start, gain = 0.22) {
  const hp = lowpass(900);
  voice(b, start, 0.25, (t) => {
    const n = noise(); const body = Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 30);
    return Math.exp(-t * 18) * (n - hp(n)) * 0.9 + body * 0.5;
  }, { gain });
}
function hat(b, start, gain = 0.05, open = false) {
  const lp = lowpass(7000);
  voice(b, start, open ? 0.3 : 0.06, (t) => { const n = noise(); return Math.exp(-t * (open ? 12 : 60)) * (n - lp(n)); }, { gain, pan: 0.2 });
}
function crash(b, start, gain = 0.12) {
  const lp = lowpass(5000);
  voice(b, start, 2.2, (t) => { const n = noise(); return Math.exp(-t * 2) * (n - lp(n) * 0.6); }, { gain, pan: -0.1 });
}

// ---- sound effects -----------------------------------------------------------------------------------------

/** Referee whistle: two short trills around 2.9 kHz. */
function whistle(b, start) {
  for (const [o, l] of [[0, 0.16], [0.22, 0.32]]) {
    let ph = 0;
    voice(b, start + o, l, (t) => {
      ph += (2900 + 120 * Math.sin(2 * Math.PI * 38 * t)) / SR; // accumulate phase: the pitch trills, it does not sweep
      return adsr(t, l - 0.03, 0.01, 0.02, 0.9, 0.03) * (Math.sin(2 * Math.PI * ph) * 0.8 + noise() * 0.08);
    }, { gain: 0.12 });
  }
}
/** Foot on ball: a short low thump plus a leather slap. */
function boot(b, start, gain = 0.35) {
  const bp = bandpass(1.2);
  voice(b, start, 0.16, (t) => Math.exp(-t * 30) * Math.sin(2 * Math.PI * (120 * t - 300 * t * t)) + Math.exp(-t * 80) * bp(noise(), 1800) * 1.5, { gain });
}
/** Swoosh: noise through a band-pass that sweeps up then down. */
function swoosh(b, start, len = 0.45, gain = 0.18, pan = 0) {
  const bp = bandpass(2.5);
  voice(b, start, len, (t) => {
    const u = t / len;
    return Math.sin(Math.PI * u) ** 2 * bp(noise(), 400 + 3600 * Math.sin(Math.PI * u));
  }, { gain, pan });
}
/** Combo chime: a rising pair of bells, higher for each step of the combo. */
function comboChime(b, start, step) {
  const root = note("C6") + [0, 2, 4, 7][Math.min(step, 3)];
  bell(b, start, root, { gain: 0.11, pan: -0.2 });
  bell(b, start + 0.07, root + 7, { gain: 0.09, pan: 0.2 });
  bell(b, start + 0.14, root + 12, { gain: 0.07, pan: 0 });
}
/** Charge riser: pitched noise and a rising saw, 1.5 s. */
function riser(b, start, len) {
  const bp = bandpass(3), lp = lowpass(2000);
  let ph = 0;
  voice(b, start, len, (t) => {
    const u = t / len;
    ph += 200 * 2 ** (u * 3.5) / SR;
    return u * u * (bp(noise(), 300 + 5000 * u) * 0.8 + lp(osc.saw(ph)) * 0.25);
  }, { gain: 0.2 });
}
/** The special shot: a deep boom and a long airy whoosh. */
function bigShot(b, start) {
  voice(b, start, 0.6, (t) => Math.exp(-t * 7) * Math.sin(2 * Math.PI * (38 * t + (160 / 20) * (1 - Math.exp(-t * 20)))), { gain: 0.6 });
  boot(b, start, 0.45);
  swoosh(b, start + 0.02, 0.7, 0.28, 0.3);
}
/** Ball in the net: a rustle. */
function netHit(b, start) {
  const bp = bandpass(0.8);
  voice(b, start, 0.5, (t) => Math.exp(-t * 7) * bp(noise(), 1200 + 600 * Math.sin(t * 90)), { gain: 0.3 });
}
/** Crowd cheer: many band-passed noise "voices" with slow swells. */
function cheer(b, start, len) {
  const voices = Array.from({ length: 6 }, (_, k) => ({ bp: bandpass(4), f: 500 + k * 230, ph: k * 1.3, pan: (k / 5) * 1.4 - 0.7 }));
  for (const v of voices) {
    voice(b, start, len, (t) => {
      const env = Math.min(1, t / 0.15) * Math.min(1, (len - t) / 0.6);
      const wob = 1 + 0.25 * Math.sin(2 * Math.PI * (3 + v.ph) * t + v.ph);
      return env * v.bp(noise(), v.f * wob) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 0.7 * t + v.ph));
    }, { gain: 0.16, pan: v.pan });
  }
}

// ---- arrangement -------------------------------------------------------------------------------------------

const CHORDS = [
  { at: 0, len: BAR, bass: "F2", tones: ["A3", "C4", "E4", "F4"] },     // Fmaj7  (title)
  { at: BAR, len: BAR, bass: "D2", tones: ["A3", "C4", "D4", "F4"] },   // Dm7    (pass)
  { at: 2 * BAR, len: BAR, bass: "Bb1", tones: ["A3", "D4", "F4", "Bb4"] }, // Bbmaj7 (spin)
  { at: 3 * BAR, len: BAR * 0.75, bass: "C2", tones: ["G3", "C4", "F4", "G4"] }, // Csus4 (charge)
  { at: 4 * BAR, len: BAR, bass: "F2", tones: ["A3", "C4", "F4", "A4"] },   // F      (goal)
];

for (const ch of CHORDS) {
  for (const [k, n] of ch.tones.entries()) {
    keys(music, ch.at + k * 0.012, ch.len * 0.9, note(n), { pan: (k - 1.5) * 0.25 });
    pad(music, ch.at, ch.len, note(n) - 12, { pan: (k - 1.5) * 0.3 });
  }
}

// Title: a music-box line over Fmaj7.
["C6", "A5", "F5", "E5", "F5", "A5"].forEach((n, i) => bell(music, 0.05 + i * BEAT / 2, note(n), { gain: 0.08, pan: i % 2 ? 0.3 : -0.3 }));

// Bass from the whistle on: bouncing eighths.
for (const ch of CHORDS.slice(1)) {
  const root = note(ch.bass);
  const steps = Math.round(ch.len / (BEAT / 2));
  for (let s = 0; s < steps; s++) bass(music, ch.at + s * BEAT / 2, BEAT / 2 * 0.8, root + (s % 2 ? 12 : 0), { gain: ch.bass === "C2" ? 0.18 : 0.22 });
}

// Chip arpeggios through the combos (bars 1-2), up and down the chord.
for (const ch of CHORDS.slice(1, 3)) {
  const tones = ch.tones.map(note).map((m) => m + 12);
  const pattern = [0, 1, 2, 3, 2, 1, 0, 1];
  for (let s = 0; s < 16; s++) pluck(music, ch.at + s * BEAT / 4, tones[pattern[s % 8]], { pan: s % 2 ? 0.35 : -0.35, gain: 0.05 });
}

// Goal fanfare (bar 4): a bright pluck melody.
[["F5", 0], ["A5", 0.25], ["C6", 0.5], ["F6", 0.75], ["E6", 1.25], ["F6", 1.5]].forEach(([n, o]) =>
  pluck(music, C.goal + o, note(n), { gain: 0.09, len: o === 1.5 ? 0.4 : 0.16, width: 0.5 }));

// Drums: in at the first touch, a snare roll through the charge, a break for the shot, full on the goal.
for (let t = C.kick1; t < 3 * BAR - 1e-6; t += BEAT) {
  const beat = Math.round((t / BEAT)) % 4;
  kick(drums, t, beat === 0 || beat === 2 ? 0.5 : 0.3);
  if (beat === 1 || beat === 3) snare(drums, t);
  hat(drums, t + BEAT / 2);
  hat(drums, t, 0.03);
}
for (let k = 0; k < 12; k++) snare(drums, C.chargeStart + k * (BEAT / 4) * (1 - k * 0.025), 0.07 + k * 0.012);
for (let t = C.chargeStart; t < C.shot; t += BEAT) kick(drums, t, 0.35);
crash(drums, C.goal, 0.16);
kick(drums, C.goal, 0.6);
for (let t = C.goal + BEAT; t < LEN - 0.1; t += BEAT) {
  const beat = Math.round(((t - C.goal) / BEAT)) % 4;
  kick(drums, t, 0.45);
  if (beat % 2 === 1) snare(drums, t, 0.2);
  hat(drums, t + BEAT / 2, 0.06, true);
}

// Effects on the cues.
whistle(sfx, C.whistle);
boot(sfx, C.kick1, 0.3);
swoosh(sfx, C.kick1 + 0.03, 0.4, 0.12, -0.4);
comboChime(sfx, C.comboPass, 0);
boot(sfx, C.receive, 0.25);
swoosh(sfx, C.spin, 0.5, 0.2, 0.4);
boot(sfx, C.spin + 0.4, 0.2);
comboChime(sfx, C.comboSpin, 1);
riser(sfx, C.chargeStart, C.shot - C.chargeStart);
comboChime(sfx, C.comboShot, 2);
bigShot(sfx, C.shot);
netHit(sfx, C.net);
cheer(sfx, C.goal, LEN - C.goal);
comboChime(sfx, C.goal + 0.1, 3);

// The music breathes around the big moments: it ducks under the shot and the goal.
duck(music, [C.shot, C.goal], 0.6, 0.5);
duck(music, [C.whistle], 0.4, 0.3);

// Mix: reverb on music and effects, drums mostly dry.
const out = bus(LEN);
mixInto(wet, music, 1);
mixInto(wet, sfx, 0.6);
mixInto(wet, drums, 0.15);
const verb = reverb(wet, { mix: 1, size: 1.1 });
mixInto(out, music, 1);
mixInto(out, drums, 0.9);
mixInto(out, sfx, 1);
for (let i = 0; i < out.L.length; i++) { out.L[i] += (verb.L[i] - wet.L[i]) * 0.35; out.R[i] += (verb.R[i] - wet.R[i]) * 0.35; }

writeFileSync(new URL("../public/music.wav", import.meta.url), wav(master(out)));
console.log(`public/music.wav: ${LEN}s, ${SR} Hz stereo`);
