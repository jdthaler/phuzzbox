# Thermal Ring

Forte's 2D CFT keyboard, played by your bass. Each note you play strikes a small ring of a
two-dimensional conformal field theory, sized so that its lightest state sounds at the note. The
pluck leaves energy in the ring, and the ring shares it out among its states at the temperature
whose mean energy that is. What you hear is the warm ring's spectrum: a line at every state's
energy, as loud as the energy those states hold. A soft pluck fills only the lightest states and
the note is plain. A hard one brings heavier and heavier states in, and the note brightens and
melts into a crowd of lines. Held, the ring cools and the heavy states empty first, so the note
ends on its lightest line.

Part of [PhuzzBox](../README.md). Its ring is the ring of Forte's 2D CFT keyboard, PhuzzBox's
sibling, copied here; its theories are those of the [Conformal Ring](../cft/README.md).

| Input | |
|---|---|
| Your audio interface | pick it in the source menu (then **In 1** or **In 2**) |
| `Z`…`/`, `A`…`;`, `Q`…`P`, `1`…`0` | the test bass's E, A, D and G strings, open to the ninth fret |
| `Space` | the footswitch |

## The path

![The Thermal Ring: a tracker hears each note's start, strength and pitch; each note strikes a ring of a conformal field theory sized to it, and the warm ring's spectrum is heard at two pickups](schematics/path.svg)

## The ring

On a ring of circumference L, a conformal field theory's states have energies 2πħvΔ/L above the
vacuum's, Δ being each state's scaling dimension (Cardy). The ring is sized so that its lightest
state, the gap Δ_gap, sounds at the note you play, f₀ (or the Octave from it), and every other
state sounds at

  f = f₀ Δ / Δ_gap.

The theories are those of the Conformal Ring: the boson on a circle of radius R and on its
orbifold, the three isolated c = 1 theories, the minimal models and two theories past c = 1. On
the circle the states are the momenta m and windings n of its primaries, at m²/2R² + n²R²/2, and
the oscillations over them, N = a + b levels up with p(a) p(b) states of spin a − b. At the
default R = 1.618 the gap is the first momentum, Δ = 1/2R² = 0.191: the momenta stand at 1, 4, 9 …
times the note and the first oscillation at 2R² = 5.24 times it. At R = 1 every line is a whole
multiple of the note.

## The strike

A pluck of peak A volts leaves

  E = Strike × A²

quanta of the note in the ring, as a key's velocity does in Forte. The ring then holds the thermal
state with that mean energy: β solved from

  ⟨Δ⟩(β) = Σ Δ n e^(−βΔ) / Z = E Δ_gap,

and each line, the states of one Δ, sounds with amplitude a, a²/2 being the energy its states hold:

  a²/2 = E × Δ n e^(−βΔ) / Σ Δ n e^(−βΔ).

So Σ a²/2 = E. At the default Strike, 10 quanta per V², a pluck of 0.3 V leaves 0.9 quanta: a
temperature of 1.29 quanta of the note, 2.55 nK on a ring at 41.2 Hz. The lightest line holds 49 %
of the energy, the second momentum (4 times the note) 19 %, the oscillation and the winding at 5.24
and 6.24 times it 10 % each. At 2 per V² the same pluck leaves 0.18 quanta, and the lightest line
holds 99 %: a plain note. At 400 per V² it leaves 36 quanta, 14.9 nK, and the spectrum's centre
of mass climbs to 1.8 kHz. The tests enumerate the states of the circle and of the Ising model
afresh (the Ising model's from its free fermion's characters) and check the C++ against them.

Each line sounds at a random phase. The right pickup sits the Pickup angle θ round the ring, and a
state of spin s reaches it turned by sθ; a line's states may have several spins, so its turn ψ is
the phase of their cross-spectrum, cos ψ = Σ n_s cos(sθ) / n, as in Forte.

## Cooling, the damper and slides

While the note is held, the ring's energy falls by e in the Cooling time; as it cools its
temperature falls and the heavy states empty first. When the bass falls under the Gate, or the
next note is struck, the ring is damped: its energy falls by e in the Damper time. Up to three
rings sound at once, the newest held.

The pitch, followed, resizes the ring that is sounding: a slide or a hammer-on with no new pluck
moves its note, and since the ring is resized slowly its states keep their occupations, so its
energy in quanta of its note, and its temperature in them, stay (an adiabatic change: only the
cooling goes on).

## The tracker

* **Onsets**: the bass's peak in blocks of 4 ms; a note starts in a block whose peak is over 1.5
  times every peak of the 36 ms before the block before it (a whole period of the lowest note, so
  a held note's ripple never does), and over the Gate, at most every 60 ms. Its peak A is the
  largest sample in the 40 ms from there.
* **Pitch**: de Cheveigné and Kawahara's YIN, on the bass low-passed at 900 Hz and taken down to
  about 6 kHz: the squared difference of a 40 ms window with itself d samples later, divided by its
  running mean over d; its first dip under 0.15 is the period, refined by a parabola. From 30 to
  420 Hz, every 11 ms. It reads tones from 41.2 to 330 Hz within 0.2 % and the test bass's notes
  within 15.2 cents.

A pluck strikes its ring once both are known, within 70 ms of it (63 ms in the tests).

## Solving it

The ring is Forte's (`thermal-ring.cpp`, its `Ring` without the quench). Every theory's fixed
lines, the states that do not move with the radius, are listed once when the pedal starts, as in
Forte: 22 MB, in a sixth of a second. Each chunk of 128
samples it solves β in three Newton steps from the last, lists the states up to twice the mean Δ
and 24 temperatures above it (no higher than Δ = 64 or the ear), and keeps the 96 loudest lines,
the ones left out giving their power to those kept. Each line is a rotor turned once a sample,
its amplitude and turn ramped over the chunk; a line keeps its rotor by its name as the ring
cools or slides, a new one starts at a random phase from silence, and one that has gone fades out.
It costs 3 % of a core on the riff at the defaults, 6 % struck hard (WebAssembly).

The pickups' gain is 1/√(2 Strike): a ring holding Strike × A² quanta sounds at an RMS of A/√2, as
loud as the sine that struck it, whatever its temperature. So Strike changes the colour, not the
level. A struck ring is brighter than a bass, and its Level defaults to −6.2 dB, so that the
footswitch doesn't jump.

## The controls

* **Theory**, **Radius**, **Series**, **m**: the ring's theory, and its point on the circle or the
  orbifold; the Radius is on the expression pedal.
* **Octave**: −2 to +2; where the ring's lightest state sounds against the note played.
* **Flux**: 0–1 Φ₀, on the circle; the momenta split, at half a quantum to m(m + 1) times the
  note (2, 6, 12 …). **Rotation**: ±99 % of v; the states that spin with the ring are hotter.
* **Strike**: 0.1–1000 quanta/V²; how hot a pluck leaves the ring.
* **Cooling time**: 0.05–20 s. **Damper time**: 0.01–2 s. **Gate**: −80 to −20 dBV.
* **Pickup angle**: 0–180°. **Ring** and **Dry**: the mix. **Level**: gain after it.

## The views

* **The ring**: the newest ring, glowing with its temperature, deep red when cold and white when
  hot, flashing when struck, with its note, temperature and the two pickups (drag the right one).
  Below, its energy over the last ten seconds.
* **The lines**: the newest ring's lines as they sound, as loud as each, and faintly the same ring
  at a tenth of its energy.
* **Heat**: a ring on the note, from cold to 300 quanta, each row its spectrum at that energy; the
  dashed line is the ring now. Drag to set the Strike.
* **Spectrum** and **Scope**: the input and the left channel as they play.

## What to listen for

* **Golden ring**: the defaults. Play soft and loud: the note, then the lines climbing in.
* **Self-dual point**: R = 1, every line a harmonic of the note.
* **Cold strike** and **Hot strike**: the same ring at 2 and 400 quanta per V².
* **Wide rotor**: R = 4, an octave up; its momenta 1, 4, 9, 16 times the note, close together.
* **Ising model** and **Three-state Potts model**: the critical magnets. The Ising ring sounds the
  note and 8, 9, 16 and 17 times it; the Potts ring 1, 6, 8.5 and 10 times it.
* **Icosahedral**: the isolated theory whose gap is 1/50.
* **Turning ring**, **Half a flux quantum**: the ring turning at 60 % of v, and threaded by half
  a flux quantum.
* **Long cooling**: an 8 s cooling time; hold a note and hear the heavy lines leave first.

## What is simplified

* **Your bass is not a field.** Its pluck's peak sets the energy; the strike is Forte's, a ring
  heated at once to a thermal state.
* **Thermal at once.** The ring is a Gibbs state at every moment. A free boson is integrable and
  would not thermalise so; Forte makes the same choice.
* **Cooling by hand.** The ring loses energy at a fixed rate, standing for whatever it leaks to.
* **Random phases.** Each line is one oscillator at a random phase, standing for the many states
  that make it.
* **A tracker, not a keyboard.** The ring is struck a few hundredths of a second after the pluck,
  once its pitch is known; an octave error in the tracker gives a ring an octave off.
* **Truncated.** Δ ≤ 64, and 96 lines at once.

## Files

* `src/thermal-params.js`: the controls and the presets (the C++ tables are generated from them).
* `src/thermal-main.js`: the page's views; `src/thermal-tour.js`: the tour;
  `src/thermal-schematics.js`: the diagram above.
* `native/pedals/thermal/thermal-ring.h`, `thermal-ring.cpp`: Forte's struck ring, on the
  Conformal Ring's model (`native/pedals/cft/`).
* `native/pedals/thermal/thermal-tracker.h`: the onsets and YIN.
* `native/pedals/thermal/thermal-engine.cpp`: the rings, the rotors and the mix;
  `thermal-web.cpp`: the page's model calls.
* `test/thermal-circuit.mjs`: the circle's and the Ising model's states, enumerated afresh, and
  their thermal spectra, written independently of the C++.
* `test/thermal-tests.mjs`: the engine against those, the tracker, and each hint.

## Prior art and references

* J. L. Cardy (1986). "Operator content of two-dimensional conformally invariant theories." *Nucl.
  Phys. B* 270, 186–204.
  [doi:10.1016/0550-3213(86)90552-3](https://doi.org/10.1016/0550-3213(86)90552-3). The energies
  of a conformal theory on a ring.
* P. Ginsparg (1988). "Curiosities at c = 1." *Nucl. Phys. B* 295, 153–170.
  [doi:10.1016/0550-3213(88)90249-0](https://doi.org/10.1016/0550-3213(88)90249-0)
* L. Eberhardt & N. Levine (2026). "Classification of c = 1 CFTs."
  [arXiv:2609.16111](https://arxiv.org/abs/2609.16111)
* D. Friedan, Z. Qiu & S. Shenker (1984). "Conformal invariance, unitarity, and critical exponents
  in two dimensions." *Phys. Rev. Lett.* 52, 1575–1578.
  [doi:10.1103/PhysRevLett.52.1575](https://doi.org/10.1103/PhysRevLett.52.1575)
* A. Cappelli, C. Itzykson & J.-B. Zuber (1987). "The A-D-E classification of minimal and A₁⁽¹⁾
  conformal invariant theories." *Commun. Math. Phys.* 113, 1–26.
  [doi:10.1007/BF01221394](https://doi.org/10.1007/BF01221394)
* P. Di Francesco, P. Mathieu & D. Sénéchal (1997). *Conformal Field Theory.* Springer.
  [doi:10.1007/978-1-4612-2256-9](https://doi.org/10.1007/978-1-4612-2256-9). The free boson's and
  the Ising model's partition functions the tests use.
* Y. Aharonov & D. Bohm (1959). "Significance of electromagnetic potentials in the quantum
  theory." *Phys. Rev.* 115, 485–491.
  [doi:10.1103/PhysRev.115.485](https://doi.org/10.1103/PhysRev.115.485). The Flux.
* A. de Cheveigné & H. Kawahara (2002). "YIN, a fundamental frequency estimator for speech and
  music." *J. Acoust. Soc. Am.* 111, 1917–1930.
  [doi:10.1121/1.1458024](https://doi.org/10.1121/1.1458024). The tracker.
* Forte's 2D CFT, PhuzzBox's sibling: the same rings under a keyboard's keys. Its struck ring is
  copied here.
