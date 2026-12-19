// 2dcft-theories.js — which theory the Conformal Ring's controls name, after Forte's 2d CFTs
// (its 2dcft-params.js, copied here): the Family list picks a family of theories, and the sliders
// or the list under it one in it, as the engine does (native/pedals/2dcft/2dcft-engine.cpp
// memberOf); and the Rational lock, which holds the Radius on the rational theories, as the model's
// RationalLock does.

export const onLine = (P) => P.theory === 'circle' || P.theory === 'orbifold' || (P.theory === 'allOne' && (P.one === 'circle' || P.one === 'orbifold'));
// The Rational lock, as the engine's (native/pedals/2dcft/2dcft-model.h RationalLock): the R² = p/q the Radius slider K holds the ring on
// with the lock at N, or null when it is off. The rationals with 2pq ≤ N in reach, in increasing order; each holds
// the slider's travel out to where it meets the next, the gap between them shared in proportion to 1/pq.
const R_LO = 0.125, R_HI = 8;
let lockList = { N: -1, list: [] };
const rationalsHeld = (N) => {
  if (lockList.N === N) return lockList.list;
  const list = [], uLo = 2 * Math.log(R_LO), uHi = 2 * Math.log(R_HI);
  for (let a = 1; 2 * a <= N; a++) for (let b = 1; 2 * a * b <= N; b++) {
    const u = Math.log(a / b);
    if (gcd(a, b) === 1 && u >= uLo - 1e-12 && u <= uHi + 1e-12) list.push({ p: a, q: b, u });
  }
  list.sort((x, y) => x.u - y.u);
  return (lockList = { N, list }).list;
};
export const lockedRational = (K, N) => {
  const list = N > 0 ? rationalsHeld(Math.min(128, Math.round(N))) : [];
  if (!list.length) return null;
  const u = Math.min(2 * Math.log(R_HI), Math.max(2 * Math.log(R_LO), 2 * Math.log(K)));
  for (let i = 0; i + 1 < list.length; i++) {
    const a = list[i].p * list[i].q, b = list[i + 1].p * list[i + 1].q;
    if (u < list[i].u + ((list[i + 1].u - list[i].u) * b) / (a + b)) return list[i];
  }
  return list[list.length - 1];
};
const fraction = ({ p, q }) => (q === 1 ? `${p}` : `${p}/${q}`);
// The unitary minimal models, the c < 1 theories, in the engine's order (2dcft-model.h): m = 3 … 30, at each
// its A series, then D (m ≥ 5), then E (E₆ at m = 11, 12; E₇ at 17, 18; E₈ at 29, 30). c = 1 − 6/m(m + 1).
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const cOf = (m) => { const n = m * (m + 1) - 6, d = m * (m + 1), g = gcd(n, d); return `${n / g}/${d / g}`; };
const E = { 11: 'E₆', 12: 'E₆', 17: 'E₇', 18: 'E₇', 29: 'E₈', 30: 'E₈' };
const NAMED = { A3: 'Ising', A4: 'Tricritical Ising', A5: 'Tetracritical Ising', D5: 'Three-state Potts', A6: 'Pentacritical Ising', D6: 'Tricritical three-state Potts' };
export const MINIMALS = [];
// and the Ising model times each (IA3 …), c = ½ + c_m, for the views' names
export const ISINGS = [];
for (let m = 3; m <= 30; m++) {
  for (const series of ['A', 'D', 'E']) {
    if ((series === 'D' && m < 5) || (series === 'E' && !E[m])) continue;
    const id = `${series}${m}`, kind = series === 'E' ? E[m] : series, what = NAMED[id] ? `${NAMED[id]} (m = ${m}, ${kind})` : `m = ${m}, ${kind}`;
    MINIMALS.push([id, `${what}: c = ${cOf(m)}`]);
    const n = 3 * m * (m + 1) - 12, d = 2 * m * (m + 1), g = gcd(n, d);
    ISINGS.push([`I${id}`, `Ising × ${NAMED[id] ? `${NAMED[id]} (m = ${m}, ${kind})` : `the minimal model m = ${m}, ${kind}`}: c = ${d / g === 1 ? n / g : `${n / g}/${d / g}`}`]);
  }
}
// The known theories with 1 < c < 3/2 besides Ising × a minimal model, in the engine's order (2dcft-rational.h):
// the ℤ_k parafermions, the N = 1 minimal models, W₃(5, 6) and W₃(6, 7), two cosets of SU(2)s, the
// tricritical Ising model squared. c as a fraction in lowest terms.
const frac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const SUB = (n) => String(n).replace(/\d/g, (x) => '₀₁₂₃₄₅₆₇₈₉'[x]);
export const BEYONDS = [];
for (let k = 5; k <= 9; k++) BEYONDS.push([`Z${k}`, `ℤ${SUB(k)} parafermions: c = ${frac(2 * (k - 1), k + 2)}`]);
for (let m = 5; m <= 30; m++) BEYONDS.push([`N${m}`, `N = 1 minimal model, m = ${m}: c = ${frac(3 * m * (m + 2) - 24, 2 * m * (m + 2))}`]);
BEYONDS.push(['W5', 'W₃ minimal model W₃(5, 6): c = 6/5'], ['W6', 'W₃ minimal model W₃(6, 7): c = 10/7']);
BEYONDS.push(['C33', 'SU(2)₃ × SU(2)₃ / SU(2)₆: c = 27/20'], ['C43', 'SU(2)₄ × SU(2)₃ / SU(2)₇: c = 22/15']);
BEYONDS.push(['TT', 'Tricritical Ising²: c = 7/5']);
// The Family list picks a family of theories, and the sliders (or a short list) under it one in it. Some families
// run from below c = 1 to above it, so a theory met elsewhere is one of them too: where one is at c = 1 it is a point
// of the c = 1 lines (the ℤ₄ parafermions are the orbifold at R = √3), and below 1 a minimal model. member(P) gives
// the theory the controls name, as the engine does (native/pedals/2dcft/2dcft-engine.cpp
// memberOf): the model's id, and the radius where the family pins a point of the lines. controlsOf is
// its inverse, to the first family a theory is in.
export const ISOLATED = [['tetrahedral', 'Tetrahedral'], ['octahedral', 'Octahedral'], ['icosahedral', 'Icosahedral']];
export const C1 = [['circle', 'Circle'], ['orbifold', 'Orbifold'], ...ISOLATED];
export const FAMILIES = [ // (shorter than Forte's names: the pedal's readout shows them)
  ['allBelow', 'All c < 1'],
  ['allOne', 'All c = 1'],
  ['allAbove', 'All c > 1 known'],
  ['minimal', 'Minimal models'],
  ['circle', 'Circle'],
  ['orbifold', 'Orbifold'],
  ['isolated', 'Isolated: T, O, I'],
  ['parafermions', 'ℤ_k parafermions'],
  ['superconformal', 'N = 1 minimal'],
  ['w3', 'W₃ minimal'],
  ['coset', 'SU(2) cosets'],
  ['ising', 'Ising × minimal'],
  ['tt', 'Tricritical Ising²'],
];
export const C1_IDS = C1.map(([id]) => id);
// The known theories with 1 < c < 3/2 in order of c, those of one c in the order ℤ_k, N = 1, Ising × a minimal
// model, W₃, the cosets, tricritical Ising² (All 1 < c < 3/2): [id, name, c as [numerator, denominator]]. Ising ×
// Ising has c = 1: it is the orbifold at R = √2, and plays there.
const SHORT = { A4: 'tricritical Ising', A5: 'tetracritical Ising', D5: 'three-state Potts', A6: 'pentacritical Ising', D6: 'tricritical Potts' };
const cFrac = (id) => {
  const n = +id.replace(/^\D+/, '');
  if (id[0] === 'Z') return [2 * (n - 1), n + 2];
  if (id[0] === 'N') return [3 * n * (n + 2) - 24, 2 * n * (n + 2)];
  if (id[0] === 'I') return [3 * n * (n + 1) - 12, 2 * n * (n + 1)];
  return { W5: [6, 5], W6: [10, 7], C33: [27, 20], C43: [22, 15], TT: [7, 5] }[id];
};
const shortName = (id) => {
  const n = +id.replace(/^\D+/, '');
  if (id[0] === 'Z') return `ℤ${SUB(n)} parafermions`;
  if (id[0] === 'N') return `N = 1, m = ${n}`;
  if (id[0] === 'I') return `Ising × ${SHORT[id.slice(1)] ?? `${id[1] === 'E' ? E[n] : id[1]}, m = ${n}`}`;
  return { W5: 'W₃(5, 6)', W6: 'W₃(6, 7)', C33: 'SU(2)₃ × SU(2)₃ / SU(2)₆', C43: 'SU(2)₄ × SU(2)₃ / SU(2)₇', TT: 'tricritical Ising²' }[id];
};
const byFamily = [...BEYONDS.filter(([id]) => /^[ZN]/.test(id)), ...ISINGS.filter(([id]) => id !== 'IA3'), ...BEYONDS.filter(([id]) => !/^[ZN]/.test(id))].map(([id]) => id);
export const KNOWN = byFamily.map((id, i) => ({ id, i, c: cFrac(id) }))
  .sort((a, b) => a.c[0] * b.c[1] - b.c[0] * a.c[1] || a.i - b.i)
  .map(({ id, c }) => [id, `${shortName(id)} · c = ${frac(c[0], c[1])}`, c]);
const SQRT3 = Math.sqrt(3), SQRT6 = Math.sqrt(6);
const E_AT = [11, 12, 17, 18, 29, 30];
const whole = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v)));
const withSeries = (P) => P.theory === 'minimal' || P.theory === 'ising';
const withM = (P) => withSeries(P) || P.theory === 'superconformal';
// the m a theory with an m plays: the slider's, or with a series the nearest it has (D from m = 5, E only at 11, 12,
// 17, 18, 29 and 30)
export const mOf = (P) => {
  const m = whole(P.m, 3, 30);
  if (!withSeries(P)) return m;
  if (P.series === 'D') return Math.max(5, m);
  if (P.series === 'E') return E_AT.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a));
  return m;
};
// the coset's l: the slider's, or the largest under c = 3/2 at its k (from k = 3, l ≤ 7 − k)
export const lOf = (P) => Math.min(whole(P.cl, 1, 28), whole(P.ck, 1, 4) <= 2 ? 28 : 7 - whole(P.ck, 1, 4));
export const member = (P) => {
  switch (P.theory) {
    case 'minimal': return { id: `${P.series}${mOf(P)}` };
    case 'isolated': return { id: P.isolated };
    case 'parafermions': { const k = whole(P.k, 2, 9); return k === 2 ? { id: 'A3' } : k === 3 ? { id: 'D5' } : k === 4 ? { id: 'orbifold', R: SQRT3 } : { id: `Z${k}` }; }
    case 'superconformal': { const m = mOf(P); return m === 3 ? { id: 'A4' } : m === 4 ? { id: 'orbifold', R: SQRT6 } : { id: `N${m}` }; }
    case 'w3': { const p = whole(P.p, 4, 6); return { id: p === 4 ? 'D5' : `W${p}` }; }
    case 'coset': { // k and l one theory either way round: a level 1 makes a minimal model, a level 2 an N = 1 one
      const k = whole(P.ck, 1, 4), l = lOf(P), a = Math.min(k, l), b = Math.max(k, l);
      if (a === 1) return { id: `A${b + 2}` };
      if (a === 2) return b === 2 ? { id: 'orbifold', R: SQRT6 } : { id: `N${b + 2}` };
      return { id: b === 3 ? 'C33' : 'C43' };
    }
    case 'ising': return { id: `I${P.series}${mOf(P)}` };
    case 'tt': return { id: 'TT' };
    case 'allBelow': return { id: P.below };
    case 'allOne': return { id: P.one };
    case 'allAbove': return { id: P.above };
    default: return { id: P.theory }; // the circle, the orbifold
  }
};
export const theoryId = (P) => member(P).id;
export const controlsOf = (id) => {
  if (/^[ADE]\d+$/.test(id)) return { theory: 'minimal', series: id[0], m: +id.slice(1) };
  if (/^I[ADE]\d+$/.test(id)) return { theory: 'ising', series: id[1], m: +id.slice(2) };
  if (/^Z\d$/.test(id)) return { theory: 'parafermions', k: +id.slice(1) };
  if (/^N\d+$/.test(id)) return { theory: 'superconformal', m: +id.slice(1) };
  if (/^W\d$/.test(id)) return { theory: 'w3', p: +id.slice(1) };
  if (id === 'C33' || id === 'C43') return { theory: 'coset', ck: +id[1], cl: +id[2] };
  if (id === 'TT') return { theory: 'tt' };
  if (ISOLATED.some(([x]) => x === id)) return { theory: 'isolated', isolated: id };
  return { theory: id };
};
// the radius the ring is at: the family's point of the lines, or the Radius (held by the Rational lock, if on)
export const radiusOf = (P) => {
  const fixed = member(P).R;
  if (fixed) return fixed;
  const r = onLine(P) ? lockedRational(P.radius, P.lock) : null;
  return r ? Math.sqrt(r.p / r.q) : P.radius;
};
