// thermal-ring.h — a struck ring of a two-dimensional conformal field theory, as Forte's 2D CFT
// keyboard strikes one under each key (its 2dcft-engine.h's Ring, copied here without the quench):
// a ring of one theory (the Conformal Ring's model, native/pedals/cft/cft-model.h), sized so that its
// lightest state is a note, holding some energy, which it shares out among its states at the
// temperature whose mean energy that is. What is heard is its thermal spectrum: a line at every
// state's energy, as loud as the energy those states hold.
#pragma once

#include <cstdint>
#include <vector>

#include "cft-model.h"

namespace thermal {

namespace model = cft::model;

constexpr int MAX_LINES = 96;       // lines a ring sounds at once
constexpr int MAX_FAMILIES = 2048;  // moving families a ring keeps (fewer: its cut comes down)
constexpr double D_MAX = 64;        // the highest Δ a ring plays
constexpr double LINE_FLOOR = 1e-8; // a line's power under which it is not played, over the ring's (−80 dB)

// The fixed lines of every theory, built once (the engine's constructor builds them, never the audio thread).
struct Catalog {
  std::vector<model::Family> fixed[model::THEORIES];
  std::vector<model::Spin> spins[model::THEORIES]; // each fixed line's states by spin (Family::so, sn)
  int most = 0;                                    // the most lines any theory has
  Catalog();
};
const Catalog &catalog();
// The highest Δ a theory's fixed lines go to: 64, or 800 gaps on the isolated theories (where they
// crowd in).
double fixedMax(model::Theory t);

// What Ring::lines needs: a power and an index for every line a ring can have.
struct Scratch {
  std::vector<double> power;
  std::vector<int> index;
  Scratch() : power(catalog().most + MAX_FAMILIES), index(power.size()) {}
};

class Ring {
 public:
  Ring() { moving.resize(MAX_FAMILIES); }
  void start(model::Theory t);
  // The ring at radius R (circle and orbifold only), turning at omega, its lightest line at f (Hz),
  // holding eps quanta of its lightest state's energy: its temperature, solved in `iterations`
  // Newton steps from the last (a fresh ring solves it in full), its lines past fmax left out; under
  // a flux through it (flux quanta, the circle's), its twisted sector's.
  void update(double R, double omega, double f, double eps, double fmax, int iterations, double flux = 0);
  // Its strongest lines, up to K, each with power over LINE_FLOOR of the ring's: their keys
  // (Family::key), frequencies (Hz) and amplitudes (Σ a²/2 = eps, over all the ring's lines), in key
  // order; and as heard by a second pickup theta (radians) round the ring, each line's phase there
  // over the first's, ψ (cos and sin): its states of spin s are sθ ahead, so the two pickups'
  // cross-spectrum is Σ_s P_s e^(isθ), whose real part cos ψ keeps. Returns how many.
  struct Out { uint32_t *key; double *freq, *amp, *cpsi, *spsi; };
  int lines(int K, double theta, Scratch &s, const Out &o) const;

  model::Theory theory = model::CIRCLE;
  double R = 1, omega = 0, f = 0, fmax = 0, eps = 0;
  double flux = 0;
  double gap = 1, beta = 0, Z = 1, mean = 0;
  double kT() const { return beta > 0 ? 1 / (beta * gap) : 0; } // the temperature, in quanta of the gap

 private:
  void enumerate(double cut);
  double cutNow() const; // the highest Δ worth playing now
  std::vector<model::Family> moving;
  int nMoving = 0, nFixed = 0;
  double encR = -1, encCut = -1, encA = -1;
  double a = 0; // fluxOf(flux) on the circle, else 0
};

} // namespace thermal
