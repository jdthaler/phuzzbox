# Conformal Ring

A ring of a two-dimensional conformal field theory, the kind of quantum field theory that
describes a critical point, a string's worldsheet or a one-dimensional quantum wire, sized to each
note you play: a pitch tracker hears the note, and the ring is made the size whose operator's note
it is. Your bass is a source for one of the ring's operators. The ring
answers at its own lines, each an energy the operator can move it by, and two pickups hear the
answer, one at the source and one round the ring, so that the lines whose states spin spread
between your ears. The work your bass does on the ring heats it: a few nanokelvin, and new lines
come in. It cools into a bath when you stop.

Part of [PhuzzBox](../README.md). Its physics is the physics of Forte's 2D CFT keyboard,
PhuzzBox's sibling, whose model of the ring and its families of theories are copied here. It
joins two earlier pedals: the first Conformal Ring, a ring of one fixed size, and the Thermal
Ring, whose tracker sized a struck ring to each note.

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
(Cardy). The ring's size L is set by the note it sounds: its operator's note, the energy of the
operator's own lightest state, sounds at the note you play (Ring size, below), or at the Ring note
when it is fixed, 41.2 Hz by default (the open E), and every other energy is in proportion. A
quantum of 41.2 Hz is h × 41.2 Hz / k = 1.98 nK, so a ring that sounds in the bass's range is
colder than anything yet made.

Which theory the ring is made of is picked as Forte picks it: a Family, and the controls under it
one theory in it, 161 in all. Every unitary theory with c = 1 is one of these (Ginsparg;
Dijkgraaf, Verlinde and Verlinde; proved complete by Eberhardt and Levine):

* **Circle**: a free boson on a circle of radius R. Its primaries are vertex operators with
  momentum m and winding n, of weights h = (m/R + nR)²/4 and h̄ = (m/R − nR)²/4, and their
  descendants, a + b oscillator levels above them. R and 1/R are the same theory, so the Radius
  runs from the self-dual point R = 1 to 8.
* **Orbifold**: the same boson with X and −X identified.
* **Isolated: T, O, I**: three isolated theories, SU(2)₁ divided by the rotations of the
  tetrahedron, the octahedron and the icosahedron. The icosahedral theory's lightest state has
  Δ = 1/50.

Below c = 1 every unitary theory is a minimal model, c = 1 − 6/m(m + 1) (Friedan, Qiu and
Shenker), with its representations paired by an A, D or E modular invariant (Cappelli, Itzykson
and Zuber): m = 3 is the Ising model (c = ½), m = 4 the tricritical Ising model (c = 7/10), m = 5
with D the three-state Potts model (c = 4/5). **All c < 1** lists the sixty of them, m = 3 to 30,
in order of c.

Past c = 1 nothing is classified. The families that run across it are the known theories:

* **ℤ_k parafermions** (Zamolodchikov and Fateev), c = 2(k − 1)/(k + 2): k = 2 is the Ising model,
  3 the three-state Potts model, 4 the orbifold at R = √3, and 5 (c = 8/7) the lowest theory known
  above c = 1, up to 16/11 at k = 9.
* **N = 1 minimal**, the superconformal minimal models, c = 3/2 − 12/m(m + 2): the tricritical
  Ising model at m = 3, the orbifold at R = √6 at 4, then 81/70 at 5, crowding up under 3/2.
* **W₃ minimal**, Zamolodchikov's W₃ algebra's W₃(p, p + 1), c = 2(1 − 12/p(p + 1)): the
  three-state Potts model at p = 4, then c = 6/5 and 10/7.
* **SU(2) cosets**, SU(2)_k × SU(2)_l / SU(2)_(k+l) (Goddard, Kent and Olive): a level 1 makes a
  minimal model, a level 2 an N = 1 one, and 3 and 3 (c = 27/20) and 3 and 4 (c = 22/15) are the
  others under 3/2.
* **Ising × minimal**: the Ising model beside a minimal model, c = ½ + c_m (Ising × the
  tricritical Ising model at 6/5), and **Tricritical Ising²**, c = 7/5.

**All c > 1 known** lists them, 95, in order of c. The rational theories, which are all of these
but the two lines away from rational points, have every Δ a whole number over a common
denominator, so every line of the ring is a whole multiple of one pitch: a chord.

On the two lines the **Rational lock** (Forte's) holds the ring on the rational theories: at
R² = p/q in lowest terms the theory is rational, with 2pq primaries on the circle, and with the
lock at N the ring sits on the R² = p/q with 2pq ≤ N whose stretch of the Radius's travel the knob
is in (each stretch out to where it meets the next, the simpler ones longer). At 8, a Radius of 1.5
holds R² = 2, and the lightest operator's lines stand at 1, 5, 9, 13 … times the note.

## Ring size: following your bass

With Ring size on **Follows your bass**, a tracker (the Thermal Ring's) hears the bass:

* **Onsets**: the bass's peak in blocks of 4 ms; a note starts in a block whose peak is over 1.5
  times every peak of the 36 ms before the block before it (a whole period of the lowest note, so a
  held note's ripple never does), at most every 60 ms.
* **Pitch**: de Cheveigné and Kawahara's YIN, on the bass low-passed at 900 Hz and taken down to
  about 6 kHz: the squared difference of a 40 ms window with itself d samples later, divided by its
  running mean over d; its first dip under 0.15 is the period, refined by a parabola. From 30 to
  420 Hz, every 11 ms, while the bass is over the Gate. It reads tones from 41.2 to 330 Hz within
  0.2 % and the test bass's notes within 15 cents.

A new note snaps the ring to its pitch at the first reading 40 ms after its start, once the last
note's tail has left most of the window: within 70 ms of a pluck from silence, 88 ms of one over the
last note's tail (the tests'). Between notes, as the bass slides or bends, the ring glides to each
reading over the Glide time. The Octave puts the ring's note one or two octaves off the note
played.

So every note you play is on the ring's note, and rings the ring at its lightest line: a ring
sized to it is a resonator tuned to it, and its other lines stand at the theory's ratios above
the note, as a bell's partials stand above its strike note. The fixed ring answers only the notes
that fall near its lines.

Resizing a ring slowly keeps its states' occupations (an adiabatic change), so its energy in
quanta of its note and its temperature in them stay; only the cooling goes on. Its temperature in
nanokelvin is in proportion to the note: a ring at A1 is a third hotter than one at E1 holding the
same quanta. The engine moves every resonator with the note, its state kept, so what rings goes on
ringing, moved.

## Ring size: a ring for every frequency

With Ring size on **Every frequency** no note is found. The bass is split into half-octave bands,
centred from 30 Hz to 1.9 kHz (30 × 2^(b/2) Hz), and each band has a ring of its own, sized to the
frequency sounding in it and struck as hard as it is loud:

* **The bands**: each a Butterworth low-pass of N poles, the **Sharpness**, moved up to the centre
  f_b: its poles at 2π(i f_b + h f_b e^(iπ(2k + N + 1)/2N)), k = 0 … N − 1, with h = (2^¼ − 2^−¼)/2
  = 0.174, so every band is half an octave wide at half power whatever N is:
  |H(f)|² = 1/(1 + ((f − f_b)/h f_b)^2N), flat across the band and steeper past it with each pole.
  Each pole is a complex one-pole filter, matched (z = e^(pT)) and with unit gain at the centre. Their
  output is the band's part of the bass as a complex signal; the step of its phase over each 16
  samples is the frequency f sounding in the band (smoothed over a cycle of the band's centre, which
  smooths away the ripple of a real sine's image at −f, and held when the band is under the Gate or
  falls to half its loudest of the last 100 ms, so a ring rings on at the frequency it had, not at
  the band's own).
* **Which band**: a sine between two bands' centres is heard by both, each by its gain there, and
  both size their rings to it. Bands whose rings are sized within 6 % of each other ring one ring,
  at the loudest one's frequency f and in its phase. Each strikes it with what it hears, weighed by
  w = cos(πx/2) for its distance x from f in half octaves (nothing from half an octave on), over
  Σ_j w_j |H_j(f)|. So a sine strikes its ring as hard as it is loud wherever it is between the
  centres, whatever the Sharpness, and a sine sliding up moves from one band's ring to the next. A
  ring strikes only if the band nearest its frequency is one of its bands. A band strikes nothing
  when it hears less than twice what the other rings' sines leak into it, by its gains at their
  frequencies and at their images −f: what it reads is theirs, mixed.
* **The rings**: each sized so its note is f (times 2^Octave), with the ring's lines at their ratios
  r_k = f_k/f_note times that, up to 24 times the note. A linear ring cannot answer f at r_k f, so
  each line is struck by its band at its own frequency: as loud as the band (times its weight), and
  when the band falls faster than the line rings, it rings down at its own rate, γ_k, as in a ring at
  that note. It follows f as the bass slides.
* **The pickups**: each hears Σ_k a_k Im(c_k e^(iθ_k)), its weights c_k at its angle as above, the
  contact's reach e^(−(2π r_k f τ)²) at each line's own frequency, and its gain set so that a sine
  comes back at its own power (Σ |c_k|² = 1). Lines at one frequency are one line.
* **Heat**: each band's ring takes what its lines lose as they ring, in quanta of its own note, as
  if the band drove each line on resonance (d_k ω_k a_k²/4γ_k per second, times 2g² × 2π f), and
  cools into the bath. The rings share one set of lines, those of the hottest ring.

So two notes at once ring two rings, and a note's 2nd and 3rd partials, an octave and a twelfth up,
ring rings of their own: the sound is denser than one ring's. The tests play sines from 41.2 to
700 Hz, at band centres and between them: 99.8 % of the sound is at the lines of a ring sized to
the sine, and it comes back within 0.01 dB of its power. An open E with the B above rings both
rings; a slide from A to E slides the ring with it; after the bass stops the note's line rings down
60 dB in the Ring time (3.444 per second at 2 s, against 3.454). It costs under 10 % of a core on
the riff, warm (WebAssembly).

**Sharpness** trades how cleanly the bands part for how soon they answer. A Butterworth band falls
6N dB for each doubling of the distance from its centre, well past its edge: a note an octave
under a band's centre is 18 dB down in it with 2 poles, 37 dB with 4 and 73 dB with 8 (from
|H|² above). Its group delay at the centre, Σ_k −Re p_k/|p_k|², grows with N: 1.3 cycles of the
centre with 2 poles, 2.4 with 4, 4.7 with 8. The tests check both ends:

* a sine at every quarter octave from 41 to 659 Hz comes back at its power with 2, 4 and 8 poles,
  within 0.12 dB, which holds only if the bands' gains are the closed form's;
* a quiet E two octaves over a loud open E, 30 dB under it, is lost in the open E with 2 poles
  (24 dB down: the open E leaks into its band more than it does), and rings its own ring within
  0.9 dB with 4;
* an open E's ring reaches half its loudness 23 ms after it starts with 2 poles, 55 ms with 4 and
  122 ms with 8.

The bands of the pedal before Sharpness were two equal poles, close to 2 poles here. Played the
test bass's open E, 73 % of the sound with 4 poles is at the lines of rings sized to its partials,
against 58 % then.

So many rings at once can be a cacophony, and two controls thin them. **Rings** lets only the N
loudest ring (each ring by its loudest line, struck or still ringing; neighbouring bands that hear
one partial, sized within 6 % of each other, are one ring), and **Band floor** only those within so
many decibels of the loudest; the rest are muted, each fading by e in 50 ms. At Rings 1 it is a
single ring again, the loudest, found without finding a note. The tests play a loud open E with a
700 Hz sine 6 dB under it: at Rings 1 the quieter ring is 66 dB down and the loud one rings on within
0.5 dB; a Band floor of −3 dB mutes it (69 dB down), one of −12 dB leaves it be.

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

At its default the left pickup is at the source and hears χ(t, 0), whose lines are all in phase:
2d sin ωt for a line of weight d. The right pickup sits its angle θ round the ring. A transition that
changes the ring's spin s = h − h̄ by s reaches it as e^(isθ), the ring's taking the line and its
giving it back (the commutator's two terms) turned alike, so each line arrives turned by its states' spins: a
vertex operator of spin 1 at 120° lags its note by a third of a cycle at the right. Scalars (the
lightest operator's family on the circle) arrive at ±1, in or out of phase; spinning states spread
between the ears. A line whose states come in pairs of spin ±s reaches the right as cos sθ: at the
default 90° the lines of odd spin (every other line of the Golden ring, the odd ones of the energy
density) sit on a node there and are heard at the left alone. The left pickup can sit its own angle
θ_L round the other way: there a state of spin s is turned by e^(−isθ_L), and as the weights are real
each line reaches it as the conjugate of what a pickup θ_L the right's way hears. With the two at the
same angle they are mirror images, every line as loud in both ears and turned opposite ways. With both
at 0° they are one pickup at the source, and the sound is mono.

Each pickup can also read a descendant of the operator (**Left reads**, **Right reads**): the same
answer differentiated where it is read, as ⟨∂O(t, φ) O(0, 0)⟩ = ∂⟨O(t, φ) O(0, 0)⟩. A line between
states that differ by Δ in dimension and s in spin comes in by iΔ for ∂ₜO, by ±is for ∂_θO, and
by the chiral halves, i(Δ + s)/2 = iΔh for ∂O and i(Δ − s)/2 = iΔh̄ for ∂̄O (in units of the note's
Δ): ∂O hears the left movers, ∂̄O the right movers. The vertex operator with m = n = 1 at R = 1.618
has h = 1.25 and h̄ = 0.25 on its note's line, so ∂O hears that line 5 times louder than ∂̄O; a
scalar read by ∂_θO at the source is silent, each state of spin s having its mirror at −s. The heat
is what the source does, so what the pickups read never changes it.

So with the left at the source the two ears hear different things. The left hears the ring's contact term whole:
the far lines' answers, all in phase there, sum to a nearly instant answer that follows the bass
closely, and an operator whose lines grow with frequency (a spinning vertex operator, the energy
density) is mostly that. Round the ring those far lines arrive turned by their spins and cancel, so
the right hears the ring itself, its lines ringing. Each pickup is levelled for a bass on its own
(below), or the right would be up to 38 dB quieter than the left (the spinning vertex operator on the
riff) and the sound would seem to come from the left alone.

## An operator at each pickup

With T + T̄ at the source, each pickup can read an operator of its own (**Left operator**, **Right
operator**). It then hears what the two operators share,

  χ″_O′(ω) = Σ_ab (p_a − p_b) ⟨a|O′|b⟩⟨b|T + T̄|a⟩,

a correlator of two different operators, which most pairs make vanish: an operator that moves the
ring between other states than T + T̄ does is silent. T moves the left movers alone and T̄ the right,
so each line of T + T̄ is T's or T̄'s (both, where they fall at one frequency, as every level does
here). A line of T at level k carries the Virasoro algebra's

  ⟨[L_k, L_−k]⟩ = 2k⟨h⟩ + c(k³ − k)/12 = W,

and T̄'s the same with ⟨h̄⟩, W̄. Its states' spin is ±k, so the angle takes the two apart:
∂_θ c = ±ik c on the two halves. A pickup that reads

* **T** hears W, the left movers' lines, and **T̄** W̄, the right movers' (each normalised by its own
  two-point function, c/2 a side, so √2 times its share of T + T̄);
* **T − T̄**, the momentum density, hears W − W̄. On a ring that does not turn the two halves are
  alike and it is silent at the source; turning, the left movers run hotter, and it comes in.

On the circle, where L_−k = ½ Σ_j a_−k+j a_j with a_0 = p_L (ā_0 = p_R for the right movers), the
boson's own operators can be read too:

* **∂X∂̄X**, the modulus, hears a line of T at level k through its a_k ā_0, by ⟨[a_k p_R, L_−k]⟩ =
  k⟨p_L p_R⟩, and one of T̄ by the same. ⟨p_L p_R⟩ = ⟨m²/R² − n²R²⟩/2 is how much more the ring's
  momentum weighs than its winding: zero at the self-dual radius R = 1, where they weigh alike, and
  on a cold ring, whose ground state has neither; with a Flux the ground state has momentum, and the
  modulus sounds cold, hearing all of T's line at k = 1 (p_L p_R = 2h there). Hot, its share fades
  again, the lattice's two sums alike.
* **∂X** and **∂̄X**, the currents, hear k⟨p_L⟩ and k⟨p_R⟩: silent without a Flux, which alone gives
  the ring a mean momentum, and rising as k with one.

On the Ising model an ear can read the energy operator **ε** (h = h̄ = ½), and there the theory's OPE
coefficients come in. [L_k, ε(1)] = (k + 1)h ε + ∂ε, and on the ring ⟨∂ε⟩ = −h⟨ε⟩, so ε hears a line
of T at level k by ⟨[L_k, ε]⟩ = k h_ε ⟨ε⟩: the ring's one-point function of ε. In the vacuum it is 0,
and of the Ising model's three families only σ's holds ε, by C_σεσ = ½ (ε × ε has no ε), so it
comes from the σ states alone. For the free fermion it is

  ⟨ε⟩ = η(q) η(q̄)/2Z,  q = e^(−β(1 − Ω)), q̄ = e^(−β(1 + Ω)),

silent on a cold ring, sounding as it warms (0.1228 at β = 2), and fading again hot, as ⟨ε⟩ does on
an infinite ring at any temperature (7.5e-7 at β = 0.3). The test checks it against the Virasoro
algebra by hand: the σ module's level-1 states L_−1σ hold ⟨L_1 ε L_−1⟩/2h_σ = C_σεσ(1 + h_ε(h_ε − 1)/2h_σ)
= −C_σεσ, so ⟨ε⟩Z = ½(q q̄)^(1/24)(1 − q − q̄ + …), with Z from the Ising characters (within 1.1e-7 at β = 10).

Each pickup is levelled as if it read T + T̄, so an operator of its own is as loud as it is beside
it: a silent one stays silent. The tests check each against the algebra: T − T̄ and T at the source
against (W − W̄)/(W + W̄) and √2 W/(W + W̄) from the model's ⟨h⟩ and ⟨h̄⟩ (its partition function), on
the circle turning either way and on the Ising model, and the modulus against ⟨p_L p_R⟩ =
(1/2β) ∂ ln Z/∂ ln R, from the partition function's theta functions (the oscillators' share of Z
does not depend on R).

## Delay and feedback

Each pickup can be heard late (**Left delay**, **Right delay**, up to 2 s): it reads ⟨O(t − τ)⟩, the
ring as it was τ ago. To first order the ring's answer does not change in time, so this is the same
answer later, sample for sample. The time a wave takes round the ring is already in the pickups'
angles; this is a delay past them.

**Feedback** gives the two delayed pickups back to the source, beside the bass, volts for volts:

  J(t) = x(t) + f (y_L(t − τ_L) + y_R(t − τ_R))/2.

The ring hears itself: each trip round the loop passes through it again, scaled by f, and the
repeats ring its lines again and again. For a sine X the loop's algebra (Black's feedback formula)
gives, at each pickup,

  Y = H e^(−iωτ) X / (1 − f (H_L e^(−iωτ_L) + H_R e^(−iωτ_R))/2),

H each pickup's Kubo answer; the tests check the engine against it at f = 50 % and −40 % (within
0.34 %). The return is work done at the source as the bass's is, so feedback heats the ring (or,
returned against the bass, cools it). At the defaults the loop's gain stays under 1, and 2 s after
the bass stops at 99 % it is 79 dB down. A pickup round the ring with a bright Contact time can answer twice a sine near 1 kHz, and
there a loop past 1 sings on by itself, as a delay pedal's does: the return is held within ±10 V, a
line's rails, so it cannot run away. It is at least a sample late (with Every frequency, a chunk, 1.3 ms).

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

On the riff of the test bass, the default ring, following it, warms to 2.86 quanta (8.67 nK at the
notes it is sized to), the hot rotor to 34.5 nK, and the ring fixed on the open E to 1.17 quanta
(2.85 nK): a ring on every note is driven at its lightest line by every note.

## Solving it

The model of the ring is the one Forte's 2d CFTs play, in C++ (`2dcft-model.cpp` and its tables, in
the 2D CFT model both build from), and the engine asks it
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
between them from 30 Hz, and the left's largest is brought to 1. So heat changes what you hear, not
how loud. The right is brought to the left's power for a bass: ∫ |H(ω)|² weighed by a bass's
spectrum (falling as 1/f² above 200 Hz), from H between the lines on a sixth-of-an-octave grid and
each line's own peak, π|c|²/γ, lifted at most 40 dB. On the riff every preset's two ears are then
within 6 dB (the spinning vertex operator's right 5.7 dB down; most within 1 dB). The tests check the
engine's answer to a sine at both pickups against this sum, within 2 % (0.38 %).
It costs 1.7 % of a core at the defaults on the riff, tracker and all, and 2.5 % warm with 96 lines
(WebAssembly).

## The controls

* **Family** and the controls under it (**c < 1 theory**, **c = 1 theory**, **c > 1 theory**,
  **Isolated theory**, **Series**, **m**, **k**, **p**, **Coset level k** and **l**): the ring's
  theory.
* **Radius**: 1–8, on the circle and the orbifold; on the expression pedal. **Rational lock**:
  0–128 primaries, 0 off. **Flux**: 0–1 Φ₀, on the circle.
* **Ring size**: Follows your bass, Fixed, or Every frequency. **Octave**: −2 to +2. **Glide**: 1–500 ms.
  **Gate**: −80 to −20 dBV (with Every frequency, how loud a band must be to strike its ring).
  **Rings**: 1–13 and **Band floor**: −60 to 0 dB, with Every frequency, which rings ring;
  **Sharpness**: 2–8 poles, how sharp its bands are. **Ring note**: 20–400 Hz, the ring's size when fixed.
* **Operator**, **Momentum**, **Winding**, **Primary**: what the bass drives.
* **Contact time**: 0.02–2 ms; shorter is brighter.
* **Coupling**: 0.001–3 quanta/V; how hard the bass pushes, and how fast it heats the ring.
* **Cooling time**: 0.05–20 s. **Bath temperature**: 0–20 nK. **Rotation**: ±99 % of v.
* **Ring time**: 0.1–20 s. **Left pickup** and **Right pickup**: 0–180° from the source, each its own way round.
  **Left reads** and **Right reads**: O, ∂ₜO, ∂_θO, ∂O or ∂̄O. **Left operator** and **Right
  operator**, with T + T̄ at the source: T + T̄, T − T̄, T or T̄; on the circle ∂X∂̄X, ∂X or ∂̄X, and on the
  Ising model ε.
  **Left delay** and **Right delay**: 0–2000 ms. **Feedback**: ±99 %, the delayed pickups back into the source.
* **Ring** and **Dry**: the mix. **Level**: gain after it, −1 dB by default so that the footswitch
  doesn't jump.

## The views

* **The ring**: the ring from above, the note it is sized to at its centre, the source at the top, the right pickup
  its angle round one way and the left its angle the other (drag either). It glows with its temperature, blue when cold and orange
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

* **Golden ring**: the defaults, R = 1.618, following your bass. Each note, then 6.24, 11.47 and
  16.71 times it, quietly.
* **Self-dual point**: R = 1, the odd harmonics of every note: a clarinet's ring.
* **Rational lock**: R² = 2, the lines at 1, 5, 9, 13 … times the note.
* **Hot rotor**: R = 3, played hard. Cold it sounds the note alone; as it warms the odd ladder
  comes in, and fades again as it cools.
* **Energy density**: T + T̄ on a ring an octave under the note played: cold, the note, 1.5 and 2
  times it …, the ring's own note missing; warm, the octave under comes in.
* **Spinning vertex operator** and **Turning ring**: a primary of spin 1, its lines spread between
  the ears; the second turning at 60 % of v.
* **Half a flux quantum**: the rotor's line an octave up.
* **Ising model**, **Three-state Potts model** and **ℤ₅ parafermions**: the spin fields of two
  critical magnets, and the lowest theory known past c = 1 (c = 8/7).
* **Energy and momentum**: T + T̄ at the source, read by both pickups there, the left as T + T̄
  and the right as T − T̄, on a ring turning at half the speed of its waves: the right hears what
  the left movers have more of, and is silent when the ring stops.
* **Icosahedral, warming**: T + T̄ on the icosahedral theory, warming as you play.
* **Warm bath**: the golden ring sitting in an 8 nK bath.
* **A ring for every frequency**: the golden ring, one in every half-octave band: chords and each
  note's partials ring rings of their own.
* **Fixed on the open E**: the first Conformal Ring, a ring that keeps its size: the open E rings
  it, the notes between its lines hardly.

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
* **A tracker, not a field.** The ring's size follows a pitch tracker's reading of the bass, a few
  hundredths of a second after each note starts; an octave error in the tracker sizes the ring an
  octave off. A real ring would not change its size at all.
* **Rings struck, not driven.** With Every frequency each line is struck by its band at its own
  frequency, which a linear ring could not do (it answers f only at f); the rings share the hottest
  one's lines, and each band's frequency is one number, so two partials in one band (the 4th and
  5th of a low note; above 300 Hz a half-octave band holds four partials or more of an open E) make
its ring warble between them: Sharpness steepens the bands' skirts, not their width, so it cannot
part those. A band that hears another ring's note in its skirt louder than its own strikes nothing,
so with blunt bands a quiet note far above a loud one is lost rather than warbling.

## Files

* `src/2dcft-params.js`: the controls and the presets (the C++ tables are generated from them);
  `src/2dcft-theories.js`: which theory the Family and the controls under it name, and the
  Rational lock, after Forte's.
* `src/2dcft-main.js`: the page's views; `src/2dcft-tour.js`: the tour; `src/2dcft-schematics.js`:
  the diagram above.
* The 2D CFT model (`2dcft-model.*`, `2dcft-minimal.*`, `2dcft-rational.*`, `2dcft-fft.*`,
  `2dcft-fdlibm.*`), shared with Forte's 2d CFTs and fetched at the commit
  `native/cmake/dependencies.cmake` pins: the catalog, partition functions, ensembles and lines,
  with its own tests of them.
* `native/pedals/2dcft/2dcft-tracker.h`: the onsets and YIN; `2dcft-bands.h`: the bands and their
  rings, for Every frequency.
* `native/pedals/2dcft/2dcft-engine.h`, `2dcft-engine.cpp`: the theory the controls name, the
  lines, the resonators, the ring's size, the heat and the gain; `2dcft-web.cpp`: the page's model
  calls.
* `test/2dcft-circuit.mjs`: the circle's partition function, Cardy's limit, a primary's lines from
  its correlator, T + T̄'s from the Virasoro algebra and the rotor under a flux, written
  independently of the C++.
* `test/2dcft-tests.mjs`: the engine against those, the heat against the work, the tracker and the
  ring's size, the families' central charges, and each hint.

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
* D. Gepner & Z. Qiu (1987). "Modular invariant partition functions for parafermionic field
  theories." *Nucl. Phys. B* 285, 423–453.
  [doi:10.1016/0550-3213(87)90348-8](https://doi.org/10.1016/0550-3213(87)90348-8)
* P. Goddard, A. Kent & D. Olive (1986). "Unitary representations of the Virasoro and
  super-Virasoro algebras." *Commun. Math. Phys.* 103, 105–119.
  [doi:10.1007/BF01464283](https://doi.org/10.1007/BF01464283). The cosets, and the N = 1
  minimal models.
* A. B. Zamolodchikov (1985). "Infinite additional symmetries in two-dimensional conformal quantum
  field theory." *Theor. Math. Phys.* 65, 1205–1213.
  [doi:10.1007/BF01036128](https://doi.org/10.1007/BF01036128). The W₃ algebra.
* V. A. Fateev & S. L. Lukyanov (1988). "Conformally invariant models of two-dimensional quantum
  field theory with Z_n-symmetry." *Sov. Phys. JETP* 67, 447. The W₃ minimal models.
* A. de Cheveigné & H. Kawahara (2002). "YIN, a fundamental frequency estimator for speech and
  music." *J. Acoust. Soc. Am.* 111, 1917–1930.
  [doi:10.1121/1.1458024](https://doi.org/10.1121/1.1458024). The tracker.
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
* Forte's 2D CFT, PhuzzBox's sibling: the same rings as a keyboard. Its model, its families of
  theories and its Rational lock are copied here.

We know of no earlier audio effect made from a conformal field theory's linear response.
