// thermal-ring.cpp — a struck ring's thermal spectrum (thermal-ring.h): Forte's 2D CFT keyboard's
// Ring (2dcft-engine.cpp), copied without the quench, its fdlibm calls the C library's.

#include "thermal-ring.h"

#include <algorithm>
#include <cmath>

namespace thermal {

using model::Family;
using model::Spin;
using model::Theory;

// ---- The catalog's fixed lines ----

double fixedMax(Theory t) { return t == model::CIRCLE || t == model::ORBIFOLD ? D_MAX : std::min(D_MAX, 800 * model::gapOf(t, 1)); }

Catalog::Catalog() {
  std::vector<Family> buf(20000);
  for (int t = 0; t < model::THEORIES; t++) {
    const int n = model::fixedLines(static_cast<Theory>(t), fixedMax(static_cast<Theory>(t)), buf.data(), (int)buf.size(), &spins[t]);
    fixed[t].assign(buf.begin(), buf.begin() + n);
    most = std::max(most, n);
  }
}

const Catalog &catalog() { static const Catalog c; return c; }

// ---- A ring ----

void Ring::start(Theory t) {
  theory = t; beta = 0; encR = -1; encCut = -1; encA = -1; nMoving = 0; nFixed = 0; eps = 0; flux = 0; a = 0;
}

// The lines worth listing: up to twice the mean dimension and 24 temperatures above it (past it the
// ring's energy-weighted power falls under 10⁻⁶ of its whole on every theory and radius), and no
// higher than the ear goes.
double Ring::cutNow() const {
  const double hot = beta > 0 ? 2 * mean + 24 / (beta * (1 - std::abs(omega))) : D_MAX; // the hotter movers'
  return std::min({fixedMax(theory), hot, f > 0 ? gap * fmax / f : D_MAX});
}

void Ring::enumerate(double cut) {
  const std::vector<Family> &fx = catalog().fixed[theory];
  nFixed = (int)(std::upper_bound(fx.begin(), fx.end(), cut, [](double d, const Family &l) { return d < l.d0; }) - fx.begin());
  // too many moving families (a hot ring far from the self-dual point): fewer, the heaviest left out
  for (int tries = 0; tries < 20; tries++) {
    nMoving = model::movingFamilies(theory, R, cut, moving.data(), MAX_FAMILIES, a);
    if (nMoving <= MAX_FAMILIES) break;
    cut *= 0.85;
  }
  nMoving = std::min(nMoving, MAX_FAMILIES);
  encR = R; encCut = cut; encA = a;
}

void Ring::update(double radius, double turning, double freq, double energy, double top, int iterations, double phi) {
  R = theory == model::CIRCLE || theory == model::ORBIFOLD ? std::clamp(radius, model::R_MIN, model::R_MAX) : 1;
  omega = turning; f = freq; eps = energy; fmax = top;
  flux = phi; a = theory == model::CIRCLE ? model::fluxOf(phi) : 0;
  gap = model::gapOf(theory, R);
  mean = eps * gap;
  model::Ensemble e;
  beta = model::solveBeta(theory, R, mean, omega, beta, beta > 0 ? iterations : 60, &e, a);
  Z = e.Z;
  const double cut = cutNow();
  if (R != encR || a != encA || cut > encCut) enumerate(std::min(fixedMax(theory), cut * 1.25)); // room to heat a little before the next
}

namespace {
constexpr int SPIN_MAX = 64; // |s| ≤ Δ ≤ D_MAX
struct C { double re, im; };
C mul(C a, C b) { return {a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re}; }
} // namespace

int Ring::lines(int K, double theta, Scratch &s, const Out &o) const {
  K = std::min(K, MAX_LINES);
  if (!(eps > 0) || !(Z > 0)) return 0;
  const Catalog &cat = catalog();
  const std::vector<Family> &fx = cat.fixed[theory];
  const std::vector<Spin> &spins = cat.spins[theory];
  const double cut = std::min(cutNow(), encCut), r2 = R * R, toPower = 2 / (gap * Z);
  const bool turns = omega != 0, twists = theta != 0;
  const double *pt = model::partitionTable(), *pt2 = model::partitionTable2(); // (N ≤ 64 here, inside both)
  // e^(−βΔ) of the moving families from three tables: Δ = m²/2R² + n²R²/2 + N
  double Em[256], En[256], Q[256];
  // and under a flux, the momentum's (m at R ≥ 1, n below) two signs, e^(−βu(k² + 2ka)) and e^(−βu(k² − 2ka)), u its unit
  double Ep[256], Eq[256];
  const bool tw = a != 0;
  {
    const double a = std::exp(-beta / (2 * r2)), b = std::exp(-beta * r2 / 2), q = std::exp(-beta);
    double ta = 1, sa = a, tb = 1, sb = b, tq = 1; // e^(−x m²) by e^(−x(m+1)²) = e^(−x m²)·e^(−x(2m+1))
    for (int i = 0; i < 256; i++) {
      Em[i] = ta; En[i] = tb; Q[i] = tq;
      ta *= sa; sa *= a * a; tb *= sb; sb *= b * b; tq *= q;
    }
  }
  if (tw) {
    const double u = R >= 1 ? 1 / (2 * r2) : r2 / 2, x2 = std::exp(-2 * beta * u);
    double tp = 1, sp = std::exp(-beta * u * (1 + 2 * a)), tq = 1, sq = std::exp(-beta * u * (1 - 2 * a));
    for (int i = 0; i < 256; i++) { Ep[i] = tp; Eq[i] = tq; tp *= sp; sp *= x2; tq *= sq; sq *= x2; }
  }
  // turning, a state of spin s weighs e^(βΩs) more. As the rim nears v at a fixed energy β grows without
  // bound, and e^(βΩs) with it, so each line is weighed from its state of most spin along Ω, s*, at
  // e^(−β(Δ − Ωs*)) (Δ ≥ |s*|: at most 1), and its other states by ew[|s − s*|] = e^(−β|Ω||s − s*|) ≤ 1.
  // A moving family's s* is sign(Ω)(|mn| + N), its primary's spin and every oscillator on the turning
  // side, its oscillators' share by level DN[N] = Σ_a p(a) p(N − a) ew[2(N − a)]; and its e^(−β(Δ − |Ω|k)),
  // k = |mn| + N, from the tables times es[k] = e^(β|Ω|k) while that is finite.
  const double bo = beta * std::abs(omega);
  const int sg = omega < 0 ? -1 : 1;
  double ew[2 * SPIN_MAX + 1], es[2 * SPIN_MAX + 1], DN[65];
  if (turns) {
    const double e1 = std::exp(-bo);
    ew[0] = 1;
    for (int k = 1; k <= 2 * SPIN_MAX; k++) ew[k] = ew[k - 1] * e1;
    for (int k = 0; k <= 2 * SPIN_MAX; k++) es[k] = bo * k < 600 ? std::exp(bo * k) : 0;
    for (int N = 0; N <= 64; N++) {
      double d = 0;
      for (int a = 0; a <= N; a++) d += pt[a] * pt[N - a] * ew[2 * (N - a)];
      DN[N] = d;
    }
  }
  // under a flux a moving family's primary spin is |mn| ± a·j (j its n at R ≥ 1, else its m; + where its
  // momentum is positive): its e^(β|Ω|·±aj) from Ea and Eb (Ea 0 from where it would overflow: then by exp), its
  // e^(±iajθ) at the second pickup from Ca
  double Ea[256], Eb[256];
  C Ca[256];
  if (turns && tw) {
    const double up = std::exp(bo * a), down = std::exp(-bo * a);
    Ea[0] = Eb[0] = 1;
    for (int i = 1; i < 256; i++) { Ea[i] = Ea[i - 1] > 1e250 ? 0 : Ea[i - 1] * up; Eb[i] = Eb[i - 1] * down; }
  }
  if (twists && tw) {
    const C step{std::cos(a * theta), std::sin(a * theta)};
    Ca[0] = {1, 0};
    for (int i = 1; i < 256; i++) Ca[i] = mul(Ca[i - 1], step);
  }
  const auto fluxSpin = [&](const Family &F, int &mn, int &j) { // mn = |mn|, j; the sign of a's part
    const int mm = std::abs(F.m), nn = std::abs(F.n);
    mn = mm * nn; j = R >= 1 ? nn : mm;
    return (R >= 1 ? F.m : F.n) >= 0;
  };
  // a fixed line's s*: its spin furthest along Ω
  auto sStar = [&](const Family &F) {
    int x = std::clamp(spins[F.so].s, -SPIN_MAX, SPIN_MAX);
    for (int k = 1; k < F.sn; k++) { const int sk = std::clamp(spins[F.so + k].s, -SPIN_MAX, SPIN_MAX); if (sg * sk > sg * x) x = sk; }
    return x;
  };
  const double floor = LINE_FLOOR * 2 * eps;
  int n = 0, all = 0;
  double heard = 0; // the power of every line the ear can hear, kept or not
  for (int i = 0; i < nFixed; i++, all++) {
    const Family &F = fx[i];
    const double d = F.d0;
    s.power[all] = 0;
    if (d <= 0 || d > cut || f * d / gap >= fmax) continue;
    double c = F.count, e;
    if (turns && F.sn > 0) {
      const int x = sStar(F);
      c = 0;
      for (int k = 0; k < F.sn; k++) { const Spin &sp = spins[F.so + k]; c += sp.count * ew[std::abs(std::clamp(sp.s, -SPIN_MAX, SPIN_MAX) - x)]; }
      e = std::exp(-beta * (d - omega * x));
    } else {
      if (turns) c = 0;
      e = std::exp(-beta * d);
    }
    const double pw = toPower * c * e * d;
    s.power[all] = pw; heard += pw;
    if (pw > floor) s.index[n++] = all;
  }
  for (int i = 0; i < nMoving; i++, all++) {
    const Family &F = moving[i];
    const double d = F.delta(R, a);
    s.power[all] = 0;
    if (d > cut || f * d / gap >= fmax) continue;
    double c = F.count, e;
    if (!tw) e = Em[F.m] * En[F.n] * Q[(int)F.d0];
    else if (R >= 1) e = (F.m >= 0 ? Ep[F.m] : Eq[-F.m]) * En[F.n] * Q[(int)F.d0];
    else e = Em[F.m] * (F.n >= 0 ? Ep[F.n] : Eq[-F.n]) * Q[(int)F.d0];
    if (turns && tw) {
      // its primary's spins ±(m + a)n, not whole: e^(β|Ω|(|mn| + N)) from es, e^(±β|Ω|aj) from Ea or Eb
      const double sp = F.spin(R, a);
      const int N = (int)F.d0;
      int mn, j;
      const bool pos = fluxSpin(F, mn, j);
      const bool tabled = mn <= SPIN_MAX && j < 256 && Ea[j] > 0 && es[mn + N] > 0;
      const double e2 = !(sp > 0) ? 0 : tabled ? ew[2 * mn] * (pos ? Eb[j] * Eb[j] : Ea[j] * Ea[j]) : std::exp(-2 * bo * sp);
      c = F.count / pt2[N] * (sp > 0 ? 0.5 * (1 + e2) : 1) * DN[N];
      e = tabled ? e * es[mn + N] * (pos ? Ea[j] : Eb[j]) : std::exp(-beta * (d - std::abs(omega) * (sp + N)));
    } else if (turns) {
      // its primary's spins ±mn (two states each when both m and n are nonzero, else spin 0), then its oscillators'
      const int mn = std::min(std::abs(F.m * F.n), SPIN_MAX), N = (int)F.d0, k = mn + N;
      const double lat = mn ? 0.5 * (1 + ew[2 * mn]) : 1;
      c = F.count / pt2[N] * lat * DN[N];
      e = es[k] > 0 ? e * es[k] : std::exp(-beta * (d - std::abs(omega) * k));
    }
    const double pw = toPower * c * e * d;
    s.power[all] = pw; heard += pw;
    if (pw > floor) s.index[n++] = all;
  }
  if (n > K) {
    std::nth_element(s.index.begin(), s.index.begin() + K, s.index.begin() + n, [&](int a, int b) { return s.power[a] > s.power[b]; });
    n = K;
  }
  // the lines left out (the faintest, past K) give their power to the ones kept, so a ring sounds as
  // loud at every Quality; what is above the ear is gone
  double kept = 0;
  for (int j = 0; j < n; j++) kept += s.power[s.index[j]];
  const double share = kept > 0 ? std::sqrt(heard / kept) : 0;
  // the second pickup: each chosen line's cross-spectrum X = Σ_s P_s e^(isθ) over its P = Σ_s P_s
  C et[2 * SPIN_MAX + 1];
  if (twists) for (int k = -SPIN_MAX; k <= SPIN_MAX; k++) et[k + SPIN_MAX] = {std::cos(theta * k), std::sin(theta * k)};
  double dl[MAX_LINES], pl[MAX_LINES];
  C xl[MAX_LINES];
  uint32_t kl[MAX_LINES];
  int ord[MAX_LINES];
  for (int j = 0; j < n; j++) {
    const int i = s.index[j];
    const Family &F = i < nFixed ? fx[i] : moving[i - nFixed];
    kl[j] = F.key; dl[j] = F.delta(R, a); pl[j] = s.power[i]; xl[j] = {1, 0}; ord[j] = j;
    if (!twists) continue;
    C x{0, 0};
    double total = 0;
    // (each state weighed against its line's s*, as its power was)
    if (i < nFixed) {
      const int xs = turns && F.sn > 0 ? sStar(F) : 0;
      for (int k = 0; k < F.sn; k++) {
        const Spin &sp = spins[F.so + k];
        const int s1 = std::clamp(sp.s, -SPIN_MAX, SPIN_MAX), sk = s1 + SPIN_MAX;
        const double w = sp.count * (turns ? ew[std::abs(s1 - xs)] : 1);
        x.re += w * et[sk].re; x.im += w * et[sk].im;
        total += w;
      }
    } else {
      const int mn = std::min(std::abs(F.m * F.n), SPIN_MAX), N = (int)F.d0;
      C lat = {1, 0};
      double latP = 1;
      const double sp = tw ? F.spin(R, a) : 0;
      if (tw && sp > 0) { // the primary's spins ±(m + a)n
        int mn2, j;
        const bool pos = fluxSpin(F, mn2, j), tabled = mn2 <= SPIN_MAX && j < 256;
        const double e2 = !turns ? 1 : tabled && Ea[j] > 0 ? ew[2 * mn2] * (pos ? Eb[j] * Eb[j] : Ea[j] * Ea[j]) : std::exp(-2 * bo * sp);
        const double wp = turns && sg < 0 ? e2 : 1, wm = turns && sg > 0 ? e2 : 1;
        const C ej = tabled ? mul(et[SPIN_MAX + mn2], pos ? Ca[j] : C{Ca[j].re, -Ca[j].im}) : C{std::cos(sp * theta), std::sin(sp * theta)};
        const double cs = ej.re, sn = ej.im;
        lat = {0.5 * (wp + wm) * cs, 0.5 * (wp - wm) * sn};
        latP = 0.5 * (wp + wm);
      } else if (!tw && mn) {
        const double wp = turns && sg < 0 ? ew[2 * mn] : 1, wm = turns && sg > 0 ? ew[2 * mn] : 1; // spin +mn, −mn
        lat = {0.5 * (wp * et[SPIN_MAX + mn].re + wm * et[SPIN_MAX - mn].re), 0.5 * (wp * et[SPIN_MAX + mn].im + wm * et[SPIN_MAX - mn].im)};
        latP = 0.5 * (wp + wm);
      }
      C dn{0, 0};
      double dP = 0;
      for (int a = 0; a <= N; a++) {
        const int s1 = 2 * a - N, sk = std::clamp(s1, -SPIN_MAX, SPIN_MAX) + SPIN_MAX;
        const double w = pt[a] * pt[N - a] * (turns ? ew[std::min(std::abs(s1 - sg * N), 2 * SPIN_MAX)] : 1);
        dn.re += w * et[sk].re; dn.im += w * et[sk].im;
        dP += w;
      }
      x = mul(lat, dn); total = latP * dP;
    }
    if (total > 0) xl[j] = {x.re / total, x.im / total};
  }
  // families of one Δ (where they meet: at R = 1 the currents and the (±1, ±1) states, …) are one
  // line, as their states are: their powers add, and so do their cross-spectra. Its key is the
  // lowest of theirs.
  std::sort(ord, ord + n, [&](int a, int b) { return dl[a] < dl[b]; });
  int m = 0;
  for (int a = 0; a < n;) {
    int b = a + 1;
    while (b < n && dl[ord[b]] - dl[ord[a]] <= 1e-9 * dl[ord[a]]) b++;
    double pw = 0;
    C x{0, 0};
    uint32_t key = kl[ord[a]];
    for (int c = a; c < b; c++) { const int j = ord[c]; pw += pl[j]; x.re += pl[j] * xl[j].re; x.im += pl[j] * xl[j].im; key = std::min(key, kl[j]); }
    o.key[m] = key; o.freq[m] = f * dl[ord[a]] / gap; o.amp[m] = share * std::sqrt(pw);
    // cos ψ = Re X / P; the sign of ψ: Im X's, or (no imaginary part: the line is even in spin) its own
    const double c = pw > 0 ? std::clamp(x.re / pw, -1.0, 1.0) : 1, sn = std::sqrt(std::max(0.0, 1 - c * c));
    const bool up = std::abs(x.im) > 1e-12 * pw ? x.im > 0 : (key * 2654435761u) & 0x80000000u;
    o.cpsi[m] = c; o.spsi[m] = up ? sn : -sn;
    m++; a = b;
  }
  // back in key order, as the engine's oscillators are
  for (int j = 0; j < m; j++) ord[j] = j;
  std::sort(ord, ord + m, [&](int a, int b) { return o.key[a] < o.key[b]; });
  for (int j = 0; j < m; j++) { kl[j] = o.key[ord[j]]; dl[j] = o.freq[ord[j]]; pl[j] = o.amp[ord[j]]; xl[j] = {o.cpsi[ord[j]], o.spsi[ord[j]]}; }
  for (int j = 0; j < m; j++) { o.key[j] = kl[j]; o.freq[j] = dl[j]; o.amp[j] = pl[j]; o.cpsi[j] = xl[j].re; o.spsi[j] = xl[j].im; }
  n = m;
  return n;
}

// A quenched ring's lines: each kind of state its boundary state holds, as loud as the energy it
// holds, w Δ e^(−βΔ) (normalised as a heated ring's: Σ a²/2 = eps), every one of spin 0, so the two

} // namespace thermal
