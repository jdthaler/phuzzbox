// 2dcft-pedal.js — the Conformal Ring's descriptor: everything a host needs to run it without its
// page. Imported by the page, the Node tests and tools, and tools/gen-native-params.mjs.

import { GROUPS, PRESETS, KEEP } from './2dcft-params.js';

export const PEDAL = {
  id: '2dcft',
  name: 'Conformal Ring',
  description: 'Your bass is a source on a ring of a two-dimensional conformal field theory: the ring answers at its own states, and the work you do on it heats it',
  groups: GROUPS, presets: PRESETS, keep: KEEP,
  guitar: {}, // the same for a guitar as for a bass
  // the parameter an expression pedal moves (shared/midi.js maps MIDI CC 1 to it unless taught)
  expression: 'radius',
  wasm: { binary: () => new URL('../wasm/2dcft.wasm', import.meta.url).href },
};
