// 2dcft-circuit.mjs — the Conformal Ring's physics written again here, independently of the C++
// (native/pedals/2dcft, Forte's model), for test/2dcft-tests.mjs:
//   the compact boson's partition function on a ring, summed from its lattice of momenta and
//     windings and its oscillators (Euler's product), and its mean dimension;
//   a scalar primary's correlator on the ring from the conformal map of the plane to the cylinder,
//     its lines and weights read off by a discrete Fourier transform, not from a formula for them;
//   the energy density's lines from the Virasoro algebra and the KMS condition;
//   a rotor's ladder under a flux (Aharonov and Bohm), from its energies (m + a)²/2R².

// The circle at radius R (R ≥ 1 here: R and 1/R are one theory), at inverse temperature β in units of
// the energy per unit Δ. ln Z and ⟨Δ⟩ = −∂ ln Z/∂β, from Σ_{m,n} e^(−β(m²/2R² + n²R²/2)) times
// Π_k (1 − e^(−βk))^(−2).
export function circle(R, beta) {
  let z = 0, e = 0;
  const M = Math.ceil(Math.sqrt(80 * 2 * R * R / beta)) + 2, Nw = Math.ceil(Math.sqrt(80 * 2 / (R * R * beta))) + 2;
  for (let m = -M; m <= M; m++) for (let n = -Nw; n <= Nw; n++) {
    const d = (m * m) / (2 * R * R) + (n * n * R * R) / 2, b = Math.exp(-beta * d);
    z += b; e += d * b;
  }
  let lnosc = 0, eosc = 0;
  for (let k = 1; k < 100000; k++) {
    const q = Math.exp(-beta * k);
    if (q < 1e-18) break;
    lnosc += -2 * Math.log1p(-q);
    eosc += (2 * k * q) / (1 - q);
  }
  return { lnZ: Math.log(z) + lnosc, mean: e / z + eosc };
}

// Cardy's high-temperature limit of a c = 1 ring's mean dimension (the modular transform of Z):
// ⟨Δ⟩ → π²/(3β²) + 1/12 as β → 0 (−1/12 being the vacuum's Casimir energy, measured from).
export const cardy = (beta) => (Math.PI * Math.PI) / (3 * beta * beta) + 1 / 12;

// A chiral factor of a primary's correlator on the cylinder, (1 − e^(−i(u − iε)))^(−2h): the plane's
// z^(−2h) carried to the ring by z = e^(−iw). Sampled round the ring and Fourier transformed (a plain
// DFT), the coefficient of e^(−iau) is the weight of the level-a descendant line, times e^(−aε).
export function chiralWeights(h, A, eps = 0.05, Npts = 4096) {
  const out = new Float64Array(A + 1), q = Math.exp(-eps);
  const re = new Float64Array(Npts), im = new Float64Array(Npts);
  for (let j = 0; j < Npts; j++) {
    const u = (2 * Math.PI * j) / Npts;
    // 1 − q e^(−iu), its modulus and argument (the principal branch: its real part is positive)
    const xr = 1 - q * Math.cos(u), xi = q * Math.sin(u);
    const lnr = 0.5 * Math.log(xr * xr + xi * xi), arg = Math.atan2(xi, xr);
    const mag = Math.exp(-2 * h * lnr), ph = -2 * h * arg;
    re[j] = mag * Math.cos(ph); im[j] = mag * Math.sin(ph);
  }
  for (let a = 0; a <= A; a++) {
    let s = 0;
    for (let j = 0; j < Npts; j++) { const u = (2 * Math.PI * j) / Npts; s += re[j] * Math.cos(a * u) - im[j] * Math.sin(a * u); }
    out[a] = s / Npts / Math.pow(q, a);
  }
  return out;
}
// The lines of a primary (h, h̄) on a cold ring: at Δ + N, the weight Σ_{a+b=N} w_a(h) w_b(h̄), and its
// cross-spectrum at a pickup θ round the ring, Σ w_a w_b e^(i(h − h̄ + a − b)θ).
export function primaryLines(h, hb, Nmax, theta = 0) {
  const wa = chiralWeights(h, Nmax), wb = chiralWeights(hb, Nmax), out = [];
  for (let N = 0; N <= Nmax; N++) {
    let p = 0, xr = 0, xi = 0;
    for (let a = 0; a <= N; a++) {
      const w = wa[a] * wb[N - a], s = h - hb + a - (N - a);
      p += w; xr += w * Math.cos(s * theta); xi += w * Math.sin(s * theta);
    }
    out.push({ delta: h + hb + N, p, xr, xi });
  }
  return out;
}

// T + T̄'s lines on a ring of c at ⟨h⟩ (the left movers'; the same for the right at rest): the commutator
// ⟨[L_k, L_−k]⟩ = 2k⟨L₀⟩ + c(k³ − k)/12 is the algebra's (Virasoro), whatever the state; KMS splits it into
// the ring taking k, (that)/(1 − e^(−βk)), and giving it, e^(−βk) times that. χ″ at the source, both
// chiral halves: twice one half's commutator.
export const energyCommutator = (k, h, c = 1) => 2 * (2 * k * h + (c * (k ** 3 - k)) / 12);

// The rotor under a flux a (in quanta): the zero mode's states m at (m + a)²/2R², measured from the
// ground state's. cos(X/R) moves m by ±1, so the cold ring's lines (from its ground state, m = 0 for
// a < ½) stand at the energy of m = ±1 above it: (1 ± 2a)/2R².
export const fluxLines = (R, a) => [(1 + 2 * a) / (2 * R * R), (1 - 2 * a) / (2 * R * R)];
