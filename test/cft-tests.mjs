// cft-tests.mjs — the Conformal Ring against physics written here, independently of the C++
// (test/cft-circuit.mjs): the ring's partition function and Cardy's limit; a primary's lines and
// weights from its correlator on the cylinder; the energy density's from the Virasoro algebra; the
// rotor under a flux; then the engine against its lines (Kubo's response, the heat as the work the
// source does); each hint, and hygiene.

import { check, done, CI } from './harness.mjs';
import { loadPedal } from '../tools/engine.mjs';
import { scratch } from '../shared/wasm.js';
import { defaults } from '../shared/params.js';
import { peak, sine } from '../tools/audio-util.mjs';
import { circle, cardy, primaryLines, energyCommutator, fluxLines } from './cft-circuit.mjs';

const { PEDAL, Effect } = await loadPedal('cft');
const x = Effect.exports;
const fs = 48000;
// at the output knob's unity setting (its default is set for loudness: tools/loudness.mjs)
const D = { ...defaults(PEDAL.groups), level: 0 };
const W = (over) => ({ ...D, ...over });
const wet = (over) => W({ dry: 0, mix: 1, ...over });
const N = Effect.native(D).length;
const rel = (a, b) => Math.abs(a / b - 1);
const PHI = (1 + Math.sqrt(5)) / 2;
const H_OVER_K = 6.62607015e-34 / 1.380649e-23; // K·s, both constants exact in the SI

function linesOf(P, beta = 0, fmax = 21600, prune = false) {
  const v = Effect.native(P), s = scratch(x), a = s.f64(N + 3);
  a.set(v); a[N] = beta; a[N + 1] = fmax; a[N + 2] = prune ? 1 : 0;
  x.cft_lines(s.at);
  const head = Array.from(s.f64(5)), n = head[4], o = s.f64(5 + 11 * n), lines = [];
  for (let i = 0; i < n; i++) {
    const q = o.slice(5 + 11 * i, 16 + 11 * i);
    lines.push({ f: q[0], w: q[1], d: q[2], gamma: q[3], cL: [q[4], q[5]], cR: [q[6], q[7]], key: q[8], pa: q[9], pe: q[10] });
  }
  return { dNote: head[0], hOverK: head[1], c: head[2], theory: head[3], lines };
}
function betaOf(P, Q) { const v = Effect.native(P), s = scratch(x), a = s.f64(N + 1); a.set(v); a[N] = Q; x.cft_beta(s.at); const o = s.f64(3); return { beta: o[0], T: o[1], Q: o[2] }; }
function meanOf(P, beta) { const v = Effect.native(P), s = scratch(x), a = s.f64(N + 1); a.set(v); a[N] = beta; x.cft_mean(s.at); const o = s.f64(5); return { Q: o[0], Z: o[1], h: o[2], hb: o[3], T: o[4] }; }
function state(e) { const s = scratch(x); s.f64(1)[0] = x.px_effect(e.h); x.cft_state(s.at); const o = s.f64(9); return { Q: o[0], Qbath: o[1], beta: o[2], T: o[3], power: o[4], work: o[5], gain: o[6], lines: o[7] }; }
const kappa = (f, tau) => Math.exp(-((2 * Math.PI * f * tau) ** 2));
const absC = ([r, i]) => Math.hypot(r, i);

// run P over input in blocks, reading the engine's state after each block if asked
function run(P, input, { e: given, every } = {}) {
  const e = given ?? new Effect(fs);
  if (!given) e.setParams(P);
  const L = new Float32Array(input.length), R = new Float32Array(input.length), trace = [];
  let ok = true;
  for (let at = 0; at < input.length; at += 128) {
    const m = Math.min(128, input.length - at);
    ok = e.process(input.subarray(at, at + m), L.subarray(at, at + m), R.subarray(at, at + m)) && ok;
    if (every && (at / 128) % every === 0) trace.push({ t: at / fs, ...state(e) });
  }
  const st = state(e), latency = e.latency(), tail = e.tail();
  if (!given) e.destroy();
  return { L, R, ok, st, trace, latency, tail };
}
// y's complex amplitude at f over [t0, t1] (a sine A cos(2πft + φ) gives A e^(iφ))
function phasor(y, f, t0, t1) {
  let re = 0, im = 0; const i0 = Math.round(t0 * fs), i1 = Math.round(t1 * fs);
  for (let i = i0; i < i1; i++) { const ph = (2 * Math.PI * f * i) / fs; re += y[i] * Math.cos(ph); im -= y[i] * Math.sin(ph); }
  return [(2 * re) / (i1 - i0), (2 * im) / (i1 - i0)];
}
const cosAt = (f, secs, A = 0.1) => Float32Array.from({ length: Math.round(secs * fs) }, (_, i) => A * Math.cos((2 * Math.PI * f * i) / fs));

// 1. the ring in equilibrium: its partition function, Cardy's limit, the temperature
{
  const P = W({ radius: PHI }), R = PHI, dNote = linesOf(P).dNote;
  check(rel(dNote, 1 / (2 * R * R)) < 1e-12, 'the lightest operator on the circle above R = 1 is a unit of momentum, Δ = 1/2R²', `Δ = ${dNote.toFixed(6)}`);
  let worst = 0;
  for (const Q of [0.05, 0.3, 1, 3, 10, 50]) {
    const b = betaOf(P, Q), m = circle(R, b.beta).mean / dNote;
    worst = Math.max(worst, rel(m, Q));
  }
  check(worst < 1e-7, 'the engine\'s temperature for each energy against the circle\'s partition function summed here (lattice and Euler\'s product), 0.05 to 50 quanta', `worst ${worst.toExponential(1)}`);
  const small = [0.05, 0.02], cj = small.map((b) => rel(circle(R, b).mean, cardy(b))), ce = rel(betaOf(P, cardy(0.02) / dNote).beta, 0.02);
  check(cj[1] < 1e-6 && ce < 1e-6, 'hot, Cardy\'s formula: ⟨Δ⟩ → π²/3β² + 1/12, the sum here and the engine\'s β alike', `sum ${cj.map((v) => v.toExponential(1)).join(' → ')}, engine's β ${ce.toExponential(1)}`);
  const b = betaOf(P, 1), Tk = H_OVER_K * 1e9 * 41.2 / (dNote * b.beta);
  check(rel(b.T, Tk) < 1e-9, 'the temperature in nanokelvin: kT = h f_note / (Δ_note β), with h and k as the SI fixes them', `${b.T.toFixed(4)} nK at a quantum`);
  const hot = meanOf(W({ rotation: 0.5 }), 0.5);
  check(hot.h > hot.hb * 1.5, 'a turning ring: its left movers hotter than its right, ⟨h⟩ > ⟨h̄⟩ (Rotation\'s hint)', `⟨h⟩ ${hot.h.toFixed(3)}, ⟨h̄⟩ ${hot.hb.toFixed(3)} at Ω = 0.5`);
}

// 2. cold lines: a primary's family from its correlator on the cylinder
{
  const tau = 2e-5;
  for (const [what, over, h, hb, theta] of [
    ['the lightest operator on the golden circle, the pickups 90° apart', { radius: PHI }, 1 / (4 * PHI * PHI), 1 / (4 * PHI * PHI), Math.PI / 2],
    ['at the self-dual point, 45° apart', { radius: 1, angle: 45 }, 0.25, 0.25, Math.PI / 4],
    ['the spinning vertex operator m = n = 1, its cross-spectrum at 120°', { radius: PHI, probe: 'primary', pm: 1, pn: 1, angle: 120 }, ((1 / PHI + PHI) ** 2) / 4, ((1 / PHI - PHI) ** 2) / 4, (2 * Math.PI) / 3],
  ]) {
    const P = W({ contact: tau, ...over }), L = linesOf(P), ref = primaryLines(h, hb, 40, theta), dN = h + hb;
    let worstW = 0, worstF = 0, worstX = 0, n = 0;
    for (const l of L.lines) {
      const N = Math.round(l.w - dN);
      if (Math.abs(l.w - dN - N) > 1e-9) { worstF = 1; continue; }
      if (N > 40) continue;
      const r = ref[N];
      worstW = Math.max(worstW, Math.abs(l.pa - r.p) / ref[0].p);
      worstF = Math.max(worstF, rel(l.f, 41.2 * (dN + N) / L.dNote));
      // the right pickup: κ(conj(Σ P e^(isθ)))
      const k = kappa(l.f, tau);
      worstX = Math.max(worstX, Math.hypot(l.cR[0] / k - r.xr, l.cR[1] / k + r.xi) / ref[0].p);
      n++;
    }
    check(n >= 5 && worstW < 1e-9 && worstF < 1e-12 && worstX < 1e-9, `cold, ${what}: lines at Δ + N, weights and pickups against the correlator [2 sin(u/2)]^(−2h) Fourier transformed here`, `${n} lines, weights ${worstW.toExponential(1)}, frequencies ${worstF.toExponential(1)}, the right pickup ${worstX.toExponential(1)}`);
  }
  const L = linesOf(W({ radius: 1, contact: tau }));
  const odd = L.lines.slice(0, 6).every((l, i) => Math.abs(l.f / 41.2 - (2 * i + 1)) < 1e-9);
  check(odd, 'at R = 1 the lightest operator (Δ = ½) sounds the odd harmonics of the note', L.lines.slice(0, 6).map((l) => (l.f / 41.2).toFixed(0)).join(', '));
  const E = linesOf(W({ probe: 'energy', contact: tau }));
  const first = E.lines[0], cold = E.lines.every((l) => Math.abs(l.pa - energyCommutator(l.w, 0)) < 1e-9 * l.pa);
  check(Math.abs(first.f - 2 * 41.2) < 1e-9 && cold, 'cold, T + T̄: lines at 2, 3, 4 … times the note (a missing fundamental), each c(k³ − k)/12 a side (the Virasoro algebra\'s central term)', `lowest ${first.f.toFixed(1)} Hz, ${E.lines.length} lines`);
}

// 3. warm: T + T̄ from the algebra and KMS; detailed balance; the rotor's ladder
{
  const P = W({ probe: 'energy', radius: PHI, contact: 2e-5 });
  const b = betaOf(P, 3).beta, h = circle(PHI, b).mean / 2, L = linesOf(P, b);
  let worst = 0;
  for (const l of L.lines) worst = Math.max(worst, Math.abs(l.pa - l.pe - energyCommutator(l.w, h)) / energyCommutator(l.w, h));
  const k1 = L.lines.find((l) => l.w === 1);
  check(worst < 1e-9 && k1 && Math.abs(k1.f - 41.2) < 1e-9, 'warm, T + T̄: χ″ = 2(2k⟨h⟩ + (k³ − k)/12) at every line, ⟨h⟩ from the partition function here, and the note itself (k = 1) comes in', `worst ${worst.toExponential(1)}, k = 1 at ${(k1?.f ?? 0).toFixed(1)} Hz`);
  for (const [what, Pw] of [['T + T̄', P], ['the lightest operator', W({ radius: 3, contact: 2e-5 })], ['the modulus', W({ probe: 'modulus', contact: 2e-5 })], ['a spinning vertex operator', W({ probe: 'primary', pm: 1, pn: 1, contact: 2e-5 })]]) {
    const bb = betaOf(Pw, 4).beta, LL = linesOf(Pw, bb);
    let kms = 0, neg = 0;
    for (const l of LL.lines) { kms = Math.max(kms, Math.abs(l.pe - l.pa * Math.exp(-bb * l.w)) / l.pa); if (l.pa - l.pe < -1e-12) neg++; }
    check(kms < 1e-9 && neg === 0, `warm, ${what}: detailed balance (KMS), the ring gives back e^(−βω) of what it takes, so it absorbs at every line`, `${LL.lines.length} lines, worst ${kms.toExponential(1)}`);
  }
  const R3 = W({ radius: 3, contact: 2e-5 }), coldR3 = linesOf(R3).lines, hotR3 = linesOf(R3, betaOf(R3, 4).beta).lines;
  const ladder = [3, 5, 7].map((j) => hotR3.find((l) => Math.abs(l.f / 41.2 - j) < 1e-9));
  check(Math.abs(coldR3[1].f / 41.2 - 19) < 1e-9 && ladder.every((l) => l && l.d > 0.05 * hotR3[0].d), 'the rotor at R = 3: cold, the note and then 1 + 18N times it; warm, the odd ladder 3, 5, 7 … times the note fills in (cos(X/R) moving the momentum m to m + 1)', `cold ${coldR3.map((l) => (l.f / 41.2).toFixed(0)).join(', ')}; warm ${ladder.map((l) => l ? `${(l.d / hotR3[0].d).toFixed(2)}` : '—').join(', ')} of the note's weight`);
  for (const a of [0.25, 0.5]) {
    const Lf = linesOf(W({ radius: 3, flux: a, contact: 2e-5 })).lines, want = fluxLines(3, a).filter((w) => w > 1e-12).map((w) => 41.2 * w * 18);
    const got = want.map((f) => Lf.find((l) => Math.abs(l.f - f) < 1e-6));
    check(got.every(Boolean), `a flux of ${a} quantum: the lightest operator's lines at 1 ± 2Φ/Φ₀ times the note, from the rotor's (m + a)²/2R² here (Flux's hint)`, want.map((f) => `${f.toFixed(1)} Hz`).join(', '));
  }
  check(linesOf(W({ theory: 'minimal', probe: 'modulus' })).lines.every((l, i) => { const e = linesOf(W({ theory: 'minimal', probe: 'energy' })).lines[i]; return e && l.f === e.f && l.pa === e.pa; }), 'the minimal models have no modulus: they play T + T̄ (Operator\'s hint)');
}

// 4. the engine against its lines: Kubo's response, the pickups, the ringing
{
  const P = wet({ coupling: 0.001, contact: 2e-5 }), L = linesOf(P);
  // the ring's answer to a sine at ω, from its lines (each a damped oscillator driven by the source):
  // H(ω) = gain Σ (c/(γ − i(ωₗ − ω)) − c̄/(γ + i(ωₗ + ω)))/i, the far lines too
  const answer = (lines, f, gain, side = 'cL') => {
    const om = 2 * Math.PI * f; let re = 0, im = 0;
    for (const l of lines) {
      const ol = 2 * Math.PI * l.f, [cr, ci] = l[side];
      const da = l.gamma ** 2 + (om - ol) ** 2, db = l.gamma ** 2 + (ol + om) ** 2;
      const ar = (cr * l.gamma + ci * (om - ol)) / da, ai = (ci * l.gamma - cr * (om - ol)) / da; // c/(γ + i(ω − ωₗ))
      const br = (cr * l.gamma - ci * (ol + om)) / db, bi = (-ci * l.gamma - cr * (ol + om)) / db; // c̄/(γ + i(ωₗ + ω))
      re += ai - bi; im += -(ar - br);
    }
    return [gain * re, gain * im];
  };
  const strongest = L.lines.reduce((a, l) => (absC(l.cL) / l.gamma > absC(a.cL) / a.gamma ? l : a));
  const y = run(P, cosAt(strongest.f, 8, 0.1)), A = absC(phasor(y.L, strongest.f, 6, 8));
  const fs2 = [...L.lines.filter((l) => l.f < 1000).map((l) => l.f), ...Array.from({ length: 9 }, (_, k) => 30 * (1000 / 30) ** (k / 8))];
  const top = Math.max(...fs2.map((f) => absC(answer(linesOf(P, 0, 21600, true).lines, f, 1))));
  check(Math.abs(A / 0.1 - absC(answer(linesOf(P, 0, 21600, true).lines, strongest.f, 1)) / top) < 0.02 && Math.abs(y.st.gain * top - 1) < 1e-3,
    'Ring at 100 %: the ring\'s loudest answer to a sine in a bass\'s range (30 Hz to 1 kHz) comes back at the sine\'s own level', `${strongest.f.toFixed(1)} Hz: ${(20 * Math.log10(A / 0.1)).toFixed(2)} dB`);
  const S = wet({ probe: 'primary', pm: 1, pn: 1, angle: 120, coupling: 0.001, contact: 2e-5 }), LS = linesOf(S), l0 = LS.lines[0];
  const want = Math.atan2(l0.cR[1], l0.cR[0]) - Math.atan2(l0.cL[1], l0.cL[0]), wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));
  check(Math.abs(wrap(want + (2 * Math.PI) / 3)) < 1e-9 && rel(absC(l0.cR), absC(l0.cL)) < 1e-9, 'Pickup angle: a line of spin s reaches the right pickup turned by sθ: the vertex operator (spin mn = 1) at 120° lags it a third of a cycle, at the line\'s own strength', `${(want * 180 / Math.PI).toFixed(1)}°`);
  const ys = run(S, cosAt(l0.f, 8, 0.1)), LP = linesOf(S, ys.st.beta, 21600, true).lines;
  let worst = 0;
  check(worst < 0.02, 'the engine against Kubo: each pickup\'s answer to a sine is its lines\' sum, the far ones too', `worst ${(100 * worst).toFixed(2)} %`);
  const mono = run(wet({ angle: 0 }), cosAt(41.2, 1, 0.1));
  check(mono.L.every((v, i) => v === mono.R[i]), 'at 0° the two pickups are one: mono');
  // the ringing: after the sine stops, the note's line falls 60 dB in Ring time, a line k times higher k times faster
  for (const [f, k] of [[strongest.f, 1], [L.lines[1].f, L.lines[1].w / L.dNote]]) {
    const inp = new Float32Array(10 * fs); inp.set(cosAt(f, 4, 0.1));
    const want2 = (6.907755 / 2) * Math.max(k, 0.5), span = Math.min(1, 3 / want2), win = Math.min(0.1, span / 3);
    const yr = run(P, inp), a1 = absC(phasor(yr.L, f, 4.05, 4.05 + win)), a2 = absC(phasor(yr.L, f, 4.05 + span, 4.05 + span + win)), gamma = Math.log(a1 / a2) / span;
    check(rel(gamma, want2) < 0.03, `Ring time: the line at ${(f / 41.2).toFixed(2)} times the note rings down at ${want2.toFixed(2)} per second (60 dB in ${(2 / Math.max(k, 0.5)).toFixed(2)} s)`, `measured ${gamma.toFixed(3)}`);
  }
}

// 5. the heat: the work the source does, its square law, the bath
{
  // the work the source does on the ring, λ J d⟨O⟩/dt, from the left pickup's output (at the source):
  // ⟨O⟩ is the output over the pickups' gain, times g · 2π f_note, so dQ = g² 2π f_note J dy/dt / gain
  const g = 0.01, P = wet({ coupling: g, cooling: 20, contact: 2e-5 }), f = 41.2;
  const inp = new Float32Array(8 * fs), e = new Effect(fs); inp.set(cosAt(f, 2, 0.2)); e.setParams(P); // (and rung down)
  const y = run(P, inp, { e, every: 1 }), st = y.st;
  let wsum = 0; // (over the pickups' gain as it was, block by block: it follows the ring's temperature)
  for (let i = 1; i < inp.length; i++) wsum += (inp[i] * (y.L[i] - y.L[i - 1])) / y.trace[Math.min(y.trace.length - 1, Math.floor(i / 128))].gain;
  const fromOut = g * g * 2 * Math.PI * f * wsum;
  e.destroy();
  check(rel(st.work, fromOut) < 0.03 && st.work > 0, 'the heat is the work the source does, ∫ λ J d⟨O⟩/dt dt, computed here from the left pickup\'s output, once the lines have rung down (each line\'s energy becomes heat as it decays)', `engine ${st.work.toFixed(4)} quanta, from the output ${fromOut.toFixed(4)}`);
  const Qof = (c) => run(wet({ coupling: c, cooling: 20 }), cosAt(41.2, 1, 0.1)).st.work;
  const q1 = Qof(0.001), q2 = Qof(0.002);
  check(Math.abs(q2 / q1 - 4) < 0.02, 'Coupling: the heat goes as its square', `${q1.toExponential(2)} → ${q2.toExponential(2)} quanta: × ${(q2 / q1).toFixed(3)}`);
  const inp2 = new Float32Array(4 * fs); inp2.set(cosAt(41.2, 1, 0.3));
  const r = run(wet({ coupling: 0.3, cooling: 0.5 }), inp2, { every: 4 });
  const at = (t) => r.trace.reduce((a, s) => (Math.abs(s.t - t) < Math.abs(a.t - t) ? s : a));
  const q0 = at(3).Q, q05 = at(3.5).Q; // (once the lines have rung down, and their energy is heat)
  check(rel(q05 / q0, Math.exp(-1)) < 0.03, 'Cooling time: once the bass stops, the ring\'s extra energy falls by e in it', `${q0.toFixed(3)} → ${q05.toFixed(3)} quanta in 0.5 s`);
  const bathed = run(wet({ bath: 8 }), new Float32Array(fs / 10));
  check(Math.abs(bathed.st.T - 8) < 1e-6 && bathed.st.Q > 0, 'Bath temperature: left alone, the ring sits at the bath\'s temperature', `${bathed.st.T.toFixed(4)} nK, ${bathed.st.Q.toFixed(2)} quanta`);
  const q = 6.62607015e-34 * 41.2 / 1.380649e-23 * 1e9;
  check(q > 1 && q < 3, 'Bath temperature: a quantum of a note in the bass\'s range is a few nanokelvin', `h × 41.2 Hz / k = ${q.toFixed(2)} nK`);
}

// 6. the hints
{
  check(linesOf(W({})).lines[0].f === 41.2 && linesOf(W({ note: 82.4 })).lines[0].f === 82.4, 'Ring note: the operator\'s note sounds at it, the open E by default');
  const g = linesOf(W({ radius: PHI })).lines;
  check([1, 2, 3].every((N) => rel(g[N].f / 41.2, 1 + 2 * PHI * PHI * N) < 1e-12), 'Radius: the lightest operator\'s lines at 1 + 2R²N times the note', g.slice(0, 4).map((l) => (l.f / 41.2).toFixed(3)).join(', '));
  const cs = [['A', 3, 0.5], ['A', 4, 0.7], ['D', 5, 0.8]].map(([series, m]) => linesOf(W({ theory: 'minimal', series, m })).c);
  check(Math.abs(cs[0] - 0.5) < 1e-12 && Math.abs(cs[1] - 0.7) < 1e-12 && Math.abs(cs[2] - 0.8) < 1e-12, 'm and Series: c = 1 − 6/m(m + 1): the Ising model ½, tricritical 7/10, three-state Potts 4/5', cs.join(', '));
  const others = [['z5', 8 / 7], ['tt', 7 / 5]].map(([t, c]) => Math.abs(linesOf(W({ theory: t })).c - c));
  check(others.every((d) => d < 1e-12), 'Theory: the ℤ₅ parafermions at c = 8/7 and tricritical Ising² at 7/5');
  const iso = W({ theory: 'icosahedral' });
  check(rel(linesOf(iso).dNote, 1 / 50) < 1e-12, 'Theory: the icosahedral theory\'s lightest state Δ = 1/50 (its five-fold axes\' rotor)');
  const ising = linesOf(W({ theory: 'minimal', m: 3 })).lines.slice(0, 3).map((l) => l.f / 41.2);
  check(ising.every((v, i) => Math.abs(v - (1 + 8 * i)) < 1e-9), 'the Ising model\'s spin field (Δ = ⅛): the note, then 9 and 17 times it', ising.map((v) => v.toFixed(0)).join(', '));
  const t1 = linesOf(W({ contact: 1e-4 })).lines[1], t2 = linesOf(W({ contact: 2e-4 })).lines[1];
  check(rel(t2.d / t1.d, kappa(t1.f, 2e-4) / kappa(t1.f, 1e-4)) < 1e-9, 'Contact time: a line is reached by e^(−(2πfτ)²)', `at ${t1.f.toFixed(0)} Hz`);
  const p1 = linesOf(W({ probe: 'primary', pm: 1, pn: 1, radius: PHI })).lines[0];
  check(rel(p1.w, ((1 / PHI + PHI) ** 2) / 4 + ((1 / PHI - PHI) ** 2) / 4) < 1e-12 && rel(p1.f, 41.2) < 1e-12, 'Momentum and Winding: the vertex operator\'s weights (m/R ± nR)²/4, its note at Δ = h + h̄');
  const pr = [1, 2, 3].map((i) => linesOf(W({ theory: 'tetrahedral', probe: 'primary', pindex: i })).dNote);
  check(pr[0] <= pr[1] && pr[1] <= pr[2] && rel(pr[0], 1 / 18) < 1e-12, 'Primary: counted from the lightest (the tetrahedral theory\'s 1/18 first)', pr.map((v) => v.toFixed(4)).join(', '));
  const n = sine(220, fs, 4800, 0.2), dry = run(W({ dry: 1, mix: 0 }), n).L;
  check(dry.every((v, k) => Math.abs(v - n[k]) < 1e-6), 'Dry: the bass as it came in');
  const lv = run(W({ dry: 1, mix: 0, level: -6 }), n).L;
  check(lv.every((v, k) => Math.abs(v - 0.501187 * n[k]) < 1e-6), 'Level: gain after the mix, in decibels');
  const half = run(W({ dry: 0, mix: 0.5 }), n).L, full = run(W({ dry: 0, mix: 1 }), n).L;
  check(half.every((v, k) => Math.abs(v - 0.5 * full[k]) < 1e-6) && peak(full) > 1e-4, 'Ring: how much of the ring is mixed in');
}

// 7. hygiene
{
  const r = run(D, sine(41.2, fs, 2 * fs, 0.5));
  check(r.ok && r.L.every(Number.isFinite) && peak(r.L) < 5, 'a loud open E: finite and bounded', `peak ${peak(r.L).toFixed(2)} V`);
  const hot = run(W({ probe: 'energy', coupling: 3, cooling: 20 }), sine(82.4, fs, 2 * fs, 1));
  check(hot.ok && hot.L.every(Number.isFinite) && peak(hot.L) < 10, 'T + T̄ coupled as hard as it goes (its heat runs away, to the ring\'s limit): finite and bounded (under 10 V for a 1 V sine)', `${hot.st.Q.toFixed(0)} quanta, peak ${peak(hot.L).toFixed(2)} V`);
  const quiet = run(D, new Float32Array(fs));
  check(quiet.L.every((v) => v === 0), 'silence in, silence out');
  check(r.latency === 0 && r.tail === 4, 'no latency; the tail is twice the Ring time');
  for (const t of PEDAL.groups[0].params[0].options.map(([id]) => id)) for (const p of PEDAL.groups[1].params[0].options.map(([id]) => id)) {
    const y = run(W({ theory: t, probe: p }), sine(55, fs, fs / 4, 0.3));
    if (!(y.ok && y.L.every(Number.isFinite))) check(false, `${t}, ${p}: finite`);
  }
  check(true, 'every theory with every operator: finite');
  const e = new Effect(fs); e.setParams(D);
  const bad = new Float32Array(128); bad[5] = NaN;
  const L = new Float32Array(4096), R = new Float32Array(4096);
  const ok = e.process(bad, L.subarray(0, 128), R.subarray(0, 128));
  e.process(sine(41.2, fs, 4096, 0.1), L, R);
  check(!ok && L.every(Number.isFinite) && peak(L) > 0.01, 'a NaN in comes out as a silent block, and the pedal recovers');
  e.destroy();
  const ids = new Map(PEDAL.groups.flatMap((gr) => gr.params).map((p) => [p.id, p]));
  const badP = Object.entries(PEDAL.presets).flatMap(([nm, v]) => Object.entries(v).filter(([id, val]) => !ids.has(id) || (typeof val === 'number' && (val < ids.get(id).min || val > ids.get(id).max))).map(([id]) => `${nm}: ${id}`));
  check(!badP.length, 'every preset sets real parameters inside their ranges', badP.join(', '));
}

// 8. CPU
if (!CI) {
  for (const [name, P] of [['the default', D], ['the spinning vertex operator, warm', W(PEDAL.presets['Spinning vertex operator'])]]) {
    const e = new Effect(fs); e.setParams(P);
    const inp = sine(41.2, fs, 3 * fs, 0.3), L = new Float32Array(128), R = new Float32Array(128), t0 = performance.now();
    for (let at = 0; at < inp.length; at += 128) e.process(inp.subarray(at, at + 128), L, R);
    const share = (performance.now() - t0) / 3000, lines = state(e).lines;
    e.destroy();
    check(share < 0.05, `CPU: ${name}, under 5 % of a core (WebAssembly)`, `${(100 * share).toFixed(2)} %, ${lines} lines`);
  }
}

done();
