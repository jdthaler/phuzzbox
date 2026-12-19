// 2dcft-schematics.js — the Conformal Ring's signal path (shared/schematic.js), written to
// 2dcft/schematics/ by tools/gen-schematics.mjs: a tracker sizes the ring to the note played, the bass
// is a source for an operator on the ring, the ring answers at its lines, the pickups hear it, and
// the work the source does heats the ring.
import { schematic } from '../../shared/schematic.js';

export const SCHEMATICS = {
  path() {
    const s = schematic({ w: 36, h: 17, title: 'The Conformal Ring: your bass is a source for an operator O on a ring of a conformal field theory, sized to the note you play; two pickups hear the ring\'s answer, and the work the source does heats the ring' });
    s.terminal([1, 6], 'in', { side: 'above' });
    s.wire([1, 6], [2.4, 6]);
    s.block([2.4, 4.6], 6, 2.8, { label: 'the source', value: '−λ J(t) O(0)' });
    s.wire([8.4, 6], [10, 6]);
    s.block([1.6, 0.4], 7.4, 2.8, { label: 'the tracker', value: 'the note played, f₀' });
    s.arrow([1.8, 6], [1.8, 3.2], { dash: '4 3' });
    s.arrow([9, 1.8], [12, 2.2], { dash: '4 3' });
    s.label([15.4, 1.2], 'its size: its note at f₀', { size: 11 });
    s.block([10, 2.2], 10, 7.6, { label: 'the ring', value: 'its lines: χ(t, x)', accent: true });
    s.label([15, 7.6], 'at temperature T', { size: 11 });
    s.wire([20, 4], [24, 4]);
    s.block([24, 2.8], 6.4, 2.4, { label: 'pickup at 0', value: '⟨O(t, 0)⟩' });
    s.wire([30.4, 4], [34, 4]); s.terminal([34, 4], 'left', { side: 'above' });
    s.wire([20, 8], [24, 8]);
    s.block([24, 6.8], 6.4, 2.4, { label: 'pickup at θ', value: '⟨O(t, θ)⟩' });
    s.wire([30.4, 8], [34, 8]); s.terminal([34, 8], 'right', { side: 'above' });
    s.block([10, 12], 10, 2.8, { label: 'the heat', value: 'dE/dt = λ J d⟨O⟩/dt − (E − E_bath)/τ' });
    s.arrow([5.4, 7.4], [10, 13.4], { dash: '4 3' });
    s.arrow([15, 12], [15, 9.8], { dash: '4 3' });
    s.label([18.6, 16.4], 'the work the source does warms the ring; the bath cools it', { size: 11 });
    return s.svg();
  },
};
