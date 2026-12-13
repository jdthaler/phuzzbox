// thermal-web.cpp — the model functions the Thermal Ring's page and tests call (through the scratch
// area, shared/wasm.js): a ring's thermal spectrum at any energy, and the state of a running engine.

#include <cstdint>

#include "phuzzbox/web.h"
#include "thermal-engine.h"
#include "thermal-params.h"

namespace {
thermal::Scratch &scratch() { static thermal::Scratch s; return s; }
thermal::Ring &ring() { static thermal::Ring r; return r; }
uint32_t key[thermal::MAX_LINES];
double freq[thermal::MAX_LINES], amp[thermal::MAX_LINES], cpsi[thermal::MAX_LINES], spsi[thermal::MAX_LINES];
} // namespace

extern "C" {
// in: P, then the frequency of the ring's lightest line (Hz), its energy (quanta of that line), and
// how many lines at most (up to 96). out: the gap Δ, the central charge, β (0: cold), the temperature
// in quanta of the gap, the mean Δ, Z, the count n, then for each line (in key order) its key,
// frequency (Hz), amplitude (Σ a²/2 = the energy), and the right pickup's turn, cos ψ and sin ψ
PHUZZ_EXPORT void thermal_lines(double *io) {
  using namespace thermal;
  const Choice c = choiceOf(io);
  const double f = io[kParamCount], eps = io[kParamCount + 1];
  const int K = static_cast<int>(io[kParamCount + 2]);
  Ring &r = ring();
  r.start(c.t);
  r.update(c.R, c.rotation, f, eps, 21600, 60, c.flux);
  const int n = r.lines(K > 0 ? std::min(K, MAX_LINES) : MAX_LINES, io[angle] * 3.14159265358979323846 / 180, scratch(), {key, freq, amp, cpsi, spsi});
  io[0] = r.gap; io[1] = model::centralCharge(c.t); io[2] = r.beta; io[3] = r.kT(); io[4] = r.mean; io[5] = r.Z; io[6] = n;
  for (int i = 0; i < n; i++) {
    double *o = io + 7 + 5 * i;
    o[0] = key[i]; o[1] = freq[i]; o[2] = amp[i]; o[3] = cpsi[i]; o[4] = spsi[i];
  }
}
// in: a running engine (px_effect's pointer). out: the bass's pitch (Hz), the newest ring's lightest
// line (Hz), its energy (quanta), its temperature (quanta of the gap, and nK), its β, its lines, the
// bass's envelope (V), the rings sounding, the plucks so far, the last one's energy (quanta), the
// newest ring's index (−1: none)
PHUZZ_EXPORT void thermal_state(double *io) {
  const auto *e = static_cast<const thermal::Engine *>(reinterpret_cast<const phuzzbox::Effect *>(static_cast<uintptr_t>(io[0])));
  const thermal::Engine::Voice *v = e->newest >= 0 ? &e->voices[e->newest] : nullptr;
  const bool live = v && v->on;
  int on = 0;
  for (const auto &x : e->voices) on += x.on;
  io[0] = e->f0; io[1] = live ? v->f : 0; io[2] = live ? v->eps : 0; io[3] = live ? v->ring.kT() : 0;
  io[4] = live ? v->ring.kT() * 0.04799243073366221 * v->f : 0; io[5] = live ? v->ring.beta : 0; io[6] = live ? v->n : 0;
  io[7] = e->tracker.env(); io[8] = on; io[9] = e->strikes; io[10] = e->lastStrike; io[11] = e->newest;
}
}
