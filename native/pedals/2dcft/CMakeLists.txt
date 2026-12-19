# The Conformal Ring: its engine in C++, its plugins and its WebAssembly. Its model (the catalog, the ring in
# equilibrium, the probes) is the 2D CFT model Forte's 2d CFTs play too, cft_model (jdthaler/2dcft,
# native/cmake/dependencies.cmake).
include(2dcft-info.cmake) # generated: PHUZZ_NAME, PHUZZ_VERSION, PHUZZ_AU_SUBTYPE

# (its slug, 2dcft, is not a C++ identifier: its namespace is cft, as Forte's is)
add_library(phuzz_2dcft STATIC 2dcft-engine.cpp 2dcft-pedal.cpp 2dcft-entry.cpp)
target_include_directories(phuzz_2dcft PUBLIC .)
target_link_libraries(phuzz_2dcft PUBLIC phuzzbox_core cft_model)

if (PHUZZ_PLUGINS)
  phuzz_add_plugin(2dcft NAME "${PHUZZ_NAME}" VERSION ${PHUZZ_VERSION} AU_SUBTYPE ${PHUZZ_AU_SUBTYPE} PEDAL phuzz_2dcft)
endif()
if (EMSCRIPTEN)
  phuzz_add_wasm(2dcft PEDAL phuzz_2dcft SOURCES 2dcft-web.cpp OUT ${PHUZZ_ROOT}/2dcft/wasm/2dcft.wasm)
endif()
