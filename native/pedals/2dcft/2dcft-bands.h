// 2dcft-bands.h — Ring size: Every frequency. The bass in half-octave bands, from 30 Hz up, each band
// with a ring of its own, sized to the frequency sounding in it and struck as hard as it is loud: a
// ring for every frequency the bass plays, with no note to be found.
//
// * The bands: two complex poles at each band's centre f_b = 30 × 2^(b/2) Hz, each with a decay rate
//   of 0.27 × 2π f_b, so the pair is half an octave wide at its half power (and answers within about
//   2/rate: 29 ms at 41 Hz, 7 ms at 165 Hz). Their output u is the band's part of the bass as a
//   complex signal: its size is half the band's amplitude, its angle Φ the phase of what sounds in
//   it, and Φ's step from sample to sample its frequency f.
// * A band's ring is sized so its note is f (times 2^Octave), and its lines stand at r_k × that, the
//   ring's lines' ratios r_k = f_k / f_note (one set for every band: the rings share one temperature
//   in quanta of their notes, the hottest's). A line of a linear ring cannot answer f at r_k f, so each
//   line is struck by the band at its own frequency: it rings at r_k f, f read afresh every 16 samples
//   (smoothed over about a millisecond), so it follows the bass as it slides or bends.
// * A frequency belongs to the band it is nearest: a band hearing a frequency half an octave from its
//   centre gives it up to the next, its ring struck by cos(π x/2) of it (x the distance in half
//   octaves), the next's by sin: the two rings ring independently, so their powers add to the sine's,
//   and a sine sliding up moves from one band's ring to the next without changing its loudness.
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
  static constexpr double F0 = 30, WIDTH = 0.27, QUIET = 1e-5, MUTE = 0.05; // (MUTE: a muted ring fades by e in 50 ms) // (QUIET: 100 dB under a volt, a band or line taken as silent)

  struct In { // the lines, as ratios to the ring's note: what Engine::relines found
    uint32_t key; double r, d, gamma; std::complex<double> cL, cR, refL, refR; // (ref: the source's own operator, for the gain)
  };

  void setRate(double rate) {
    fs = rate; T = 1 / fs;
    for (int b = 0; b < NB; b++) {
      const double f = F0 * std::pow(2.0, b / 2.0), a = WIDTH * 2 * PI * f;
      fc[b] = f;
      pole[b] = std::exp(std::complex<double>(-a * T, 2 * PI * f * T));
      norm[b] = 1 - std::exp(-a * T);
    }
    reset();
  }
  void reset() {
    for (int b = 0; b < NB; b++) {
      u1[b] = u2[b] = uPrev[b] = 0; f[b] = fc[b]; env[b] = hold[b] = 0;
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
               int keep = NB, double floor = 0) {
    for (int at = 0; at < m; at += BLOCK) {
      const int n = std::min(BLOCK, m - at);
      // the bands over the block: each one's phase step, and its loudness
      double peak[NB] = {};
      for (int b = 0; b < NB; b++) {
        std::complex<double> v1 = u1[b], v2 = u2[b];
        const std::complex<double> prev = uPrev[b];
        const std::complex<double> p = pole[b];
        const double g = norm[b];
        double top = 0;
        for (int i = 0; i < n; i++) {
          v1 = p * v1 + g * static_cast<double>(in[at + i]);
          v2 = p * v2 + g * v1;
          top = std::max(top, std::norm(v2));
        }
        // the phase step over the block, as the centre's turn and what is left of it (within ±π: so a
        // frequency within fs/2n of the centre, 1.5 kHz, is read whole)
        const double turn = 2 * PI * fc[b] * n * T;
        const double step = std::norm(v2) > 1e-24 && std::norm(prev) > 1e-24 ? turn + std::arg(v2 * std::conj(prev) * std::polar(1.0, -turn)) : 2 * PI * f[b] * n * T;
        u1[b] = v1; u2[b] = v2; uPrev[b] = v2;
        peak[b] = 2 * std::sqrt(top); // (a sine's amplitude: the pole pair passes half of it)
        // its frequency, held when the band is quiet (so a ring rings on at the frequency it had)
        // (and while the band is within half of its loudest of the last 100 ms: once the bass stops,
        // the band's own ringing is at its centre, and would pull the ring there)
        hold[b] = std::max(peak[b], hold[b] * std::exp(-n * T / 0.1));
        if (peak[b] > gateV && peak[b] > 0.5 * hold[b]) f[b] += 0.3 * (std::clamp(step / (2 * PI * n * T), 0.5 * fc[b], 2 * fc[b]) - f[b]); // (over about a millisecond)
        env[b] = peak[b];
      }
      // each band's strike, and its ring's loudness (its loudest line, or the strike if louder): the
      // rings that ring are the keep loudest, and those within the floor of the loudest
      double strike[NB], level[NB], top = 0;
      for (int b = 0; b < NB; b++) {
        const double x = 2 * std::log2(f[b] / fc[b]); // (in half octaves from the centre)
        const double own = std::abs(x) < 1 ? std::cos(PI * x / 2) : 0;
        strike[b] = env[b] > gateV && own * env[b] > QUIET ? own * env[b] : 0; // (a band under the Gate strikes nothing)
        level[b] = strike[b];
        for (int k = 0; k < nLines; k++) level[b] = std::max(level[b], amp[b][k]);
        top = std::max(top, level[b]);
      }
      // (neighbouring bands that hear one partial size their rings alike, within 6 %, a ring shared between them: each
      // ring is counted once, by its loudest band, and its bands ring or are muted together)
      int lead[NB];
      for (int b = 0; b < NB; b++) {
        lead[b] = b;
        for (int j = 0; j < NB; j++)
          if (std::abs(f[j] / f[b] - 1) < 0.06 && (level[j] > level[lead[b]] || (level[j] == level[lead[b]] && j < lead[b]))) lead[b] = j;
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
        const double fr = f[b] * octave;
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
  std::complex<double> pole[NB], u1[NB], u2[NB], uPrev[NB];
  double norm[NB] = {};
  In lines[LINES] = {};
  int nLines = 0;
  double amp[NB][LINES] = {}, decay[LINES] = {};
  float er0[NB][LINES] = {}, ei0[NB][LINES] = {}; // each line's phasor, e^(i r_k Φ) as the band turns
  struct Cache { double f = -1, tau = -1; float rr[LINES], ri[LINES], clr[LINES], cli[LINES], crr[LINES], cri[LINES]; double heat[LINES]; bool heard[LINES]; } cache[NB];
};

} // namespace cft
