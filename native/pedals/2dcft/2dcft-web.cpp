// 2dcft-web.cpp — the model functions the Conformal Ring's page and tests call (through the scratch
// area, shared/wasm.js): the ring's lines at any temperature, its energy and temperature, and the
// state of a running engine.

#include <memory>

#include "phuzzbox/web.h"
#include "2dcft-engine.h"
#include "2dcft-params.h"

namespace {
cft::model::ProbeWork &work() { static cft::model::ProbeWork w; return w; }
cft::Line lines[cft::Engine::RAW];
}

extern "C" {
// in: P, then β (0: cold), the highest frequency (Hz) and 1 to leave out the lines a bass would hardly ring
// (as the engine does). out: Δ_note, h f_note/(k Δ_note) in nK, the
// central charge, the theory's index, the count n, then for each line f (Hz), w, d, γ (1/s),
// Re cL, Im cL, Re cR, Im cR, its key, pa, pe
PHUZZ_EXPORT void cft_lines(double *io) {
  const cft::Ring r = cft::ringOf(io);
  const double beta = io[cft::kParamCount], fmax = io[cft::kParamCount + 1];
  const int n = cft::ringLines(r, beta, fmax > 0 ? fmax : 21600, lines, io[cft::kParamCount + 2] != 0 ? cft::Engine::LINES : cft::Engine::RAW, work(), io[cft::kParamCount + 2] != 0);
  io[0] = r.dNote; io[1] = r.hOverK; io[2] = cft::model::centralCharge(r.t); io[3] = r.t; io[4] = n;
  for (int i = 0; i < n; i++) {
    const cft::Line &l = lines[i];
    double *o = io + 5 + 11 * i;
    o[0] = l.f; o[1] = l.w; o[2] = l.d; o[3] = l.gamma; o[4] = l.cL.real(); o[5] = l.cL.imag(); o[6] = l.cR.real(); o[7] = l.cR.imag(); o[8] = l.key; o[9] = l.pa; o[10] = l.pe;
  }
}
// in: P, then the ring's energy in quanta of its note. out: β (0: cold), the temperature (nK), and
// the energy at that β again (quanta)
PHUZZ_EXPORT void cft_beta(double *io) {
  const cft::Ring r = cft::ringOf(io);
  const double beta = cft::ringBeta(r, io[cft::kParamCount] * r.dNote);
  io[0] = beta; io[1] = beta > 0 ? r.hOverK / beta : 0; io[2] = cft::ringMean(r, beta) / r.dNote;
}
// in: P, then β. out: the energy (quanta of the note), Z, ⟨h⟩, ⟨h̄⟩, the temperature (nK)
PHUZZ_EXPORT void cft_mean(double *io) {
  const cft::Ring r = cft::ringOf(io);
  const double beta = io[cft::kParamCount];
  const auto e = cft::model::ensemble(r.t, r.R, beta, r.rotation, r.flux);
  io[0] = e.mean / r.dNote; io[1] = e.Z; io[2] = e.h; io[3] = e.hb; io[4] = r.hOverK / beta;
}
// in: a running engine (px_effect's pointer). out: the ring's energy (quanta), the bath's, β, the
// temperature (nK), the power the bass gives it (quanta/s), the work it has done in all (quanta), the
// left pickup's gain, the lines playing, the β they were computed at; the note the ring is sized to (Hz), the
// note the tracker last heard (Hz, 0: none), the bass's envelope (V) and the right pickup's gain
PHUZZ_EXPORT void cft_state(double *io) {
  const auto *e = static_cast<const cft::Engine *>(reinterpret_cast<const phuzzbox::Effect *>(static_cast<uintptr_t>(io[0])));
  io[0] = e->Q; io[1] = e->Qbath; io[2] = e->beta; io[3] = e->temperature(); io[4] = e->power; io[5] = e->work; io[6] = e->gain; io[7] = e->nLines; io[8] = e->lineBeta;
  io[9] = e->ring.fNote; io[10] = e->heard(); io[11] = e->tracker.env(); io[12] = e->gainR;
}
}
