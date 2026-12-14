// thermal-schematics.js — the Thermal Ring's signal path (shared/schematic.js), written to
// thermal/schematics/ by tools/gen-schematics.mjs: a tracker hears each note's start, strength and
// pitch; each note strikes a ring sized to it; the ring's thermal spectrum is what you hear.
import { schematic } from '../../shared/schematic.js';

export const SCHEMATICS = {
  path() {
    const s = schematic({ w: 36, h: 15, title: 'The Thermal Ring: a tracker hears each note\'s start, strength and pitch; each note strikes a ring of a conformal field theory sized to it, and the warm ring\'s spectrum is heard at two pickups' });
    s.terminal([1, 6], 'in', { side: 'above' });
    s.wire([1, 6], [2.4, 6]);
    s.block([2.4, 4.2], 7, 3.6, { label: 'the tracker', value: 'onset, peak A, pitch f₀' });
    s.wire([9.4, 6], [11, 6]);
    s.block([11, 2.2], 10, 7.6, { label: 'a ring struck', value: 'E = Strike · A², gap at f₀', accent: true });
    s.label([16, 7.6], 'its states at temperature T', { size: 11 });
    s.wire([21, 4], [24, 4]);
    s.block([24, 2.8], 6.4, 2.4, { label: 'pickup at 0', value: 'Σ aₗ sin(ωₗt + φₗ)' });
    s.wire([30.4, 4], [34, 4]); s.terminal([34, 4], 'left', { side: 'above' });
    s.wire([21, 8], [24, 8]);
    s.block([24, 6.8], 6.4, 2.4, { label: 'pickup at θ', value: 'each line turned by ψₗ' });
    s.wire([30.4, 8], [34, 8]); s.terminal([34, 8], 'right', { side: 'above' });
    s.label([18, 13.4], 'aₗ² / 2: the energy the states of line l hold; held, the ring cools; stopped, it is damped', { size: 11 });
    return s.svg();
  },
};
