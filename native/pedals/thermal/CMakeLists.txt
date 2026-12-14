# The Thermal Ring: a struck ring of a two-dimensional conformal field theory (Forte's 2D CFT
# keyboard's, on the Conformal Ring's model), a pitch tracker and the engine in C++, its plugins and
# its WebAssembly.
include(thermal-info.cmake) # generated: PHUZZ_NAME, PHUZZ_VERSION, PHUZZ_AU_SUBTYPE

add_library(phuzz_thermal STATIC thermal-ring.cpp thermal-engine.cpp thermal-pedal.cpp thermal-entry.cpp)
target_include_directories(phuzz_thermal PUBLIC .)
target_link_libraries(phuzz_thermal PUBLIC phuzz_cft_model)

if (PHUZZ_PLUGINS)
  phuzz_add_plugin(thermal NAME "${PHUZZ_NAME}" VERSION ${PHUZZ_VERSION} AU_SUBTYPE ${PHUZZ_AU_SUBTYPE} PEDAL phuzz_thermal)
endif()
if (EMSCRIPTEN)
  phuzz_add_wasm(thermal PEDAL phuzz_thermal SOURCES thermal-web.cpp OUT ${PHUZZ_ROOT}/thermal/wasm/thermal.wasm)
endif()
