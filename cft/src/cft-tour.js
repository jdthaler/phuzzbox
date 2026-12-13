// cft-tour.js — the guided tour of the Conformal Ring's physics (shared/tour.js)
import { tour, note, run, riff } from '../../shared/tour.js';

export const TOUR = tour('cft', [
  {
    title: 'A ring that answers',
    views: ['The ring', 'The lines'],
    preset: 'Golden ring',
    play: [note('E1', { dur: 2, vel: 0.9 }), riff({ at: 2.5 })],
    text: `![Your bass is a source for an operator O on a ring of a conformal field theory; two pickups hear the ring's answer, and the work the source does heats the ring](schematics/path.svg)

A ring of a conformal field theory, a free boson on a circle of radius R = 1.618, sized so that its lightest operator's note is the open E, 41.2 Hz. Your bass is a source for that operator at the top of the ring, and the ring answers, by Kubo's formula, at its own lines: each an energy the operator can move it by.

Cold, they are the operator's family, at 1 + 2R²N times the note: 41.2, 256.9, 472.6 and 688.4 Hz.`,
  },
  {
    title: 'The radius',
    views: ['Spectral flow', 'The lines'],
    preset: 'Golden ring',
    play: [note('E1', { dur: 1.5, vel: 0.9 }), { at: 1.8, set: { radius: 1 } }, note('E1', { at: 2, dur: 1.5, vel: 0.9 }),
      { at: 3.8, set: { radius: 3 } }, note('E1', { at: 4, dur: 1.5, vel: 0.9 }), { at: 5.8, set: { radius: 1.618 } }],
    text: `The circle's radius moves the lines. At the self-dual point, R = 1, they are the odd harmonics, and the ring rings like a clarinet; at R = 3 the next line is 19 times the note, and the note rings almost alone.

**Spectral flow** shows the lines against the radius: drag it, or put the radius on the expression pedal.`,
  },
  {
    title: 'Heat',
    views: ['The ring', 'The lines'],
    preset: 'Hot rotor',
    play: [riff(), riff({ at: 5 })],
    text: `What the lines lose as they ring is heat, all the work your bass does on the ring once they have rung down, and it goes as the square of the Coupling. A quantum of 41.2 Hz is 1.98 nK.

At R = 3, cold, the ring sounds the note; warm, at four quanta, the odd ladder 3, 5, 7 … times the note fills in, cos(X/R) moving the momentum m to m + 1. On the riff this ring warms to 12.5 nK, and cools into its bath when you stop.`,
  },
  {
    title: 'The missing fundamental',
    views: ['The lines', 'Spectrum'],
    preset: 'Energy density',
    play: [note('E1', { dur: 2, vel: 0.9 }), riff({ at: 2.5 })],
    text: `Drive the energy density, T + T̄, and its lines come from the Virasoro algebra: χ″ = 2(2k⟨h⟩ + c(k³ − k)/12) at k times a single wave round the ring.

Cold, the k = 1 line vanishes: on a ring at 20.6 Hz they stand at 41.2, 61.8, 82.4 Hz …, a missing fundamental. As the ring warms, ⟨h⟩ grows and 20.6 Hz comes in.`,
  },
  {
    title: 'Spin between your ears',
    views: ['The ring', 'The lines'],
    preset: 'Spinning vertex operator',
    play: [note('E1', { dur: 2, vel: 0.9 }), run('A1 D2 G2', { at: 2.5, step: 0.7, vel: 0.8 }), { at: 5, set: { angle: 0 } }, note('E1', { at: 5.2, dur: 2, vel: 0.9 })],
    text: `A vertex operator with momentum and winding 1 has Δ = 1.5 and spin 1. The right pickup sits 120° round the ring, and a state of spin s reaches it turned by s × 120°: the note's line lags by a third of a cycle there, and the lines at 1, 1.67, 2.33 … times the note spread between your ears.

At 5 s the pickups come together at 0°, and the sound is mono. Drag the right pickup on **The ring**.`,
  },
  {
    title: 'Critical magnets',
    views: ['The lines', 'Spectral flow'],
    preset: 'Ising model',
    play: [note('E1', { dur: 2, vel: 0.9 }), { at: 2.5, set: { series: 'D', m: 5 } }, note('E1', { at: 2.7, dur: 2, vel: 0.9 })],
    text: `Below c = 1 every theory is a minimal model. The Ising model's spin field (Δ = ⅛) sounds the note, then 9 and 17 times it; the three-state Potts model's, Δ = 2/15, 1, 8.5, 16 and 23.5 times it.`,
  },
  {
    title: 'A flux, and a bath',
    views: ['The ring', 'The lines'],
    preset: 'Half a flux quantum',
    play: [note('E1', { dur: 2, vel: 0.9 }), { at: 2.5, set: { radius: 1.618, flux: 0, coupling: 0.5, bath: 8 } }, note('E1', { at: 2.7, dur: 2, vel: 0.9 })],
    text: `A flux through the ring shifts every momentum, as a solenoid does an electron's (Aharonov and Bohm): the lightest operator's line moves to 1 ± 2Φ/Φ₀ times the note, an octave up at half a quantum, 82.4 Hz.

Then a ring sitting in an 8 nK bath: left alone it holds 10.58 quanta, and its lines are the warm ring's before you play.`,
  },
]);
