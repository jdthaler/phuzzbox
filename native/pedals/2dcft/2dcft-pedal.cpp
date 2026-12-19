// 2dcft-pedal.cpp — the Conformal Ring's PedalInfo: its tables and its engine. A host with this pedal
// alone finds it as phuzz_pedal() (2dcft-entry.cpp); the app, which has every pedal, as
// cft::pedalInfo().

#include "phuzzbox/pedal.h"
#include "2dcft-engine.h"
#include "2dcft-params.h"

namespace cft { const phuzzbox::PedalInfo &pedalInfo(); }

#ifndef PHUZZ_PEDAL_VERSION
#define PHUZZ_PEDAL_VERSION "0.0.0"
#endif

const phuzzbox::PedalInfo &cft::pedalInfo() {
  static const phuzzbox::PedalInfo info{
    "cft", "Conformal Ring", PHUZZ_PEDAL_VERSION, "A ring of a two-dimensional conformal field theory, driven by your bass and heated by it", "CFTr",
    cft::kParams, cft::kParamCount, cft::kPresets, cft::kPresetCount,
    [](double fs) -> phuzzbox::Effect * { return new cft::Engine(fs); },
  };
  return info;
}
