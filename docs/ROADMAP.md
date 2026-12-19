# Roadmap

The plan, agreed 2026-10-31: browser and plugins first, as Forte; a hardware pedal later from the
same C++. The full write-up is the [PhuzzBox plan](https://claude.ai/artifact/A2XjTZYn5To2U4uh3agFu8).

## Phases

1. **Scaffold** — done: `native/` (effect contract, parameter tables generated from the
   descriptors, the CLAP effect plugin, the WebAssembly API), the page shell (audio input or the
   test bass, the pedal's face, meters, tuner, latency, Controls, How it works), the **test
   bass**, and the **Buffer** as the template pedal. Since then: the latency work (smallest
   browser buffer, output picker, loopback measurement), a tuner that reads a string's first
   partial, Full scale from the interface's specification, and PhuzzBox as an installable web app.
2. **Phuzz** — done: a two-transistor germanium fuzz (Ebers–Moll, temperature, battery sag,
   the input impedance that loads the pickup through the Buffer's circuit), solved by the nodal
   DK method (Newton on the four junctions) at 4× oversampling between minimum-phase Chebyshev
   filters; views of the transistors' characteristics with their operating points moving, a
   scope and the spectra; plugins. Tested against an independent nodal analysis in JavaScript
   (test/phuzz-circuit.mjs). The app plays it; next, listening on the owner's bass.
3. **The rig**: tube preamp, opto compressor, cabinet; the **pedalboard** page, chaining pedals
   with real input and output impedances.
   The **Tube Preamp** landed 2026-11-01: the 5F6-A Bassman's preamp (with the AB763's bypassed
   first stage) as one circuit of 20 nodes, three Dempwolf–Zölzer triodes with grid current, the
   Yeh–Smith tone stack, the supply rail through its dropper, by the DK method (`phuzzbox/dk.h`
   gained triodes and current sources); tested against an independent JavaScript model
   (`test/preamp-circuit.mjs`). The output transformer, which the first plan put here, became a
   pedal of its own in the second wave (the Output Transformer).
   The **Opto Compressor** landed 2026-11-01: an electroluminescent panel lit by a driver that
   hears the signal after the cell (or before it), and a photocell from rate equations for its
   free and trapped electrons (Rose 1951), tuned to the LA-2A's published timing (attack 10 ms,
   half the release in 0.06 s, all of it in 0.5–5 s) and tested against them and an independent
   model (`test/opto-circuit.mjs`).
   The **Speaker Cabinet** landed 2026-11-01: drivers from their Thiele–Small parameters (coil,
   cone, box air, port air as four coupled equations, by RK4), sealed or ported, 1 × 15 to 8 × 10,
   with the force factor and suspension nonlinear in the cone's travel, heard at 1 m in half
   space; tested against Small's closed box, the Helmholtz tuning, Small's reference efficiency
   and an independent complex solve (`test/cabinet-circuit.mjs`).
   The Wah's **Auto** mode landed 2026-11-01, at Jesse's ask: an envelope follower (a capacitor
   charged through an attack resistor by an ideal-diode rectifier, discharged through a decay
   resistor) rocks the wah from where the Rocker rests, up or down; tested against the follower's
   closed forms and an RK4 integration. A separate envelope-swept filter pedal is in the queue.
   The **Envelope Filter** landed 2026-11-01: a state-variable filter whose integrators' resistors
   are CdS photocells (the Opto's rate equations), lit by an LED that an ideal-diode envelope
   follower drives, up or down; tested against the cells' closed-form steady state, the filter's
   bilinear image, and an RK4 integration of the follower and cells together
   (`test/envelope-circuit.mjs`).
   The **Octave Down** landed 2026-11-01: the analog divider, a two-pole tracking filter, a
   comparator with hysteresis and two flip-flops that switch the filtered bass's polarity; tested
   against its ideal waveforms' Fourier coefficients by Simpson's rule (8/(3π) for one octave), the
   RC sections' bilinear images, and its tracking on the test bass's strings
   (`test/octave-circuit.mjs`).
   The **Spring Reverb** landed 2026-11-01: the Leem Pro KA-1210's and Olson X-82's springs as
   Parker and Bilbao measured them, as waves on the thin-spring model (a 2 × 2 eigenproblem per
   wavenumber), played as 2300 modes with Forte's loss model and bead filter; tested against
   Parker and Bilbao's T_D and F_C, an independent eigen-solve, and the echoes' arrival times at
   the group delay (`test/spring-circuit.mjs`).
   The **Tape Echo** landed 2026-11-01: a tape loop kept as samples and the positions they were
   written at, so speed changes bend the pitch; the record head on the anhysteretic (Langevin)
   curve; the playback heads' spacing, coating and gap losses as an FIR from their closed form; the
   motor's lag and the capstan's flutter; tested against those closed forms, the curve's harmonics
   by Simpson's rule, and the delays to the sample (`test/echo-circuit.mjs`).
   The **Pedalboard** landed 2026-11-01: every pedal in series in one AudioWorklet
   (`board/src/board-chain.js`), with true bypass; the pedals whose circuits include their jacks
   wired to their neighbours (`board/src/board-jacks.js`): first in the chain they feel the
   pickup, after a pedal a 100 Ω buffered output, and a pedal that drives a load drives the next
   one's input impedance through the patch cable. Tested against convolution and commutation of
   linear pedals, and the Phuzz's loss of the pickup against the pickup's complex impedance. Next
   for it: the MIDI expression pedal on a wah on the board, and a tour.
   The **Rotary Speaker** landed 2026-11-01: a horn and a drum past two microphones, each path
   solved for its retarded time every sample (the Doppler shift exactly), each mouth a baffled
   piston whose off-axis impulse response is a semicircle (2 J1(x)/x exactly), first-order motors;
   tested against the retarded time by bisection (a 3 kHz note's phase within 0.009 rad of a
   16.5 rad swing) and J1 by its series.
   The **Plate Reverb** landed 2026-11-01: the EMT 140's steel plate as Kirchhoff's thin plate,
   simply supported, 6432 modes to 5 kHz (1.31 per hertz), with the steel's thermoelastic and
   radiation losses and a damper, played at a quarter and a half of the sample rate between
   linear-phase filters; tested against the lattice and Weyl's law, every mode summed at the full
   rate in double precision, the decay by Schroeder's integral, and the bending waves' arrival at
   the pickups at their group velocity 2√(κω).
   The **Sympathetic Strings** landed 2026-11-01: a frame of stiff steel strings tuned to a key and
   scale, all at one stress, on a bridge the bass drives as an ideal velocity source; each partial
   (Fletcher's n f₀ √(1 + Bn²)) a resonator pulling on the bridge, with Chaigne and Askenfelt's
   b₁ + b₃ω² losses; tested against the string's driving-point closed form −T k cot(kL), every
   partial summed in double precision, the stretched partials and the decay heard in the output.
   The **Black Hole** landed 2026-11-01: a Kerr hole of 30–3000 suns rung by the bass in its four
   loudest quasinormal modes, (2,2,0), (2,1,0), (3,3,0) and (4,4,0), from Forte's table of Leaver
   solves, each a complex one-pole heard through its spin-weighted harmonic (h₊ left, h× right),
   with Kamaretsos et al.'s merger amplitudes; tested against fresh Leaver solves (1.6 × 10⁻⁶),
   the literature, Hod's near-extremal limit, the harmonics' closed form and the ringing measured
   from a click.
   The **Doppler** landed 2026-11-01: a point source on a straight road, pass after pass, each
   ear's retarded time from c²D² = (X − vD)² + d² in closed form (one root below Mach 1, none or two
   above), the moving source's field integrated over each output sample so it stays finite at the
   Mach cone; tested against bisection on the light-cone condition, the field summed at those
   times, the textbook shift (to 0.10 cents), the cone's arrival and a click's area through it.
   Queued 2026-11-01, when Jesse asked for the rest of the blueprint: Speaker Cabinet, Envelope
   Filter, Octave Down, Spring Reverb, Tape Echo, the Pedalboard page, Rotary Speaker, Plate
   Reverb, Sympathetic Strings, Black Hole, Doppler, in that order.
   For the rig, done ahead of it (2026-10-31): **MIDI pedals**, Web MIDI on every page and a MIDI input on the plugins,
   with learn and the Roland FC-300's factory CCs as defaults (CC 7 volume, CC 1 the pedal's
   expression control, CC 65 the footswitch, CC 66 the tuner's mute); the **Wah** (an inductor
   wah from its circuit, by the nodal DK method in `phuzzbox/dk.h`, swept low for bass) for the
   expression pedal to rock. The app (`native/app/`) is to forward its MIDI to the page with
   `window.phuzzMidi(status, d1, d2)`.
   For playing live with the FC-300, done 2026-11-06 when Jesse's arrived: a **live layout** in
   place of the factory defaults (`midi/README.md`): the footswitch on number pedal 1 and EXP 2's
   toe, the presets on 2–10, the tuner on CTL 1 and tap tempo on CTL 2 (the Tape Echo's tape speed
   and the Lamp Vibe's sweep take the beat), an expression control for every pedal; on the
   Pedalboard, number pedals 1–8 the board's pedals; and an **FC-300** view under the pedal
   drawing what each of its pedals does, lit while it is on. To try on Jesse's board.
   For every pedal, done 2026-11-01: **How it works** as Forte's (the README in a dialog, with
   contents and tabs for the test bass's and the new tuner's notes) and a **physics tour** of
   each pedal (`shared/tour.js`), checked by `test/tour-tests.mjs`; a new pedal brings its tour.
   The **test guitar** and guitar support, at Jesse's ask (2026-11-01): the test bass's model with
   a 10–46 set on a 25.5-inch scale, a pick and a single coil (`testguitar/README.md`); an
   **Instrument** choice on every page (the Rig, and beside the fretboard) that sets the test
   instrument, the tuner's range (60–1400 Hz for a guitar) and each pedal's `guitar` values (the
   pickup; the Wah's 10 nF, the Envelope Filter's 15 nF, the Octave Down's 150 Hz, a 4 × 12 of
   Eminence Legend 1258s for the Cabinet), each instrument keeping its own settings. The tours stay
   on the bass. Not yet: the Mac app and the plugins have no Instrument choice (a guitarist sets
   the pickup by hand, or picks the Cabinet's guitar preset).
4. **Time and space**: spring reverb (Forte's springs), plate reverb, tape echo, rotary speaker.
5. **The rest**: envelope filter, octave down, sympathetic strings, black hole, Doppler; a
   hardware pedal (Electrosmith Daisy Seed) if wanted.
6. **The second wave** (Jesse, 2026-11-05: at least double the pedals, favouring physics
   principles and experiments). In order: Bandgap Overdrive, Michelson Interferometer, Lamp Vibe,
   Transatlantic Cable, Ring Modulator, Bucket Brigade, Talk Box, Neon Tremolo, Power Amp,
   Gravitational Lens, Sabine's Room, Atmospheres, Rubens' Tube, Tunnel Diode, Crystal Radio;
   spares Scanner Vibrato and Gong.
   The **Bandgap** landed 2026-11-05: a non-inverting op-amp stage (a one-pole, slew-limited
   macromodel with soft rails: LM308, µA741, TL072) into a pair of diodes to ground, each family by
   Shockley's equation with SPICE's temperature law, the LEDs' turn-on from their photons' energy;
   integrated by TR-BDF2 with Newton at 4× oversampling; tested against an independent integration
   of the same equations, the small-signal response from complex impedances, Shockley's closed
   forms and the temperature coefficient's.
   The **Michelson Interferometer** landed 2026-11-05: a beam split into two arms, one mirror on a
   piezo stack or a loudspeaker cone that the bass drives, the detector's light from each source's
   spectral lines (Gaussian in wavenumber, their visibility its Fourier transform), the air's drift
   an Ornstein–Uhlenbeck process; first-order antiderivative antialiasing at 4× oversampling;
   tested against each spectrum integrated numerically, Bessel functions (Jacobi–Anger), the
   mount's equation of motion and the drift's variance and memory.
   The **Lamp Vibe** landed 2026-11-05: an oscillator dims a tungsten lamp whose filament (sized
   from its rating; Forsythe and Watson's resistivity, Parker and Abbott's free-electron
   emissivity) heats by its current and cools by radiating; its Planck glow, weighted by the
   cadmium-sulphide cells' response, frees electrons that recombine with each other; each cell is
   the resistor of a phase-splitter all-pass stage. Tested against the power balance solved by
   Newton's method, its time constant from the balance's slope, the glow integrated over frequency,
   Davisson and Weeks's emissivity, the stages' arctangents and the vibrato's Δf = (1/2π) dφ/dt.
   The **Transatlantic Cable** landed 2026-11-05: the telegrapher's equations for the 1858 and 1866
   Atlantic cables (R, L and C from their cores' copper and gutta-percha) and a telephone pair,
   solved as a ladder of sections by the trapezoidal rule (a tridiagonal system each sample), with
   loading coils every 1.83 km, or Heaviside's distortionless loading solved exactly as two waves
   reflected at each end. Tested against the line's ABCD matrices, the ladder's chained sections,
   its step response by Talbot's inversion of the Laplace transform, Thomson's Fourier series for
   the law of squares, and Heaviside's bounce diagram.
   The **Ring Modulator** landed 2026-11-05: four diodes in a ring between two centre-tapped
   transformers, the carrier into the input transformer's centre tap, the ring's three equations
   solved by Newton's method each step and the transformers' magnetising inductances by the
   trapezoidal rule. Tested against the closed form tanh w = tanh u tanh vc for an unloaded ring,
   the ring's node equations solved independently, the switching function's Fourier series for the
   sidebands, the carrier's leak in the transformers' periodic steady state, and the low cut from
   complex impedances.
   The **Bucket Brigade** landed 2026-11-05: a bucket-brigade delay, its chain of 512 to 4096
   capacitors clocked at a phase that runs on at the oversampled rate, with third-order Butterworth
   filters either side and the charges left behind at each transfer as the negative binomial filter
   ((1 − ε)/(1 − εz⁻¹))^N. Tested against the filters from their poles, the transfer loss summed term
   by term, the sampling theorem's aliases, the feedback comb, and the pitch a swinging clock bends,
   found by counting its cycles.
   The **Neon Tremolo** landed 2026-11-05 (ahead of the Talk Box, whose vocal-tract data were
   harder to verify): Pearson and Anson's relaxation oscillator, a neon lamp across a capacitor
   charged through R, its strike from Paschen's law (Townsend's A and B for neon, helium and
   argon, and the cathode's γ), its burning voltage the normal glow's cathode fall, its flashes
   lighting a cadmium-sulphide cell in a divider. The oscillator is solved exactly, stretch by
   stretch. Tested against Townsend's breakdown condition solved numerically, the curve's minimum
   found by search, the oscillator by Runge–Kutta, the period in closed form, and the cell.
   The **Gravitational Lens** landed 2026-11-05: the bass as a wave from far behind a point mass
   of 1 to 1000 suns. Its impulse response is the second derivative of the area of the lens
   plane arriving before each time, worked out by quadrature at sparse taps and interpolated,
   and convolved with no latency (uniformly partitioned FFT, new kernels built a little each
   block and crossfaded). Geometric optics alone, causally, through two allpass chains a quarter
   cycle apart. Tested against Takahashi and Nakamura's exact amplification factor (eq. 17, a
   complex Γ and ₁F₁ in JavaScript), their geometric-optics limit, Paczyński's magnification, and
   the area integrated the other way round.
   The **Crystal Radio** landed 2026-11-05: the bass as an AM station (overmodulation cuts the
   carrier off), a tuned circuit of Q about the station, a point-contact diode into the earphone's
   R and bypass C, and the next station 10 kHz up. Worked in the complex envelope: the diode's
   current averaged over the carrier's cycle is Is(e^(−V/nVT) I0(A/nVT) − 1), the earphone by
   BDF2 with Newton (on the logarithm where the exponential dominates), at 4× oversampling. Tested
   against the whole set simulated at radio frequency with no envelope, the square and peak laws,
   the square law's m/4, the onset of diagonal clipping, and the tuned circuit's bandwidth.
   The **Tunnel Diode** landed 2026-11-05: Sze's tunnelling, excess and diffusion currents fitted
   to the GE manual's typical 1 mA germanium diode, through a load (a switch with memory when the
   load is steeper than the diode's −152 Ω) or a load and an inductor (a relaxation oscillator).
   Backward Euler at 4× oversampling, each step's root found by marching from the diode's voltage
   in the direction it moves, so it keeps its branch until the branch ends. Tested against the fit
   by Newton in all three unknowns, the thresholds from the load line's turning points, the switch
   without capacitance as a map, and the oscillator's period integrated along each branch.
   The **Power Amp** landed 2026-11-05 as the **Output Transformer**: the output valves as a linear
   source behind their plate resistance, into a transformer (Hammond's 1750L impedances, 4.2 kΩ to
   4 Ω) whose core follows Jiles and Atherton's 1986 equation, with three published fits: their own
   iron, a 50 % nickel–iron and a permalloy (a silicon-steel fit with α Ms/3a over 1 ratchets in
   minor loops, so it is out). The flux by the trapezoidal rule, the field by Newton, the
   magnetisation by exact solutions of the equation linearised in the effective field, at 2×
   oversampling. Tested against the loop and the stage integrated by Runge–Kutta, the small-signal
   highpass from the reversible susceptibility, and Faraday's law.
   **Atmospheres** landed 2026-11-05 as **Open Air**: a source and a listener over flat ground, the
   direct path and the ground's reflection, each through ISO 9613-1's absorption; the ground's
   impedance by Miki's law from Piercy and Embleton's flow resistivities, and its reflection by Weyl
   and van der Pol's formula (the Faddeeva function by Weideman's rational approximation). Played
   as the minimum-phase filter with the response's magnitude (the model is not quite causal), 4096
   taps at 48 kHz in a partitioned convolution with no latency. Tested against ISO 9613-2's table,
   w(z) integrated by Runge–Kutta, the hard ground's interference nulls, and the filter's magnitude.
   **Sabine's Room** landed 2026-11-05: a shoebox room with Hall's absorption coefficients in six
   octaves and ISO 9613-1's air, the direct sound and the first 64 reflections by Allen and
   Berkley's image method as taps on a complementary band split, then in each octave a 16-line
   Hadamard feedback delay network decaying in Eyring's time, fed through twelfth-order Butterworth
   bands so that octaves don't leak into each other, scaled to the diffuse field's 4π c/V. Tested
   against the images found again by mirroring, the networks' decay and power, each octave's T30
   in the impulse response, and the critical distance in a steady sound.
   **Rubens' Tube** landed 2026-11-05: a pipe of propane or methane (NIST's properties) closed by a
   loudspeaker, Gardner, Gee and Dix's driver, and a cap: the pipe's plane-wave modes below its
   first cross mode with Kirchhoff's losses to the walls, coupled to the cone's mass, suspension and
   back EMF, all integrated together by the trapezoidal rule; a microphone along the pipe, and a
   view of the flames by Bernoulli's mean flow. Tested against the pipe as a transmission line in
   closed form driven by the same speaker, the speaker's damping of the lowest modes, the middle's
   missing odd modes, and the engine against the model.
   **Helmholtz's Resonators** landed 2026-11-05: Helmholtz's ten glass resonators from his own table
   (Ellis's translation, Appendix II), each a Helmholtz resonator by Rienstra and Hirschberg with an
   orifice's end correction and the neck that gives his measured coefficient, losing its energy to
   radiation and to Kirchhoff's viscous boundary layer in the neck; ten trapezoidal state-variable
   filters, the one at your ear heard beside the other ear's bass; a view of Koenig's manometric
   flames. Tested against his formula, the monopole's radiation Q, the driven oscillator and the
   engine against the model.
7. **Quantum fields** (Jesse, 2026-12-13: a 2D CFT pedal, as Forte's 2D CFT keyboard; two concepts,
   and he asked for both). The **Conformal Ring** landed 2026-12-13: the bass is a source for an
   operator on a ring of a two-dimensional conformal field theory (Forte's catalog: the circle, the
   orbifold, the three isolated c = 1 theories, the minimal models, two past c = 1), heard by Kubo's
   linear response at two pickups, one at the source and one round the ring (a line of spin s turned
   by sθ); what the lines dissipate heats the ring, its temperature solved from the partition function
   and its lines then the warm ring's, cooling into a bath of a few nanokelvin. Tested against the
   circle's partition function and Cardy's limit, the primaries' lines from their correlator's
   Fourier transform, T + T̄'s from the Virasoro algebra, KMS, the rotor under a flux, the engine's
   answer against Kubo's sum over lines, and the heat against the work. The **Thermal Ring** landed
   after it: the bass plays Forte's keyboard. A tracker (block-peak onsets, YIN for the pitch) hears
   each pluck, and its note strikes Forte's struck ring, sized so that its gap is the note and left
   holding Strike × A² quanta in the thermal state with that mean energy; it cools while held, is
   damped on release, and a slide resizes it adiabatically. Up to three rings sound at once. Tested
   against the circle's and the Ising model's states enumerated afresh, Σa²/2 = E, the tracker on
   tones and the test bass, and the ring's level against the sine that struck it. Released together
   2026-12-14 (PhuzzBox 0.7.0). Then (Jesse, 2026-12-19: "Conformal Ring sounds better and is more
   responsive, but I like that Thermal ring tracks the base frequency") the two became one
   **Conformal Ring**, in `2dcft/` as Forte's is: the Conformal Ring's Kubo response, its ring sized
   to each note by the Thermal Ring's tracker (snapped at a new note, gliding between, the states'
   occupations kept), with Forte's families of theories (all 161 the model has: every c < 1 minimal
   model, every c = 1 theory, the known ones past c = 1, by family) and its Rational lock, and Forte's
   fix for a fast-turning ring under a flux. The Thermal Ring's struck spectrum is gone; its C++
   namespace stays `cft` (registry `plugin.ns`), as a slug starting with a digit is no identifier.

## The standalone app

Decided 2026-10-31: the owner plays a passive four-string through a Scarlett 2i2 and finds
MainStage too much, so PhuzzBox gets a simple app of its own. First the installable web app (done),
then **PhuzzBox.app** (`native/app/`, done): the same face in a window, with audio in C++ through
RtAudio at small buffers, a few milliseconds' round trip against Chrome's 15–25. Its own program
rather than clap-wrapper's standalone, which fixes the buffer at 256 samples on macOS. The app
plays every ready pedal, one at a time, from a menu in its title (2026-11-01: the Phuzz on the
site measured 70 ms in Chrome on the owner's Mac). The plugins open the same face as their own
window in MainStage and Logic (2026-11-01, Forte's editor.cpp): the app's bundled window in a web
view, its knobs the host's parameters, without the rig, audio and MIDI settings the host owns.

## The page

Decided 2026-11-01 (Jesse): the pages look and work like Forte's. One screen, with toggles to show
and hide each view and group of controls, Discover and Perform, and a handle sharing the height
(`shared/layout.js`); a dark theme with skeuomorphic hardware (powder-coated enclosure, knurled
knobs on a scale, a chrome footswitch, LED-ladder meters, a lit tuner display, faders, a rosewood
fretboard); the test bass on screen only while it is the input; the spectra mark the note being
played. The app's window takes the dark theme and the one-screen layout.

Decided 2026-11-01 (Jesse): every pedal has a Scope and a Spectrum, each with a How it works page
(`shared/views.js`, `scope/README.md`, `spectrum/README.md`), the input dashed against the output
solid, in volts. The app's window has the tuner only; giving it the scope and the spectrum would
need the native host to send it the audio.

Decided 2026-11-01 (Jesse): the views show the physics in action, as Forte's do, sometimes in slow
motion, not only in How it works. `shared/motion.js` catches each note played at the input (until
one is, a test bass note rendered on the page) and replays the pedal's own model on it at 1/10 to
1/1000 of real time: The springs (Spring Reverb), The plate (Plate Reverb), The test masses (Black
Hole) and The box (Speaker Cabinet). The Tape Echo's tape loop runs live from the engine's
messages; the Buffer, Wah and Envelope Filter curves carry the note's harmonics as dots
(`markPartials`, `shared/plot.js`). Already live before: the Phuzz's and Tube Preamp's load-line
trails, the Opto and Envelope sweeps, the Rotary's rotors, the Doppler's road and the Sympathetic
Strings.

Decided 2026-11-01 (Jesse): physical choices a builder makes are controls, not constants. Moved out
of the C++ that day: the Plate Reverb's driver and two pickups (dragged on The plate), the Spring
Reverb's bead magnets (along the springs or across them) and the Tape Echo's three playback heads
(1 to 20 cm, dragged on The tape loop). Looked at and left as constants: the Speaker Cabinet's
microphone distance (1 m; in the far field it only scales the level, which Microphone sensitivity
already does), the Doppler listener's ear spacing (a human head's), the plate's size and thickness
(the EMT 140's; they set how many modes the computer must play) and the Sympathetic Strings' bridge
(where every string is both driven and heard). Candidates for later: the plate's thickness with a
cap on its modes, and the tape's coating thickness.

Decided 2026-11-01: a pedal gets a **Reversed** switch (plugged in backwards: the bass into its
output jack, its input jack to the amp) only where its circuit model can honestly drive it from the
output. The Wah has one: its loop becomes the signal path, and from a passive bass it squeals (the
"seagull"), which the tests find both in the engine and in an independent linearised analysis. The
Phuzz (no junction capacitances), the Tube Preamp (its tubes pass nothing back but through a few
picofarads: a switch would be a mute) and the Buffer (no circuit of its own) say in their READMEs why
they have none. A new pedal decides the same way (`docs/PEDAL_GUIDE.md`).

Decided 2026-11-01 (Jesse): **semantic versions as Forte's.** PhuzzBox and each pedal have their
own version, moved only at a release: a change leaves a note in `changes/`, and
`tools/release.mjs` gathers the notes into `CHANGELOG.md` and bumps the versions. Each pedal's
contract with saved songs (`native/pedals/<slug>/<slug>-contract.json`) is checked on every pull
request, a warning below 1.0 and a major version from it. The five releases before this all
carried 0.1.0; the changelog's first entry records them.

Decided 2026-11-01 (Jesse): one menu at the top left, as Forte's, with the home page and every
pedal in it (`shared/nav.js`); the pedals grouped by the physics they are made of (`SECTIONS` in
`shared/registry.js`: circuits, light and photocells, vibrating steel, paper and air, motion and
delay, gravity), on the landing page and in the menu, and in the app's pedal menu; the landing page
draws each pedal as itself (`shared/face.js`); the tuner sits under the pedal at the left; a pedal
opened from the menu carries on with the audio the last one had (input, channel, output, on).

Decided 2026-11-01 (Jesse): **the rig at the foot of every page.** The input and output, the master
volume and the latency move from the header to a bar at the foot; under it the test instrument's
fretboard, or, with your interface, the rig's units before the pedal: Gain, Hum filter, Gate, EQ and
Compressor (`shared/rig.js`), the same on every page and skipped by the test bass and guitar. The
pedal is always shown (no Pedal toggle); the tuner and a new **metronome** (struck bars and a
pendulum, `shared/metronome.js`) are toggled under it; the presets are on the pedal itself.

## Open

- The site is up at `phuzzbox.jthaler.net` (GitHub Pages from `live`, 2026-10-31).
