// thermal-circuit.mjs — the Thermal Ring's physics written again here, independently of the C++
// (native/pedals/thermal, Forte's ring), for test/thermal-tests.mjs:
//   the compact boson's states on a ring, enumerated from its lattice of momenta and windings and
//     its oscillators (the partition numbers by Euler's recurrence), and its thermal spectrum;
//   the Ising model's states from its free fermion: the characters as products, expanded;
//   β from the mean energy by bisection.

// the partition numbers p(0 … n), by Euler's pentagonal recurrence
export function partitions(n) {
  const p = new Float64Array(n + 1);
  p[0] = 1;
  for (let k = 1; k <= n; k++) {
    let s = 0;
    for (let j = 1; ; j++) {
      const g1 = (j * (3 * j - 1)) / 2, g2 = (j * (3 * j + 1)) / 2, sg = j % 2 ? 1 : -1;
      if (g1 > k) break;
      s += sg * p[k - g1];
      if (g2 <= k) s += sg * p[k - g2];
    }
    p[k] = s;
  }
  return p;
}

// Every state of the circle at radius R up to Δ ≤ D, as lines: { d: Δ, n: how many, spins: Map(s → n) },
// equal Δ merged (to 1e-9). A primary (m, n): h = (m/R + nR)²/4, h̄ = (m/R − nR)²/4; over it, a and b
// oscillator levels, p(a) p(b) states of spin h − h̄ + a − b.
export function circleStates(R, D) {
  const p = partitions(Math.ceil(D) + 1), out = new Map();
  const M = Math.ceil(Math.sqrt(2 * D) * R) + 1, W = Math.ceil(Math.sqrt(2 * D) / R) + 1;
  for (let m = -M; m <= M; m++) for (let w = -W; w <= W; w++) {
    const h = (m / R + w * R) ** 2 / 4, hb = (m / R - w * R) ** 2 / 4;
    for (let a = 0; h + hb + a <= D; a++) for (let b = 0; h + hb + a + b <= D; b++) {
      const d = h + hb + a + b, s = Math.round(m * w + a - b), c = p[a] * p[b];
      const k = Math.round(d * 1e9);
      const L = out.get(k) ?? { d, n: 0, spins: new Map() };
      L.n += c; L.spins.set(s, (L.spins.get(s) ?? 0) + c);
      out.set(k, L);
    }
  }
  return [...out.values()].sort((x, y) => x.d - y.d);
}

// The Ising model's states up to Δ ≤ D, from its free Majorana fermion: with x = q^(1/2),
// χ₀ ± χ_½ = Π (1 ± x^(2n−1)) and χ_{1/16} = Π (1 + q^n) (each times a power of q that only shifts
// h), Z = |χ₀|² + |χ_½|² + |χ_{1/16}|².
export function isingStates(D) {
  const K = Math.ceil(2 * D) + 2; // terms in x = q^(1/2)
  const prod = (sign) => { // Π_n (1 + sign x^(2n−1)) as a series in x
    let s = new Float64Array(K + 1); s[0] = 1;
    for (let k = 1; k <= K; k += 2) { const t = new Float64Array(K + 1); for (let i = 0; i <= K; i++) { t[i] += s[i]; if (i + k <= K) t[i + k] += sign * s[i]; } s = t; }
    return s;
  };
  const A = prod(1), B = prod(-1);
  const chi0 = [], chiHalf = [], chiSig = [];
  for (let i = 0; i <= K; i++) { const e = (A[i] + B[i]) / 2, o = (A[i] - B[i]) / 2; if (i % 2 === 0 && e) chi0.push([i / 2, e]); if (i % 2 === 1 && o) chiHalf.push([i / 2, o]); }
  // Π (1 + q^n): distinct parts
  let s = new Float64Array(K + 1); s[0] = 1;
  for (let k = 1; k <= K; k++) { const t = new Float64Array(K + 1); for (let i = 0; i <= K; i++) { t[i] += s[i]; if (i + k <= K) t[i + k] += s[i]; } s = t; }
  for (let i = 0; i <= K; i++) if (s[i]) chiSig.push([1 / 16 + i, s[i]]);
  const out = new Map();
  for (const chi of [chi0, chiHalf, chiSig]) for (const [h, a] of chi) for (const [hb, b] of chi) {
    const d = h + hb;
    if (d > D) continue;
    const k = Math.round(d * 1e9), L = out.get(k) ?? { d, n: 0, spins: new Map() }, sp = Math.round(h - hb);
    L.n += a * b; L.spins.set(sp, (L.spins.get(sp) ?? 0) + a * b);
    out.set(k, L);
  }
  return [...out.values()].sort((x, y) => x.d - y.d);
}

// The ring holding eps quanta of its gap: β with ⟨Δ⟩ = eps × gap (bisection in ln β), the states' Z,
// and each line's amplitude, a²/2 = eps × Δ n e^(−βΔ) / Σ Δ n e^(−βΔ) (the energy its states hold),
// and the cross-spectrum at a pickup θ round the ring, Σ_s n_s e^(isθ) / n.
export function thermal(states, gap, eps, theta = 0) {
  const meanAt = (b) => { let z = 0, e = 0; for (const s of states) { const w = s.n * Math.exp(-b * s.d); z += w; e += s.d * w; } return { z, e: e / z }; }; // (the vacuum among the states, at Δ = 0)
  let lo = Math.log(1e-4), hi = Math.log(1e4);
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (meanAt(Math.exp(mid)).e > eps * gap) lo = mid; else hi = mid; }
  const beta = Math.exp((lo + hi) / 2), { z } = meanAt(beta);
  let total = 0;
  const lines = states.filter((s) => s.d > 0).map((s) => { const pw = s.d * s.n * Math.exp(-beta * s.d); total += pw; let xr = 0; for (const [sp, c] of s.spins) xr += c * Math.cos(sp * theta); return { d: s.d, f: s.d / gap, pw, cpsi: xr / s.n }; });
  for (const l of lines) l.a = Math.sqrt((2 * eps * l.pw) / total);
  return { beta, Z: z, lines };
}
