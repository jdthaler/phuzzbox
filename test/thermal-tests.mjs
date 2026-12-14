// thermal-tests.mjs — the Thermal Ring against physics written here, independently of the C++
// (test/thermal-circuit.mjs): a struck ring's thermal spectrum on the circle and on the Ising model,
// from their states enumerated afresh; the pitch tracker against tones and the test bass; then the
// engine: the energy a pluck leaves, the ring's size, its lines in the output, its loudness, its
// cooling, a slide; each hint, and hygiene.

import { check, done, CI } from './harness.mjs';
import { loadPedal, loadBass } from '../tools/engine.mjs';
import { scratch } from '../shared/wasm.js';
import { defaults } from '../shared/params.js';
import { peak, rms, sine } from '../tools/audio-util.mjs';
import { circleStates, isingStates, thermal } from './thermal-circuit.mjs';
import { riff } from '../tools/loudness.mjs';

const { PEDAL, Effect } = await loadPedal('thermal');
const x = Effect.exports;
const fs = 48000;
const D = { ...defaults(PEDAL.groups), level: 0 };
const W = (over) => ({ ...D, ...over });
const wet = (over) => W({ dry: 0, mix: 1, ...over });
const N = Effect.native(D).length;
const rel = (a, b) => Math.abs(a / b - 1);
const PHI = (1 + Math.sqrt(5)) / 2;

// a ring's thermal spectrum from the C++ (as the engine plays it)
function linesOf(P, f, eps, K = 96) {
  const v = Effect.native(P), s = scratch(x), a = s.f64(N + 3);
  a.set(v); a[N] = f; a[N + 1] = eps; a[N + 2] = K;
  x.thermal_lines(s.at);
  const h = Array.from(s.f64(7)), n = h[6], o = s.f64(7 + 5 * n), lines = [];
  for (let i = 0; i < n; i++) { const q = o.slice(7 + 5 * i, 12 + 5 * i); lines.push({ key: q[0], f: q[1], a: q[2], c: q[3], s: q[4] }); }
  return { gap: h[0], c: h[1], beta: h[2], kT: h[3], mean: h[4], Z: h[5], lines };
}
function state(e) {
  const s = scratch(x); s.f64(1)[0] = x.px_effect(e.h); x.thermal_state(s.at);
  const o = s.f64(12);
  return { f0: o[0], f: o[1], eps: o[2], kT: o[3], T: o[4], beta: o[5], lines: o[6], env: o[7], on: o[8], strikes: o[9], last: o[10], newest: o[11] };
}
// run P over input in blocks, reading the engine's state after each if asked
function run(P, input, { every } = {}) {
  const e = new Effect(fs); e.setParams(P);
  const L = new Float32Array(input.length), R = new Float32Array(input.length), trace = [];
  let ok = true;
  for (let at = 0; at < input.length; at += 128) {
    const m = Math.min(128, input.length - at);
    ok = e.process(input.subarray(at, at + m), L.subarray(at, at + m), R.subarray(at, at + m)) && ok;
    if (every && (at / 128) % every === 0) trace.push({ t: (at + m) / fs, ...state(e) });
  }
  const st = state(e), tail = e.tail(), latency = e.latency();
  e.destroy();
  return { L, R, ok, st, trace, tail, latency };
}
// a pluck: silence, then a sine of peak A at f that falls by e in tau (seconds), for secs
function pluck(f, A, secs, { at = 0.1, tau = 20, glideTo = 0, glideAt = 0 } = {}) {
  const x2 = new Float32Array(Math.round(secs * fs));
  let ph = 0;
  for (let i = 0; i < x2.length; i++) {
    const t = i / fs;
    if (t < at) continue;
    const fi = glideTo && t > glideAt ? f * Math.pow(glideTo / f, Math.min(1, (t - glideAt) / 0.3)) : f;
    ph += (2 * Math.PI * fi) / fs;
    x2[i] = A * Math.exp(-(t - at) / tau) * Math.sin(ph);
  }
  return x2;
}
// y's complex amplitude at f over [t0, t1]
function phasor(y, f, t0, t1) {
  let re = 0, im = 0; const i0 = Math.round(t0 * fs), i1 = Math.round(t1 * fs);
  for (let i = i0; i < i1; i++) { const ph = (2 * Math.PI * f * i) / fs; re += y[i] * Math.cos(ph); im -= y[i] * Math.sin(ph); }
  return Math.hypot((2 * re) / (i1 - i0), (2 * im) / (i1 - i0));
}
const near = (lines, f) => lines.find((l) => Math.abs(l.f - f) < 1e-6 * f);

// 1. the struck ring's spectrum against the states enumerated here
{
  const cases = [['the circle at R = φ', W({ radius: PHI, angle: 60 }), circleStates(PHI, 64), 1 / (2 * PHI * PHI)],
    ['the Ising model', W({ theory: 'minimal', m: 3, angle: 60 }), isingStates(64), 1 / 8]];
  for (const [what, P, states, gap] of cases) {
    for (const eps of [0.2, 3, 30]) {
      const E = linesOf(P, 41.2, eps), T = thermal(states, gap, eps, Math.PI / 3);
      const top = [...E.lines].sort((a, b) => b.a - a.a).slice(0, 12), ref = top[0], tref = T.lines.find((u) => Math.abs(u.f * 41.2 - ref.f) < 1e-6 * ref.f);
      let worst = 0, wc = 0, missing = 0;
      for (const l of top) {
        const t = T.lines.find((u) => Math.abs(u.f * 41.2 - l.f) < 1e-6 * l.f);
        if (!t) { missing++; continue; }
        worst = Math.max(worst, Math.abs(l.a / ref.a / (t.a / tref.a) - 1));
        wc = Math.max(wc, Math.abs(l.c - t.cpsi));
      }
      check(rel(E.beta, T.beta) < 1e-6 && missing === 0 && worst < 1e-5 && wc < 1e-9,
        `${what}, ${eps} quanta: β from ⟨Δ⟩ = E × Δ_gap, every loud line at a state's Δ over the gap's, as loud as the energy its states hold (Δ n e^(−βΔ)), and turned at the right pickup by its states' spins (Σ n_s e^(isθ)/n)`,
        `β ${E.beta.toFixed(4)}, ${top.length} loudest within ${worst.toExponential(1)}`);
    }
  }
  const E = linesOf(W({}), 41.2, 30);
  const held = E.lines.reduce((s, l) => s + (l.a * l.a) / 2, 0) / 30;
  check(Math.abs(held - 1) < 1e-4, 'the lines hold the ring\'s energy, Σ a²/2 = E (those left out of the 96 giving theirs to the ones kept; past the ear, or 24 temperatures up, a hair is lost)', `${held.toFixed(7)} of it`);
  const ising = linesOf(W({ theory: 'minimal', m: 3 }), 41.2, 0.2).lines.sort((a, b) => b.a - a.a).slice(0, 4).map((l) => l.f / 41.2).sort((a, b) => a - b);
  check([1, 8, 9, 16].every((v, i) => Math.abs(ising[i] - v) < 1e-9), 'the Ising ring, cold: its spin field at the note, its energy density 8 times it, then 9 and 16', ising.map((v) => v.toFixed(0)).join(', '));
}

// 2. the tracker
{
  let worst = 0;
  for (const f of [41.2, 55, 98, 196.0, 330]) {
    const r = run(W({}), pluck(f, 0.3, 0.6), { every: 4 });
    const got = r.trace.filter((s) => s.t > 0.3).map((s) => s.f0);
    worst = Math.max(worst, ...got.map((g) => Math.abs(g / f - 1)));
  }
  check(worst < 0.002, 'Pitch: YIN reads a tone from 41.2 to 330 Hz within 0.2 %', `worst ${(100 * worst).toFixed(3)} %`);
  const TB = await loadBass(), errs = [];
  for (const k of [28, 33, 38, 43, 31, 45]) {
    const b = new TB(fs), y = new Float32Array(fs);
    b.note(k, 0.7); b.process(y);
    const f = 440 * Math.pow(2, (k - 69) / 12), r = run(W({}), y, { every: 4 });
    const got = r.trace.filter((s) => s.t > 0.2 && s.t < 0.8 && s.f0 > 0).map((s) => s.f0);
    errs.push(Math.max(...got.map((g) => Math.abs(1200 * Math.log2(g / f)))));
  }
  check(Math.max(...errs) < 25, 'Pitch: the test bass\'s notes, E1 to A2, read within a quarter of a semitone (its stiff strings and pickup)', `worst ${Math.max(...errs).toFixed(1)} cents`);
}

// 3. the engine: a pluck's energy, the ring's size, its lines, its loudness
{
  const A = 0.3, S = 30, r = run(wet({ strike: S, cooling: 20 }), pluck(55, A, 1.2), { every: 2 });
  check(rel(r.st.last, S * A * A) < 0.01 && r.st.strikes === 1, 'Strike: a pluck leaves Strike × its peak squared, in quanta of the ring\'s note', `${r.st.last.toFixed(4)} quanta from ${A} V at ${S}/V²`);
  check(rel(r.st.f, 55) < 0.002, 'the ring is sized so that its lightest state sounds at the note played', `${r.st.f.toFixed(2)} Hz`);
  const first = r.trace.find((s) => s.on > 0);
  check(first && first.t - 0.1 < 0.07, 'a pluck strikes its ring once its pitch is known, within 70 ms', `${((first.t - 0.1) * 1000).toFixed(0)} ms`);
  // its lines in the output: each line's amplitude, as the model gives it at the ring's energy then
  const mid = r.trace.find((s) => s.t > 0.75), M = linesOf(wet({ strike: S }), mid.f, mid.eps), g = 1 / Math.sqrt(2 * S);
  const loud = [...M.lines].sort((a, b) => b.a - a.a).slice(0, 4);
  let worst = 0;
  for (const l of loud) worst = Math.max(worst, Math.abs(phasor(r.L, l.f, 0.6, 0.9) / (g * l.a) - 1));
  check(worst < 0.03, 'the engine against the model: its four loudest lines sound at their frequencies, as loud as the ring\'s states hold (a²/2 of the energy)', `worst ${(100 * worst).toFixed(2)} %`);
  const ring = rms(r.L.subarray(Math.round(0.5 * fs), Math.round(1.0 * fs)));
  const eps = r.trace.filter((s) => s.t > 0.5 && s.t < 1).reduce((s2, t, _, all) => s2 + t.eps / all.length, 0);
  check(rel(ring, Math.sqrt(eps / (2 * S))) < 0.05, 'Ring at 100 %: the ring sounds as loud as a sine of the pluck\'s peak, however hot the Strike leaves it (its RMS √(E/2 Strike))', `${(1000 * ring).toFixed(1)} mV against ${(1000 * Math.sqrt(eps / (2 * S))).toFixed(1)} mV`);
  const mono = run(wet({ angle: 0 }), pluck(55, A, 0.5));
  check(mono.L.every((v, i) => v === mono.R[i]), 'Pickup angle: at 0° the two pickups are one, and the sound is mono');
  const st = run(wet({ angle: 90 }), pluck(55, A, 0.6));
  check(peak(st.R) > 0.01 && st.L.some((v, i) => Math.abs(v - st.R[i]) > 1e-3), 'Pickup angle: away from 0° the right pickup hears the lines turned');
}

// 4. cooling, the damper, the gate, a slide
{
  const r = run(wet({ cooling: 0.5, damper: 2 }), pluck(55, 0.3, 2), { every: 2 });
  const at = (t) => r.trace.reduce((a, s) => (Math.abs(s.t - t) < Math.abs(a.t - t) ? s : a));
  check(rel(at(1.5).eps / at(1).eps, Math.exp(-1)) < 0.02, 'Cooling time: while the note is held the ring\'s energy falls by e in it', `${at(1).eps.toFixed(3)} → ${at(1.5).eps.toFixed(3)} quanta in 0.5 s`);
  check(at(1.5).kT < at(0.5).kT, 'Cooling time: as it cools the heavy states empty first: its temperature falls', `${at(0.5).kT.toFixed(2)} → ${at(1.5).kT.toFixed(2)} quanta`);
  const inp = pluck(55, 0.3, 2); inp.fill(0, Math.round(1 * fs));
  const d = run(wet({ cooling: 20, damper: 0.2 }), inp, { every: 2 });
  const at2 = (t) => d.trace.reduce((a, s) => (Math.abs(s.t - t) < Math.abs(a.t - t) ? s : a));
  check(rel(at2(1.4).eps / at2(1.2).eps, Math.exp(-1)) < 0.03, 'Damper time: once the note stops the ring\'s energy falls by e in it', `${at2(1.2).eps.toFixed(3)} → ${at2(1.4).eps.toFixed(3)} quanta in 0.2 s`);
  const quiet = run(wet({ gate: -20 }), pluck(55, 0.05, 0.5));
  const loud = run(wet({ gate: -40 }), pluck(55, 0.05, 0.5));
  check(quiet.st.strikes === 0 && loud.st.strikes === 1, 'Gate: a pluck under it strikes nothing, over it a ring (50 mV against −20 and −40 dBV)');
  const s = run(wet({ cooling: 20 }), pluck(55, 0.3, 1.5, { glideTo: 73.42, glideAt: 0.6 }), { every: 2 });
  const b = s.trace.find((t) => t.t > 0.5), a2 = s.trace.find((t) => t.t > 1.3);
  check(s.st.strikes === 1 && rel(a2.f, 73.42) < 0.005 && rel(a2.eps / b.eps, Math.exp(-0.8 / 20)) < 0.01 && rel(a2.kT, b.kT) < 0.05,
    'a slide resizes the sounding ring, without a new strike: its note follows the bass, its energy in quanta of the note stays (cooling only), and so does its temperature in them', `${b.f.toFixed(1)} → ${a2.f.toFixed(1)} Hz, kT ${b.kT.toFixed(3)} → ${a2.kT.toFixed(3)}`);
}

// 5. the hints
{
  const g = linesOf(W({ radius: PHI }), 41.2, 3).lines;
  check([1, 4, 9].every((k) => near(g, 41.2 * k)) && near(g, 41.2 * 2 * PHI * PHI), 'Radius: the momenta at 1, 4, 9 … times the note, the first oscillation at 2R² times it');
  const one = linesOf(W({ radius: 1 }), 41.2, 3).lines;
  check(one.every((l) => Math.abs(l.f / 41.2 - Math.round(l.f / 41.2)) < 1e-9), 'Radius: at R = 1 every line is a whole multiple of the note');
  const cs = [['A', 3], ['A', 4], ['D', 5]].map(([series, m]) => linesOf(W({ theory: 'minimal', series, m }), 41.2, 1).c);
  check(rel(cs[0], 0.5) < 1e-12 && rel(cs[1], 0.7) < 1e-12 && rel(cs[2], 0.8) < 1e-12, 'm and Series: c = 1 − 6/m(m + 1): the Ising model ½, tricritical 7/10, three-state Potts 4/5');
  check(['circle', 'orbifold', 'tetrahedral', 'octahedral', 'icosahedral', 'minimal', 'z5', 'tt'].every((t) => linesOf(W({ theory: t }), 41.2, 3).lines.length > 0), 'Theory: every theory strikes, each its own chord of lines');
  const up = run(wet({ octave: 1 }), pluck(55, 0.3, 0.5)).st;
  check(rel(up.f, 110) < 0.003, 'Octave: the ring\'s lightest state an octave above the note played', `${up.f.toFixed(1)} Hz`);
  const fl = linesOf(W({ radius: PHI, flux: 0.5 }), 41.2, 0.5).lines;
  check(near(fl, 41.2 * 2) && near(fl, 41.2 * 6) && !near(fl, 41.2) && !near(fl, 41.2 * 4), 'Flux: at half a quantum the momenta split, m(m + 1) times the note: 2 and 6, not 1 and 4');
  const spinLine = (Pr) => { const L = linesOf(Pr, 41.2, 3).lines; return near(L, 41.2 * 2 * PHI * PHI).a / near(L, 41.2).a; };
  const r0 = spinLine(W({ radius: PHI })), r6 = spinLine(W({ radius: PHI, rotation: 0.6 }));
  check(r6 > 1.1 * r0, 'Rotation: the lines whose states spin (the first oscillation, spins ±1) grow against those that do not (the first momentum)', `${r0.toFixed(3)} → ${r6.toFixed(3)}`);
  const soft = linesOf(W({}), 41.2, 0.05).lines, lo = soft.reduce((m, l) => (l.a > m.a ? l : m));
  const cent = (L) => L.reduce((s, l) => s + l.f * l.a * l.a, 0) / L.reduce((s, l) => s + l.a * l.a, 0);
  check(lo.f === 41.2 && (lo.a * lo.a) / 2 > 0.9 * 0.05 && cent(linesOf(W({}), 41.2, 30).lines) > 10 * cent(soft), 'Strike: a soft pluck sounds the lightest state alone; a hard one moves the spectrum up, into a crowd of lines', `centroid ${cent(soft).toFixed(0)} → ${cent(linesOf(W({}), 41.2, 30).lines).toFixed(0)} Hz`);
  const n = sine(220, fs, 4800, 0.2), dry = run(W({ dry: 1, mix: 0 }), n).L;
  check(dry.every((v, k) => Math.abs(v - n[k]) < 1e-6), 'Dry: the bass as it came in');
  const lv = run(W({ dry: 1, mix: 0, level: -6 }), n).L;
  check(lv.every((v, k) => Math.abs(v - 0.501187 * n[k]) < 1e-6), 'Level: gain after the mix, in decibels');
  const p = pluck(55, 0.3, 0.6), half = run(W({ dry: 0, mix: 0.5 }), p).L, full = run(W({ dry: 0, mix: 1 }), p).L;
  check(half.every((v, k) => Math.abs(v - 0.5 * full[k]) < 1e-6) && peak(full) > 1e-3, 'Ring: how much of the ring is mixed in');
}

// 6. hygiene
{
  const r = run(D, sine(41.2, fs, 2 * fs, 1));
  check(r.ok && r.L.every(Number.isFinite) && peak(r.L) < 5, 'a loud open E: finite and bounded', `peak ${peak(r.L).toFixed(2)} V`);
  const hot = run(W({ strike: 1000, mix: 2 }), sine(82.4, fs, 2 * fs, 1));
  check(hot.ok && hot.L.every(Number.isFinite) && peak(hot.L) < 10, 'struck as hard as it goes: finite and bounded', `${hot.st.last.toFixed(0)} quanta, peak ${peak(hot.L).toFixed(2)} V`);
  const quiet = run(D, new Float32Array(fs));
  check(quiet.L.every((v) => v === 0) && quiet.R.every((v) => v === 0), 'silence in, silence out');
  check(quiet.latency === 0 && Math.abs(quiet.tail - 12 * D.cooling) < 1e-9, 'no latency; the tail is twelve Cooling times');
  let finite = true;
  for (const t of ['circle', 'orbifold', 'tetrahedral', 'octahedral', 'icosahedral', 'minimal', 'z5', 'tt']) {
    const y = run(W({ theory: t, strike: 300 }), pluck(98, 0.5, 0.5));
    finite = finite && y.L.every(Number.isFinite) && y.R.every(Number.isFinite);
  }
  check(finite, 'every theory, struck hard: finite');
  const e = new Effect(fs); e.setParams(D);
  const L = new Float32Array(128), R = new Float32Array(128), bad = new Float32Array(128); bad[5] = NaN;
  e.process(bad, L, R);
  const silent = L.every((v) => v === 0) && R.every((v) => v === 0);
  const y = pluck(55, 0.3, 0.6), out = new Float32Array(y.length), outR = new Float32Array(y.length);
  for (let at = 0; at < y.length; at += 128) e.process(y.subarray(at, at + 128), out.subarray(at, at + 128), outR.subarray(at, at + 128));
  e.destroy();
  check(silent && out.every(Number.isFinite) && peak(out) > 0.01, 'a NaN in comes out as a silent block, and the pedal recovers');
  const ids = new Set(PEDAL.groups.flatMap((g) => g.params.map((q) => q.id)));
  check(Object.values(PEDAL.presets).every((pr) => Object.keys(pr).every((k) => ids.has(k))), 'every preset sets real parameters');
}

// 7. CPU
if (!CI) {
  const bass = await riff(6);
  for (const [name, P, limit] of [['the default', D, 0.05], ['struck hard (Hot strike)', W(PEDAL.presets['Hot strike']), 0.1]]) {
    const e = new Effect(fs); e.setParams(P);
    const L = new Float32Array(128), R = new Float32Array(128), t0 = performance.now();
    for (let at = 0; at + 128 <= bass.length; at += 128) e.process(bass.subarray(at, at + 128), L, R);
    const share = (performance.now() - t0) / 6000;
    e.destroy();
    check(share < limit, `CPU: ${name} on the riff, under ${100 * limit} % of a core (WebAssembly)`, `${(100 * share).toFixed(2)} %`);
  }
}

done();
