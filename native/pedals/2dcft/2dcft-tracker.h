// 2dcft-tracker.h — what the Conformal Ring hears of the bass, to follow it: its notes' starts,
// their strength and their pitch (the Thermal Ring's tracker).
//
// * Onsets: the signal's peak in blocks of 4 ms; a note starts in a block whose peak is over 1.5
//   times every peak of the 36 ms before the block before it (a whole period of the lowest note, so
//   a held note's ripple never is, while it decays), and over the gate, at most every 60 ms. Its
//   strength is the signal's peak in the 40 ms from there.
// * The envelope, for the gate: the rectified signal through a follower, 1 ms up and 20 ms down
//   (π/2 times it, which reads a sine's peak).
// * Pitch: de Cheveigné and Kawahara's YIN on the signal low-passed (two poles at 900 Hz) and
//   taken down to about 6 kHz: the squared difference of a 40 ms window with itself d samples
//   later, divided by its running mean over d, whose first dip under 0.15 (or else its lowest) is
//   the period, refined by a parabola. 30–420 Hz, every 64 samples taken down (about 11 ms).
#pragma once

#include <algorithm>
#include <cmath>

namespace cft {

class Tracker {
 public:
  static constexpr int BUF = 512, WIN = 240, HOP = 64, BLOCKS = 10; // (BLOCKS: 40 ms of 4 ms blocks)
  static constexpr double FMIN = 30, FMAX = 420, YIN_T = 0.15;

  void setRate(double rate) {
    fs = rate;
    down = std::max(1, (int)std::lround(fs / 6000));
    fd = fs / down;
    lagMin = (int)std::floor(fd / FMAX); lagMax = std::min(BUF - WIN - 2, (int)std::ceil(fd / FMIN));
    const auto one = [&](double t) { return 1 - std::exp(-1 / (t * fs)); };
    aUp = one(0.001); aDown = one(0.020);
    blockLen = std::max(1, (int)std::lround(0.004 * fs));
    // the low-pass: a two-pole Butterworth at 900 Hz, by the bilinear transform
    const double k = std::tan(3.14159265358979323846 * 900 / fs), q = std::sqrt(2.0), n = 1 / (1 + q * k + k * k);
    b0 = k * k * n; b1 = 2 * b0; b2 = b0; a1 = 2 * (k * k - 1) * n; a2 = (1 - q * k + k * k) * n;
    reset();
  }
  void reset() {
    fast = 0; since = 1e9; blockPeak = 0; blockAt = 0; histAt = 0; std::fill(hist, hist + BLOCKS, 0.0); peakLeft = 0; peak = 0; z1 = z2 = 0; phase = 0; at = 0; hop = 0; f0 = 0; clarity = 0;
    std::fill(buf, buf + BUF, 0.0f);
    onset = false; struck = false; fresh = false;
  }

  // One sample of the bass (volts). After it: onset (a note started here), struck (its strength is
  // known: strength), f0 (the newest pitch, Hz, 0 when none), env (the fast envelope, volts).
  void push(float x, double gate) {
    onset = struck = false;
    const double r = std::abs(x) * 1.5707963267948966; // (a sine's peak from its rectified mean)
    fast += (r > fast ? aUp : aDown) * (r - fast);
    since += 1;
    const double ax = std::abs(x);
    blockPeak = std::max(blockPeak, ax);
    if (++blockAt >= blockLen) {
      double before = 0;
      for (int k = 1; k < BLOCKS; k++) before = std::max(before, hist[(histAt + BLOCKS - 1 - k) % BLOCKS]); // (all but the block just before)
      if (blockPeak > 1.5 * before && blockPeak > gate && since > 0.06 * fs) { onset = true; since = 0; peakLeft = (int)(0.04 * fs); peak = blockPeak; }
      hist[histAt] = blockPeak; histAt = (histAt + 1) % BLOCKS;
      blockPeak = 0; blockAt = 0;
    }
    if (peakLeft > 0) { peak = std::max(peak, ax); if (--peakLeft == 0) { struck = true; strength = peak; } }
    // down to about 6 kHz, then YIN every HOP samples there
    const double y = b0 * x + z1;
    z1 = b1 * x - a1 * y + z2; z2 = b2 * x - a2 * y;
    if (++phase < down) return;
    phase = 0;
    buf[at] = static_cast<float>(y); at = (at + 1) % BUF;
    if (++hop < HOP) return;
    hop = 0;
    yin();
    fresh = true;
  }
  double env() const { return fast; }
  double sinceOnset() const { return since / fs; }

  bool onset = false, struck = false;
  bool fresh = false; // a new pitch reading (f0) since the owner last cleared this
  double strength = 0, f0 = 0, clarity = 0;

 private:
  void yin() {
    // the newest WIN + lagMax samples, oldest first
    float x[BUF];
    for (int i = 0; i < BUF; i++) x[i] = buf[(at + i) % BUF];
    const float *w = x + BUF - WIN - lagMax - 1;
    double e = 0;
    for (int i = 0; i < WIN; i++) e += (double)w[i] * w[i];
    if (e < WIN * 1e-8) { f0 = 0; clarity = 0; return; }
    double d[BUF], run = 0;
    d[0] = 1;
    int found = -1;
    double lowest = 1e9; int lowAt = -1;
    for (int lag = 1; lag <= lagMax + 1; lag++) {
      double s = 0;
      for (int i = 0; i < WIN; i++) { const double v = (double)w[i] - w[i + lag]; s += v * v; }
      run += s;
      d[lag] = run > 0 ? s * lag / run : 1;
    }
    for (int lag = lagMin; lag <= lagMax; lag++) {
      if (d[lag] < lowest) { lowest = d[lag]; lowAt = lag; }
      if (found < 0 && d[lag] < YIN_T) {
        while (lag + 1 <= lagMax && d[lag + 1] < d[lag]) lag++; // (to the bottom of the dip)
        found = lag;
        break;
      }
    }
    const int L = found >= 0 ? found : lowAt;
    if (L < 0 || d[L] > 0.4) { f0 = 0; clarity = 0; return; }
    const double a = d[L - 1], b = d[L], c = d[L + 1], den = a - 2 * b + c;
    const double off = std::abs(den) > 1e-12 ? std::clamp(0.5 * (a - c) / den, -0.5, 0.5) : 0;
    f0 = fd / (L + off);
    clarity = 1 - b;
  }

  double fs = 48000, fd = 6000;
  int down = 8, lagMin = 14, lagMax = 200;
  double aUp = 0, aDown = 0;
  double hist[BLOCKS] = {}, blockPeak = 0;
  int blockLen = 192, blockAt = 0, histAt = 0;
  double b0 = 0, b1 = 0, b2 = 0, a1 = 0, a2 = 0, z1 = 0, z2 = 0;
  double fast = 0, since = 1e9, peak = 0;
  int peakLeft = 0, phase = 0, at = 0, hop = 0;
  float buf[BUF] = {};
};

} // namespace cft
