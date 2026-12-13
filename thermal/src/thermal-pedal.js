// thermal-pedal.js — the Thermal Ring's descriptor: everything a host needs to run it without its
// page. Imported by the page, the Node tests and tools, and tools/gen-native-params.mjs.

import { GROUPS, PRESETS, KEEP } from './thermal-params.js';

export const PEDAL = {
  id: 'thermal',
  name: 'Thermal Ring',
  description: 'Each note you play strikes a ring of a two-dimensional conformal field theory sized to it, and you hear the warm ring\'s spectrum, as on Forte\'s 2D CFT keyboard',
  groups: GROUPS, presets: PRESETS, keep: KEEP,
  guitar: {}, // the same for a guitar as for a bass
  // the parameter an expression pedal moves (shared/midi.js maps MIDI CC 1 to it unless taught)
  expression: 'radius',
  wasm: { binary: () => new URL('../wasm/thermal.wasm', import.meta.url).href },
};
