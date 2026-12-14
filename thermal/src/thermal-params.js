// thermal-params.js — the Thermal Ring's controls. Each note you play strikes a ring of a
// two-dimensional conformal field theory sized to it, as a key of Forte's 2D CFT keyboard strikes
// one: the pluck's energy heats the ring, and what you hear is the warm ring's spectrum.

const ON_LINE = (P) => P.theory === 'circle' || P.theory === 'orbifold';

const ring = [
  { id: 'theory', label: 'Theory', type: 'select', def: 'circle', perform: false,
    options: [['circle', 'Circle'], ['orbifold', 'Orbifold'],
      ['tetrahedral', 'Tetrahedral'], ['octahedral', 'Octahedral'], ['icosahedral', 'Icosahedral'],
      ['minimal', 'Minimal model'], ['z5', 'ℤ₅ parafermions'], ['tt', 'Tricritical Ising²']],
    hint: 'Which conformal field theory the ring is made of: a boson on a circle of some radius (Circle), the same on the circle folded in half (Orbifold), one of the three isolated theories with c = 1, a minimal model (every unitary theory below c = 1), or one of two past it. Each has its own states, and so its own chord of lines.' },
  { id: 'radius', label: 'Radius', min: 1, max: 8, def: 1.618, log: true, unit: '', decimals: 3, perform: true, showIf: ON_LINE,
    hint: 'The radius R of the boson\'s circle (R and 1/R are one theory). It moves the lines against each other: at R = 1 they are whole multiples of the note, and above it the momenta stand at 1, 4, 9 … times the note while the oscillations, 2R² times it, climb away. An expression pedal sweeps it.' },
  { id: 'series', label: 'Series', type: 'select', def: 'A', options: [['A', 'A'], ['D', 'D'], ['E', 'E']], showIf: (P) => P.theory === 'minimal',
    hint: 'Which of Cappelli, Itzykson and Zuber\'s modular invariants pairs the minimal model\'s representations: A at every m, D from m = 5, E only at m = 11, 12, 17, 18, 29 and 30 (the nearest is taken).' },
  { id: 'm', label: 'm', min: 3, max: 30, def: 3, step: 1, unit: '', decimals: 0, showIf: (P) => P.theory === 'minimal',
    hint: 'Which minimal model, c = 1 − 6/m(m + 1): 3 is the Ising model (c = ½), 4 the tricritical Ising model, 5 with D the three-state Potts model.' },
  { id: 'octave', label: 'Octave', min: -2, max: 2, def: 0, step: 1, unit: 'oct', decimals: 0, perform: true,
    hint: 'Where the ring\'s lightest state sounds against the note you play: at it, or one or two octaves up or down. The ring is sized for it: a ring half as big sounds an octave up.' },
  { id: 'flux', label: 'Flux', min: 0, max: 1, def: 0, unit: 'Φ₀', decimals: 2, showIf: (P) => P.theory === 'circle',
    hint: 'A flux threaded through the ring, in flux quanta: every momentum shifts by it (Aharonov and Bohm), so the momentum lines split apart, m and −m going their own ways; a whole quantum is no flux at all.' },
  { id: 'rotation', label: 'Rotation', min: -0.99, max: 0.99, def: 0, unit: '% of v', scale: 100, decimals: 0,
    hint: 'How fast the ring turns, as a fraction of the speed of its waves: the states that spin with it are hotter, so the lines whose states spin grow and the right pickup hears them turned further.' },
];

const strike = [
  { id: 'strike', label: 'Strike', min: 0.1, max: 1000, def: 10, log: true, unit: 'quanta/V²', decimals: 1, perform: true,
    hint: 'How much energy a pluck leaves in the ring, in quanta of its note per volt squared of the pluck\'s peak, as a key\'s velocity does in Forte. A soft pluck fills only the lightest states and the note is plain; a hard one brings heavier and heavier states in, and the note brightens and melts into a crowd of lines. The ring sounds as loud as you play whatever it is.' },
  { id: 'cooling', label: 'Cooling time', min: 0.05, max: 20, def: 1.5, log: true, unit: 's', decimals: 2,
    hint: 'How fast a ring loses its energy while the note sounds: the time for it to fall by e. As it cools, the heavy states empty first, and the note ends on its lightest line.' },
  { id: 'damper', label: 'Damper time', min: 0.01, max: 2, def: 0.15, log: true, unit: 's', decimals: 2,
    hint: 'How fast a ring loses its energy once the note stops (your bass under the Gate) or the next note is struck: the damper\'s time for the energy to fall by e.' },
  { id: 'gate', label: 'Gate', min: -80, max: -20, def: -50, unit: 'dBV', decimals: 0,
    hint: 'How loud the bass must be for a pluck to strike a ring, and under which a ring is damped: in decibels of a volt.' },
];

const output = [
  { id: 'angle', label: 'Pickup angle', min: 0, max: 180, def: 90, unit: '°', decimals: 0,
    hint: 'How far round the ring the right pickup sits from the left: a line\'s states of spin s reach it turned by s × the angle, so the lines whose states spin spread between your ears. At 0° the sound is mono.' },
  { id: 'mix', label: 'Ring', min: 0, max: 2, def: 1, unit: '%', scale: 100, decimals: 0, perform: true,
    hint: 'How much of the ring is mixed in. At 100 % a ring struck by a sine sounds at the sine\'s own level, however hot the Strike leaves it.' },
  { id: 'dry', label: 'Dry', min: 0, max: 1, def: 0.5, unit: '%', scale: 100, decimals: 0,
    hint: 'Your bass as it came in.' },
  { id: 'level', label: 'Level', min: -24, max: 12, def: -6.2, unit: 'dB', decimals: 1,
    hint: 'Gain after the mix, in decibels.' },
];

export const GROUPS = [
  { name: 'The ring', params: ring },
  { name: 'The strike', params: strike },
  { name: 'Pickups and output', params: output },
];

export const PRESETS = {
  'Golden ring': { theory: 'circle', radius: 1.618, octave: 0, flux: 0, rotation: 0, strike: 10, cooling: 1.5, damper: 0.15, gate: -50, angle: 90, mix: 1, dry: 0.5, level: -6.2 },
  'Self-dual point': { theory: 'circle', radius: 1, level: -6.6 },
  'Hot strike': { theory: 'circle', radius: 1.618, strike: 400, level: -10.7 },
  'Cold strike': { theory: 'circle', radius: 1.618, strike: 2, level: -5.5 },
  'Wide rotor': { theory: 'circle', radius: 4, octave: 1, strike: 60, level: -10.0 },
  'Ising model': { theory: 'minimal', series: 'A', m: 3, strike: 10, level: -6.6 },
  'Three-state Potts model': { theory: 'minimal', series: 'D', m: 5, strike: 10, level: -6.5 },
  'Icosahedral': { theory: 'icosahedral', strike: 3, level: -6.3 },
  'Turning ring': { theory: 'circle', radius: 1.618, rotation: 0.6, angle: 120, strike: 60, level: -8.8 },
  'Half a flux quantum': { theory: 'circle', radius: 1.618, flux: 0.5, strike: 60, level: -8.7 },
  'Long cooling': { theory: 'circle', radius: 1.618, strike: 100, cooling: 8, damper: 1, level: -12.4 },
};
export const KEEP = ['level'];
