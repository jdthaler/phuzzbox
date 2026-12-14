// thermal-pedal.cpp — the Thermal Ring's PedalInfo: its tables and its engine. A host with this pedal
// alone finds it as phuzz_pedal() (thermal-entry.cpp); the app, which has every pedal, as
// thermal::pedalInfo().

#include "phuzzbox/pedal.h"
#include "thermal-engine.h"
#include "thermal-params.h"

namespace thermal { const phuzzbox::PedalInfo &pedalInfo(); }

#ifndef PHUZZ_PEDAL_VERSION
#define PHUZZ_PEDAL_VERSION "0.0.0"
#endif

const phuzzbox::PedalInfo &thermal::pedalInfo() {
  static const phuzzbox::PedalInfo info{
    "thermal", "Thermal Ring", PHUZZ_PEDAL_VERSION, "Each note strikes a ring of a two-dimensional conformal field theory sized to it, heard as the warm ring's spectrum", "THRr",
    thermal::kParams, thermal::kParamCount, thermal::kPresets, thermal::kPresetCount,
    [](double fs) -> phuzzbox::Effect * { return new thermal::Engine(fs); },
  };
  return info;
}
