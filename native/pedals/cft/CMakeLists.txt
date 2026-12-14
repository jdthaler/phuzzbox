# The Conformal Ring: its model (Forte's 2d CFTs: the catalog, the ring in equilibrium, the probes) and
# engine in C++, its plugins and its WebAssembly.
include(cft-info.cmake) # generated: PHUZZ_NAME, PHUZZ_VERSION, PHUZZ_AU_SUBTYPE

# the model alone, which the Thermal Ring shares
add_library(phuzz_cft_model STATIC cft-fft.cpp cft-model.cpp cft-minimal.cpp cft-rational.cpp)
target_include_directories(phuzz_cft_model PUBLIC .)
target_link_libraries(phuzz_cft_model PUBLIC phuzzbox_core)

add_library(phuzz_cft STATIC cft-engine.cpp cft-pedal.cpp cft-entry.cpp)
target_include_directories(phuzz_cft PUBLIC .)
target_link_libraries(phuzz_cft PUBLIC phuzz_cft_model)

if (PHUZZ_PLUGINS)
  phuzz_add_plugin(cft NAME "${PHUZZ_NAME}" VERSION ${PHUZZ_VERSION} AU_SUBTYPE ${PHUZZ_AU_SUBTYPE} PEDAL phuzz_cft)
endif()
if (EMSCRIPTEN)
  phuzz_add_wasm(cft PEDAL phuzz_cft SOURCES cft-web.cpp OUT ${PHUZZ_ROOT}/cft/wasm/cft.wasm)
endif()
