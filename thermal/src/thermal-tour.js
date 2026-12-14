// thermal-tour.js — the guided tour of the Thermal Ring's physics (shared/tour.js)
import { tour, note, run, riff } from '../../shared/tour.js';

export const TOUR = tour('thermal', [
  {
    title: 'A ring for every note',
    views: ['The ring', 'The lines'],
    preset: 'Golden ring',
    play: [note('E1', { dur: 2, vel: 0.5 }), run('A1 D2 G2', { at: 2.5, step: 0.8, vel: 0.6 })],
    text: `![Each note you play strikes a ring of a conformal field theory, sized so that its lightest state sounds at the note; the warm ring's spectrum is heard at two pickups](schematics/path.svg)

As a key strikes a ring in Forte's 2D CFT keyboard, each note you play strikes one here. A tracker hears the pluck's start, strength and pitch, and a ring of a free boson on a circle is sized so that its lightest state sounds at the note.

At R = 1.618 its other states stand at 4 and 9 times the note (the momenta), at 5.24 (the first oscillation) and 6.24 (the winding).`,
  },
  {
    title: 'Soft and hard',
    views: ['The lines', 'Heat'],
    preset: 'Golden ring',
    play: [note('E1', { dur: 1.8, vel: 0.3 }), note('E1', { at: 2.2, dur: 1.8, vel: 0.95 }), riff({ at: 4.5, vel: 0.8 })],
    text: `A pluck of peak A leaves Strike × A² quanta of the note in the ring, and the ring shares them among its states at the temperature whose mean energy that is.

At the default Strike a pluck of 0.3 V leaves 0.9 quanta: the lightest line holds 49 % of the energy, the second momentum 19 %. Pluck harder and the heavier lines climb in; **Heat** shows the spectrum at every energy, and dragging it sets the Strike.`,
  },
  {
    title: 'Cold and hot',
    views: ['The lines', 'Spectrum'],
    preset: 'Cold strike',
    play: [note('E1', { dur: 1.8, vel: 0.8 }), { at: 2.2, set: { strike: 400, level: -10.7 } }, note('E1', { at: 2.4, dur: 1.8, vel: 0.8 })],
    text: `At 2 quanta per V² the same pluck leaves the lightest line 99 % of the energy: a plain note. At 400 the ring holds 36 quanta, and the spectrum's centre of mass climbs to 1.8 kHz, a crowd of lines.

The pickups' gain is 1/√(2 Strike), so a ring sounds as loud as the sine that struck it: the Strike changes the colour, not the level.`,
  },
  {
    title: 'Cooling',
    views: ['The ring', 'The lines'],
    preset: 'Long cooling',
    play: [note('A1', { dur: 5, vel: 0.9 }), note('E1', { at: 5.5, dur: 1, vel: 0.9 })],
    text: `Held, the ring loses its energy, here by e in 8 seconds. As its temperature falls the heavy states empty first, and the note ends on its lightest line. **The ring** glows white when hot and deep red when cold.

Let go, or play the next note, and the damper takes the ring's energy at once.`,
  },
  {
    title: 'Harmonics',
    views: ['The lines', 'Spectrum'],
    preset: 'Self-dual point',
    play: [note('E1', { dur: 2, vel: 0.9 }), riff({ at: 2.5, vel: 0.8 })],
    text: `At R = 1, the self-dual point, every line is a whole multiple of the note, and the struck ring sounds like a string. Move the Radius, on the expression pedal, and the lines slide against each other.`,
  },
  {
    title: 'Critical magnets',
    views: ['The lines', 'Heat'],
    preset: 'Ising model',
    play: [note('E1', { dur: 2, vel: 0.9 }), { at: 2.5, set: { series: 'D', m: 5, level: -6.5 } }, note('E1', { at: 2.7, dur: 2, vel: 0.9 })],
    text: `The Ising model at its critical point is a ring too. Its spin field sounds the note, and the ring's other states 8, 9, 16 and 17 times it; the three-state Potts model's 1, 6, 8.5 and 10 times it.`,
  },
  {
    title: 'A turning ring',
    views: ['The ring', 'The lines'],
    preset: 'Turning ring',
    play: [note('E1', { dur: 2, vel: 0.9 }), run('A1 D2', { at: 2.5, step: 0.9, vel: 0.85 })],
    text: `Turn the ring at 60 % of the speed of its waves and the states that spin with it are hotter. The right pickup sits 120° round the ring, and a state of spin s reaches it turned by s × 120°, so those lines spread between your ears.`,
  },
]);
