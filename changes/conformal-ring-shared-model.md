# the Conformal Ring plays the shared 2D CFT model

### Conformal Ring (minor)
- The ring's model is now the 2D CFT model that Forte's 2d CFTs also play, one copy fetched by both
  from its own repository with its own tests, in place of the pedal's copy, which had drifted
  from Forte's.
- With it come Forte's fixes since the port: a probe's weaker lines are no longer dropped once its
  raw lines fill, and the minimal models' sums cancel more cleanly hot. Its math is fdlibm's, as
  Forte's is, so the WebAssembly and the plugins agree to the last bit.
