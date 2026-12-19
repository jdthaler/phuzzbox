// 2dcft-engine.h — the Conformal Ring as an effect: the bass is a source J(t) for an operator O of a
// two-dimensional conformal field theory on a ring (2dcft-model.h, after Forte's 2d CFTs), coupled as
// H = H_CFT − λ J(t) O(0). Two pickups read ⟨O⟩, the left at the source and the right θ round the
// ring: by Kubo's formula the bass convolved with the ring's retarded correlator,
// χ(t, x) = iθ(t)⟨[O(t, x), O(0, 0)]⟩, a line at each energy the operator moves the ring by, each a
// damped complex resonator. What the lines lose as they ring is heat (all the work the bass does,
// λ J d⟨O⟩/dt at the source, once they have rung down): the ring's energy rises, its temperature with
// it (solved from its partition function), and the lines are the warm ring's; it cools into a bath.
// The ring is sized to the note the bass plays (the Thermal Ring's tracker, 2dcft-tracker.h), so its
// operator's note is that note, resized slowly enough that its states keep their occupations.
#pragma once

#include <complex>
#include <vector>
#include <cstdint>

#include "phuzzbox/effect.h"
#include "2dcft-model.h"
#include "2dcft-params.h"
#include "2dcft-tracker.h"
#include "2dcft-bands.h"

namespace cft {

// What the parameters make of the ring (ringOf), for the engine, the views and the tests.
struct Ring {
  model::Theory t = model::CIRCLE;
  double R = 1, flux = 0;           // the radius (on the two lines) and the flux in quanta
  model::Probe p = model::LIGHTEST; // the operator (ENERGY, MODULUS, LIGHTEST or PRIMARY)
  model::Primary q;                 // PRIMARY's
  double fNote = 41.2;              // the frequency the operator's note sounds at (Hz)
  double dNote = 1;                 // the operator's note's Δ (model::probeNote)
  double rotation = 0;              // Ω, a fraction of v
  double theta = 0;                 // the right pickup's angle from the source (radians), one way round
  double thetaL = 0;                // the left's, the other way round (0: at the source)
  int readL = 0, readR = 0;         // what each pickup reads: O, ∂ₜO, ∂_θO, ∂O or ∂̄O
  int opL = 0, opR = 0;             // each pickup's operator (with T + T̄ at the source): the same, T − T̄, T, T̄, ∂X∂̄X, ∂X or ∂̄X
  double tau = 0;                   // the contact time (s)
  double t60 = 2;                   // the note's line's ring time (s)
  double hOverK = 0;                // h f_note / (k Δ_note) in nK: the temperature at β = 1
};
Ring ringOf(const double *P);

// One line of the response: frequency f (Hz) at w (in units of the energy per unit Δ); its weight at
// the source, d = κ (pa − pe) (χ″'s, so the driving point's response is 2d sin ωt); at the left and
// right pickups 2 Im(c e^(iωt)); its damping rate γ (1/s); its name, kept as the radius moves.
struct Line {
  uint32_t key = 0;
  double f = 0, w = 0, d = 0, gamma = 0;
  std::complex<double> cL, cR;
  std::complex<double> refL, refR; // what each pickup would hear of the source's own operator (its gain's reference)
  double pa = 0, pe = 0; // the ring taking w from the source and giving it back (before the contact's κ)
};
// The ring's lines at inverse temperature beta (0: cold) below fmax (Hz); pruned, only those within
// 80 dB of the strongest as a bass would ring them, and the loudest max of those, in increasing f.
int ringLines(const Ring &r, double beta, double fmax, Line *out, int max, model::ProbeWork &work, bool prune = true);
// The ring's mean dimension ⟨Δ⟩ (from its vacuum, or its twisted ground state) at beta (0: cold, 0).
double ringMean(const Ring &r, double beta);
// The β at which it is `mean` (0 when mean ≤ 0: cold), from a guess (0: none).
double ringBeta(const Ring &r, double mean, double guess = 0);

class Engine : public phuzzbox::Effect {
 public:
  explicit Engine(double fs);
  void setParams(const double *P) override;
  void reset() override;
  void process(const float *in, float *L, float *R, int n) override;
  double tail() const override {
    const double d = std::max(P[ldelay], P[rdelay]), f = std::abs(P[feedback]);
    return 2 * ring.t60 + d * (f > 1e-3 ? std::min(50.0, 6.9 / -std::log(f)) + 1 : 1); // (each trip round the loop f of the last, to 60 dB down)
  }
  void setQuality(phuzzbox::Quality q) override;

  static constexpr int LINES = 96, SLOTS = 160, CHUNK = 64, RAW = 512; // (RAW: the lines asked of the model, before the loudest LINES are kept)
  static constexpr uint16_t MSG_HEAT = 1, MSG_LINES = 2;

  Ring ring;
  // the ring's size, following the bass (Ring size: Follows your bass): the tracker, the note the
  // ring is sized to now (Hz; the Ring note until the first note heard) and the one it glides to
  Tracker tracker;
  double fTarget = 0;
  bool tracking() const { return P[size] < 0.5; }
  // or a ring for every frequency (Ring size: Every frequency): the bass in half-octave bands, each
  // with a ring sized to what sounds in it (2dcft-bands.h)
  Bands bands;
  bool everyBand() const { return P[size] > 1.5; }
  double heard() const { return fHeard; } // the note the tracker last heard (Hz, 0: none yet)
  // the heat: the ring's energy in quanta of its note (⟨Δ⟩/Δ_note), the bath's, the ring's β (0: cold)
  // and its temperature in nK; the heat flowing in now (quanta/s, smoothed over 50 ms); in all the
  // heat the lines have given it, before the bath took any (for the tests)
  double Q = 0, Qbath = 0, beta = 0, betaBath = 0, power = 0, work = 0;
  double temperature() const { return beta > 0 ? ring.hOverK / beta : 0; }
  // the lines playing now (at lineBeta), and each pickup's gain (gain the left's, gainR the right's):
  // the ring's loudest answer there to a sine in a bass's range (30 Hz to 1 kHz) comes back at the sine's level
  Line lines[LINES];
  int nLines = 0;
  double lineBeta = 0, gain = 1, gainTarget = 1, gainR = 1, gainTargetR = 1;

 private:
  void relines();
  void relinesBands(); // relines for Every frequency: the lines' ratios, for every band's ring
  void bathBands();    // the bath in quanta of each band's ring's note
  void processBands(const float *in, float *L, float *R, int m);
  void resize(double f); // the ring at the note f (Hz): the bank's lines moved with it, their states kept
  void follow(const float *in, int m); // the tracker over a chunk of the bass, and the ring's size after it
  double P[kParamCount] = {};
  model::ProbeWork pw;
  int maxLines = LINES;
  bool dirty = true;
  int sinceLines = 0, sincePost = 0, sinceFlush = 0;
  // each pickup's delay line (its answer as it was Left delay or Right delay ago), and what of the two
  // the Feedback gives back to the source, at least a sample (with Every frequency a chunk) late
  static constexpr double DELAY_MAX = 2, RETURN_MAX = 10; // (s; V: the return's rails, so a loop past 1 cannot run away)
  std::vector<float> dlL, dlR;
  int dlAt = 0;
  int delayOf(double s) const { return std::clamp(static_cast<int>(std::lround(s * fs)), 0, static_cast<int>(dlL.size()) - CHUNK - 2); }
  float tapped(const std::vector<float> &d, int ago) const { int k = dlAt - ago; if (k < 0) k += static_cast<int>(d.size()); return d[k]; }
  double Qlines = -1; // the energy the lines were computed at
  // the bank, one complex resonator per slot: z ← p z + T J, read as 2 Im(c z); a slot whose line
  // left fades out over a chunk and is freed
  struct Bank {
    float zr[SLOTS], zi[SLOTS], pr[SLOTS], pi[SLOTS];
    float cLr[SLOTS], cLi[SLOTS], cRr[SLOTS], cRi[SLOTS], d[SLOTS], w[SLOTS], g[SLOTS], inr[SLOTS], ini[SLOTS];
    float dcLr[SLOTS], dcLi[SLOTS], dcRr[SLOTS], dcRi[SLOTS], dd[SLOTS];
    uint32_t key[SLOTS];
    bool used[SLOTS], leaving[SLOTS];
  } b{};
  int nSlots = 0;     // slots below this may be in use
  int rampLeft = 0;   // samples of the weights' ramp left
  int gainLeft = 0;   // and of the gain's, with them
  double gainStep = 0, gainStepR = 0;
  bool fresh = true;  // nothing played since the last reset
  double fBank = 0;   // the note the bank's poles are set for
  double fLines = 0;  // and the lines were computed at
  double fHeard = 0;  // the note the tracker last heard, 0 when none yet
  bool pending = false; double pendingLeft = 0; // a new note heard, its pitch not yet
};

} // namespace cft
