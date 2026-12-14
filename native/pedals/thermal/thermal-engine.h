// thermal-engine.h — the Thermal Ring as an effect. Each note of the bass strikes a ring of a
// two-dimensional conformal field theory sized so that its lightest state sounds at the note (or
// octaves from it), as a key of Forte's 2D CFT keyboard strikes one: the pluck leaves energy in it,
// Strike × its peak squared, which the ring shares out among its states at the temperature whose mean
// energy that is (thermal-ring.h). What is heard is its thermal spectrum, every line at a state's
// energy, as loud as the energy that state holds, with random phases. A held note cools the ring at
// its Cooling time, a stopped one or the next note damps it; the bass's pitch, followed, resizes the
// sounding ring (slowly enough that its states keep their occupations, so its temperature in quanta
// of its note stays).
#pragma once

#include <cstdint>

#include "phuzzbox/effect.h"
#include "thermal-params.h"
#include "thermal-ring.h"
#include "thermal-tracker.h"

namespace thermal {

struct Choice { model::Theory t; double R, flux, rotation; };
Choice choiceOf(const double *P);

class Engine : public phuzzbox::Effect {
 public:
  explicit Engine(double fs);
  void setParams(const double *P) override;
  void reset() override;
  void process(const float *in, float *L, float *R, int n) override;
  double tail() const override { return 12 * P[cooling]; }
  void setQuality(phuzzbox::Quality q) override;

  static constexpr int VOICES = 3, CHUNK = 128, SLOTS = 2 * MAX_LINES;
  static constexpr uint16_t MSG_RING = 1, MSG_LINES = 2;
  static constexpr double EPS_END = 1e-6; // quanta under which a ring is silent (about 70 dB under a pluck's)

  struct Voice {
    bool on = false, held = false;
    Ring ring;
    double eps = 0;      // its energy, in quanta of its lightest state
    double f = 0;        // its lightest line now (Hz), and where it goes
    double fTo = 0;
    uint64_t age = 0;    // samples since it was struck
    int n = 0;           // its lines, in key order: key, frequency, amplitude, the right pickup's turn
    uint32_t key[MAX_LINES];
    double freq[MAX_LINES], amp[MAX_LINES], cpsi[MAX_LINES], spsi[MAX_LINES];
    // its oscillators (structure of arrays, so the bank vectorises): a rotor z per line at w a sample
    int slots = 0;
    uint32_t skey[SLOTS];
    float zr[SLOTS], zi[SLOTS], cr[SLOTS], ci[SLOTS], a[SLOTS], da[SLOTS], c[SLOTS], s[SLOTS], pc[SLOTS], ps[SLOTS], dpc[SLOTS], dps[SLOTS];
    bool used[SLOTS], leaving[SLOTS];
  };

  // what the page and the tests read
  Voice voices[VOICES];
  Tracker tracker;
  int newest = -1;      // the voice struck last
  double f0 = 0;        // the bass's pitch, as followed (Hz; 0 none)
  double lastStrike = 0; // the energy the last pluck left (quanta)
  int strikes = 0;

 private:
  void strikeRing(double f, double eps);
  void retune(Voice &v);
  void relines(Voice &v, bool fresh);
  double P[kParamCount] = {};
  Choice ch;
  Scratch scratch;
  int maxLines = MAX_LINES;
  bool waiting = false;  // a pluck heard, its pitch not yet
  double waitStrength = 0, waitLeft = 0;
  int sinceChunk = 0, sincePost = 0;
  uint64_t seed = 0x9e3779b97f4a7c15ull;
  bool dirty = true;
};

} // namespace thermal
