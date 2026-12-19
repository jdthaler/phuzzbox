// 2dcft-params.js — the Conformal Ring's controls. Your bass is a source for an operator of a
// two-dimensional conformal field theory living on a ring, sized to the note you play; the pickups
// hear the ring's linear response, and the work your bass does on the ring heats it.

import { FAMILIES, MINIMALS, KNOWN, ISOLATED, C1, onLine, theoryId, member } from './2dcft-theories.js';

// the Radius moves the ring where the theory is on one of the two lines and no family pins it there
const ON_LINE = (P) => onLine(P);
const ON_CIRCLE = (P) => theoryId(P) === 'circle';
const LISTED = (P) => !ON_LINE(P) && !member(P).R; // no radius: the operator a primary from the theory's list
const withSeries = (P) => P.theory === 'minimal' || P.theory === 'ising';
const withM = (P) => withSeries(P) || P.theory === 'superconformal';
const TRACKS = (P) => P.size === 'track';
const SIZED = (P) => P.size !== 'fixed';

const ring = [
  { id: 'theory', label: 'Family', type: 'select', def: 'circle', options: FAMILIES, keys: true,
    hint: 'Which family of conformal field theories the ring is made of; the controls under it pick one in it (after Forte\'s 2d CFTs). Every unitary theory with c = 1 is a boson on a circle (Circle), the same on the circle folded in half (Orbifold), or one of three isolated theories, T, O and I; below c = 1 every one is a minimal model; the rest run across c = 1, from the Ising model up: the ℤ_k parafermions, the N = 1 and W₃ minimal models, the SU(2) cosets, the Ising model times a minimal model, two tricritical Ising models. Each theory sounds its own lines: the rational ones a chord, every line a whole multiple of one pitch.' },
  { id: 'below', label: 'c < 1 theory', type: 'select', def: 'A3', options: MINIMALS, showIf: (P) => P.theory === 'allBelow',
    hint: 'Every unitary theory with 0 < c < 1, in order of c: the sixty minimal models, from the Ising model at c = ½ crowding up under c = 1, at each m its A series, then D, then E where they are.' },
  { id: 'one', label: 'c = 1 theory', type: 'select', def: 'circle', options: C1, showIf: (P) => P.theory === 'allOne',
    hint: 'Every unitary theory with c = 1: the boson on a circle or on its orbifold, at the Radius, and the three isolated theories T, O and I.' },
  { id: 'above', label: 'c > 1 theory', type: 'select', def: 'Z5', options: KNOWN.map(([id, name]) => [id, name]), keys: true, showIf: (P) => P.theory === 'allAbove',
    hint: 'Every theory known with 1 < c < 3/2, in order of c, from the ℤ₅ parafermions at 8/7, the lowest known, to the Ising model times the m = 30 minimal models just under 3/2. Nothing past c = 1 is classified: these are the known ones.' },
  { id: 'isolated', label: 'Isolated theory', type: 'select', def: 'tetrahedral', options: ISOLATED, showIf: (P) => P.theory === 'isolated',
    hint: 'Which of the three isolated c = 1 theories: the self-dual circle divided by the rotations of the tetrahedron, the octahedron or the icosahedron. Their lightest states are those solids\' rotors: the icosahedron\'s has Δ = 1/50.' },
  { id: 'series', label: 'Series', type: 'select', def: 'A', options: [['A', 'A'], ['D', 'D: from m = 5'], ['E', 'E: m = 11, 12, 17, 18, 29, 30']], showIf: withSeries,
    hint: 'Which of Cappelli, Itzykson and Zuber\'s modular invariants pairs the minimal model\'s representations: A at every m, D from m = 5 (at 5 the three-state Potts model), E only at m = 11, 12, 17, 18, 29 and 30 (the nearest is taken).' },
  { id: 'm', label: 'm', min: 3, max: 30, def: 3, step: 1, unit: '', decimals: 0, showIf: withM,
    hint: 'Which minimal model, c = 1 − 6/m(m + 1): 3 is the Ising model (c = ½), 4 the tricritical Ising model (7/10). With N = 1, the superconformal one, c = 3/2 − 12/m(m + 2); with the Ising model, the minimal model beside it.' },
  { id: 'k', label: 'k', min: 2, max: 9, def: 5, step: 1, unit: '', decimals: 0, showIf: (P) => P.theory === 'parafermions',
    hint: 'Which ℤ_k parafermions, c = 2(k − 1)/(k + 2): 2 is the Ising model, 3 the three-state Potts model, 4 the orbifold at R = √3, 5 (c = 8/7) the lowest theory known above c = 1.' },
  { id: 'p', label: 'p', min: 4, max: 6, def: 5, step: 1, unit: '', decimals: 0, showIf: (P) => P.theory === 'w3',
    hint: 'Which W₃ minimal model W₃(p, p + 1), c = 2(1 − 12/p(p + 1)): 4 is the three-state Potts model, 5 and 6 are c = 6/5 and 10/7.' },
  { id: 'ck', label: 'Coset level k', min: 1, max: 4, def: 3, step: 1, unit: '', decimals: 0, showIf: (P) => P.theory === 'coset',
    hint: 'The coset SU(2)_k × SU(2)_l / SU(2)_(k+l) (Goddard, Kent and Olive): a level 1 makes a minimal model, a level 2 an N = 1 one; 3 and 3 (c = 27/20) and 3 and 4 (22/15) are the others under c = 3/2.' },
  { id: 'cl', label: 'Coset level l', min: 1, max: 28, def: 3, step: 1, unit: '', decimals: 0, showIf: (P) => P.theory === 'coset',
    hint: 'The coset\'s other level: at k = 3 it goes up to 4 and at k = 4 up to 3, where c reaches 3/2; past that the largest l under it plays.' },
  { id: 'radius', label: 'Radius', min: 1, max: 8, def: 1.618, log: true, unit: '', decimals: 3, perform: true, showIf: ON_LINE,
    hint: 'The radius R of the circle the boson lives on (R and 1/R are one theory, so it starts at the self-dual point R = 1). It moves the lines: the lightest operator\'s stand at 1 + 2R²N times the note, its oscillations climbing away as R grows, and at R = 1 they are the odd harmonics. An expression pedal sweeps it.' },
  { id: 'lock', label: 'Rational lock', min: 0, max: 128, def: 0, step: 2, unit: 'primaries', decimals: 0, showIf: ON_LINE,
    hint: 'Holds the Radius on the rational theories, as Forte\'s does: at R² = p/q (lowest terms) the theory is rational, with 2pq primaries on the circle. With the lock at N the ring always sits on one with 2pq ≤ N, the nearest to the Radius, so the Radius steps from one to the next (and every line of the ring stands on whole multiples of one pitch). 0 is off.' },
  { id: 'flux', label: 'Flux', min: 0, max: 1, def: 0, unit: 'Φ₀', decimals: 2, showIf: ON_CIRCLE,
    hint: 'A flux threaded through the ring, in flux quanta: every momentum is shifted by it, as an electron\'s on a ring round a solenoid is (Aharonov and Bohm). The lightest operator\'s line moves from the note to 1 + 2Φ/Φ₀ times it, an octave up at half a quantum; a whole quantum is no flux at all.' },
];

// the ring's size: the bass's own note (the Thermal Ring's tracker), or a note of its own
const size = [
  { id: 'size', label: 'Ring size', type: 'select', def: 'track', options: [['track', 'Follows your bass'], ['fixed', 'Fixed'], ['bands', 'Every frequency']],
    hint: 'Follows your bass: a pitch tracker hears each note you play and sizes the ring so that its operator\'s note is that note, so every note you play rings the ring at its own lines, and a slide slides them. Fixed: the ring keeps the Ring note, and only the notes near its lines ring it. Every frequency: no note is found; the bass is split into half-octave bands, and each band has a ring of its own, sized to the frequency sounding in it and struck as hard as it is loud, so chords and a note\'s overtones each ring their own rings.' },
  { id: 'octave', label: 'Octave', min: -2, max: 2, def: 0, step: 1, unit: 'oct', decimals: 0, perform: true, showIf: SIZED,
    hint: 'Where the ring\'s note sits against the note you play: on it, or one or two octaves up or down (a ring half as big sounds an octave up). Off the note, the note you play falls between the ring\'s lines.' },
  { id: 'glide', label: 'Glide', min: 0.001, max: 0.5, def: 0.02, log: true, unit: 'ms', scale: 1000, decimals: 0, showIf: TRACKS,
    hint: 'How fast the ring follows the bass\'s pitch between notes, as it slides or bends: the time it takes to go most of the way (1 − 1/e). A new note snaps it at once. As it is resized slowly its states keep their occupations, so its energy and temperature in quanta of its note stay.' },
  { id: 'rings', label: 'Rings', min: 1, max: 13, def: 13, step: 1, unit: '', decimals: 0, showIf: (P) => P.size === 'bands',
    hint: 'With Every frequency, how many of the bands\' rings ring at once: the loudest this many (by their loudest line, struck or still ringing), the rest muted, each fading out over 50 ms (neighbouring bands that hear one partial, sized within 6 % of each other, are one ring). 13 is every band; 1 is a single ring, the loudest, found without finding a note.' },
  { id: 'bfloor', label: 'Band floor', min: -60, max: 0, def: -60, unit: 'dB', decimals: 0, showIf: (P) => P.size === 'bands',
    hint: 'With Every frequency, how far under the loudest ring another may be and still ring, in decibels: quieter rings are muted, fading out over 50 ms. −60 dB is no floor.' },
  { id: 'sharp', label: 'Sharpness', min: 2, max: 8, def: 4, step: 1, unit: 'poles', decimals: 0, showIf: (P) => P.size === 'bands',
    hint: 'With Every frequency, how sharp the bands are: each a Butterworth filter of this many poles, half an octave wide, its skirts steeper with each pole. Sharper, a loud low note leaks less into the bands above it, so a quiet note far above it rings its own ring true (one 30 dB under an open E, two octaves up, rings within 1 dB with 4 poles and is lost in the E with 2); blunter, a band answers sooner (a low E reaches half its loudness in about 23 ms with 2 poles, 55 ms with 4, 120 ms with 8).' },
  { id: 'gate', label: 'Gate', min: -80, max: -20, def: -50, unit: 'dBV', decimals: 0, showIf: SIZED,
    hint: 'How loud the bass must be for the ring to follow it, in decibels of a volt (with Every frequency, how loud a band must be): quieter, as a note dies away, the ring keeps the size it had.' },
  { id: 'note', label: 'Ring note', min: 20, max: 400, def: 41.2, log: true, unit: 'Hz', decimals: 1, showIf: (P) => P.size === 'fixed',
    hint: 'The ring\'s size with Ring size on Fixed, as the frequency its operator\'s note sounds at (following your bass, or with Every frequency, the bass sizes the ring, and this is only where it starts before the first note): the energy of a state of dimension Δ on a ring is 2πħvΔ/L, so a smaller ring sounds higher. The default is the open E, 41.2 Hz.' },
];

const operator = [
  { id: 'probe', label: 'Operator', type: 'select', def: 'lightest',
    options: [['energy', 'T + T̄'], ['modulus', 'Modulus'], ['lightest', 'Lightest'], ['primary', 'Primary']],
    hint: 'The operator your bass is a source for: T + T̄ (the energy density), the modulus, the theory\'s lightest operator, or a primary of your choice. T + T̄ has lines at 2, 3, 4 … times the note (a missing fundamental) cold, and the note itself once warm; the lightest operator sounds its family, Δ + N; the modulus is the operator that moves the radius (the minimal models have none, and play T + T̄ instead).' },
  { id: 'pm', label: 'Momentum', min: -6, max: 6, def: 1, step: 1, unit: '', decimals: 0, showIf: (P) => P.probe === 'primary' && (ON_LINE(P) || !!member(P).R),
    hint: 'The vertex operator\'s momentum m: weights h = (m/R + nR)²/4 and h̄ = (m/R − nR)²/4.' },
  { id: 'pn', label: 'Winding', min: -6, max: 6, def: 1, step: 1, unit: '', decimals: 0, showIf: (P) => P.probe === 'primary' && (ON_LINE(P) || !!member(P).R),
    hint: 'The vertex operator\'s winding n. With both m and n it spins (spin mn), and its lines spread between the pickups.' },
  { id: 'pindex', label: 'Primary', min: 1, max: 48, def: 2, step: 1, unit: '', decimals: 0, showIf: (P) => P.probe === 'primary' && LISTED(P),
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

// what a pickup reads: the operator, or one of its first descendants
const READS = [['o', 'O'], ['dt', '∂ₜO'], ['dth', '∂_θO'], ['d', '∂O'], ['db', '∂̄O']];
const READ_HINT = (side) => `What the ${side} pickup reads: the operator the bass drives, or a descendant of it, the same answer differentiated there. ∂ₜO weighs each line by its frequency (brighter); ∂_θO by its states' spin (a scalar's lines vanish at the source); ∂O hears only the change in h, the left movers, and ∂̄O only the change in h̄, the right movers: a spinning operator sounds louder at one than the other.`;

// what each pickup's own operator is, with T + T̄ at the source: it hears the lines the two share
const EARS = [['same', 'T + T̄'], ['tmt', 'T − T̄'], ['t', 'T'], ['tb', 'T̄']];
const EARS_C = [...EARS, ['mod', '∂X∂̄X'], ['j', '∂X'], ['jb', '∂̄X']];
const EAR_HINT = (side, circle) => `The operator the ${side} pickup reads, when your bass drives T + T̄: what it hears is Σ (p_a − p_b) ⟨a|O′|b⟩⟨b|T + T̄|a⟩, the lines the two operators share. T hears the left movers' lines alone, T̄ the right movers', and T − T̄ (the momentum density) the left movers' less the right's: on a ring that does not turn the two are alike, so T − T̄ is silent at the source, and Rotation brings it in.${circle ? ' The modulus ∂X∂̄X hears a line of T at level k by k⟨p_L p_R⟩, the zero modes\' correlation: silent at the self-dual radius R = 1, where momentum and winding weigh alike, and on a cold ring, unless a Flux holds the ring in a state of momentum (then it sounds cold too). The currents ∂X and ∂̄X hear k⟨p_L⟩ and k⟨p_R⟩: silent without a Flux.' : ''}`;
const EARS_I = [...EARS, ['eps', 'ε']];
const EAR_HINT_I = (side) => `The operator the ${side} pickup reads, when your bass drives T + T̄ on the Ising model: what it hears is Σ (p_a − p_b) ⟨a|O′|b⟩⟨b|T + T̄|a⟩, the lines the two operators share. T hears the left movers' lines alone, T̄ the right movers', T − T̄ the left movers' less the right's (silent at the source on a ring that does not turn). The energy operator ε hears a line of T at level k by k h_ε ⟨ε⟩ (h_ε = ½): through the σ states, by the OPE coefficient C_σεσ = ½, so it is silent on a cold ring, sounds as the ring warms, and fades again hot.`;
const ISING = (P) => theoryId(P) === 'A3';
const EAR_ON = (P) => P.probe === 'energy';

const output = [
  { id: 'decay', label: 'Ring time', min: 0.1, max: 20, def: 2, log: true, unit: 's', decimals: 2, perform: true,
    hint: 'How long the note\'s line rings after the bass stops, to 60 dB down; a line k times higher dies k times faster (a constant Q).' },
  { id: 'langle', label: 'Left pickup', min: 0, max: 180, def: 0, unit: '°', decimals: 0,
    hint: 'How far round the ring the left pickup sits from the source, the other way from the right. At 0° it is at the source and hears the ring\'s quick answer there, which follows your bass closely; away from it the far lines arrive turned by their spins and cancel, so it hears the ring ringing. With both pickups at the same angle they are mirror images: every line as loud in both ears.' },
  { id: 'angle', label: 'Right pickup', min: 0, max: 180, def: 90, unit: '°', decimals: 0,
    hint: 'How far round the ring the right pickup sits from the source: a line of spin s reaches it turned by s × the angle, so the lines whose states spin spread between your ears. Each pickup is levelled for a bass, so both are as loud. With both pickups at 0° they are one, and the sound is mono.' },
  { id: 'ldelay', label: 'Left delay', min: 0, max: 2, def: 0, unit: 'ms', scale: 1000, decimals: 0,
    hint: 'How long after the ring answers the left pickup is heard: it reads ⟨O(t − τ)⟩, the ring as it was τ ago. To first order the ring\'s answer does not change in time, so this is the same answer later: a delay, which the Feedback can give back to the source.' },
  { id: 'rdelay', label: 'Right delay', min: 0, max: 2, def: 0, unit: 'ms', scale: 1000, decimals: 0,
    hint: 'How long after the ring answers the right pickup is heard: the ring as it was this long ago. A few milliseconds between the ears widens the sound; more is an echo.' },
  { id: 'feedback', label: 'Feedback', min: -0.99, max: 0.99, def: 0, unit: '%', scale: 100, decimals: 0,
    hint: 'How much of the two pickups, each as it was its delay ago, is given back to the source beside your bass, in volts for volts: the ring hears itself, and each trip round the loop passes through the ring again, scaled by this, so the repeats ring its lines again and again (negative: inverted). The return is work done on the ring too, so feedback heats it. At the defaults the loop stays under 1, every repeat quieter; where its gain passes 1 (with a bright Contact time a pickup round the ring can answer twice a sine near 1 kHz) it sings on by itself after the bass stops, as a delay pedal\'s does, held within ±10 V. At least a sample late (with Every frequency, 1.3 ms).' },
  { id: 'lread', label: 'Left reads', type: 'select', def: 'o', options: READS, hint: READ_HINT('left') },
  { id: 'rread', label: 'Right reads', type: 'select', def: 'o', options: READS, hint: READ_HINT('right') },
  { id: 'lop', label: 'Left operator', type: 'select', def: 'same', options: EARS, showIf: (P) => EAR_ON(P) && !ON_CIRCLE(P) && !ISING(P), hint: EAR_HINT('left', false) },
  { id: 'rop', label: 'Right operator', type: 'select', def: 'same', options: EARS, showIf: (P) => EAR_ON(P) && !ON_CIRCLE(P) && !ISING(P), hint: EAR_HINT('right', false) },
  { id: 'lopi', label: 'Left operator', type: 'select', def: 'same', options: EARS_I, showIf: (P) => EAR_ON(P) && ISING(P), hint: EAR_HINT_I('left') },
  { id: 'ropi', label: 'Right operator', type: 'select', def: 'same', options: EARS_I, showIf: (P) => EAR_ON(P) && ISING(P), hint: EAR_HINT_I('right') },
  { id: 'lopc', label: 'Left operator', type: 'select', def: 'same', options: EARS_C, showIf: (P) => EAR_ON(P) && ON_CIRCLE(P), hint: EAR_HINT('left', true) },
  { id: 'ropc', label: 'Right operator', type: 'select', def: 'same', options: EARS_C, showIf: (P) => EAR_ON(P) && ON_CIRCLE(P), hint: EAR_HINT('right', true) },
  { id: 'mix', label: 'Ring', min: 0, max: 4, def: 2, unit: '%', scale: 100, decimals: 0, perform: true,
    hint: 'How much of the ring is mixed in. At 100 % the ring\'s loudest answer to a sine in a bass\'s range (30 Hz to 1 kHz) is at the sine\'s own level (the pickups\' gain follows the ring as it warms, so heat changes what you hear, not how loud).' },
  { id: 'dry', label: 'Dry', min: 0, max: 1, def: 1, unit: '%', scale: 100, decimals: 0,
    hint: 'Your bass as it came in.' },
  { id: 'level', label: 'Level', min: -24, max: 12, def: -1, unit: 'dB', decimals: 1,
    hint: 'Gain after the mix, in decibels.' },
];

export const GROUPS = [
  { name: 'The theory', params: ring },
  { name: 'Ring size', params: size },
  { name: 'The operator', params: operator },
  { name: 'Heat', params: heat },
  { name: 'Pickups and output', params: output },
];

export const PRESETS = {
  'Golden ring': { theory: 'circle', radius: 1.618, lock: 0, flux: 0, size: 'track', octave: 0, glide: 0.02, gate: -50, note: 41.2, probe: 'lightest', contact: 1.5e-4, coupling: 0.5, cooling: 1.5, bath: 0, rotation: 0, decay: 2, angle: 90, mix: 2, dry: 1, level: -1.0 },
  'Self-dual point': { theory: 'circle', radius: 1, probe: 'lightest', level: -2.1 },
  'Rational lock': { theory: 'circle', radius: 1.5, lock: 8, probe: 'lightest', level: -1.1 },
  'Hot rotor': { theory: 'circle', radius: 3, probe: 'lightest', coupling: 1.5, cooling: 3, level: -2.1 },
  'Energy density': { theory: 'circle', probe: 'energy', octave: -1, coupling: 0.01, contact: 1e-4, level: -6.7 },
  'Spinning vertex operator': { theory: 'circle', radius: 1.618, probe: 'primary', pm: 1, pn: 1, coupling: 0.1, angle: 120, level: -3.9 },
  'Turning ring': { theory: 'circle', radius: 1.618, probe: 'primary', pm: 1, pn: 1, coupling: 0.1, rotation: 0.6, angle: 120, level: -4.2 },
  'Half a flux quantum': { theory: 'circle', radius: 3, flux: 0.5, probe: 'lightest', coupling: 1.5, level: -2.9 },
  'Ising model': { theory: 'minimal', series: 'A', m: 3, probe: 'lightest', level: -0.5 },
  'Three-state Potts model': { theory: 'minimal', series: 'D', m: 5, probe: 'lightest', level: -0.5 },
  'ℤ₅ parafermions': { theory: 'parafermions', k: 5, probe: 'lightest', level: -0.5 },
  'Energy and momentum': { theory: 'circle', radius: 1.618, probe: 'energy', octave: -1, coupling: 0.05, contact: 1e-4, rotation: 0.5, angle: 0, langle: 0, lopc: 'same', ropc: 'tmt', level: -7.0 },
  'Icosahedral, warming': { theory: 'isolated', isolated: 'icosahedral', probe: 'energy', coupling: 0.02, level: -4.2 },
  'Warm bath': { theory: 'circle', radius: 1.618, probe: 'lightest', bath: 8, level: -1.8 },
  'A ring for every frequency': { theory: 'circle', radius: 1.618, size: 'bands', octave: 0, gate: -50, probe: 'lightest', level: -10.8 },
  'Fixed on the open E': { theory: 'circle', radius: 1.618, size: 'fixed', note: 41.2, probe: 'lightest', level: -0.1 },
};
export const KEEP = ['level'];
