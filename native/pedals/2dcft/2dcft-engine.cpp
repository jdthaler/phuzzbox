// 2dcft-engine.cpp — the Conformal Ring as an effect (2dcft-engine.h).

#include "2dcft-engine.h"

#include <algorithm>
#include <cmath>
#include <cstdlib>
#include <iterator>
#include <string_view>

namespace cft {

namespace {
constexpr double PI = 3.14159265358979323846;
constexpr double LN1000 = 6.907755278982137;       // ln 10³: a 60 dB fall
constexpr double H_OVER_K_NK = 0.04799243073366221; // h/k in nK·s (Planck's constant over Boltzmann's, both exact in SI)
constexpr double DSIGN = -1;                       // the sign of ∂_θ in ∂ (so ∂ takes the change in h)
constexpr double Q_MAX = 1e3;                       // quanta: past this the ring is held (its lines are long gone above fs/2)

// The theory the controls name (2dcft/src/2dcft-theories.js member, after Forte's 2dcft-engine.cpp
// memberOf): the Family's, and in it the one its sliders or list name. A family that runs across c = 1
// names a minimal model below it, and at it a point of the orbifold line, pinned at its radius (the ℤ₄
// parafermions at √3, the N = 1 model m = 4 and the coset SU(2)₂ × SU(2)₂ / SU(2)₄ at √6); R is 0 where
// the ring's radius is the Radius's.
constexpr int SERIES_A = 0, SERIES_D = 1, SERIES_E = 2;
int minimalIndex(int series, int m) { // in the catalog's order: m = 3 … 30, at each A, then D (m ≥ 5), then E
  static constexpr int E_AT[] = {11, 12, 17, 18, 29, 30};
  const auto hasE = [](int q) { for (int e : E_AT) if (e == q) return true; return false; };
  if (series == SERIES_D) m = std::max(m, 5);
  if (series == SERIES_E) { int best = E_AT[0]; for (int e : E_AT) if (std::abs(e - m) < std::abs(best - m)) best = e; m = best; }
  int i = 0;
  for (int q = 3; q < m; q++) i += 1 + (q >= 5) + hasE(q);
  return i + (series == SERIES_D ? 1 : series == SERIES_E ? 1 + (m >= 5) : 0);
}
// a theory past c = 1 by its id (c > 1 theory's keys): Z5 … Z9, N5 … N30, Ising × a minimal model, W5, W6, C33, C43, TT
model::Theory knownTheory(const char *id) {
  const int n = std::atoi(id + (id[0] == 'I' ? 2 : 1));
  switch (id[0]) {
    case 'Z': return static_cast<model::Theory>(model::BEYOND0 + n - 5);
    case 'N': return static_cast<model::Theory>(model::BEYOND0 + 5 + n - 5);
    case 'I': return static_cast<model::Theory>(model::ISING0 + minimalIndex(id[1] == 'D' ? SERIES_D : id[1] == 'E' ? SERIES_E : SERIES_A, n));
    case 'W': return static_cast<model::Theory>(model::BEYOND0 + 31 + (n == 6));
    case 'C': return static_cast<model::Theory>(model::BEYOND0 + 33 + (id[1] == '4'));
    default: return static_cast<model::Theory>(model::BEYOND0 + 35); // TT
  }
}
struct Member { model::Theory t; double R = 0; };
template <size_t N> const char *keyOf(const double *P, int id, const char *const (&keys)[N]) {
  return keys[std::clamp(static_cast<int>(std::lround(P[id])), 0, static_cast<int>(N) - 1)];
}
Member memberOf(const double *P) {
  const auto whole = [&](int id, int lo, int hi) { return std::clamp(static_cast<int>(std::lround(P[id])), lo, hi); };
  const auto minimal = [](int series, int mm) { return static_cast<model::Theory>(model::MINIMAL0 + minimalIndex(series, mm)); };
  const auto beyond = [](int i) { return static_cast<model::Theory>(model::BEYOND0 + i); }; // Z5 … Z9, N5 … N30, W5, W6, C33, C43, TT
  const int sr = whole(Param::series, 0, 2), mm = whole(Param::m, 3, 30);
  const std::string_view fam = keyOf(P, Param::theory, theoryKeys);
  if (fam == "minimal") return {minimal(sr, mm)};
  if (fam == "orbifold") return {model::ORBIFOLD};
  if (fam == "isolated") return {static_cast<model::Theory>(model::TETRAHEDRAL + whole(Param::isolated, 0, 2))};
  if (fam == "parafermions") {
    const int kk = whole(Param::k, 2, 9);
    if (kk == 2) return {minimal(SERIES_A, 3)};
    if (kk == 3) return {minimal(SERIES_D, 5)};
    if (kk == 4) return {model::ORBIFOLD, std::sqrt(3.0)};
    return {beyond(kk - 5)};
  }
  if (fam == "superconformal") {
    if (mm == 3) return {minimal(SERIES_A, 4)};
    if (mm == 4) return {model::ORBIFOLD, std::sqrt(6.0)};
    return {beyond(5 + mm - 5)};
  }
  if (fam == "w3") { const int q = whole(Param::p, 4, 6); return {q == 4 ? minimal(SERIES_D, 5) : beyond(31 + q - 5)}; }
  if (fam == "coset") { // k and l one theory either way round; l at most the largest under c = 3/2
    const int kk = whole(Param::ck, 1, 4), l = std::min(whole(Param::cl, 1, 28), kk <= 2 ? 28 : 7 - kk);
    const int a = std::min(kk, l), b = std::max(kk, l);
    if (a == 1) return {minimal(SERIES_A, b + 2)};
    if (a == 2) return b == 2 ? Member{model::ORBIFOLD, std::sqrt(6.0)} : Member{beyond(5 + b + 2 - 5)};
    return {beyond(b == 3 ? 33 : 34)};
  }
  if (fam == "ising") return {static_cast<model::Theory>(model::ISING0 + minimalIndex(sr, mm))};
  if (fam == "tt") return {beyond(35)};
  if (fam == "allBelow") return {static_cast<model::Theory>(model::MINIMAL0 + whole(Param::below, 0, static_cast<int>(std::size(belowChoices)) - 1))};
  if (fam == "allOne") return {static_cast<model::Theory>(model::CIRCLE + whole(Param::one, 0, static_cast<int>(std::size(oneChoices)) - 1))};
  if (fam == "allAbove") return {knownTheory(keyOf(P, Param::above, aboveKeys))};
  return {model::CIRCLE};
}
} // namespace

Ring ringOf(const double *P) {
  Ring r;
  const Member mb = memberOf(P);
  r.t = mb.t;
  const bool line = r.t == model::CIRCLE || r.t == model::ORBIFOLD;
  if (mb.R > 0) r.R = mb.R; // a family's point of the lines
  else if (line) { // the Radius, held on the rational theories by the lock
    static thread_local model::RationalLock lock;
    lock.set(static_cast<int>(std::lround(P[Param::lock])));
    r.R = std::clamp(std::exp(lock.lnR(std::log(std::clamp(P[radius], 1.0, model::R_MAX)))), 1.0, model::R_MAX);
  } else r.R = 1.0;
  r.flux = r.t == model::CIRCLE ? model::fluxOf(P[flux]) : 0;
  static constexpr model::Probe PROBES[] = {model::ENERGY, model::MODULUS, model::LIGHTEST, model::PRIMARY};
  r.p = PROBES[std::clamp(static_cast<int>(P[probe]), 0, 3)];
  if (line) { r.q.m = static_cast<int>(std::lround(P[pm])); r.q.n = static_cast<int>(std::lround(P[pn])); r.q.sector = 0; }
  else r.q.index = static_cast<int>(std::lround(P[pindex]));
  if (r.p == model::MODULUS && !model::probeExists(r.p, r.t)) r.p = model::ENERGY; // the minimal models have no modulus
  if (r.p == model::PRIMARY && !model::probeExists(r.p, r.t, r.q)) r.p = model::LIGHTEST; // the identity is no source
  r.fNote = P[note];
  r.dNote = model::probeNote(r.p, r.t, r.R, r.q);
  r.rotation = std::clamp(P[rotation], -0.99, 0.99);
  r.theta = P[angle] * PI / 180;
  r.thetaL = P[langle] * PI / 180;
  r.readL = static_cast<int>(std::lround(P[lread])); r.readR = static_cast<int>(std::lround(P[rread]));
  if (r.p == model::ENERGY) { // (T + T̄ at the source: each pickup's operator, the circle's own among them there)
    const bool circle = r.t == model::CIRCLE, ising = r.t == model::MINIMAL0;
    r.opL = static_cast<int>(std::lround(P[circle ? lopc : ising ? lopi : lop])); r.opR = static_cast<int>(std::lround(P[circle ? ropc : ising ? ropi : rop]));
    if (ising) { if (r.opL == 4) r.opL = 7; if (r.opR == 4) r.opR = 7; } // (the Ising model's ε)
  }
  r.tau = P[contact];
  r.t60 = std::max(0.01, P[decay]);
  r.hOverK = H_OVER_K_NK * r.fNote / r.dNote;
  return r;
}

int ringLines(const Ring &r, double beta, double fmax, Line *dest, int max, model::ProbeWork &work, bool prune) {
  static thread_local model::ProbeLine raw[Engine::RAW]; // (fixed arrays: no allocation)
  static thread_local Line out[Engine::RAW];
  max = std::min(max, Engine::RAW);
  const double toHz = r.fNote / r.dNote, reach = std::pow(2 * PI * toHz * r.tau, 2);
  const int n = model::probeLines(r.p, r.t, r.R, beta, r.rotation, r.theta, r.dNote * fmax / r.fNote, raw, Engine::RAW, work, nullptr, r.q, reach, r.flux);
  // each pickup's weights: the right θ round one way, the left θ_L the other (the angle φ = −θ_L).
  // Round the ring a line's states of spin s arrive turned by e^(isφ): c(φ) = conj(xa(φ) − xe(φ)), the
  // ring taking the line less its giving it back, each with the momentum it takes as it takes ω (the
  // commutator's two terms, m → n and n → m, turned alike), and as the weights are real
  // c(−φ) = conj c(φ); at the source c = pa − pe. The lines are asked of
  // the model again at each other angle needed (the same lines, in the same order, turned otherwise)
  static thread_local model::ProbeLine rawX[Engine::RAW];
  static thread_local std::complex<double> cw[5][Engine::RAW];
  const double fmaxW = r.dNote * fmax / r.fNote;
  const auto at = [&](double phi, std::complex<double> *dst) {
    if (phi == 0) { for (int i = 0; i < n; i++) dst[i] = raw[i].pa - raw[i].pe; return; }
    const model::ProbeLine *src = raw;
    int nX = n;
    if (std::abs(phi) != r.theta) { nX = model::probeLines(r.p, r.t, r.R, beta, r.rotation, std::abs(phi), fmaxW, rawX, Engine::RAW, work, nullptr, r.q, reach, r.flux); src = rawX; }
    for (int i = 0, j = 0; i < n; i++) {
      const model::ProbeLine *ql = nullptr;
      if (j < nX && src[j].key == raw[i].key) ql = &src[j++];
      else for (int m = 0; m < nX; m++) if (src[m].key == raw[i].key) { ql = &src[m]; j = m + 1; break; }
      const std::complex<double> c = ql ? std::conj(std::complex<double>(ql->xar - ql->xer, ql->xai - ql->xei)) : 0.0;
      dst[i] = phi < 0 ? std::conj(c) : c;
    }
  };
  // and what each pickup reads: O, or a descendant, the same correlator differentiated at the pickup.
  // ∂ₜ multiplies a line by i ω (in quanta of the ring: i w), ∂_θ is dc/dφ (a state of spin s: ±i s),
  // and the chiral ∂ and ∂̄, (∂ₜ ∓ ∂_θ)/2 in this angle's sense, take i(w + s)/2 and i(w − s)/2: the
  // change in h, the left movers' share, or in h̄, the right movers'. (In units of the note's Δ.)
  constexpr double EPS = 1e-4;
  const auto pickup = [&](double phi, int read, std::complex<double> *dst) {
    at(phi, dst);
    if (read == 0) return;
    const double u = 1 / r.dNote;
    if (read == 1) { for (int i = 0; i < n; i++) dst[i] *= std::complex<double>(0, raw[i].w * u); return; }
    at(phi + EPS, cw[3]); at(phi - EPS, cw[4]);
    for (int i = 0; i < n; i++) {
      const std::complex<double> dth = (cw[3][i] - cw[4][i]) / (2 * EPS) * u, dt = dst[i] * std::complex<double>(0, raw[i].w * u);
      dst[i] = read == 2 ? dth : read == 3 ? 0.5 * (dt + DSIGN * dth) : 0.5 * (dt - DSIGN * dth);
    }
  };
  // and an operator of its own at each pickup, with T + T̄ at the source. T moves the left movers alone
  // and T̄ the right, so each line of T + T̄ is T's or T̄'s (or both, at one frequency): its states'
  // spin s = ±Δ, and ∂_θ takes the two apart, c = c_T + c_T̄ with ∂_θ c_T = DSIGN i w c_T and ∂_θ c_T̄ = −DSIGN i w c_T̄.
  // A pickup reading O′ hears Σ (p_a − p_b) ⟨a|O′|b⟩⟨b|T + T̄|a⟩: of a line of T at level k, whose weight
  // is ⟨[L_k, L_−k]⟩ = 2k⟨h⟩ + c(k³ − k)/12 = W, T hears W, T − T̄ hears W (and −W̄ of T̄'s), and on the
  // circle (L_−k = Σ a_−k+j a_j/2, a_0 = p_L) the modulus ∂X∂̄X, through its a_k ā_0, hears
  // ⟨[a_k p_R, L_−k]⟩ = k⟨p_L p_R⟩ and ∂X, through a_k, hears k⟨p_L⟩ (T̄'s lines: ā_k, the same with
  // p_L and p_R exchanged). Each operator normalised as T + T̄ is, by its own two-point function
  // (T's c/2 a side: T or T̄ alone √2 times; ∂X∂̄X's and ∂X's 1, against T + T̄'s √c)
  static thread_local std::complex<double> ref[2][Engine::RAW];
  const model::ZeroModes zm = (r.opL >= 4 && r.opL <= 6) || (r.opR >= 4 && r.opR <= 6) ? model::zeroModes(r.t, r.R, beta, r.rotation, r.flux) : model::ZeroModes{};
  const double cc = model::centralCharge(r.t);
  // and the Ising model's ε, through the σ states: [L_k, ε(1)] = (k + 1)h ε + ∂ε, so a line of T at
  // level k is heard by ⟨[L_k, ε]⟩ = k h_ε ⟨ε⟩ (h_ε = ½), ⟨ε⟩ the ring's one-point function, from the
  // σ module alone (C_σεσ = ½): silent cold, where the ring is in its vacuum and ⟨ε⟩ = 0
  double eps = 0;
  model::ZeroModes hw = zm;
  if (r.opL == 7 || r.opR == 7) {
    const double om = model::turnable(r.rotation);
    eps = beta > 0 ? model::isingEnergy(beta * (1 - om), beta * (1 + om)) : 0;
    if (beta > 0) { const model::Ensemble e = model::ensemble(r.t, r.R, beta, r.rotation, r.flux); hw.h = e.h; hw.hb = e.hb; }
  }
  const auto ear = [&](double phi, int op, int read, std::complex<double> *dst, std::complex<double> *rf) {
    pickup(phi, read, rf);
    if (op == 0) { std::copy(rf, rf + n, dst); return; }
    at(phi, dst); at(phi + EPS, cw[3]); at(phi - EPS, cw[4]);
    const double u = 1 / r.dNote;
    for (int i = 0; i < n; i++) {
      const double k = raw[i].w;
      if (!(k > 1e-9)) { dst[i] = 0; continue; }
      const std::complex<double> q = (cw[3][i] - cw[4][i]) / (2 * EPS) / std::complex<double>(0, DSIGN * k);
      const std::complex<double> cT = 0.5 * (dst[i] + q), cTb = 0.5 * (dst[i] - q);
      const double vir = cc * (k * k * k - k) / 12, W = 2 * k * hw.h + vir, Wb = 2 * k * hw.hb + vir;
      const double over = W > 1e-12 ? 1 / W : 0, overB = Wb > 1e-12 ? 1 / Wb : 0;
      double fT = 0, fTb = 0;
      switch (op) {
        case 1: fT = 1; fTb = -1; break;                                                // T − T̄
        case 2: fT = std::sqrt(2.0); break;                                               // T
        case 3: fTb = std::sqrt(2.0); break;                                              // T̄
        case 4: fT = k * zm.plpr * over * std::sqrt(cc); fTb = k * zm.plpr * overB * std::sqrt(cc); break; // ∂X∂̄X
        case 5: fT = k * zm.pl * over * std::sqrt(cc); break;                             // ∂X
        case 6: fTb = k * zm.pr * overB * std::sqrt(cc); break;                           // ∂̄X
        case 7: fT = k * 0.5 * eps * over * std::sqrt(cc); fTb = k * 0.5 * eps * overB * std::sqrt(cc); break; // ε
      }
      const std::complex<double> eL = fT * cT, eR = fTb * cTb, iw(0, k * u);
      switch (read) { // (each half, a left or a right mover, differentiated as its own states are)
        case 0: dst[i] = eL + eR; break;
        case 1: dst[i] = iw * (eL + eR); break;
        case 2: dst[i] = DSIGN * iw * (eL - eR); break;
        case 3: dst[i] = iw * eL; break;
        default: dst[i] = iw * eR; break;
      }
    }
  };
  ear(-r.thetaL, r.opL, r.readL, cw[0], ref[0]);
  ear(r.theta, r.opR, r.readR, cw[1], ref[1]);
  int k = 0;
  for (int i = 0; i < n; i++) {
    const model::ProbeLine &pl = raw[i];
    const double f = toHz * pl.w;
    if (!(f >= 1 && f < fmax)) continue;
    const double kappa = std::exp(-std::pow(2 * PI * f * r.tau, 2));
    Line &L = out[k++];
    L.key = pl.key; L.f = f; L.w = pl.w; L.pa = pl.pa; L.pe = pl.pe;
    L.d = kappa * (pl.pa - pl.pe);
    L.cL = kappa * cw[0][i];
    L.cR = kappa * cw[1][i];
    L.refL = kappa * ref[0][i];
    L.refR = kappa * ref[1][i];
    L.gamma = std::max(pl.w / r.dNote, 0.5) * LN1000 / r.t60;
  }
  // and only the lines within 80 dB of the strongest, as a bass would ring them: each line's answer to
  // a sine, |c|/γ, weighed by a bass's spectrum (falling as 1/f² above 200 Hz)
  const auto loud = [](const Line &l) { return std::max({std::abs(l.cL), std::abs(l.cR), std::abs(l.refL), std::abs(l.refR)}) / l.gamma / (1 + (l.f / 200) * (l.f / 200)); };
  double top = 0;
  for (int i = 0; i < k; i++) top = std::max(top, loud(out[i]));
  int kept = 0;
  for (int i = 0; i < k; i++) if (!prune || loud(out[i]) >= 1e-4 * top) out[kept++] = out[i];
  // the loudest max of them, in increasing frequency (the model ranks them by the energy they carry,
  // which favours the high ones; a bass rings the low ones)
  if (kept > max) {
    std::nth_element(out, out + max, out + kept, [&](const Line &a, const Line &b) { return loud(a) > loud(b); });
    std::sort(out, out + max, [](const Line &a, const Line &b) { return a.f < b.f; });
    kept = max;
  }
  std::copy(out, out + kept, dest);
  return kept;
}

double ringMean(const Ring &r, double beta) {
  if (!(beta > 0)) return 0;
  return model::ensemble(r.t, r.R, beta, r.rotation, r.flux).mean;
}

double ringBeta(const Ring &r, double mean, double guess) {
  if (!(mean > 1e-12)) return 0;
  return model::solveBeta(r.t, r.R, mean, r.rotation, guess, guess > 0 ? 12 : 80, nullptr, r.flux);
}

Engine::Engine(double fs) : Effect(fs) {
  dlL.assign(static_cast<size_t>(std::ceil(DELAY_MAX * fs)) + CHUNK + 2, 0.f); dlR = dlL;
  tracker.setRate(fs);
  bands.setRate(fs);
  for (int i = 0; i < kParamCount; i++) P[i] = kParams[i].def;
  setParams(P);
  reset();
}

void Engine::setQuality(phuzzbox::Quality q) {
  Effect::setQuality(q);
  maxLines = pick(LINES, LINES / 2, LINES / 4);
  dirty = true;
}

void Engine::setParams(const double *Pn) {
  for (int i = 0; i < kParamCount; i++) P[i] = Pn[i];
  ring = ringOf(P);
  if (tracking() && fBank > 0) { ring.fNote = fBank; ring.hOverK = H_OVER_K_NK * ring.fNote / ring.dNote; } // (the size the bass gave it)
  else fTarget = ring.fNote;
  betaBath = P[bath] > 0 ? ring.hOverK / P[bath] : 0;
  Qbath = ringMean(ring, betaBath) / ring.dNote;
  // build now what the theory builds lazily (its primaries, its tables), so the audio thread never does
  ringLines(ring, betaBath, 0.45 * fs, lines, maxLines, pw);
  ringBeta(ring, std::max(Q, 1e-3) * ring.dNote);
  if (fresh) Q = Qbath; // (a ring that has not played yet starts at the bath's temperature)
  if (everyBand()) bathBands();
  dirty = true;
}

void Engine::bathBands() {
  const double oct = std::pow(2.0, std::lround(P[octave]));
  for (int k = 0; k < Bands::NB; k++) {
    const double hk = H_OVER_K_NK * bands.ringNote(k, oct) / ring.dNote;
    bands.setBath(k, P[bath] > 0 ? ringMean(ring, hk / P[bath]) / ring.dNote : 0);
  }
}

void Engine::reset() {
  b = Bank{};
  nSlots = 0; rampLeft = 0; nLines = 0;
  Q = Qbath; beta = betaBath; power = 0; work = 0; Qlines = -1;
  fresh = true;
  sinceLines = sincePost = sinceFlush = 0;
  tracker.reset(); fHeard = 0; pending = false; pendingLeft = 0;
  // the ring back at the Ring note
  fBank = 0; fTarget = ring.fNote = P[note]; ring.hOverK = H_OVER_K_NK * ring.fNote / ring.dNote;
  betaBath = P[bath] > 0 ? ring.hOverK / P[bath] : 0;
  Qbath = ringMean(ring, betaBath) / ring.dNote;
  Q = Qbath; beta = betaBath;
  bathBands(); bands.reset();
  std::fill(dlL.begin(), dlL.end(), 0.f); std::fill(dlR.begin(), dlR.end(), 0.f); dlAt = 0;
  dirty = true;
}

// The ring at the note f: every line's frequency moves with it (a line at Δ sounds at f Δ/Δ_note), its
// resonator's state kept, so what rings goes on ringing, moved; its damping is the Ring time's, which
// does not move. The weights (the contact's reach, the gain) follow at the next relines.
void Engine::resize(double f) {
  if (!(f > 0) || fBank <= 0 || std::abs(f / fBank - 1) < 1e-6) { if (fBank <= 0) fBank = f; return; }
  const double ratio = f / fBank, T = 1 / fs;
  for (int s = 0; s < nSlots; s++) {
    if (!b.used[s]) continue;
    const double om = b.w[s] * ratio, g = b.g[s];
    const std::complex<double> p = std::exp(std::complex<double>(-g * T, om * T));
    const std::complex<double> bin = b.leaving[s] ? 0.0 : (p - 1.0) / std::complex<double>(-g, om);
    b.w[s] = static_cast<float>(om);
    b.pr[s] = static_cast<float>(p.real()); b.pi[s] = static_cast<float>(p.imag());
    b.inr[s] = static_cast<float>(bin.real()); b.ini[s] = static_cast<float>(bin.imag());
  }
  for (int i = 0; i < nLines; i++) lines[i].f *= ratio;
  fBank = f;
  ring.fNote = f;
  ring.hOverK = H_OVER_K_NK * f / ring.dNote;
}

// The tracker over a chunk of the bass, then the ring's size: a new note snaps it to the note once its
// pitch is known (the first reading 40 ms after its start, so the last note's tail is out of the
// window), within 80 ms or not at all; between notes it glides to each reading over the Glide time,
// while the bass is over the Gate. Octave sets where the ring's note sits against the note played.
void Engine::follow(const float *in, int m) {
  const double gateV = std::pow(10, P[gate] / 20), oct = std::pow(2.0, std::lround(P[octave]));
  bool snap = false;
  for (int k = 0; k < m; k++) {
    tracker.push(in[k], gateV);
    if (tracker.onset) { pending = false; }
    if (tracker.struck) { pending = true; pendingLeft = 0.08 * fs; tracker.fresh = false; }
    if (pending && --pendingLeft <= 0) pending = false;
    if (tracker.fresh) {
      tracker.fresh = false;
      if (tracker.f0 > 0 && tracker.env() > gateV) {
        fHeard = tracker.f0;
        fTarget = std::clamp(fHeard * oct, 5.0, 4000.0);
        if (pending) { pending = false; snap = true; }
      }
    }
  }
  if (fHeard <= 0) return;
  const double now = fBank > 0 ? fBank : ring.fNote;
  const double a = snap ? 1 : 1 - std::exp(-m / (fs * std::max(P[glide], 1e-4)));
  const double f = now * std::pow(fTarget / now, a);
  resize(f);
  // the weights again at a new note, or once the ring has moved 2 % since they were computed
  if (snap || (sinceLines >= 16 && std::abs(f / fLines - 1) > 0.02)) dirty = true;
}

// The lines at the ring's energy now, onto the bank's slots: a line keeps the slot of its name, so a
// line that moves (the radius, the heat) rings on; a new one starts from rest; one that is gone fades
// out over a chunk; and the pickups' gain, which follows the lines.
void Engine::relines() {
  const double T = 1 / fs;
  if (tracking() && fBank > 0 && std::abs(ring.fNote / fLines - 1) > 1e-9) { // the bath, in quanta of the ring's note now
    betaBath = P[bath] > 0 ? ring.hOverK / P[bath] : 0;
    Qbath = ringMean(ring, betaBath) / ring.dNote;
  }
  fLines = fBank = ring.fNote;
  beta = ringBeta(ring, std::min(Q, Q_MAX) * ring.dNote, beta);
  lineBeta = beta; Qlines = Q; sinceLines = 0;
  nLines = ringLines(ring, beta, 0.45 * fs, lines, maxLines, pw);
  // the left pickup's gain, so that the ring's loudest answer there to a sine in a bass's range (30 Hz
  // to 1 kHz) comes back at the sine's own level, whatever the ring's temperature: the answer at ω, at
  // each line below 1 kHz (where it peaks) and between them, is H(ω) = Σ (c/(γ − i(ωₗ − ω)) − c̄/(γ + i(ωₗ + ω)))/i
  // over every line, the ones far off as well (their sum is the ring's stiffness, its contact term).
  // The left pickup, at the source, hears that contact term whole; round the ring the far lines arrive
  // turned by their spins and mostly cancel, so the right pickup can hear 40 dB less of a bass. Its gain
  // makes it as loud as the left to a bass: the same power, ∫ |H|² over a bass's spectrum (falling as
  // 1/f² above 200 Hz), from the answer between the lines (on a sixth-of-an-octave grid) and each
  // line's own peak (π |c|²/γ)
  double powL = 0, powR = 0;
  const auto bass = [](double f) { const double u = 1 + (f / 200) * (f / 200); return 1 / (u * u); };
  double peakL = 0;
  const auto answer = [&](double om, double dw) {
    std::complex<double> hL = 0, hR = 0;
    for (int i = 0; i < nLines; i++) {
      const Line &l = lines[i];
      const double ol = 2 * PI * l.f;
      const double da = om - ol, db = ol + om, na = 1 / (l.gamma * l.gamma + da * da), nb = 1 / (l.gamma * l.gamma + db * db);
      const std::complex<double> a(l.gamma * na, -da * na), b(l.gamma * nb, -db * nb); // (by hand: std::complex's division guards infinities, slowly)
      hL += l.refL * a - std::conj(l.refL) * b; // (levelled on the source's own operator: an operator of the
      hR += l.refR * a - std::conj(l.refR) * b; // pickup's own is heard as loud as it is beside it, silent if so)
    }
    if (dw == 0) peakL = std::max(peakL, std::abs(hL));
    else { const double w = bass(om / (2 * PI)) * dw; powL += w * std::norm(hL); powR += w * std::norm(hR); }
  };
  for (int i = 0; i < nLines && lines[i].f < 1000; i++) answer(2 * PI * lines[i].f, 0);
  for (int k = 0; k < 9; k++) answer(2 * PI * 30 * std::pow(1000.0 / 30, k / 8.0), 0);
  constexpr int GRID = 31; // (30 Hz to 1 kHz in sixths of an octave)
  for (int k = 0; k < GRID; k++) { const double om = 2 * PI * 30 * std::pow(1000.0 / 30, (k + 0.5) / GRID); answer(om, om * std::log(1000.0 / 30) / GRID); }
  for (int i = 0; i < nLines && lines[i].f < 1000; i++) {
    const Line &l = lines[i];
    const double w = bass(l.f) * PI / l.gamma;
    powL += w * std::norm(l.refL); powR += w * std::norm(l.refR);
  }
  gainTarget = peakL > 0 ? 1 / peakL : 0;
  // (a right pickup on a node of every line a bass reaches hears next to nothing: it is lifted at most
  // 40 dB above the left, so the far lines' rounding errors are never brought up to be heard)
  gainTargetR = gainTarget * std::min(100.0, powR > 0 ? std::sqrt(powL / powR) : 100.0);
  if (fresh) { gain = gainTarget; gainR = gainTargetR; fresh = false; }
  gainStep = (gainTarget - gain) / CHUNK; gainStepR = (gainTargetR - gainR) / CHUNK; gainLeft = CHUNK; // (with the lines' weights, over the same chunk)

  // a slot of the line's name first, else one at its frequency (the model names a line one way cold and
  // another warm), else a free one
  bool keep[SLOTS] = {};
  int slotOf[LINES];
  for (int i = 0; i < nLines; i++) {
    slotOf[i] = -1;
    for (int j = 0; j < nSlots; j++) if (b.used[j] && b.key[j] == lines[i].key && !keep[j]) { slotOf[i] = j; keep[j] = true; break; }
  }
  for (int i = 0; i < nLines; i++) {
    if (slotOf[i] >= 0) continue;
    const float om = static_cast<float>(2 * PI * lines[i].f);
    for (int j = 0; j < nSlots; j++) if (b.used[j] && !keep[j] && std::abs(b.w[j] - om) <= 1e-5f * om) { slotOf[i] = j; keep[j] = true; b.key[j] = lines[i].key; break; }
  }
  for (int i = 0; i < nLines; i++) {
    const Line &l = lines[i];
    int s = slotOf[i];
    if (s < 0) {
      for (int j = 0; j < SLOTS; j++) if (!b.used[j]) { s = j; break; }
      if (s < 0) continue; // (every slot busy: the line waits for the next time)
      b.used[s] = true; b.key[s] = l.key; b.zr[s] = b.zi[s] = 0;
      b.cLr[s] = b.cLi[s] = b.cRr[s] = b.cRi[s] = b.d[s] = 0;
      nSlots = std::max(nSlots, s + 1);
    }
    keep[s] = true;
    b.leaving[s] = false;
    const double om = 2 * PI * l.f;
    const std::complex<double> p = std::exp(std::complex<double>(-l.gamma * T, om * T));
    b.pr[s] = static_cast<float>(p.real()); b.pi[s] = static_cast<float>(p.imag());
    // the source into the line, held over each sample: z ← p z + (p − 1)/(iω − γ) J, exact for a J that
    // is constant across a sample (so a bass, far below the lines' sample rate, drives the far lines right)
    const std::complex<double> bin = (p - 1.0) / std::complex<double>(-l.gamma, om);
    b.w[s] = static_cast<float>(om); b.g[s] = static_cast<float>(l.gamma);
    b.inr[s] = static_cast<float>(bin.real()); b.ini[s] = static_cast<float>(bin.imag());
    b.dcLr[s] = static_cast<float>((l.cL.real() - b.cLr[s]) / CHUNK); b.dcLi[s] = static_cast<float>((l.cL.imag() - b.cLi[s]) / CHUNK);
    b.dcRr[s] = static_cast<float>((l.cR.real() - b.cRr[s]) / CHUNK); b.dcRi[s] = static_cast<float>((l.cR.imag() - b.cRi[s]) / CHUNK);
    b.dd[s] = static_cast<float>((l.d - b.d[s]) / CHUNK);
  }
  for (int j = 0; j < nSlots; j++) {
    if (!b.used[j] || keep[j]) continue;
    b.leaving[j] = true; b.inr[j] = b.ini[j] = 0;
    b.dcLr[j] = -b.cLr[j] / CHUNK; b.dcLi[j] = -b.cLi[j] / CHUNK; b.dcRr[j] = -b.cRr[j] / CHUNK; b.dcRi[j] = -b.cRi[j] / CHUNK; b.dd[j] = -b.d[j] / CHUNK;
  }
  rampLeft = CHUNK;
}

// Every frequency: the lines' ratios to the ring's note, from the ring at the hottest band's energy
// (without the contact, which each band's ring applies at its own frequencies)
void Engine::relinesBands() {
  Ring r = ring;
  r.tau = 0;
  r.fNote = 110; // (any: the lines are taken as ratios to it)
  beta = ringBeta(r, std::min(Q, Q_MAX) * r.dNote, beta);
  lineBeta = beta; Qlines = Q; sinceLines = 0;
  static thread_local Line got[Bands::LINES];
  static thread_local Bands::In in[Bands::LINES];
  const int n = ringLines(r, beta, 110 * Bands::RMAX, got, std::min(maxLines, Bands::LINES), pw);
  // (lines at one frequency are one line: their weights add, as the one resonator would hear them)
  int m = 0;
  for (int k = 0; k < n; k++) {
    const double r = got[k].f / 110;
    int j = 0;
    while (j < m && std::abs(in[j].r - r) > 1e-9 * r) j++;
    if (j < m) { in[j].d += got[k].d; in[j].cL += got[k].cL; in[j].cR += got[k].cR; in[j].refL += got[k].refL; in[j].refR += got[k].refR; continue; }
    in[m++] = {got[k].key, r, got[k].d, got[k].gamma, got[k].cL, got[k].cR, got[k].refL, got[k].refR};
  }
  bands.setLines(in, m);
  nLines = 0;
}

void Engine::processBands(const float *in, float *L, float *R, int n) {
  const double lv = std::pow(10, P[level] / 20), wetMix = P[mix], dryMix = P[dry];
  const double gateV = std::pow(10, P[gate] / 20), oct = std::pow(2.0, std::lround(P[octave]));
  const int dL = delayOf(P[ldelay]), dR = delayOf(P[rdelay]), fL = std::max(dL, CHUNK), fR = std::max(dR, CHUNK), N = static_cast<int>(dlL.size());
  const float fb = static_cast<float>(0.5 * P[feedback]), rail = static_cast<float>(RETURN_MAX);
  int i = 0;
  while (i < n) {
    if (dirty) { relinesBands(); dirty = false; }
    else if (++sinceLines >= 16 && std::abs(Q - Qlines) > 0.03 * Q + 1e-4) relinesBands();
    const int m = std::min(n - i, CHUNK);
    float oL[CHUNK] = {}, oR[CHUNK] = {}, src[CHUNK];
    // the source: the bass, and the Feedback's return (here at least a chunk late: the bands take it a chunk at a time)
    for (int k = 0; k < m; k++) {
      int a = dlAt + k - fL, c = dlAt + k - fR;
      if (a < 0) a += N;
      if (c < 0) c += N;
      const float back = fb != 0 ? std::clamp(fb * (dlL[a] + dlR[c]), -rail, rail) : 0.f;
      src[k] = in[i + k] + (std::isfinite(back) ? back : 0.f);
    }
    const double Q0 = bands.Q[bands.hottest];
    bands.process(src, oL, oR, m, gateV, oct, P[contact], P[coupling], std::max(P[cooling], 1e-3), static_cast<int>(std::lround(P[rings])), P[bfloor] > -60 ? std::pow(10, P[bfloor] / 20) : 0, static_cast<int>(std::lround(P[sharp])));
    for (int k = 0; k < m; k++) {
      dlL[dlAt] = oL[k]; dlR[dlAt] = oR[k];
      L[i + k] = static_cast<float>(lv * (dryMix * in[i + k] + wetMix * tapped(dlL, dL)));
      R[i + k] = static_cast<float>(lv * (dryMix * in[i + k] + wetMix * tapped(dlR, dR)));
      if (++dlAt == N) dlAt = 0;
    }
    // the hottest ring's heat is the ring's, and the loudest band's ring the one the page shows
    const int hb = bands.hottest, lb = bands.loudest();
    const double dQ = bands.Q[hb] - Q0;
    Q = bands.Q[hb]; Qbath = bands.Qbath[hb];
    work += std::max(0.0, dQ);
    power += (std::max(0.0, dQ) / (m / fs) - power) * (1 - std::exp(-m / fs / 0.05));
    if (lb >= 0) { fHeard = bands.f[lb]; ring.fNote = bands.ringNote(lb, oct); ring.hOverK = H_OVER_K_NK * ring.fNote / ring.dNote; }
    i += m;
    sincePost += m;
    if (sincePost >= static_cast<int>(fs / 30)) {
      sincePost = 0;
      phuzzbox::Message msg;
      msg.type = MSG_HEAT;
      const float v[] = {static_cast<float>(Q), static_cast<float>(temperature()), static_cast<float>(beta), static_cast<float>(power),
                         static_cast<float>(Qbath), static_cast<float>(bands.lineCount()), static_cast<float>(work), 1.0f,
                         static_cast<float>(ring.fNote), static_cast<float>(lb >= 0 ? fHeard : 0), static_cast<float>(lb >= 0 ? bands.env[lb] : 0)};
      msg.count = sizeof v / sizeof *v;
      std::copy(v, v + msg.count, msg.values);
      post(msg);
      // the loudest lines ringing now, over every band's ring
      struct Amp { float a, f; } amps[Bands::NB * Bands::LINES];
      int na = 0;
      double norm = 0;
      for (int k = 0; k < bands.lineCount(); k++) norm += std::norm(bands.line(k).cL);
      norm = norm > 0 ? 1 / std::sqrt(norm) : 0;
      for (int b2 = 0; b2 < Bands::NB; b2++)
        for (int k = 0; k < bands.lineCount(); k++) {
          const double a = bands.lineAmp(b2, k);
          if (a > 0) amps[na++] = {static_cast<float>(a * std::abs(bands.line(k).cL) * norm), static_cast<float>(bands.line(k).r * bands.ringNote(b2, oct))};
        }
      const int top = std::min(na, 45);
      std::partial_sort(amps, amps + top, amps + na, [](const Amp &x, const Amp &y) { return x.a > y.a; });
      for (int at = 0; at < top; at += 15) {
        phuzzbox::Message lm;
        lm.type = MSG_LINES;
        const int c = std::min(15, top - at);
        for (int j = 0; j < c; j++) { lm.values[2 * j] = amps[at + j].f; lm.values[2 * j + 1] = amps[at + j].a; }
        lm.count = static_cast<uint16_t>(2 * c);
        post(lm);
      }
    }
  }
}

void Engine::process(const float *in, float *L, float *R, int n) {
  if (everyBand()) { processBands(in, L, R, n); return; }
  const double T = 1 / fs, lv = std::pow(10, P[level] / 20), wetMix = P[mix], dryMix = P[dry];
  const int dL = delayOf(P[ldelay]), dR = delayOf(P[rdelay]), fL = std::max(dL, 1), fR = std::max(dR, 1), N = static_cast<int>(dlL.size());
  const float fb = static_cast<float>(0.5 * P[feedback]), rail = static_cast<float>(RETURN_MAX);
  int i = 0;
  while (i < n) {
    if (tracking()) follow(in + i, std::min(n - i, CHUNK));
    const double heatScale = 2 * P[coupling] * P[coupling] * 2 * PI * ring.fNote * T; // quanta per (the bank's Σ dγ(ω|z|² − J Im z)) per sample
    // a chunk: the lines again when the parameters changed, or when the energy has moved by more than 3 %
    // (at most every 16 chunks, a fiftieth of a second: the ring warms and cools slower than that)
    if (dirty) { relines(); dirty = false; }
    else if (++sinceLines >= 16 && std::abs(Q - Qlines) > 0.03 * Q + 1e-4) relines();
    const int m = std::min(n - i, CHUNK);
    double heat = 0;
    for (int k = i; k < i + m; k++) {
      // the source: the bass, and what the Feedback gives back of the two pickups, each as it was its delay ago
      const float back = fb != 0 ? std::clamp(fb * (tapped(dlL, fL) + tapped(dlR, fR)), -rail, rail) : 0.f;
      const float x = in[k] + (std::isfinite(back) ? back : 0.f);
      const bool ramp = rampLeft > 0;
      // the bank, eight slots abreast (so it vectorises without reassociating the sums)
      float aL[8] = {}, aR[8] = {}, aH[8] = {};
      float *__restrict zr = b.zr, *__restrict zi = b.zi;
      const float *__restrict pr = b.pr, *__restrict pi = b.pi, *__restrict inr = b.inr, *__restrict ini = b.ini, *__restrict w = b.w, *__restrict g = b.g;
      const float *__restrict cLr = b.cLr, *__restrict cLi = b.cLi, *__restrict cRr = b.cRr, *__restrict cRi = b.cRi, *__restrict d = b.d;
      const int ns = (nSlots + 7) & ~7;
      for (int s0 = 0; s0 < ns; s0 += 8)
        for (int j = 0; j < 8; j++) {
          const int s = s0 + j;
          const float r = pr[s] * zr[s] - pi[s] * zi[s] + inr[s] * x, q = pr[s] * zi[s] + pi[s] * zr[s] + ini[s] * x;
          zr[s] = r; zi[s] = q;
          aL[j] += cLr[s] * q + cLi[s] * r;
          aR[j] += cRr[s] * q + cRi[s] * r;
          aH[j] += d[s] * g[s] * (w[s] * (r * r + q * q) - x * q); // (what the line loses to the ring: below)
        }
      if (ramp) {
        for (int s = 0; s < ns; s++) { b.cLr[s] += b.dcLr[s]; b.cLi[s] += b.dcLi[s]; b.cRr[s] += b.dcRr[s]; b.cRi[s] += b.dcRi[s]; b.d[s] += b.dd[s]; }
      }
      float oL = 0, oR = 0, h = 0;
      for (int j = 0; j < 8; j++) { oL += aL[j]; oR += aR[j]; h += aH[j]; }
      if (ramp && --rampLeft == 0) {
        for (int s = 0; s < nSlots; s++) {
          b.dcLr[s] = b.dcLi[s] = b.dcRr[s] = b.dcRi[s] = b.dd[s] = 0;
          if (b.leaving[s]) { b.used[s] = b.leaving[s] = false; b.zr[s] = b.zi[s] = b.cLr[s] = b.cLi[s] = b.cRr[s] = b.cRi[s] = b.d[s] = b.inr[s] = b.ini[s] = b.pr[s] = b.pi[s] = 0; }
        }
        while (nSlots > 0 && !b.used[nSlots - 1]) nSlots--;
      }
      heat += h;
      if (gainLeft > 0) { gain += gainStep; gainR += gainStepR; if (--gainLeft == 0) { gain = gainTarget; gainR = gainTargetR; } }
      dlL[dlAt] = static_cast<float>(2 * gain * oL); dlR[dlAt] = static_cast<float>(2 * gainR * oR);
      L[k] = static_cast<float>(lv * (dryMix * in[k] + wetMix * tapped(dlL, dL)));
      R[k] = static_cast<float>(lv * (dryMix * in[k] + wetMix * tapped(dlR, dR)));
      if (++dlAt == N) dlAt = 0;
    }
    // the work the bass did on the ring this chunk, then the bath's share
    const double dQ = heatScale * heat;
    work += dQ; Q += dQ;
    power += (dQ / (m * T) - power) * (1 - std::exp(-m * T / 0.05));
    Q = Qbath + (Q - Qbath) * std::exp(-m * T / P[cooling]);
    Q = std::clamp(Q, 0.0, Q_MAX);
    if (!std::isfinite(Q)) Q = Qbath;
    i += m;
    sincePost += m; sinceFlush += m;
    if (sinceFlush >= 1024) {
      sinceFlush = 0;
      for (int s = 0; s < nSlots; s++) if (std::abs(b.zr[s]) + std::abs(b.zi[s]) < 1e-30f) b.zr[s] = b.zi[s] = 0;
    }
    if (sincePost >= static_cast<int>(fs / 30)) {
      sincePost = 0;
      phuzzbox::Message msg;
      msg.type = MSG_HEAT;
      const float v[] = {static_cast<float>(Q), static_cast<float>(temperature()), static_cast<float>(beta), static_cast<float>(power),
                         static_cast<float>(Qbath), static_cast<float>(nLines), static_cast<float>(work), static_cast<float>(gain),
                         static_cast<float>(ring.fNote), static_cast<float>(fHeard), static_cast<float>(tracker.env())};
      msg.count = sizeof v / sizeof *v;
      std::copy(v, v + msg.count, msg.values);
      post(msg);
      // the loudest lines ringing now: frequency and amplitude at the pickups (volts, before Ring and Level)
      struct Amp { float a, f; } amps[SLOTS];
      int na = 0;
      for (int s = 0; s < nSlots; s++) {
        if (!b.used[s] || b.leaving[s]) continue;
        const float c = 0.5f * (static_cast<float>(gain) * std::hypot(b.cLr[s], b.cLi[s]) + static_cast<float>(gainR) * std::hypot(b.cRr[s], b.cRi[s]));
        amps[na++] = {2 * c * std::hypot(b.zr[s], b.zi[s]), b.w[s] / static_cast<float>(2 * PI)};
      }
      const int top = std::min(na, 45);
      std::partial_sort(amps, amps + top, amps + na, [](const Amp &x, const Amp &y) { return x.a > y.a; });
      for (int at = 0; at < top; at += 15) {
        phuzzbox::Message lm;
        lm.type = MSG_LINES;
        const int c = std::min(15, top - at);
        for (int j = 0; j < c; j++) { lm.values[2 * j] = amps[at + j].f; lm.values[2 * j + 1] = amps[at + j].a; }
        lm.count = static_cast<uint16_t>(2 * c);
        post(lm);
      }
    }
  }
}

} // namespace cft
