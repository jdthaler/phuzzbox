// cft-params.js — the Conformal Ring's controls. Your bass is a source for an operator of a
// two-dimensional conformal field theory living on a ring; the pickups hear the ring's linear
// response, and the work your bass does on the ring heats it.

const ON_LINE = (P) => P.theory === 'circle' || P.theory === 'orbifold';

const ring = [
  { id: 'theory', label: 'Theory', type: 'select', def: 'circle', perform: false,
    options: [['circle', 'Circle'], ['orbifold', 'Orbifold'],
      ['tetrahedral', 'Tetrahedral'], ['octahedral', 'Octahedral'], ['icosahedral', 'Icosahedral'],
      ['minimal', 'Minimal model'], ['z5', 'ℤ₅ parafermions'], ['tt', 'Tricritical Ising²']],
    hint: 'Which conformal field theory the ring is made of. Every unitary theory with c = 1 is a boson on a circle of some radius (Circle), the same on the circle folded in half (Orbifold), or one of three isolated theories, SU(2)₁ divided by the rotations of the tetrahedron, the octahedron or the icosahedron; below c = 1 every one is a minimal model; above it, the ℤ₅ parafermions (c = 8/7, the lowest known) and the tricritical Ising model squared (c = 7/5).' },
  { id: 'radius', label: 'Radius', min: 1, max: 8, def: 1.618, log: true, unit: '', decimals: 3, perform: true, showIf: ON_LINE,
    hint: 'The radius R of the circle the boson lives on (R and 1/R are one theory, so it starts at the self-dual point R = 1). It moves the lines: the lightest operator\'s stand at 1 + 2R²N times the note, its oscillations climbing away as R grows, and at R = 1 they are the odd harmonics. An expression pedal sweeps it.' },
  { id: 'series', label: 'Series', type: 'select', def: 'A', options: [['A', 'A'], ['D', 'D'], ['E', 'E']], showIf: (P) => P.theory === 'minimal',
    hint: 'Which of Cappelli, Itzykson and Zuber\'s modular invariants pairs the minimal model\'s representations: A at every m, D from m = 5, E only at m = 11, 12, 17, 18, 29 and 30 (the nearest is taken).' },
  { id: 'm', label: 'm', min: 3, max: 30, def: 3, step: 1, unit: '', decimals: 0, showIf: (P) => P.theory === 'minimal',
    hint: 'Which minimal model, c = 1 − 6/m(m + 1): 3 is the Ising model (c = ½), 4 the tricritical Ising model, 5 with D the three-state Potts model.' },
  { id: 'note', label: 'Ring note', min: 20, max: 400, def: 41.2, log: true, unit: 'Hz', decimals: 1, perform: true,
    hint: 'The ring\'s size, as the frequency its operator\'s note sounds at: the energy of a state of dimension Δ on a ring is 2πħvΔ/L, so a smaller ring sounds higher. The default is the open E, 41.2 Hz.' },
  { id: 'flux', label: 'Flux', min: 0, max: 1, def: 0, unit: 'Φ₀', decimals: 2, showIf: (P) => P.theory === 'circle',
    hint: 'A flux threaded through the ring, in flux quanta: every momentum is shifted by it, as an electron\'s on a ring round a solenoid is (Aharonov and Bohm). The lightest operator\'s line moves from the note to 1 + 2Φ/Φ₀ times it, an octave up at half a quantum; a whole quantum is no flux at all.' },
];

const operator = [
  { id: 'probe', label: 'Operator', type: 'select', def: 'lightest',
    options: [['energy', 'T + T̄'], ['modulus', 'Modulus'], ['lightest', 'Lightest'], ['primary', 'Primary']],
    hint: 'The operator your bass is a source for: T + T̄ (the energy density), the modulus, the theory\'s lightest operator, or a primary of your choice. T + T̄ has lines at 2, 3, 4 … times the note (a missing fundamental) cold, and the note itself once warm; the lightest operator sounds its family, Δ + N; the modulus is the operator that moves the radius (the minimal models have none, and play T + T̄ instead).' },
  { id: 'pm', label: 'Momentum', min: -6, max: 6, def: 1, step: 1, unit: '', decimals: 0, showIf: (P) => P.probe === 'primary' && ON_LINE(P),
    hint: 'The vertex operator\'s momentum m: weights h = (m/R + nR)²/4 and h̄ = (m/R − nR)²/4.' },
  { id: 'pn', label: 'Winding', min: -6, max: 6, def: 1, step: 1, unit: '', decimals: 0, showIf: (P) => P.probe === 'primary' && ON_LINE(P),
    hint: 'The vertex operator\'s winding n. With both m and n it spins (spin mn), and its lines spread between the pickups.' },
  { id: 'pindex', label: 'Primary', min: 1, max: 48, def: 2, step: 1, unit: '', decimals: 0, showIf: (P) => P.probe === 'primary' && !ON_LINE(P),
    hint: 'Which of the theory\'s primary fields, counted from the lightest.' },
  { id: 'contact', label: 'Contact time', min: 2e-5, max: 2e-3, def: 1.5e-4, log: true, unit: 'ms', scale: 1000, decimals: 2,
    hint: 'How long the source takes to act: the operator is smeared over this time at the source and at the pickups, so lines above 1/(2π × it) are reached less (by e^(−(2πfτ)²)). Shorter is brighter.' },
];

const heat = [
  { id: 'coupling', label: 'Coupling', min: 0.001, max: 3, def: 0.5, log: true, unit: 'quanta/V', decimals: 3, perform: true,
    hint: 'How hard your bass pushes on the ring: a volt at the source shifts its energy by this many quanta of its note. The work it does heats the ring, as the square of the coupling; a warm ring sounds new lines.' },
  { id: 'cooling', label: 'Cooling time', min: 0.05, max: 20, def: 1.5, log: true, unit: 's', decimals: 2,
    hint: 'How fast the ring gives its heat to the bath it sits in: the time for its extra energy to fall by e.' },
  { id: 'bath', label: 'Bath temperature', min: 0, max: 20, def: 0, unit: 'nK', decimals: 1,
    hint: 'The temperature the ring cools to, in nanokelvin: a quantum of a note in the bass\'s range is a few nanokelvin, so a ring that sounds is colder than any ultracold atoms yet.' },
  { id: 'rotation', label: 'Rotation', min: -0.99, max: 0.99, def: 0, unit: '% of v', scale: 100, decimals: 0,
    hint: 'How fast the ring turns, as a fraction of the speed of its waves: at the same energy, the waves moving with it run hotter than those moving against it (the left movers at T/(1 − Ω), the right at T/(1 + Ω)), so the lines whose states spin with it grow.' },
];

const output = [
  { id: 'decay', label: 'Ring time', min: 0.1, max: 20, def: 2, log: true, unit: 's', decimals: 2, perform: true,
    hint: 'How long the note\'s line rings after the bass stops, to 60 dB down; a line k times higher dies k times faster (a constant Q).' },
  { id: 'angle', label: 'Pickup angle', min: 0, max: 180, def: 90, unit: '°', decimals: 0,
    hint: 'How far round the ring the right pickup sits from the left, which is at the source: a line of spin s reaches it turned by s × the angle, so the lines whose states spin spread between your ears. At 0° the two are one pickup, and the sound is mono.' },
  { id: 'mix', label: 'Ring', min: 0, max: 4, def: 2, unit: '%', scale: 100, decimals: 0, perform: true,
    hint: 'How much of the ring is mixed in. At 100 % the ring\'s loudest answer to a sine in a bass\'s range (30 Hz to 1 kHz) is at the sine\'s own level (the pickups\' gain follows the ring as it warms, so heat changes what you hear, not how loud).' },
  { id: 'dry', label: 'Dry', min: 0, max: 1, def: 1, unit: '%', scale: 100, decimals: 0,
    hint: 'Your bass as it came in.' },
  { id: 'level', label: 'Level', min: -24, max: 12, def: 0, unit: 'dB', decimals: 1,
    hint: 'Gain after the mix, in decibels.' },
];

export const GROUPS = [
  { name: 'The ring', params: ring },
  { name: 'The operator', params: operator },
  { name: 'Heat', params: heat },
  { name: 'Pickups and output', params: output },
];

export const PRESETS = {
  'Golden ring': { theory: 'circle', radius: 1.618, flux: 0, probe: 'lightest', note: 41.2, contact: 1.5e-4, coupling: 0.5, cooling: 1.5, bath: 0, rotation: 0, decay: 2, angle: 90, mix: 2, dry: 1 },
  'Self-dual point': { theory: 'circle', radius: 1, probe: 'lightest', note: 41.2 },
  'Hot rotor': { theory: 'circle', radius: 3, probe: 'lightest', note: 41.2, coupling: 1.5, cooling: 3 },
  'Energy density': { theory: 'circle', probe: 'energy', note: 20.6, coupling: 0.01, contact: 1e-4 },
  'Spinning vertex operator': { theory: 'circle', radius: 1.618, probe: 'primary', pm: 1, pn: 1, note: 41.2, coupling: 0.1, angle: 120 },
  'Turning ring': { theory: 'circle', radius: 1.618, probe: 'primary', pm: 1, pn: 1, coupling: 0.1, rotation: 0.6, angle: 120 },
  'Half a flux quantum': { theory: 'circle', radius: 3, flux: 0.5, probe: 'lightest', coupling: 1.5 },
  'Ising model': { theory: 'minimal', series: 'A', m: 3, probe: 'lightest', note: 41.2 },
  'Three-state Potts model': { theory: 'minimal', series: 'D', m: 5, probe: 'lightest', note: 41.2 },
  'Icosahedral, warming': { theory: 'icosahedral', probe: 'energy', note: 41.2, coupling: 0.02 },
  'Warm bath': { theory: 'circle', radius: 1.618, probe: 'lightest', bath: 8 },
};
export const KEEP = ['level'];
