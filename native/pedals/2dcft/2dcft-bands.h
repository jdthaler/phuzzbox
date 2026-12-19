// 2dcft-bands.h — Ring size: Every frequency. The bass in half-octave bands, from 30 Hz up, each band
// with a ring of its own, sized to the frequency sounding in it and struck as hard as it is loud: a
// ring for every frequency the bass plays, with no note to be found.
//
// * The bands: each a Butterworth low-pass of N poles (the Sharpness), moved up to the band's centre
//   f_b = 30 × 2^(b/2) Hz: its poles at 2π(i f_b + h f_b e^(iπ(2k + N + 1)/2N)), h = (2^¼ − 2^−¼)/2,
//   so every band is half an octave wide at its half power, |H|² = 1/(1 + (Δf/h f_b)^2N), flat across
//   it and falling 6N dB a doubling past it: a note an octave under a band's centre is 18 dB down in
//   it with 2 poles, 37 dB with 4, 73 dB with 8, so a loud low note sways the bands above it less. It
//   answers later as it is sharper (its group delay at the centre, Σ −Re p/|p|²: 1.3 cycles of the
//   centre with 2 poles, 2.4 with 4, 4.7 with 8; 58 ms at 41 Hz with 4). Each pole a complex
//   one-pole, matched (z = e^(pT)), with unit gain at the centre. Their output u is the band's part of
//   the bass as a complex signal: its size is half the amplitude of what sounds in it, times the
//   band's gain |H(f)| there, its angle Φ the phase of it, and Φ's step from sample to sample its
//   frequency f.
// * A band's ring is sized so its note is f (times 2^Octave), and its lines stand at r_k × that, the
//   ring's lines' ratios r_k = f_k / f_note (one set for every band: the rings share one temperature
//   in quanta of their notes, the hottest's). A line of a linear ring cannot answer f at r_k f, so each
//   line is struck by the band at its own frequency: it rings at r_k f, f read afresh every 16 samples
//   (smoothed over a cycle of the band's centre), so it follows the bass as it slides or bends.
// * A frequency between two bands' centres is heard by both, each as loud as its gain there, and
//   both size their rings to it: bands whose rings are sized within 6 % of each other ring one ring,
//   at the loudest one's frequency f and phase, each striking it with what it hears weighed by
//   w = cos(π x/2), x its distance from f in half octaves (0 from half an octave on), over
//   Σ_j w_j |H_j(f)|: so a sine strikes it as hard as it is loud wherever it is between them, and a
//   sine sliding up moves from one band's ring to the next without changing its loudness. A ring
//   strikes only if the band nearest its frequency is one of its bands, and a band strikes nothing
//   when it hears less than twice what the other rings' sines leak into it (by its gain at their
//   frequencies, and at their images −f): its reading is theirs, mixed.
// * A line is struck as loud as the band is (a, times its weight there) and rings down at its own
//   rate γ_k when the band falls faster, so the rings ring on after the bass.
// * Each pickup hears Σ_k a_k Im(c_k e^(i r_k Φ)) per band, its gain set per band so a sine comes back
//   at its own power (Σ |κ_k c_k|² = 1, κ_k the contact's reach at r_k f).
// * Heat: each band's ring takes what its lines lose as they ring, in quanta of its own note (as if
//   the band drove each line on resonance: d_k κ_k ω_k a_k² / 4γ_k per second, times 2g² 2π f), and
//   cools into the bath in the Cooling time. The lines are those of the hottest ring.
#pragma once

#include <algorithm>
#include <cmath>
#include <complex>
#include <cstdint>

namespace cft {

class Bands {
 public:
  static constexpr int NB = 13, LINES = 32, BLOCK = 16; // (bands 30 Hz to 1.9 kHz; lines per band's ring)
  static constexpr double RMAX = 24; // (a ring's lines up to 24 times its note: past it a bass gives them next to nothing)
  static constexpr int POLES = 8; // (the most poles a band's filter has: its Sharpness)
  static constexpr double F0 = 30, QUIET = 1e-5, MUTE = 0.05; // (MUTE: a muted ring fades by e in 50 ms) // (QUIET: 100 dB under a volt, a band or line taken as silent)

  struct In { // the lines, as ratios to the ring's note: what Engine::relines found
    uint32_t key; double r, d, gamma; std::complex<double> cL, cR, refL, refR; // (ref: the source's own operator, for the gain)
  };

  void setRate(double rate) {
    fs = rate; T = 1 / fs;
    for (int b = 0; b < NB; b++) fc[b] = F0 * std::pow(2.0, b / 2.0);
    nPoles = 0; setPoles(4);
    reset();
  }
  // the bands' filters: n poles each (1 to POLES), Butterworth, half an octave wide at half power
  void setPoles(int n) {
    n = std::clamp(n, 1, POLES);
    if (n == nPoles) return;
    nPoles = n;
    for (int b = 0; b < NB; b++)
      for (int k = 0; k < n; k++) {
        const std::complex<double> lp = HALF * 2 * PI * fc[b] * std::polar(1.0, PI * (2 * k + n + 1) / (2 * n)); // (the low-pass's pole, about 0)
        const std::complex<double> z = std::exp(lp * T);
        pole[b][k] = z * std::polar(1.0, 2 * PI * fc[b] * T);
        norm[b][k] = 1.0 - z; // (unit gain at the centre)
      }
  }
  // a band's gain at f, |H|: 1 at its centre, 1/√2 at its edges (a quarter octave either side)
  double gainAt(int b, double f) const {
    const double x = (f - fc[b]) / (HALF * fc[b]);
    return 1 / std::sqrt(1 + std::pow(x * x, nPoles));
  }
  int poles() const { return nPoles; }
  void reset() {
    for (int b = 0; b < NB; b++) {
      for (int k = 0; k < POLES; k++) u[b][k] = 0;
      uPrev[b] = 0; f[b] = fc[b]; env[b] = hold[b] = 0;
      for (int k = 0; k < LINES; k++) { amp[b][k] = 0; er0[b][k] = 1; ei0[b][k] = 0; }
      cache[b].f = -1;
      Q[b] = Qbath[b];
    }
    hottest = 0;
  }
  // the lines (ratios), for every band's ring: a line keeps its amplitude and phase by its name
  void setLines(const In *in, int n) {
    n = std::min(n, LINES);
    double a2[NB][LINES] = {};
    float r2[NB][LINES], i2[NB][LINES];
    for (int b = 0; b < NB; b++) for (int k = 0; k < LINES; k++) { r2[b][k] = 1; i2[b][k] = 0; }
    for (int k = 0; k < n; k++)
      for (int j = 0; j < nLines; j++)
        if (lines[j].key == in[k].key) { for (int b = 0; b < NB; b++) { a2[b][k] = amp[b][j]; r2[b][k] = er0[b][j]; i2[b][k] = ei0[b][j]; } break; }
    for (int k = 0; k < n; k++) { lines[k] = in[k]; decay[k] = std::exp(-in[k].gamma * BLOCK * T); }
    nLines = n;
    for (int b = 0; b < NB; b++) {
      for (int k = 0; k < LINES; k++) { amp[b][k] = k < n ? a2[b][k] : 0; er0[b][k] = r2[b][k]; ei0[b][k] = i2[b][k]; }
      cache[b].f = -1;
    }
  }
  // the bath, in quanta of each band's ring's note (from the engine: the ring's mean energy at the bath)
  void setBath(int b, double q) { Qbath[b] = q; }
  double ringNote(int b, double octave) const { return f[b] * octave; }

  // a chunk of the bass: adds each pickup's wet sound (before Ring and Level) to oL, oR
  // keep: how many of the loudest rings ring (NB: all), floor: how far under the loudest one a ring may
  // be and ring (a ratio of amplitudes, 0: no floor); a ring left out is muted, fading out over MUTE
  void process(const float *in, float *oL, float *oR, int m, double gateV, double octave, double tau, double coupling, double cooling,
               int keep = NB, double floor = 0, int sharp = 4) {
    setPoles(sharp);
    for (int at = 0; at < m; at += BLOCK) {
      const int n = std::min(BLOCK, m - at);
      // the bands over the block: each one's phase step, and its loudness
      double peak[NB] = {};
      for (int b = 0; b < NB; b++) {
        std::complex<double> v[POLES];
        for (int k = 0; k < nPoles; k++) v[k] = u[b][k];
        const std::complex<double> prev = uPrev[b];
        double top = 0;
        for (int i = 0; i < n; i++) {
          std::complex<double> x = static_cast<double>(in[at + i]);
          for (int k = 0; k < nPoles; k++) x = v[k] = pole[b][k] * v[k] + norm[b][k] * x;
          top = std::max(top, std::norm(x));
        }
        const std::complex<double> v2 = v[nPoles - 1];
        // the phase step over the block, as the centre's turn and what is left of it (within ±π: so a
        // frequency within fs/2n of the centre, 1.5 kHz, is read whole)
        const double turn = 2 * PI * fc[b] * n * T;
        const double step = std::norm(v2) > 1e-24 && std::norm(prev) > 1e-24 ? turn + std::arg(v2 * std::conj(prev) * std::polar(1.0, -turn)) : 2 * PI * f[b] * n * T;
        for (int k = 0; k < nPoles; k++) u[b][k] = v[k];
        uPrev[b] = v2;
        peak[b] = 2 * std::sqrt(top); // (a sine's amplitude times |H|: the band passes half of a real sine)
        // its frequency, held when the band is quiet (so a ring rings on at the frequency it had)
        // (and while the band is within half of its loudest of the last 100 ms: once the bass stops,
        // the band's own ringing is at its centre, and would pull the ring there)
        hold[b] = std::max(peak[b], hold[b] * std::exp(-n * T / 0.1));
        if (peak[b] > gateV && peak[b] > 0.5 * hold[b]) f[b] += (1 - std::exp(-n * T * fc[b])) * (std::clamp(step / (2 * PI * n * T), 0.5 * fc[b], 2 * fc[b]) - f[b]); // (over a cycle of the band's centre: so the ripple of a sine's image, −f, at 2f, is smoothed away)
        env[b] = peak[b];
      }
      // what each band hears of its own (a frequency within half an octave of its centre, over the Gate),
      // and its ring's loudness (its loudest line, or what it hears if louder)
      double strike[NB], level[NB], top = 0;
      bool own[NB];
      for (int b = 0; b < NB; b++) {
        const double x = 2 * std::log2(f[b] / fc[b]); // (in half octaves from the centre)
        own[b] = std::abs(x) < 1 && env[b] > gateV; // (a band under the Gate strikes nothing)
        level[b] = own[b] ? env[b] : 0;
        for (int k = 0; k < nLines; k++) level[b] = std::max(level[b], amp[b][k]);
      }
      // (neighbouring bands that hear one partial size their rings alike, within 6 %: one ring between
      // them, at its loudest band's frequency and phase, counted once, its bands ringing or muted together)
      int lead[NB];
      for (int b = 0; b < NB; b++) {
        lead[b] = b;
        for (int j = 0; j < NB; j++)
          if (std::abs(f[j] / f[b] - 1) < 0.06 && (level[j] > level[lead[b]] || (level[j] == level[lead[b]] && j < lead[b]))) lead[b] = j;
      }
      // each band's strike: what it hears, weighed by w = cos(π x/2) for its distance x in half octaves
      // from its ring's frequency (its lead's; 0 from half an octave on), over Σ_j w_j |H_j| at that
      // frequency: so the strikes of a sine heard by several bands add up to its amplitude wherever it
      // is between them, and change smoothly as it moves. A ring strikes only if the band nearest its
      // frequency is one of its bands (what a band hears nearer another's centre, and that one doesn't
      // hear, is a mixture, of what leaks into it)
      const auto weight = [&](int j, double fl) { const double x = 2 * std::log2(fl / fc[j]); return std::abs(x) < 1 ? std::cos(PI * x / 2) : 0.0; };
      for (int b = 0; b < NB; b++) {
        const double fl = f[lead[b]];
        const int nb = std::clamp(static_cast<int>(std::lround(2 * std::log2(fl / F0))), 0, NB - 1);
        double g = 0;
        for (int j = 0; j < NB; j++) g += weight(j, fl) * gainAt(j, fl);
        const double a = own[b] && own[nb] && lead[nb] == lead[b] ? weight(b, fl) * env[b] / std::max(g, 0.5) : 0;
        strike[b] = a > QUIET ? a : 0;
      }
      // (and a band strikes nothing when what it hears is under twice what the other rings' sines leak
      // into it, at their frequencies and their images', −f: it is hearing them, its reading theirs mixed)
      double ringAmp[NB] = {};
      for (int b = 0; b < NB; b++) ringAmp[lead[b]] += strike[b];
      for (int b = 0; b < NB; b++) {
        if (strike[b] == 0) continue;
        double leak = 0;
        for (int j = 0; j < NB; j++)
          if (j != lead[b] && ringAmp[j] > 0) leak += ringAmp[j] * (gainAt(b, f[j]) + gainAt(b, -f[j]));
        if (env[b] < 2 * leak) strike[b] = 0;
      }
      for (int b = 0; b < NB; b++) {
        level[b] = strike[b];
        for (int k = 0; k < nLines; k++) level[b] = std::max(level[b], amp[b][k]);
        top = std::max(top, level[b]);
        if (lead[b] != b) for (int k = 0; k < nLines; k++) { er0[b][k] = er0[lead[b]][k]; ei0[b][k] = ei0[lead[b]][k]; } // (in phase with it)
      }
      bool muted[NB] = {};
      for (int b = 0; b < NB; b++) {
        if (lead[b] != b) continue;
        int louder = 0;
        for (int j = 0; j < NB; j++) louder += lead[j] == j && (level[j] > level[b] || (level[j] == level[b] && j < b));
        muted[b] = louder >= keep || level[b] < floor * top;
      }
      for (int b = 0; b < NB; b++) muted[b] = muted[lead[b]];
      const double fade = std::exp(-n * T / MUTE);
      // each band's ring over the block
      double hottestQ = -1;
      for (int b = 0; b < NB; b++) {
        const double a = muted[b] ? 0 : strike[b];
        const double fr = f[lead[b]] * octave;
        bool live = a > 0;
        for (int k = 0; k < nLines && !live; k++) live = amp[b][k] > 0;
        double heat = 0;
        if (live) {
          // the band's ring at its frequency now: each line's turn per sample, its contact's reach and
          // each pickup's weight, again when the frequency has moved by more than 0.1 % (2 cents)
          Cache &c = cache[b];
          if (!(std::abs(fr / c.f - 1) < 1e-3) || c.tau != tau) {
            c.f = fr; c.tau = tau;
            double sL = 0, sR = 0, wk[LINES];
            for (int k = 0; k < nLines; k++) {
              const double fk = lines[k].r * fr;
              wk[k] = fk < 0.45 * fs ? std::exp(-std::pow(2 * PI * fk * tau, 2)) : 0;
              sL += std::norm(wk[k] * lines[k].refL); sR += std::norm(wk[k] * lines[k].refR);
            }
            const double gL = sL > 0 ? 1 / std::sqrt(sL) : 0, gR = sR > 0 ? 1 / std::sqrt(sR) : 0;
            for (int k = 0; k < nLines; k++) {
              const std::complex<double> rot = std::polar(1.0, 2 * PI * lines[k].r * fr * T), cl = gL * wk[k] * lines[k].cL, cr = gR * wk[k] * lines[k].cR;
              c.rr[k] = static_cast<float>(rot.real()); c.ri[k] = static_cast<float>(rot.imag());
              c.clr[k] = static_cast<float>(cl.real()); c.cli[k] = static_cast<float>(cl.imag());
              c.crr[k] = static_cast<float>(cr.real()); c.cri[k] = static_cast<float>(cr.imag());
              c.heard[k] = gL * wk[k] * std::abs(lines[k].cL) > 1e-5 || gR * wk[k] * std::abs(lines[k].cR) > 1e-5; // (100 dB down, or past fs/2: not heard)
              c.heat[k] = lines[k].d * wk[k] * 2 * PI * lines[k].r * fr / (4 * lines[k].gamma);
            }
          }
          for (int k = 0; k < nLines; k++) {
            const double a0 = amp[b][k], a1 = std::max(a, a0 * (n == BLOCK ? decay[k] : std::exp(-lines[k].gamma * n * T)) * (muted[b] ? fade : 1));
            amp[b][k] = a1 < QUIET ? 0 : a1;
            heat += c.heat[k] * a1 * a1;
            if (!c.heard[k]) continue;
            // the line's phasor turned sample by sample (floats), times each pickup's weight
            float er = er0[b][k], ei = ei0[b][k];
            const float rr = c.rr[k], ri = c.ri[k], clr = c.clr[k], cli = c.cli[k], crr = c.crr[k], cri = c.cri[k];
            float ai = static_cast<float>(a0);
            const float da = static_cast<float>((a1 - a0) / n);
            for (int i = 0; i < n; i++) {
              const float t = er * rr - ei * ri; ei = er * ri + ei * rr; er = t;
              ai += da;
              oL[at + i] += ai * (clr * ei + cli * er);
              oR[at + i] += ai * (crr * ei + cri * er);
            }
            const float g = 1.5f - 0.5f * (er * er + ei * ei); // (kept on the unit circle)
            er0[b][k] = er * g; ei0[b][k] = ei * g;
          }
        }
        // the ring's heat, in quanta of its note, and the bath's share
        Q[b] += 2 * coupling * coupling * 2 * PI * fr * heat * n * T;
        Q[b] = Qbath[b] + (Q[b] - Qbath[b]) * std::exp(-n * T / cooling);
        Q[b] = std::clamp(std::isfinite(Q[b]) ? Q[b] : Qbath[b], 0.0, 1e3);
        if (Q[b] > hottestQ) { hottestQ = Q[b]; hottest = b; }
      }
    }
  }

  double fc[NB] = {}, f[NB] = {}, env[NB] = {}, hold[NB] = {}, Q[NB] = {}, Qbath[NB] = {};
  int hottest = 0;
  // the band ringing loudest now (its line amplitudes' sum), or −1
  int loudest() const {
    int best = -1; double top = 1e-6;
    for (int b = 0; b < NB; b++) { double s = 0; for (int k = 0; k < nLines; k++) s += amp[b][k]; if (s > top) { top = s; best = b; } }
    return best;
  }
  double lineAmp(int b, int k) const { return amp[b][k]; }
  const In &line(int k) const { return lines[k]; }
  int lineCount() const { return nLines; }

 private:
  static constexpr double PI = 3.14159265358979323846;
  double fs = 48000, T = 1 / 48000.0;
  static constexpr double HALF = 0.17415535; // ((2^¼ − 2^−¼)/2: a band's half width at half power, as a fraction of its centre)
  std::complex<double> pole[NB][POLES], norm[NB][POLES], u[NB][POLES], uPrev[NB];
  int nPoles = 0;
  In lines[LINES] = {};
  int nLines = 0;
  double amp[NB][LINES] = {}, decay[LINES] = {};
  float er0[NB][LINES] = {}, ei0[NB][LINES] = {}; // each line's phasor, e^(i r_k Φ) as the band turns
  struct Cache { double f = -1, tau = -1; float rr[LINES], ri[LINES], clr[LINES], cli[LINES], crr[LINES], cri[LINES]; double heat[LINES]; bool heard[LINES]; } cache[NB];
};

} // namespace cft
