# Conformal Ring

A ring of a two-dimensional conformal field theory, the kind of quantum field theory that
describes a critical point, a string's worldsheet or a one-dimensional quantum wire, sized so that
it sounds at the bass's notes. Your bass is a source for one of the ring's operators. The ring
answers at its own lines, each an energy the operator can move it by, and two pickups hear the
answer, one at the source and one round the ring, so that the lines whose states spin spread
between your ears. The work your bass does on the ring heats it: a few nanokelvin, and new lines
come in. It cools into a bath when you stop.

Part of [PhuzzBox](../README.md). Its physics is the physics of Forte's 2D CFT keyboard,
PhuzzBox's sibling, whose model of the ring is copied here.

| Input | |
|---|---|
| Your audio interface | pick it in the source menu (then **In 1** or **In 2**) |
| `Z`…`/`, `A`…`;`, `Q`…`P`, `1`…`0` | the test bass's E, A, D and G strings, open to the ninth fret |
| `Space` | the footswitch |

## The path

![The Conformal Ring: your bass is a source for an operator O on a ring of a conformal field theory; two pickups hear the ring's answer, and the work the source does heats the ring](schematics/path.svg)

## The ring

On a ring of circumference L, a conformal field theory's states have energies

  E = 2πħv Δ / L

above the vacuum's, Δ = h + h̄ being the state's scaling dimension and v the speed of its waves
(Cardy). The Ring note sets L: the operator's note, the energy of its own lightest state, sounds
at it, 41.2 Hz by default (the open E), and every other energy is in proportion. A quantum of
41.2 Hz is h × 41.2 Hz / k = 1.98 nK, so a ring that sounds in the bass's range is colder than
anything yet made.

Which theory the ring is made of is the Theory. Every unitary theory with c = 1 is one of these
(Ginsparg; Dijkgraaf, Verlinde and Verlinde; proved complete by Eberhardt and Levine):

* **Circle**: a free boson on a circle of radius R. Its primaries are vertex operators with
  momentum m and winding n, of weights h = (m/R + nR)²/4 and h̄ = (m/R − nR)²/4, and their
  descendants, a + b oscillator levels above them. R and 1/R are the same theory, so the Radius
  runs from the self-dual point R = 1 to 8.
* **Orbifold**: the same boson with X and −X identified.
* **Tetrahedral**, **Octahedral**, **Icosahedral**: three isolated theories, SU(2)₁ divided by
  the rotations of those solids. The icosahedral theory's lightest state has Δ = 1/50.

Below c = 1 every unitary theory is a minimal model, c = 1 − 6/m(m + 1) (Friedan, Qiu and
Shenker), with its representations paired by an A, D or E modular invariant (Cappelli, Itzykson
and Zuber): m = 3 is the Ising model (c = ½), m = 4 the tricritical Ising model (c = 7/10), m = 5
with D the three-state Potts model (c = 4/5). Past c = 1 there are the ℤ₅ parafermions (c = 8/7,
Zamolodchikov and Fateev) and the tricritical Ising model squared (c = 7/5).

## The source and Kubo's answer

The bass couples to an operator O at one point of the ring, at the top in **The ring**:

  H = H_CFT − λ J(t) O(0),

with J the input's voltage and λ the Coupling. To first order in λ, the ring's answer anywhere is
the bass convolved with its retarded correlator (Kubo):

  ⟨O(t, x)⟩ = λ ∫ χ(t − t′, x) J(t′) dt′,  χ(t, x) = iθ(t) ⟨[O(t, x), O(0, 0)]⟩.

In the ring's states the correlator is a sum of lines. O takes the ring from a state a to a state b
with amplitude ⟨b|O|a⟩, and the line at ω = E_b − E_a has weight

  χ″(ω) = Σ_ab (p_a − p_b) |⟨b|O|a⟩|²,

p_a being the thermal occupation of a: the ring taking ω from the source less its giving it back.
KMS's condition ties the two, p_b = e^(−βω) p_a (Kubo; Martin and Schwinger), so a ring in
equilibrium absorbs at every line. Cold, only the vacuum is occupied, and a primary's lines are its
own family, at Δ + N for N = 0, 1, 2 …, with weights (2h)_a (2h̄)_b / a! b!. The model computes them
from the theory's spectrum (Forte's `probeLines`); the tests compute them independently, by the
discrete Fourier transform of the primary's correlator on the cylinder,
(1 − e^(−iu))^(−2h).

The Operator is the O the bass drives:

* **Lightest**: the theory's lightest operator. On the circle it is cos(X/R), of Δ = 1/2R², so
  its lines are at 1 + 2R²N times the note: at the default R = 1.618, 41.2, 256.9, 472.6 and
  688.4 Hz, with weights 1, 0.36, 0.22 and 0.14 of the note's. At R = 1 they are the odd
  harmonics. On the Ising model it is the spin field σ (Δ = ⅛): the note, then 9 and 17 times it;
  on the three-state Potts model its σ (Δ = 2/15): 1, 8.5, 16 and 23.5 times it.
* **T + T̄**: the energy density. Its lines come from the Virasoro algebra, at k times the energy
  of a single wave round the ring, with

    χ″ = 2 (2k⟨h⟩ + c(k³ − k)/12)

  a side, ⟨h⟩ the ring's mean weight. Cold, the k = 1 line vanishes and the rest stand at 2, 3, 4 …
  times the note: a missing fundamental. Warm, the note itself comes in.
* **Modulus**: the operator that moves the radius, ∂X ∂̄X (the minimal models have none and play
  T + T̄).
* **Primary**: a vertex operator of the Momentum and Winding you choose on the circle and the
  orbifold, or the theory's primaries counted from the lightest elsewhere. With m = n = 1 at
  R = 1.618 it has Δ = 1.5 and spin 1, and its lines stand at 1, 1.67, 2.33 … times the note.

## The pickups: spin

The left pickup is at the source and hears χ(t, 0), whose lines are all in phase: 2d sin ωt for a
line of weight d. The right pickup sits the Pickup angle θ round the ring. A transition into a state
of spin s = h − h̄ reaches it as e^(isθ), so each line arrives turned by its states' spins: a
vertex operator of spin 1 at 120° lags its note by a third of a cycle at the right. Scalars (the
lightest operator's family on the circle) arrive at ±1, in or out of phase; spinning states spread
between the ears. At 0° the two pickups are one, and the sound is mono.

## Heat

Each line is a damped complex oscillator z driven by the source, ż = (iω − γ) z + J, heard as
2 Im(c z) at a pickup of weight c. A line holds the energy d ω |z|²; what it loses as it rings is
heat:

  dQ/dt = 4π f_note g² Σ d γ (ω |z|² − J Im z),

Q in quanta of the note (the ring's mean Δ over the note's) and g the Coupling, in quanta per
volt. The rate is the work the bass does, λ J d⟨O⟩/dt at the source, less what the lines store,
so once they have rung down the heat is all the work; a far line, which follows the source without
lag, stores and returns energy and is never heated by it. The tests check the heat against the work
computed from the output, and that it grows as the square of the coupling.

The ring cools into a bath at the Bath temperature, its extra energy falling by e in the Cooling
time:

  dQ/dt = … − (Q − Q_bath) / τ.

From Q the ring's temperature is solved from its partition function, ⟨Δ⟩(β) = Q Δ_note, and its
lines are then the warm ring's. Warm, more states are occupied and new transitions sound: on the
circle at R = 3 the cold lightest operator sounds the note and then 19 times it, and warm, at four
quanta, the odd ladder 3, 5, 7 … times the note fills in (cos(X/R) moving the momentum m to
m + 1). Left alone at 8 nK the ring holds 10.58 quanta. A rotating ring (Rotation, Ω a fraction of
v) has its left movers at T/(1 − Ω) and its right movers at T/(1 + Ω), so the states that spin with
it are hotter. A Flux through the ring shifts every momentum (Aharonov and Bohm), and the lightest
operator's line moves to 1 ± 2Φ/Φ₀ times the note: an octave up at half a quantum.

On the riff of the test bass, the default ring warms to 1.15 quanta (2.85 nK) and the hot rotor to
12.5 nK.

## Solving it

The model of the ring is Forte's, in C++ (`cft-model.cpp` and its tables), and the engine asks it
for 512 lines below 0.45 of the sample rate. It keeps those within 80 dB of the strongest as a bass
would ring them (each line's answer to a sine, |c|/γ, weighed by a spectrum falling as 1/f² above
200 Hz), the loudest 96 of them, and runs each as a one-pole complex resonator, the source held
over each sample:

  z ← p z + (p − 1)/(iω − γ) J,  p = e^((iω − γ)T),

exact for a J that is constant across a sample, so that a bass drives the far lines as the
continuous equation does. The lines are found again when a knob moves, or when the heat has moved
the ring's energy by more than 3 % (at most every 16 blocks of 64 samples): a line keeps its
resonator by its name, or by its frequency when the model names it differently warm and cold, so
it rings on; a new one starts at rest, and one that has gone fades out over 64 samples.

Each line's damping is a constant Q: γ = max(k, 0.5) × ln 1000 / T₆₀, k being its frequency over the
note's, so the note's line rings 60 dB down in the Ring time (3.45 per second at 2 s) and a line k
times higher dies k times faster. The Contact time τ smears the operator over time at the source
and the pickups, so a line at f is reached by e^(−(2πfτ)²): at the default 0.15 ms, 0.41 at 1 kHz.

The pickups' gain follows the ring: the ring's answer to a sine at ω, summed over every line, the far
ones too, H(ω) = Σ (c/(γ − i(ωₗ − ω)) − c̄/(γ + i(ωₗ + ω)))/i, is taken at each line below 1 kHz and
between them from 30 Hz, and its largest is brought to 1. So heat changes what you hear, not how
loud. The tests check the engine's answer to a sine at both pickups against this sum, within 2 %.
It costs 1 % of a core at the defaults, 2.2 % warm with 96 lines (WebAssembly).

## The controls

* **Theory**, **Radius**, **Series**, **m**: the ring's theory, and its point on the circle or the
  orbifold; the Radius is on the expression pedal.
* **Ring note**: 20–400 Hz; the ring's size, as the frequency the operator's note sounds at.
* **Flux**: 0–1 Φ₀, on the circle.
* **Operator**, **Momentum**, **Winding**, **Primary**: what the bass drives.
* **Contact time**: 0.02–2 ms; shorter is brighter.
* **Coupling**: 0.001–3 quanta/V; how hard the bass pushes, and how fast it heats the ring.
* **Cooling time**: 0.05–20 s. **Bath temperature**: 0–20 nK. **Rotation**: ±99 % of v.
* **Ring time**: 0.1–20 s. **Pickup angle**: 0–180°.
* **Ring** and **Dry**: the mix. **Level**: gain after it.

## The views

* **The ring**: the ring from above, the source and the left pickup at the top, the right pickup
  the Pickup angle round it (drag it). It glows with its temperature, blue when cold and orange
  when hot, with the last ten seconds of temperature below and the bath's as a dashed line. Each
  push of the source sends energy round both ways, drawn a turn a second.
* **The lines**: each line at its frequency, as tall as the ring answers a sine there; solid at
  the ring's temperature now, faint at the bath's, so heat is seen bringing lines in. Green lines
  sound at the left pickup alone, orange at the right, white at both. The dots are the lines
  ringing now.
* **Spectral flow**: the cold lines against the radius, on the circle and the orbifold (drag to
  move it), or against the temperature from 0 to 20 nK elsewhere (drag to set the bath).
* **Spectrum** and **Scope**: the input and the left channel as they play.

## What to listen for

* **Golden ring**: the defaults, R = 1.618. The note, then 6.24, 11.47 and 16.71 times it, quietly.
* **Self-dual point**: R = 1, the odd harmonics: a clarinet's ring.
* **Hot rotor**: R = 3, played hard. Cold it sounds the note alone; as it warms the odd ladder
  comes in, and fades again as it cools.
* **Energy density**: T + T̄ on a ring at 20.6 Hz: cold, 41.2, 61.8, 82.4 Hz …, the missing
  fundamental; warm, 20.6 Hz comes in.
* **Spinning vertex operator** and **Turning ring**: a primary of spin 1, its lines spread between
  the ears; the second turning at 60 % of v.
* **Half a flux quantum**: the rotor's line an octave up, 82.4 Hz.
* **Ising model** and **Three-state Potts model**: the spin fields of two critical magnets.
* **Icosahedral, warming**: T + T̄ on the icosahedral theory, warming as you play.
* **Warm bath**: the golden ring sitting in an 8 nK bath.

## What is simplified

* **Your bass is not a field.** It is a voltage, and the Coupling turns volts into the ring's
  quanta; the answer and the heat are the theory's, what drives them is not.
* **Lines are damped by hand.** A finite ring's lines are sharp; here each decays with a constant
  Q, the Ring time, which stands for whatever the ring leaks to.
* **The ring thermalises at once.** The heat goes straight into a Gibbs state at the temperature
  the energy gives. A free boson is integrable and would not thermalise so, and the coherent
  energy of the lines is not its heat until they have rung it away.
* **Warm lines on the circle.** The model has warm spectra for every operator on the circle, and
  for T + T̄ on every theory; the other operators sound the cold ring's lines at any temperature,
  though it still warms and its temperature is shown.
* **Truncated.** States up to Δ = 64 above the vacuum, 512 lines from the model and 96 of them
  played.
* **First order.** Kubo's answer is linear in λ; the heat is its second order, and nothing else is.

## Files

* `src/cft-params.js`: the controls and the presets (the C++ tables are generated from them).
* `src/cft-main.js`: the page's views; `src/cft-tour.js`: the tour; `src/cft-schematics.js`: the
  diagram above.
* `native/pedals/cft/cft-model.h`, `cft-model.cpp`, `cft-minimal.*`, `cft-rational.*`,
  `cft-fft.*`: Forte's model of the ring: the catalog, partition functions, ensembles and lines.
* `native/pedals/cft/cft-engine.h`, `cft-engine.cpp`: the lines, the resonators, the heat and the
  gain; `cft-web.cpp`: the page's model calls.
* `test/cft-circuit.mjs`: the circle's partition function, Cardy's limit, a primary's lines from
  its correlator, T + T̄'s from the Virasoro algebra and the rotor under a flux, written
  independently of the C++.
* `test/cft-tests.mjs`: the engine against those, the heat against the work, and each hint.

## Prior art and references

* J. L. Cardy (1986). "Operator content of two-dimensional conformally invariant theories." *Nucl.
  Phys. B* 270, 186–204.
  [doi:10.1016/0550-3213(86)90552-3](https://doi.org/10.1016/0550-3213(86)90552-3). The energies
  of a conformal theory on a ring, and modular invariance.
* P. Ginsparg (1988). "Curiosities at c = 1." *Nucl. Phys. B* 295, 153–170.
  [doi:10.1016/0550-3213(88)90249-0](https://doi.org/10.1016/0550-3213(88)90249-0). The c = 1
  theories: the circle and orbifold lines and the three isolated theories.
* P. Ginsparg (1988). "Applied Conformal Field Theory." Les Houches lectures.
  [arXiv:hep-th/9108028](https://arxiv.org/abs/hep-th/9108028)
* R. Dijkgraaf, E. Verlinde & H. Verlinde (1988). "C = 1 conformal field theories on Riemann
  surfaces." *Commun. Math. Phys.* 115, 649–690.
  [doi:10.1007/BF01224132](https://doi.org/10.1007/BF01224132)
* L. Eberhardt & N. Levine (2026). "Classification of c = 1 CFTs."
  [arXiv:2609.16111](https://arxiv.org/abs/2609.16111). That the catalog is complete.
* D. Friedan, Z. Qiu & S. Shenker (1984). "Conformal invariance, unitarity, and critical exponents
  in two dimensions." *Phys. Rev. Lett.* 52, 1575–1578.
  [doi:10.1103/PhysRevLett.52.1575](https://doi.org/10.1103/PhysRevLett.52.1575)
* A. Cappelli, C. Itzykson & J.-B. Zuber (1987). "The A-D-E classification of minimal and A₁⁽¹⁾
  conformal invariant theories." *Commun. Math. Phys.* 113, 1–26.
  [doi:10.1007/BF01221394](https://doi.org/10.1007/BF01221394)
* A. B. Zamolodchikov & V. A. Fateev (1985). "Nonlocal (parafermion) currents in two-dimensional
  conformal quantum field theory and self-dual critical points in Z_N-symmetric statistical
  systems." *Sov. Phys. JETP* 62, 215.
* R. Kubo (1957). "Statistical-mechanical theory of irreversible processes. I. General theory and
  simple applications to magnetic and conduction problems." *J. Phys. Soc. Jpn.* 12, 570–586.
  [doi:10.1143/JPSJ.12.570](https://doi.org/10.1143/JPSJ.12.570). The answer to a source as a
  correlator.
* P. C. Martin & J. Schwinger (1959). "Theory of many-particle systems. I." *Phys. Rev.* 115,
  1342–1373. [doi:10.1103/PhysRev.115.1342](https://doi.org/10.1103/PhysRev.115.1342). The KMS
  condition.
* Y. Aharonov & D. Bohm (1959). "Significance of electromagnetic potentials in the quantum
  theory." *Phys. Rev.* 115, 485–491.
  [doi:10.1103/PhysRev.115.485](https://doi.org/10.1103/PhysRev.115.485), and N. Byers &
  C. N. Yang (1961). "Theoretical considerations concerning quantized magnetic flux in
  superconducting cylinders." *Phys. Rev. Lett.* 7, 46–49.
  [doi:10.1103/PhysRevLett.7.46](https://doi.org/10.1103/PhysRevLett.7.46). The Flux.
* P. Di Francesco, P. Mathieu & D. Sénéchal (1997). *Conformal Field Theory.* Springer.
  [doi:10.1007/978-1-4612-2256-9](https://doi.org/10.1007/978-1-4612-2256-9). The free boson, its
  correlators and the Virasoro algebra the tests use.
* Forte's 2D CFT, PhuzzBox's sibling: the same rings as a keyboard. Its model is copied here.

We know of no earlier audio effect made from a conformal field theory's linear response.
