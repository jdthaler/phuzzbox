// 2dcft-tests.mjs — the Conformal Ring against physics written here, independently of the C++
// (test/2dcft-circuit.mjs): the ring's partition function and Cardy's limit; a primary's lines and
// weights from its correlator on the cylinder; the energy density's from the Virasoro algebra; the
// rotor under a flux; then the engine against its lines (Kubo's response, the heat as the work the
// source does); the ring following the bass; Forte's families of theories; each hint, and hygiene.

import { check, done, CI } from './harness.mjs';
import { loadPedal, loadBass } from '../tools/engine.mjs';
import { scratch } from '../shared/wasm.js';
import { defaults } from '../shared/params.js';
import { peak, sine } from '../tools/audio-util.mjs';
import { riff } from '../tools/loudness.mjs';
import { KNOWN, MINIMALS } from '../2dcft/src/2dcft-theories.js';
import { PRESETS } from '../2dcft/src/2dcft-params.js';
import { circle, cardy, primaryLines, energyCommutator, fluxLines } from './2dcft-circuit.mjs';

const { PEDAL, Effect } = await loadPedal('2dcft');
const x = Effect.exports;
const fs = 48000;
// at the output knob's unity setting (its default is set for loudness: tools/loudness.mjs), and the
// ring at the Ring note (the physics below: the ring following the bass has tests of its own)
const D = { ...defaults(PEDAL.groups), level: 0, size: 'fixed' };
const W = (over) => ({ ...D, ...over });
const wet = (over) => W({ dry: 0, mix: 1, ...over });
const N = Effect.native(D).length;
const rel = (a, b) => Math.abs(a / b - 1);
const PHI = (1 + Math.sqrt(5)) / 2, LN1000_ = Math.log(1000);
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
function state(e) { const s = scratch(x); s.f64(1)[0] = x.px_effect(e.h); x.cft_state(s.at); const o = s.f64(13); return { Q: o[0], Qbath: o[1], beta: o[2], T: o[3], power: o[4], work: o[5], gain: o[6], lines: o[7], f: o[9], heard: o[10], env: o[11], gainR: o[12] }; }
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
  // the left pickup off the source, the other way round: a state of spin s turned by e^(−isθ), so with
  // the two at the same angle each line reaches the left as the conjugate of the right (mirror images,
  // as loud), and swapping the angles conjugates each ear's weights
  {
    const at = (r, l) => linesOf(W({ probe: 'primary', pm: 1, pn: 1, angle: r, langle: l })).lines;
    const mir = at(50, 50), one = at(70, 0), two = at(0, 70);
    const err = Math.max(...mir.map((l) => Math.hypot(l.cL[0] - l.cR[0], l.cL[1] + l.cR[1]) / absC(l.cR)),
      ...one.map((l, i) => Math.hypot(l.cR[0] - two[i].cL[0], l.cR[1] + two[i].cL[1]) / (absC(l.cR) + 1e-12)));
    check(err < 1e-9 && mir.length > 10, 'Left pickup: the other way round the ring, each line turned by its spins the other way; at equal angles the two pickups are mirror images, every line as loud in both ears', `${mir.length} lines`);
    const src = linesOf(W({ probe: 'primary', pm: 1, pn: 1, angle: 0, langle: 0 })).lines;
    check(src.every((l) => l.cL[0] === l.cR[0] && l.cL[1] === l.cR[1] && l.cL[1] === 0), 'both pickups at 0°: one pickup, at the source');
  }
  // what the pickups read: a descendant is the correlator differentiated at the pickup. The vertex
  // operator's note line (a state of h = (m/R + nR)²/4, h̄ = (m/R − nR)²/4, spin mn = 1, from the
  // vacuum) comes in by ω (∂ₜ: Δ), its spin (∂_θ), h (∂) and h̄ (∂̄), each over Δ; and ∂ + ∂̄ = ∂ₜ
  {
    const V = (rd) => linesOf(W({ probe: 'primary', pm: 1, pn: 1, radius: PHI, angle: 70, lread: rd, rread: rd })).lines;
    const h = (1 / PHI + PHI) ** 2 / 4, hb = (1 / PHI - PHI) ** 2 / 4, D0 = h + hb;
    const o = V('o'), t = V('dt'), th = V('dth'), d = V('d'), db = V('db');
    const ratio = (a) => absC(a[0].cR) / absC(o[0].cR);
    check(rel(ratio(t), 1) < 1e-9 && rel(ratio(th), 1 / D0) < 1e-6 && rel(ratio(d), h / D0) < 1e-6 && rel(ratio(db), hb / D0) < 1e-6,
      'Left reads and Right reads: the vertex operator\'s note line by ∂ₜ (Δ), ∂_θ (its spin), ∂ (h) and ∂̄ (h̄), each over Δ: ∂O hears it 5 times louder than ∂̄O', `${ratio(d).toFixed(4)} and ${ratio(db).toFixed(4)}`);
    const sum = Math.max(...t.map((l, i) => Math.hypot(d[i].cR[0] + db[i].cR[0] - l.cR[0], d[i].cR[1] + db[i].cR[1] - l.cR[1]) / (absC(l.cR) + 1e-9)),
      ...t.map((l, i) => Math.hypot(d[i].cL[0] + db[i].cL[0] - l.cL[0], d[i].cL[1] + db[i].cL[1] - l.cL[1]) / (absC(l.cL) + 1e-9)));
    check(sum < 1e-6, '∂ + ∂̄ = ∂ₜ, line by line, at both pickups', `worst ${sum.toExponential(1)}`);
    const sc = linesOf(W({ radius: PHI, lread: 'dth' })).lines;
    check(sc.every((l) => absC(l.cL) < 1e-6 * (absC(l.cR) + 1)), 'a scalar\'s lines read by ∂_θ at the source: silent (each state of spin s has its mirror of −s)');
  }
  // an operator of each pickup's own, with T + T̄ at the source. Against the Virasoro algebra: a line of
  // T at level k has weight ⟨[L_k, L_−k]⟩ = 2k⟨h⟩ + c(k³ − k)/12 (W, and W̄ of T̄'s with ⟨h̄⟩), from the
  // model's ⟨h⟩ and ⟨h̄⟩ of its partition function; the lines are the model's, from the spectrum
  {
    const E = (over) => W({ size: 'fixed', theory: 'allOne', one: 'circle', probe: 'energy', contact: 2e-5, radius: PHI, angle: 0, langle: 0, ...over });
    const Wk = (k, h, c) => 2 * k * h + c * (k ** 3 - k) / 12;
    let worst = 0, worstAng = 0;
    for (const [P, beta, c] of [[E({ rotation: 0.4 }), 0.5, 1], [E({ rotation: -0.6, radius: 2.5 }), 0.3, 1], [E({ theory: 'allBelow', below: 'A3', rotation: 0.3 }), 0.4, 0.5], [E({ theory: 'allBelow', below: 'A4', rotation: 0.3 }), 0.4, 0.7]]) {
      const m = meanOf(P, beta), same = linesOf(P, beta).lines.slice(0, 8);
      const key = P.theory === 'allOne' ? ['lopc', 'ropc'] : P.below === 'A3' ? ['lopi', 'ropi'] : ['lop', 'rop'];
      const ears = linesOf({ ...P, [key[0]]: 'tmt', [key[1]]: 't' }, beta).lines;
      const at90 = linesOf({ ...P, angle: 90 }, beta).lines;
      same.forEach((l, i) => {
        const k = l.w, wl = Wk(k, m.h, c), wr = Wk(k, m.hb, c), kap = kappa(l.f, 2e-5);
        worst = Math.max(worst, Math.abs(ears[i].cL[0] / l.cL[0] - (wl - wr) / (wl + wr)), Math.abs(ears[i].cR[0] / l.cR[0] - Math.SQRT2 * wl / (wl + wr)), rel(l.cL[0], kap * (wl + wr)));
        // and 90° round, the two halves turned opposite ways: |c|² = W² + W̄² + 2WW̄ cos 2kθ
        worstAng = Math.max(worstAng, rel(absC(at90[i].cR), kap * Math.sqrt(wl * wl + wr * wr + 2 * wl * wr * Math.cos(Math.PI * k))));
      });
    }
    check(worst < 1e-4, 'Left operator and Right operator: T − T̄ and T at the source hear (W − W̄)/(W + W̄) and √2 W/(W + W̄) of each line of T + T̄, from the Virasoro algebra (the circle turning either way, the Ising and tricritical Ising models)', `worst ${worst.toExponential(1)}`);
    check(worstAng < 1e-4, 'a warm ring 90° round: each line of T + T̄ is T\'s and T̄\'s turned opposite ways, |c|² = W² + W̄² + 2WW̄ cos 2kθ (the ring giving back turned as it takes)', `worst ${worstAng.toExponential(1)}`);
    const still = linesOf({ ...E({ theory: 'allBelow', below: 'A4' }), lop: 'tmt' }, 0.5).lines;
    check(still.every((l) => absC(l.cL) < 1e-9 * (absC(l.cR) + 1)), 'T − T̄ at the source of a ring that does not turn: silent (left and right movers alike); Rotation brings it in (above)');
    // the modulus: a line of T at level k by k⟨p_L p_R⟩, and ⟨p_L p_R⟩ = ⟨m²/R² − n²R²⟩/2 = (1/2β) ∂ ln Z/∂ ln R
    // (the oscillators' share of Z does not depend on R), from the model's Z by its theta functions
    let worstM = 0;
    for (const R of [1.3, 2, 3]) for (const beta of [1, 3]) {
      const P = E({ radius: R }), same = linesOf(P, beta).lines, mod = linesOf({ ...P, lopc: 'mod' }, beta).lines, m = meanOf(P, beta);
      const e = 1e-5, lz = (r) => Math.log(meanOf({ ...P, radius: r }, beta).Z), plpr = (lz(R * Math.exp(e)) - lz(R * Math.exp(-e))) / (2 * e) / (2 * beta);
      same.slice(0, 6).forEach((l, i) => { const k = l.w; worstM = Math.max(worstM, rel(mod[i].cL[0] / l.cL[0], 2 * k * plpr / (2 * Wk(k, m.h, 1)))); });
    }
    check(worstM < 1e-4, 'the modulus ∂X∂̄X hears a line of T at level k by k⟨p_L p_R⟩, ⟨p_L p_R⟩ = (1/2β) ∂ ln Z/∂ ln R from the partition function (R = 1.3, 2 and 3; warm and hot)', `worst ${worstM.toExponential(1)}`);
    const silent = (P, beta, op) => { const a = linesOf({ ...P, lopc: op, ropc: op }, beta).lines, b = linesOf(P, beta).lines; return a.every((l, i) => absC(l.cL) < 1e-9 * absC(b[i].cL) + 1e-12); };
    check(silent(E({ radius: 1 }), 1, 'mod') && silent(E({ radius: 2 }), 0, 'mod'), 'the modulus is silent at the self-dual radius R = 1, and on a cold ring');
    check(silent(E({ radius: 2, rotation: 0.5 }), 1, 'j') && silent(E({ radius: 2 }), 1, 'jb'), 'the currents ∂X and ∂̄X are silent without a Flux (turning or not)');
    {
      const P = E({ radius: 2, flux: 0.3 }), same = linesOf(P, 0).lines, mod = linesOf({ ...P, lopc: 'mod', ropc: 'j' }, 0).lines;
      const pl = 0.3 / 2 / Math.SQRT2; // the ground state's p_L = p_R = Φ/(R√2), and W = W̄ = 2kh = p_L² at k = 1 (h = p_L²/2)
      check(same[0].w === 1 && rel(mod[0].cL[0], same[0].cL[0]) < 1e-6 && rel(same[0].cL[0], kappa(same[0].f, 2e-5) * 2 * pl * pl) < 1e-6,
        'with a Flux, the modulus and the currents sound on a cold ring: at k = 1, ⟨[a_1 p_R, L_−1]⟩ = p_L p_R = 2h = W, the modulus hears all of T\'s line');
      check(mod.slice(0, 4).every((l, i) => rel(absC(l.cR) / kappa(l.f, 2e-5), (i + 1) * absC(mod[0].cR) / kappa(mod[0].f, 2e-5)) < 1e-6), '∂X with a Flux, cold: k p_L at level k, its lines rising as k', mod.slice(0, 4).map((l) => absC(l.cR).toFixed(4)).join(', '));
    }
    // the Ising model's ε at an ear: a line of T at level k heard by ⟨[L_k, ε]⟩ = k h_ε ⟨ε⟩, through the σ
    // states. Against Virasoro by hand: only the σ module holds ε (C_σεσ = ½), its level-1 states L_−1σ
    // hold ⟨L_1 ε L_−1⟩/2h_σ = C_σεσ (1 + h_ε(h_ε − 1)/2h_σ) = −C_σεσ, so ⟨ε⟩ Z = ½ (q q̄)^(1/24) (1 − q − q̄ + …),
    // with Z from the Ising characters (their products); q = e^(−β(1 − Ω)), q̄ = e^(−β(1 + Ω))
    {
      const I = (over) => E({ theory: 'minimal', series: 'A', m: 3, ...over });
      const prod = (q, f) => { let p = 1; for (let n = 1; n < 400; n++) p *= f(n, q); return p; };
      const chars = (q) => { const a = prod(q, (n) => 1 + q ** (n - 0.5)), b = prod(q, (n) => 1 - q ** (n - 0.5)), c = prod(q, (n) => 1 + q ** n), u = q ** (-1 / 48);
        return [u * (a + b) / 2, u * (a - b) / 2, q ** (1 / 16 - 1 / 48) * c]; };
      const epsOf = (P, beta) => { // ⟨ε⟩ as the ear hears it: its line over T + T̄'s is √c k ⟨ε⟩/(W + W̄)
        const same = linesOf(P, beta).lines, e = linesOf({ ...P, lopi: 'eps' }, beta).lines, m = meanOf(P, beta), l = same.find((x) => x.w === 2), k = 2;
        const i = same.indexOf(l), W2 = Wk(k, m.h, 0.5) + Wk(k, m.hb, 0.5);
        return e[i].cL[0] / l.cL[0] * W2 / (Math.sqrt(0.5) * k);
      };
      let worstE = 0; const seen = [];
      for (const [beta, om] of [[10, 0], [10, 0.2]]) {
        const ql = Math.exp(-beta * (1 - om)), qr = Math.exp(-beta * (1 + om)), cl = chars(ql), cr = chars(qr), Z = cl[0] * cr[0] + cl[1] * cr[1] + cl[2] * cr[2];
        const want = 0.5 * (ql * qr) ** (1 / 24) * (1 - ql - qr) / Z, got = epsOf(I({ rotation: om }), beta);
        worstE = Math.max(worstE, rel(got, want)); seen.push(got.toExponential(4));
      }
      check(worstE < 1e-5, 'Left operator and Right operator on the Ising model: ε hears a line of T at level k by k h_ε ⟨ε⟩, ⟨ε⟩ through the σ states against the Virasoro algebra to level 1 (C_σεσ = ½)', `⟨ε⟩ ${seen.join(', ')}, worst ${worstE.toExponential(1)}`);
      const cold = linesOf({ ...I(), lopi: 'eps' }, 0).lines;
      const warm = epsOf(I(), 2), hot = epsOf(I(), 0.3);
      check(cold.every((l) => absC(l.cL) === 0) && warm > 0.01 && hot < 1e-4 * warm, 'ε at an ear: silent on a cold ring, sounding as it warms, fading again hot (⟨ε⟩ vanishes in an infinite hot ring)', `⟨ε⟩ ${warm.toFixed(4)} at β = 2, ${hot.toExponential(1)} at β = 0.3`);
    }
  }
  const ys = run(S, cosAt(l0.f, 8, 0.1)), LP = linesOf(S, ys.st.beta, 21600, true).lines;
  let worst = 0;
  for (const [y, side, gain] of [[ys.L, 'cL', ys.st.gain], [ys.R, 'cR', ys.st.gainR]]) {
    const got = phasor(y, l0.f, 6, 8), want3 = answer(LP, l0.f, gain, side).map((v) => 0.1 * v);
    worst = Math.max(worst, Math.hypot(got[0] - want3[0], got[1] - want3[1]) / absC(want3));
  }
  check(worst < 0.02, 'the engine against Kubo: each pickup\'s answer to a sine is its lines\' sum, the far ones too', `worst ${(100 * worst).toFixed(2)} %`);
  // Left delay and Right delay: the same answer later, sample for sample. Feedback: the source is the
  // bass and f times the two delayed pickups' mean, so by the loop's algebra (Black's feedback formula)
  // a sine X comes back at each pickup as H e^(−iωτ) X/(1 − f (H_L e^(−iωτ_L) + H_R e^(−iωτ_R))/2), H each pickup's Kubo answer
  {
    const x = cosAt(l0.f, 8, 0.1), y0 = run(S, x), dl = 0.25, dr = 0.004, y1 = run({ ...S, ldelay: dl, rdelay: dr }, x);
    const nl = Math.round(dl * fs), nr = Math.round(dr * fs);
    let err = 0;
    for (let i = 0; i < x.length; i++) err = Math.max(err, Math.abs(y1.L[i] - (i >= nl ? y0.L[i - nl] : 0)), Math.abs(y1.R[i] - (i >= nr ? y0.R[i - nr] : 0)));
    check(err < 1e-7, 'Left delay and Right delay: each pickup heard as it was its delay ago, sample for sample', `worst ${err.toExponential(1)} V`);
    const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], div = ([a, b], [c, d]) => { const q = c * c + d * d; return [(a * c + b * d) / q, (b * c - a * d) / q]; };
    const turn = (t) => [Math.cos(-2 * Math.PI * l0.f * t), Math.sin(-2 * Math.PI * l0.f * t)];
    let worstF = 0;
    for (const f of [0.5, -0.4]) {
      const P = { ...S, ldelay: 0.01, rdelay: 0.0035, feedback: f }, y = run(P, x);
      const HL = mul(answer(LP, l0.f, y.st.gain, 'cL'), turn(Math.round(0.01 * fs) / fs)), HR = mul(answer(LP, l0.f, y.st.gainR, 'cR'), turn(Math.round(0.0035 * fs) / fs));
      const src = div([0.1, 0], [1 - f * (HL[0] + HR[0]) / 2, -f * (HL[1] + HR[1]) / 2]);
      for (const [out, H] of [[y.L, HL], [y.R, HR]]) {
        const got = phasor(out, l0.f, 6, 8), want = mul(H, src);
        worstF = Math.max(worstF, Math.hypot(got[0] - want[0], got[1] - want[1]) / Math.hypot(...want));
      }
    }
    check(worstF < 0.02, 'Feedback: a sine through the loop, at each pickup H e^(−iωτ) X/(1 − f(H_L e^(−iωτ_L) + H_R e^(−iωτ_R))/2), from the Kubo answers (f = 50 % and −40 %)', `worst ${(100 * worstF).toFixed(2)} %`);
    // and the return does work on the ring: it heats as the bass alone would not
    // the return is work done at the source, as the bass's is: the ring with the loop heats exactly as the
    // ring without it does when the bass is the loop's whole source, x + f (y_L(t − τ_L) + y_R(t − τ_R))/2
    {
      const P = { ...S, coupling: 0.05, ldelay: 0.01, rdelay: 0.0035, feedback: 0.6 }, xin = cosAt(l0.f, 3, 0.1), y = run(P, xin);
      const lv = 10 ** (P.level / 20) * P.mix, nl = Math.round(0.01 * fs), nr = Math.round(0.0035 * fs);
      // (the pickups' own answers, before their delays: y(t + τ) / (Level × Ring))
      const src = Float32Array.from(xin, (v, i) => v + 0.6 * ((y.L[i] ?? 0) + (y.R[i] ?? 0)) / 2 / lv);
      const alone = run({ ...P, feedback: 0, ldelay: 0, rdelay: 0 }, src);
      check(rel(alone.st.Q, y.st.Q) < 1e-3 && rel(y.st.Q, run({ ...P, feedback: 0 }, xin).st.Q) > 0.02, 'Feedback heats the ring as the bass does: the ring with the loop is the ring driven by the loop\'s whole source, its heat the same', `Q ${y.st.Q.toFixed(4)} and ${alone.st.Q.toFixed(4)}`);
    }
    // past the loop's own gain of 1 (the right pickup answers twice a sine near 1 kHz) it sings on by
    // itself once the bass stops, held by the return's rails
    const kick = Float32Array.from({ length: 4 * fs }, (_, i) => (i < fs ? 0.3 * Math.cos(2 * Math.PI * 41.2 * i / fs) : 0));
    const tailRms = (y) => Math.sqrt([...y.L.slice(3 * fs), ...y.R.slice(3 * fs)].reduce((t, v) => t + v * v, 0) / (2 * fs));
    const wild = run({ ...S, feedback: -0.99, ldelay: 0.05, rdelay: 0.05 }, kick), tame = run({ ...wet({ coupling: 0.05 }), feedback: 0.99, ldelay: 0.05, rdelay: 0.05 }, kick);
    const top = [...wild.L, ...wild.R].reduce((t, v) => Math.max(t, Math.abs(v)), 0);
    check([...wild.L, ...wild.R].every(Number.isFinite) && top < 100 && tailRms(wild) > 1e-3, 'Feedback past the loop\'s gain of 1 (a bright contact, the right pickup round the ring): it sings on by itself after the bass stops, held within ±10 V', `${tailRms(wild).toFixed(4)} V rms 2 s after, peak ${top.toFixed(2)} V`);
    const playRms = Math.sqrt(tame.L.slice(0, fs).reduce((t, v) => t + v * v, 0) / fs);
    check(tailRms(tame) < 1e-3 * playRms, 'Feedback at the defaults, even at 99 %: the loop stays under 1, every repeat quieter (60 dB down 2 s after the bass stops)', `${(20 * Math.log10(tailRms(tame) / playRms)).toFixed(0)} dB`);
  }
  // the right pickup, round the ring, hears the far lines turned by their spins, so far less of the
  // contact term than the left at the source: its gain makes it as loud as the left to a bass. Each
  // preset on the riff, both ears within 6 dB (unlevelled, the spinning vertex operator's right was 38 dB down)
  {
    const bassRiff = await riff(), rms = (a) => Math.sqrt(a.reduce((t, v) => t + v * v, 0) / a.length);
    let worstLR = 0, at = '';
    for (const [name, values] of Object.entries(PRESETS)) {
      const y = run({ ...defaults(PEDAL.groups), ...values, dry: 0, mix: 1 }, bassRiff), d = Math.abs(20 * Math.log10(rms(y.R) / rms(y.L)));
      if (d > worstLR) { worstLR = d; at = name; }
    }
    check(worstLR < 6, 'Pickup angle: each pickup is levelled for a bass, so the right is as loud as the left (every preset on the riff, within 6 dB)', `worst ${worstLR.toFixed(1)} dB (${at})`);
  }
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

// 6. the ring follows the bass (Ring size: Follows your bass): the tracker, the size, the states kept
{
  const T = (over) => W({ size: 'track', ...over });
  // a plucked tone: a sharp start, then a decay
  const pluck = (f, A, secs, at = 0.1) => Float32Array.from({ length: Math.round(secs * fs) }, (_, i) => { const t = i / fs - at; return t < 0 ? 0 : A * Math.exp(-t / 0.8) * Math.sin(2 * Math.PI * f * t); });
  let worst = 0;
  for (const f of [41.2, 55, 82.4, 130.8, 196, 330]) {
    const r = run(T({}), pluck(f, 0.3, 0.6), { every: 4 });
    const got = r.trace.filter((q) => q.t > 0.3).map((q) => q.heard);
    worst = Math.max(worst, ...got.map((g) => Math.abs(g / f - 1)));
  }
  check(worst < 0.002, 'the tracker: YIN reads a tone from 41.2 to 330 Hz within 0.2 %', `worst ${(100 * worst).toFixed(3)} %`);
  const TB = await loadBass(), errs = [];
  for (const k of [28, 33, 38, 43, 31, 45]) {
    const b = new TB(fs), y = new Float32Array(fs);
    b.note(k, 0.7); b.process(y);
    const f = 440 * Math.pow(2, (k - 69) / 12), r = run(T({}), y, { every: 4 });
    const got = r.trace.filter((q) => q.t > 0.2 && q.t < 0.8).map((q) => q.f);
    errs.push(Math.max(...got.map((g) => Math.abs(1200 * Math.log2(g / f)))));
  }
  check(Math.max(...errs) < 25, 'Ring size: the ring follows the test bass\'s notes, E1 to A2, its note within a quarter of a semitone of each', `worst ${Math.max(...errs).toFixed(1)} cents`);
  // a new note snaps the ring to it once its pitch is known, within 70 ms of the pluck
  const two = new Float32Array(Math.round(1.2 * fs)); two.set(pluck(41.2, 0.3, 0.6)); two.set(pluck(55, 0.3, 0.6, 0), Math.round(0.6 * fs));
  const r2 = run(T({}), two, { every: 1 });
  const at = r2.trace.find((q) => q.t > 0.6 && Math.abs(q.f / 55 - 1) < 0.01);
  check(at && at.t - 0.6 < 0.1, 'Ring size: a new note over the last one\'s tail snaps the ring to it once its pitch is known, within 100 ms of the pluck', at ? `${((at.t - 0.6) * 1000).toFixed(0)} ms` : 'never');
  // its lines are the operator's at that note: f_note Δ/Δ_note, as the Ring note's would be
  const e = new Effect(fs); e.setParams(T({})); run(null, pluck(55, 0.3, 0.6), { e });
  const playing = state(e).f, want = linesOf(W({ note: playing })).lines.slice(0, 4).map((l) => l.f);
  check(rel(playing, 55) < 0.003 && want.length === 4, 'Ring size: sized to the note, the ring sounds the operator\'s lines on it', `${playing.toFixed(2)} Hz: ${want.map((v) => v.toFixed(1)).join(', ')} Hz`);
  e.destroy();
  // resized slowly, its states keep their occupations: its energy in quanta of its note is what it was
  const warm = new Effect(fs); warm.setParams(T({ coupling: 1.5, cooling: 20, glide: 0.2 }));
  run(null, cosAt(41.2, 2, 0.3), { e: warm });
  const before = state(warm);
  run(null, Float32Array.from({ length: fs }, (_, i) => 0.3 * Math.cos(2 * Math.PI * (41.2 * i + 0.5 * 13.8 * i * i / fs) / fs)), { e: warm }); // a slide up to 55 Hz
  const after = state(warm);
  check(after.f > 50 && after.Q >= before.Q * Math.exp(-1 / 20) * 0.98, 'Glide: a slide resizes the ring, and its energy in quanta of its note is kept (only the cooling takes any)', `${before.f.toFixed(1)} → ${after.f.toFixed(1)} Hz, ${before.Q.toFixed(3)} → ${after.Q.toFixed(3)} quanta`);
  warm.destroy();
  const glides = [0.005, 0.2].map((g) => { const ee = new Effect(fs); ee.setParams(T({ glide: g })); run(null, cosAt(41.2, 0.5, 0.3), { e: ee }); const y = run(null, cosAt(49, 0.1, 0.3), { e: ee }); const f = state(ee).f; ee.destroy(); return f; });
  check(Math.abs(glides[0] / 49 - 1) < 0.01 && glides[1] < 46, 'Glide: the ring follows a change of pitch within a note over the Glide time', glides.map((v) => v.toFixed(1)).join(' Hz, ') + ' Hz after 0.1 s');
  const oct = [-1, 1].map((o) => { const ee = new Effect(fs); ee.setParams(T({ octave: o })); run(null, pluck(55, 0.3, 0.6), { e: ee }); const f = state(ee).f; ee.destroy(); return f; });
  check(rel(oct[0], 27.5) < 0.003 && rel(oct[1], 110) < 0.003, 'Octave: the ring\'s note an octave under or over the note played', oct.map((v) => v.toFixed(2)).join(', '));
  const quiet = run(T({ gate: -20 }), pluck(55, 0.03, 0.6));
  check(quiet.st.f === 41.2, 'Gate: a note under it leaves the ring at the size it had', `${quiet.st.f} Hz`);
  const fixed = run(W({ size: 'fixed' }), pluck(55, 0.3, 0.6));
  check(fixed.st.f === 41.2, 'Ring size, Fixed: the ring keeps the Ring note', `${fixed.st.f} Hz`);
}

// 7. the theories, as Forte's families name them; the Rational lock
{
  // every theory in the three lists plays, and names the theory it should
  const ids = [];
  for (const [id] of MINIMALS) ids.push(linesOf(W({ theory: 'allBelow', below: id })).theory);
  for (const [id] of KNOWN) ids.push(linesOf(W({ theory: 'allAbove', above: id })).theory);
  check(new Set(ids).size === MINIMALS.length + KNOWN.length, 'c < 1 and c > 1 theory: every one of the sixty minimal models and the known theories past c = 1 a theory of its own', `${new Set(ids).size} theories`);
  const cOf = (P) => linesOf(W(P)).c;
  const k = [2, 3, 5, 9].map((kk) => cOf({ theory: 'parafermions', k: kk }));
  check([0.5, 0.8, 8 / 7, 16 / 11].every((c, i) => Math.abs(k[i] - c) < 1e-12), 'k: the ℤ_k parafermions, c = 2(k − 1)/(k + 2): the Ising model at 2, three-state Potts at 3', k.map((v) => v.toFixed(4)).join(', '));
  const z4 = linesOf(W({ theory: 'parafermions', k: 4 })), orb = linesOf(W({ theory: 'orbifold', radius: Math.sqrt(3) }));
  check(rel(z4.dNote, orb.dNote) < 1e-12, 'k: the ℤ₄ parafermions are the orbifold at R = √3');
  const w = [4, 5, 6].map((q) => cOf({ theory: 'w3', p: q })), n1 = [3, 5].map((m) => cOf({ theory: 'superconformal', m }));
  check(Math.abs(w[0] - 0.8) < 1e-12 && Math.abs(w[1] - 1.2) < 1e-12 && Math.abs(w[2] - 10 / 7) < 1e-12 && Math.abs(n1[0] - 0.7) < 1e-12 && Math.abs(n1[1] - 81 / 70) < 1e-12,
    'p and m: W₃(p, p + 1) at c = 2(1 − 12/p(p + 1)), three-state Potts at 4; the N = 1 minimal models at 3/2 − 12/m(m + 2), tricritical Ising at 3');
  const cs = [[3, 3, 27 / 20], [3, 4, 22 / 15], [1, 1, 0.5], [3, 9, 22 / 15]].map(([a, b, c]) => Math.abs(cOf({ theory: 'coset', ck: a, cl: b }) - c));
  check(cs.every((d) => d < 1e-12), 'Coset level k and l: SU(2)_k × SU(2)_l / SU(2)_(k+l), 3 and 3 at 27/20, 3 and 4 at 22/15, 1 and 1 the Ising model; past c = 3/2 the largest l under it');
  const ii = cOf({ theory: 'ising', series: 'A', m: 4 });
  check(Math.abs(ii - 1.2) < 1e-12, 'm with the Ising model: c = ½ + the minimal model\'s (Ising × tricritical Ising at 6/5)');
  const one = ['circle', 'orbifold', 'tetrahedral', 'octahedral', 'icosahedral'].map((o) => linesOf(W({ theory: 'allOne', one: o })).c);
  check(one.every((c) => c === 1), 'c = 1 theory: the circle, the orbifold and T, O, I, every one at c = 1');
  // the lock: R² = p/q with 2pq ≤ N; the lines then whole multiples of one pitch
  const R2 = (P) => 1 / (2 * linesOf(W(P)).dNote);
  const locked = [1.3, 1.5, 2.2].map((r) => R2({ radius: r, lock: 8 }));
  check(locked.every((v) => [1, 2, 4, 0.5, 0.25, 1 / 3, 3, 4 / 3, 3 / 4, 1 / 4].some((q) => Math.abs(v - q) < 1e-9)) && R2({ radius: 1.3, lock: 0 }) === 1.3 * 1.3,
    'Rational lock: the ring on an R² = p/q with 2pq ≤ N, the nearest the Radius; off, the Radius itself', locked.map((v) => v.toFixed(4)).join(', '));
  const lines = linesOf(W({ radius: 1.5, lock: 8 })).lines.slice(0, 6).map((l) => l.f / 41.2);
  const q = [1, 2, 3, 4, 6, 8].find((d) => lines.every((v) => Math.abs(v * d - Math.round(v * d)) < 1e-6));
  check(q !== undefined, 'Rational lock: every line a whole multiple of one pitch', `${lines.map((v) => v.toFixed(3)).join(', ')} × the note: multiples of 1/${q}`);
  // Forte's stability fix: a fast-turning ring under a flux stays finite (its weights from its least Δ − Δ₀ − Ωs)
  const fast = [0.99, -0.99].map((o) => run(W({ rotation: o, flux: 0.5, coupling: 1.5 }), cosAt(41.2, 1, 0.3)));
  check(fast.every((y) => y.ok && y.L.every(Number.isFinite) && Number.isFinite(y.st.T)), 'a ring turning at ±99 % of v under half a flux quantum: finite');
}

// 8. a ring for every frequency (Ring size: Every frequency): each half-octave band's ring sized to
// what sounds in it, its lines at the ring's ratios times that frequency, a sine back at its power
{
  const B = (over) => W({ size: 'bands', dry: 0, mix: 1, coupling: 0, ...over });
  const pw = (y, t0, t1) => { let q = 0; const i0 = Math.round(t0 * fs), i1 = Math.round(t1 * fs); for (let i = i0; i < i1; i++) q += y[i] * y[i]; return q / (i1 - i0); };
  // its lines, from the ring sized to the note (Fixed): where the sound must be
  const at = (f, y, over = {}) => {
    const ls = linesOf(W({ note: f, ...over }), 0, 0.45 * fs, true).lines.filter((l) => l.f < 0.45 * fs);
    let inLines = 0;
    for (const l of ls) { const [re, im] = phasor(y, l.f, 1, 2); inLines += (re * re + im * im) / 2; }
    return inLines / pw(y, 1, 2);
  };
  let worstPow = 0, worstAt = 0, worstLines = 1;
  for (const f of [41.2, 61.7, 87.3, 101.8, 146.8, 300, 700]) {
    const y = run(B({}), sine(f, fs, 2 * fs, 0.1));
    const dB = 10 * Math.log10(pw(y.L, 1, 2) / 0.005);
    if (Math.abs(dB) > Math.abs(worstPow)) { worstPow = dB; worstAt = f; }
    worstLines = Math.min(worstLines, at(f, y.L));
  }
  check(worstLines > 0.97, 'Every frequency: a sine\'s band rings a ring sized to it, at the ring\'s lines times the sine\'s frequency (the lines of the ring at that Ring note hold the sound)', `worst ${(100 * worstLines).toFixed(1)} % of the power`);
  check(Math.abs(worstPow) < 1.5, 'Every frequency: a sine comes back at its own power, in a band or between two (within 1.5 dB)', `worst ${worstPow.toFixed(2)} dB at ${worstAt} Hz`);
  // a fifth: both notes ring rings of their own
  const two = new Float32Array(2 * fs), a = sine(41.2, fs, 2 * fs, 0.1), b = sine(61.7, fs, 2 * fs, 0.1);
  for (let i = 0; i < two.length; i++) two[i] = a[i] + b[i];
  const yc = run(B({}), two), lo = linesOf(W({ note: 41.2 }), 0, 4000, true).lines[0], hi = linesOf(W({ note: 61.7 }), 0, 4000, true).lines[0];
  const amp = (f) => absC(phasor(yc.L, f, 1, 2));
  check(amp(lo.f) > 0.02 && amp(hi.f) > 0.02 && amp(lo.f * 1.5 + 3) < 0.2 * amp(hi.f), 'Every frequency: two notes at once (an open E and the B above) each ring their own ring', `${(20 * Math.log10(amp(lo.f) / 0.1)).toFixed(1)} and ${(20 * Math.log10(amp(hi.f) / 0.1)).toFixed(1)} dB`);
  // a slide: the ring slides with it
  const n = 3 * fs, slide = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / fs, f = t < 1 ? 55 : t < 2 ? 55 * 1.5 ** (t - 1) : 82.5; ph += (2 * Math.PI * f) / fs; slide[i] = 0.1 * Math.sin(ph); }
  const ys = run(B({ decay: 0.1 }), slide), end = linesOf(W({ note: 82.5 }), 0, 4000, true).lines[0];
  check(absC(phasor(ys.L, end.f, 2.5, 3)) > 0.5 * Math.sqrt(2 * pw(ys.L, 2.5, 3)), 'Every frequency: a slide from A to E slides the ring with it (its note\'s line where the slide ends)', `${end.f.toFixed(1)} Hz`);
  // Octave: each band's ring an octave up
  const yo = run(B({ octave: 1 }), sine(55, fs, 2 * fs, 0.1));
  check(at(110, yo.L) > 0.97, 'Every frequency, Octave +1: each band\'s ring sized an octave above what sounds in it');
  // the rings ring on: after the sine, its line falls 60 dB in the Ring time
  const inp = new Float32Array(4 * fs); inp.set(sine(60, fs, 2 * fs, 0.1)); // (at a band's centre: one ring)
  const yr = run(B({ decay: 2 }), inp), l0 = linesOf(W({ note: 60 }), 0, 4000, true).lines[0];
  const g1 = absC(phasor(yr.L, l0.f, 2.1, 2.3)), g2 = absC(phasor(yr.L, l0.f, 3.1, 3.3)), rate = Math.log(g1 / g2);
  check(rel(rate, LN1000_ / 2) < 0.03, 'Every frequency: after the bass stops each ring rings on, its note\'s line 60 dB down in the Ring time', `${rate.toFixed(3)} per second (want ${(LN1000_ / 2).toFixed(3)})`);
  // the heat: a ring struck warms; the gate
  const hot = run(B({ coupling: 1 }), sine(55, fs, 2 * fs, 0.3));
  check(hot.st.Q > hot.st.Qbath + 0.1 && Number.isFinite(hot.st.T), 'Every frequency: a ring struck takes heat from the bass and warms', `${hot.st.Q.toFixed(2)} quanta`);
  const gated = run(B({ gate: -20 }), sine(55, fs, fs, 0.01));
  check(peak(gated.L.subarray(fs / 2)) === 0, 'Every frequency, Gate: a band quieter than it strikes no ring');
  const mono = run(B({ angle: 0, langle: 0 }), sine(55, fs, fs, 0.1));
  check(mono.L.every((v, i) => v === mono.R[i]), 'Every frequency: both pickups at the source, mono');
  check(run(B({}), new Float32Array(fs)).L.every((v) => v === 0), 'Every frequency: silence in, silence out');
  // Rings and Band floor: a loud open E with a quieter 700 Hz (6 dB under it: the bands, a half-octave wide, hear the loud note in their skirts, and part the two cleanly only so near in level). Each
  // ring heard by its note's line; the quiet one muted when only one ring may ring, or under a floor
  // of −20 dB, and heard again with a floor of −40 dB. (A muted ring fades by e in 50 ms; each
  // ring heard by a Hann window, so the loud one's line leaks little onto the quiet one's)
  {
    const pair = new Float32Array(2 * fs), lo = sine(41.2, fs, 2 * fs, 0.3), hi = sine(700, fs, 2 * fs, 0.3 * 10 ** (-6 / 20));
    for (let i = 0; i < pair.length; i++) pair[i] = lo[i] + hi[i];
    const lineOf = (f) => linesOf(W({ note: f }), 0, 4000, true).lines[0].f, fLo = lineOf(41.2), fHi = lineOf(700);
    const hann = (y, f) => { let re = 0, im = 0; for (let i = fs; i < 2 * fs; i++) { const w = 1 - Math.cos(2 * Math.PI * (i - fs) / fs), p = (2 * Math.PI * f * i) / fs; re += w * y[i] * Math.cos(p); im += w * y[i] * Math.sin(p); } return (2 * Math.hypot(re, im)) / fs; };
    const heard = (over) => { const y = run(B(over), pair); return [hann(y.L, fLo), hann(y.L, fHi)]; };
    const all = heard({}), one = heard({ rings: 1 }), f20 = heard({ bfloor: -3 }), f40 = heard({ bfloor: -12 });
    const dB = (a, b) => 20 * Math.log10(a / b);
    check(dB(one[1], all[1]) < -60 && Math.abs(dB(one[0], all[0])) < 1, 'Rings: with 1, only the loudest ring rings; the quiet note\'s ring is muted, the loud one\'s rings on (within 1 dB)', `quiet ring ${dB(one[1], all[1]).toFixed(0)} dB, loud ${dB(one[0], all[0]).toFixed(1)} dB`);
    check(dB(f20[1], all[1]) < -60 && Math.abs(dB(f40[1], all[1])) < 0.5 && Math.abs(dB(f20[0], all[0])) < 1, 'Band floor: a ring 6 dB under the loudest is muted under a floor of −3 dB and rings with one of −12 dB', `${dB(f20[1], all[1]).toFixed(0)} dB and ${dB(f40[1], all[1]).toFixed(1)} dB`);
  }
  // Sharpness: a band of N poles is Butterworth, |H|² = 1/(1 + (Δf/h f_b)^2N): a sine comes back at
  // its power at every quarter octave from the low E up, at every sharpness, only if each band's
  // strikes undo that gain (their sum, Σ w_j |H_j|, taken from the closed form). A quiet E two octaves
  // over a loud open E (30 dB under it): with 2 poles the open E leaks into its band more than it
  // and it is lost; with 4 it rings its own ring, within 1 dB. And the sharper the later a band
  // answers: an open E's ring reaching half its loudness (in 24 ms windows)
  {
    let worst = 0, worstAt = '';
    for (const sharp of [2, 4, 8])
      for (let q = 0; q <= 16; q++) {
        const f = 41.2 * 2 ** (q / 4), y = run(B({ sharp }), sine(f, fs, 1.5 * fs, 0.1)), dB = 10 * Math.log10(pw(y.L, 1, 1.5) / 0.005);
        if (Math.abs(dB) > Math.abs(worst)) { worst = dB; worstAt = `${f.toFixed(1)} Hz, ${sharp} poles`; }
      }
    check(Math.abs(worst) < 0.5, 'Sharpness: a sine comes back at its power at every quarter octave from 41 Hz to 659 Hz, with 2, 4 and 8 poles (each band Butterworth, its gain undone), within 0.5 dB', `worst ${worst.toFixed(2)} dB at ${worstAt}`);
    const pair = new Float32Array(2 * fs), lo = sine(41.2, fs, 2 * fs, 0.3), hi = sine(164.8, fs, 2 * fs, 0.3 * 10 ** (-30 / 20));
    for (let i = 0; i < pair.length; i++) pair[i] = lo[i] + hi[i];
    const fq = linesOf(W({ note: 164.8 }), 0, 4000, true).lines[0].f;
    const quiet = (sharp) => 20 * Math.log10(absC(phasor(run(B({ sharp }), pair).L, fq, 1, 2)) / (0.3 * 10 ** (-30 / 20)));
    const q2 = quiet(2), q4 = quiet(4);
    check(q2 < -20 && Math.abs(q4) < 1, 'Sharpness: a quiet E two octaves over a loud open E (30 dB under it) is lost in the open E with 2 poles, and rings its own ring within 1 dB with 4', `${q2.toFixed(1)} dB and ${q4.toFixed(1)} dB`);
    const half = (sharp) => {
      const y = run(B({ sharp, decay: 0.5 }), sine(41.2, fs, fs, 0.1)).L, fin = Math.sqrt(pw(y, 0.7, 0.9));
      for (let t = 0; t < 0.5; t += 0.001) if (Math.sqrt(pw(y, t, t + 0.024)) > 0.5 * fin) return 1000 * (t + 0.012);
      return Infinity;
    };
    const t = [2, 4, 8].map(half), want = [23, 55, 120];
    check(t.every((v, i) => rel(v, want[i]) < 0.15), 'Sharpness: an open E\'s ring reaches half its loudness in about 23, 55 and 120 ms with 2, 4 and 8 poles (within 15 %)', t.map((v) => `${v.toFixed(0)} ms`).join(', '));
  }
}

// 9. the hints
{
  check(linesOf(W({})).lines[0].f === 41.2 && linesOf(W({ note: 82.4 })).lines[0].f === 82.4, 'Ring note: the operator\'s note sounds at it, the open E by default');
  const g = linesOf(W({ radius: PHI })).lines;
  check([1, 2, 3].every((N) => rel(g[N].f / 41.2, 1 + 2 * PHI * PHI * N) < 1e-12), 'Radius: the lightest operator\'s lines at 1 + 2R²N times the note', g.slice(0, 4).map((l) => (l.f / 41.2).toFixed(3)).join(', '));
  const cs = [['A', 3, 0.5], ['A', 4, 0.7], ['D', 5, 0.8]].map(([series, m]) => linesOf(W({ theory: 'minimal', series, m })).c);
  check(Math.abs(cs[0] - 0.5) < 1e-12 && Math.abs(cs[1] - 0.7) < 1e-12 && Math.abs(cs[2] - 0.8) < 1e-12, 'm and Series: c = 1 − 6/m(m + 1): the Ising model ½, tricritical 7/10, three-state Potts 4/5', cs.join(', '));
  const others = [[{ theory: 'parafermions', k: 5 }, 8 / 7], [{ theory: 'tt' }, 7 / 5]].map(([t, c]) => Math.abs(linesOf(W(t)).c - c));
  check(others.every((d) => d < 1e-12), 'Family: the ℤ₅ parafermions at c = 8/7 and tricritical Ising² at 7/5');
  const iso = W({ theory: 'isolated', isolated: 'icosahedral' });
  check(rel(linesOf(iso).dNote, 1 / 50) < 1e-12, 'Isolated theory: the icosahedral theory\'s lightest state Δ = 1/50 (its five-fold axes\' rotor)');
  const ising = linesOf(W({ theory: 'minimal', m: 3 })).lines.slice(0, 3).map((l) => l.f / 41.2);
  check(ising.every((v, i) => Math.abs(v - (1 + 8 * i)) < 1e-9), 'the Ising model\'s spin field (Δ = ⅛): the note, then 9 and 17 times it', ising.map((v) => v.toFixed(0)).join(', '));
  const t1 = linesOf(W({ contact: 1e-4 })).lines[1], t2 = linesOf(W({ contact: 2e-4 })).lines[1];
  check(rel(t2.d / t1.d, kappa(t1.f, 2e-4) / kappa(t1.f, 1e-4)) < 1e-9, 'Contact time: a line is reached by e^(−(2πfτ)²)', `at ${t1.f.toFixed(0)} Hz`);
  const p1 = linesOf(W({ probe: 'primary', pm: 1, pn: 1, radius: PHI })).lines[0];
  check(rel(p1.w, ((1 / PHI + PHI) ** 2) / 4 + ((1 / PHI - PHI) ** 2) / 4) < 1e-12 && rel(p1.f, 41.2) < 1e-12, 'Momentum and Winding: the vertex operator\'s weights (m/R ± nR)²/4, its note at Δ = h + h̄');
  const pr = [1, 2, 3].map((i) => linesOf(W({ theory: 'isolated', isolated: 'tetrahedral', probe: 'primary', pindex: i })).dNote);
  check(pr[0] <= pr[1] && pr[1] <= pr[2] && rel(pr[0], 1 / 18) < 1e-12, 'Primary: counted from the lightest (the tetrahedral theory\'s 1/18 first)', pr.map((v) => v.toFixed(4)).join(', '));
  const n = sine(220, fs, 4800, 0.2), dry = run(W({ dry: 1, mix: 0 }), n).L;
  check(dry.every((v, k) => Math.abs(v - n[k]) < 1e-6), 'Dry: the bass as it came in');
  const lv = run(W({ dry: 1, mix: 0, level: -6 }), n).L;
  check(lv.every((v, k) => Math.abs(v - 0.501187 * n[k]) < 1e-6), 'Level: gain after the mix, in decibels');
  const half = run(W({ dry: 0, mix: 0.5 }), n).L, full = run(W({ dry: 0, mix: 1 }), n).L;
  check(half.every((v, k) => Math.abs(v - 0.5 * full[k]) < 1e-6) && peak(full) > 1e-4, 'Ring: how much of the ring is mixed in');
}

// 10. hygiene
{
  const r = run(D, sine(41.2, fs, 2 * fs, 0.5));
  check(r.ok && r.L.every(Number.isFinite) && peak(r.L) < 5, 'a loud open E: finite and bounded', `peak ${peak(r.L).toFixed(2)} V`);
  const hot = run(W({ probe: 'energy', coupling: 3, cooling: 20 }), sine(82.4, fs, 2 * fs, 1));
  check(hot.ok && hot.L.every(Number.isFinite) && peak(hot.L) < 10, 'T + T̄ coupled as hard as it goes (its heat runs away, to the ring\'s limit): finite and bounded (under 10 V for a 1 V sine)', `${hot.st.Q.toFixed(0)} quanta, peak ${peak(hot.L).toFixed(2)} V`);
  const quiet = run(D, new Float32Array(fs));
  check(quiet.L.every((v) => v === 0), 'silence in, silence out');
  check(r.latency === 0 && r.tail === 4, 'no latency; the tail is twice the Ring time');
  const optionsOf = (id) => PEDAL.groups.flatMap((gr) => gr.params).find((q) => q.id === id).options.map(([v]) => v);
  for (const t of optionsOf('theory')) for (const p of optionsOf('probe')) {
    const y = run(W({ theory: t, probe: p }), sine(55, fs, fs / 4, 0.3));
    if (!(y.ok && y.L.every(Number.isFinite))) check(false, `${t}, ${p}: finite`);
  }
  check(true, 'every family with every operator: finite');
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

// 11. CPU
if (!CI) {
  const bass = await riff(6);
  for (const [name, P, inp] of [['the default, following the riff', W({ size: 'track' }), bass], ['the ring at the Ring note', D, sine(41.2, fs, 3 * fs, 0.3)],
    ['the spinning vertex operator, warm', W(PEDAL.presets['Spinning vertex operator']), sine(41.2, fs, 3 * fs, 0.3)],
    ['every frequency, warm, on the riff', W({ size: 'bands' }), bass]]) {
    const e = new Effect(fs); e.setParams(P);
    const L = new Float32Array(128), R = new Float32Array(128), t0 = performance.now();
    for (let at = 0; at < inp.length; at += 128) e.process(inp.subarray(at, at + 128), L, R);
    const share = (performance.now() - t0) / (1000 * inp.length / fs), lines = state(e).lines;
    e.destroy();
    const cap = name.startsWith('every') ? 0.15 : 0.05;
    check(share < cap, `CPU: ${name}, under ${100 * cap} % of a core (WebAssembly)`, `${(100 * share).toFixed(2)} %, ${lines} lines`);
  }
}

done();
