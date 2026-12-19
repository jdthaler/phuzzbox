// 2dcft-tour.js — the guided tour of the Conformal Ring's physics (shared/tour.js)
import { tour, note, run, riff } from '../../shared/tour.js';

export const TOUR = tour('2dcft', [
  {
    title: 'A ring for every note',
    views: ['The ring', 'The lines'],
    preset: 'Golden ring',
    play: [note('E1', { dur: 2, vel: 0.9 }), run('A1 D2 G2', { at: 2.5, step: 0.9, vel: 0.85 })],
    text: `![Your bass is a source for an operator O on a ring of a conformal field theory, sized to the note you play; two pickups hear the ring's answer, and the work the source does heats the ring](schematics/path.svg)

A ring of a conformal field theory, a free boson on a circle of radius R = 1.618. Your bass is a source for its lightest operator at the top of the ring, and the ring answers, by Kubo's formula, at its own lines: each an energy the operator can move it by.

A tracker hears each note you play, and the ring is sized so that the operator's note is that note. Every note rings the ring at its lightest line, and its other lines stand above it at 6.24, 11.47 and 16.71 times it.`,
  },
  {
    title: 'The radius',
    views: ['Spectral flow', 'The lines'],
    preset: 'Golden ring',
    play: [note('A1', { dur: 1.5, vel: 0.9 }), { at: 1.8, set: { radius: 1 } }, note('A1', { at: 2, dur: 1.5, vel: 0.9 }),
      { at: 3.8, set: { radius: 1.5, lock: 8 } }, note('A1', { at: 4, dur: 1.5, vel: 0.9 }), { at: 5.8, set: { radius: 1.618, lock: 0 } }],
    text: `The circle's radius moves the lines. At the self-dual point, R = 1, they are the odd harmonics of the note, and the ring rings like a clarinet.

Then the Rational lock, from Forte: at 8 it holds the ring on R² = 2, a rational theory, and the lines stand at 1, 5, 9, 13 … times the note, a chord. **Spectral flow** shows the lines against the radius: drag it, or put the radius on the expression pedal.`,
  },
  {
    title: 'Heat',
    views: ['The ring', 'The lines'],
    preset: 'Hot rotor',
    play: [riff(), riff({ at: 5 })],
    text: `What the lines lose as they ring is heat, all the work your bass does on the ring once they have rung down, and it goes as the square of the Coupling. A quantum of 41.2 Hz is 1.98 nK.

At R = 3, cold, the ring sounds the note; warm, the odd ladder 3, 5, 7 … times the note fills in. A ring on every note is driven at its lightest line by every note: on the riff this one warms to 34.5 nK, and cools into its bath when you stop.`,
  },
  {
    title: 'The missing fundamental, and momentum',
    views: ['The ring', 'The lines'],
    preset: 'Energy density',
    play: [note('E1', { dur: 2, vel: 0.9 }), { at: 2.5, set: { coupling: 0.05, rotation: 0.5, angle: 0, ropc: 'tmt' } }, note('E1', { at: 2.7, dur: 2, vel: 0.9 }), note('A1', { at: 5, dur: 2, vel: 0.9 })],
    text: `Drive the energy density, T + T̄, and its lines come from the Virasoro algebra: χ″ = 2(2k⟨h⟩ + c(k³ − k)/12) at k times a single wave round the ring.

Cold, the k = 1 line vanishes. With the Octave at −1 the ring is sized an octave under the note you play: its lines are the note, 1.5 and 2 times it …, the ring's own note missing, and as the ring warms the octave under comes in.

Each pickup can read an operator of its own. At 2.5 s the right reads T − T̄, the momentum density, at the source beside the left: it hears what the two share, the left movers' lines less the right movers'. The ring now turns at half the speed of its waves, so as your bass warms it the left movers run hotter, and the momentum comes in; on a ring that does not turn it would be silent.`,
  },
  {
    title: 'Spin between your ears',
    views: ['The ring', 'The lines'],
    preset: 'Spinning vertex operator',
    play: [note('E1', { dur: 2, vel: 0.9 }), run('A1 D2 G2', { at: 2.5, step: 0.7, vel: 0.8 }), { at: 5, set: { angle: 0 } }, note('E1', { at: 5.2, dur: 2, vel: 0.9 })],
    text: `A vertex operator with momentum and winding 1 has Δ = 1.5 and spin 1. The right pickup sits 120° round the ring, and a state of spin s reaches it turned by s × 120°: the note's line lags by a third of a cycle there, and the lines at 1, 1.67, 2.33 … times the note spread between your ears.

At 5 s the pickups come together at the source, and the sound is mono. Drag either pickup on **The ring**: with both at the same angle, the two ears are mirror images.`,
  },
  {
    title: 'Critical magnets, and past c = 1',
    views: ['The lines', 'Spectrum'],
    preset: 'Ising model',
    play: [note('E1', { dur: 2, vel: 0.9 }), { at: 2.5, set: { series: 'D', m: 5 } }, note('E1', { at: 2.7, dur: 2, vel: 0.9 }),
      { at: 5, set: { theory: 'parafermions', k: 5 } }, note('E1', { at: 5.2, dur: 2, vel: 0.9 })],
    text: `Below c = 1 every theory is a minimal model. The Ising model's spin field (Δ = ⅛) sounds the note, then 9 and 17 times it; the three-state Potts model's, 1, 8.5, 16 and 23.5 times it.

Past c = 1 nothing is classified, and the Family list has the known theories, as Forte's does: here the ℤ₅ parafermions, at c = 8/7 the lowest theory known above 1.`,
  },
  {
    title: 'A ring for every frequency',
    views: ['The ring', 'The lines', 'Spectrum'],
    preset: 'A ring for every frequency',
    play: [note('E1', { dur: 2, vel: 0.9 }), note('B1', { dur: 2, vel: 0.9 }), run('A1 B1 C#2 E2', { at: 2.5, step: 0.5, vel: 0.85 }), note('E2', { at: 5, dur: 2, vel: 0.9 })],
    text: `With Ring size on Every frequency no note is found. The bass is split into half-octave bands, and each band has a ring of its own, sized to the frequency sounding in it and struck as hard as it is loud. Sharpness sets how cleanly the bands part: with 4 poles, an open E reaches half its loudness in 55 ms.

So the open E and the B above ring two rings at once, and each note's partials ring rings of their own: the sound is denser than one ring's. **The lines** shows every band's ring ringing.`,
  },
  {
    title: 'A ring of its own size',
    views: ['The ring', 'The lines'],
    preset: 'Fixed on the open E',
    play: [note('E1', { dur: 1.5, vel: 0.9 }), run('F1 F#1 G1 G#1 A1', { at: 1.8, step: 0.6, vel: 0.9 }), note('E1', { at: 5, dur: 1.5, vel: 0.9 })],
    text: `With Ring size on Fixed the ring keeps the Ring note, 41.2 Hz, as the first Conformal Ring did: the open E rings it, and the notes between its lines hardly do. Following your bass, each of them would have been on the ring's note.`,
  },
]);
