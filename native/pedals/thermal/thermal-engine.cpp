// thermal-engine.cpp — the Thermal Ring as an effect (thermal-engine.h).

#include "thermal-engine.h"

#include <algorithm>
#include <cmath>

namespace thermal {

namespace {
constexpr double PI = 3.14159265358979323846;
constexpr double H_OVER_K_NK = 0.04799243073366221; // h/k in nK·s (Planck's constant over Boltzmann's, both exact in SI)
constexpr double GLIDE = 0.02;                      // s: a ring follows the bass's pitch this fast
constexpr double WAIT = 0.08;                       // s: how long a pluck waits for its pitch

// The theory the Theory, Series and m choices name, as cft-model.h numbers them (as the Conformal
// Ring's cft-engine.cpp does).
bool hasE(int mm) { return mm == 11 || mm == 12 || mm == 17 || mm == 18 || mm == 29 || mm == 30; }
model::Theory minimalOf(int ser, int mm) {
  mm = std::clamp(mm, 3, 30);
  if (ser == 1) mm = std::max(5, mm);
  if (ser == 2) { int best = 11; for (int e : {11, 12, 17, 18, 29, 30}) if (std::abs(e - mm) < std::abs(best - mm)) best = e; mm = best; }
  int k = 0;
  for (int x = 3; x <= 30; x++)
    for (int s = 0; s < 3; s++) {
      if ((s == 1 && x < 5) || (s == 2 && !hasE(x))) continue;
      if (x == mm && s == ser) return static_cast<model::Theory>(model::MINIMAL0 + k);
      k++;
    }
  return static_cast<model::Theory>(model::MINIMAL0);
}
uint64_t next(uint64_t &x) { x ^= x << 13; x ^= x >> 7; x ^= x << 17; return x; }
} // namespace

Choice choiceOf(const double *P) {
  Choice c;
  switch (static_cast<int>(P[theory])) {
    case 0: c.t = model::CIRCLE; break;
    case 1: c.t = model::ORBIFOLD; break;
    case 2: c.t = model::TETRAHEDRAL; break;
    case 3: c.t = model::OCTAHEDRAL; break;
    case 4: c.t = model::ICOSAHEDRAL; break;
    case 5: c.t = minimalOf(static_cast<int>(P[series]), static_cast<int>(std::lround(P[m]))); break;
    case 6: c.t = static_cast<model::Theory>(model::BEYOND0); break;                      // ℤ₅ parafermions
    default: c.t = static_cast<model::Theory>(model::BEYOND0 + model::BEYONDS - 1); break; // tricritical Ising²
  }
  const bool line = c.t == model::CIRCLE || c.t == model::ORBIFOLD;
  c.R = line ? std::clamp(P[radius], 1.0, model::R_MAX) : 1.0;
  c.flux = c.t == model::CIRCLE ? P[flux] : 0;
  c.rotation = std::clamp(P[rotation], -0.99, 0.99);
  return c;
}

Engine::Engine(double fs) : Effect(fs) {
  catalog(); // (built here, never on the audio thread)
  tracker.setRate(fs);
  for (int i = 0; i < kParamCount; i++) P[i] = kParams[i].def;
  setParams(P);
  reset();
}

void Engine::setQuality(phuzzbox::Quality q) {
  Effect::setQuality(q);
  maxLines = pick(MAX_LINES, MAX_LINES / 2, MAX_LINES / 4);
}

void Engine::setParams(const double *Pn) {
  for (int i = 0; i < kParamCount; i++) P[i] = Pn[i];
  const Choice c = choiceOf(P);
  if (c.t != ch.t) for (Voice &v : voices) if (v.on) v.ring.start(c.t);
  ch = c;
  dirty = true;
}

void Engine::reset() {
  for (Voice &v : voices) { v = Voice{}; v.ring.start(ch.t); }
  tracker.reset();
  newest = -1; f0 = 0; lastStrike = 0; strikes = 0; waiting = false; sinceChunk = 0; sincePost = 0;
}

// A pluck of eps quanta, its note's lightest line at f: the newest ring, and the others damped.
void Engine::strikeRing(double f, double eps) {
  int k = 0;
  for (int i = 0; i < VOICES; i++) {
    if (!voices[i].on) { k = i; break; }
    if (voices[i].eps < voices[k].eps) k = i;
  }
  for (Voice &v : voices) v.held = false;
  Voice &v = voices[k];
  // (a voice taken over fades its old lines out as the new ones come in)
  for (int s = 0; s < v.slots; s++) if (v.used[s]) v.leaving[s] = true;
  v.on = true; v.held = true; v.eps = eps; v.f = v.fTo = f; v.age = 0;
  v.ring.start(ch.t);
  newest = k; lastStrike = eps; strikes++;
  relines(v, true);
}

// The voice's lines at its energy and size now, onto its oscillators: a line keeps its oscillator by
// its key; a new one starts at a random phase from silence; one that has gone fades out, each over a
// chunk.
void Engine::relines(Voice &v, bool fresh) {
  v.ring.update(ch.R, ch.rotation, v.f, v.eps, 0.45 * fs, fresh ? 60 : 3, ch.flux);
  const Ring::Out o{v.key, v.freq, v.amp, v.cpsi, v.spsi};
  const double theta = P[angle] * PI / 180;
  v.n = v.eps > EPS_END ? v.ring.lines(maxLines, theta, scratch, o) : 0;
  // the pickups' gain: a ring holding Strike × A² quanta sounds as loud as a sine of peak A
  const double g = 1 / std::sqrt(2 * std::max(P[strike], 1e-9));
  for (int s = 0; s < v.slots; s++) if (v.used[s] && !v.leaving[s]) v.leaving[s] = true; // (until found below)
  for (int i = 0; i < v.n; i++) {
    int s = -1;
    for (int j = 0; j < v.slots; j++) if (v.used[j] && v.leaving[j] && v.skey[j] == v.key[i] && v.a[j] + CHUNK * v.da[j] > 0) { s = j; break; }
    if (s < 0) {
      for (int j = 0; j < SLOTS; j++) if (!v.used[j]) { s = j; break; }
      if (s < 0) continue;
      const double ph = 2 * PI * (next(seed) >> 11) * (1.0 / 9007199254740992.0);
      v.used[s] = true; v.skey[s] = v.key[i];
      v.zr[s] = static_cast<float>(std::cos(ph)); v.zi[s] = static_cast<float>(std::sin(ph));
      v.a[s] = 0;
      v.pc[s] = static_cast<float>(v.cpsi[i]); v.ps[s] = static_cast<float>(v.spsi[i]);
      v.slots = std::max(v.slots, s + 1);
    }
    v.leaving[s] = false;
    const double w = 2 * PI * v.freq[i] / fs;
    v.c[s] = static_cast<float>(std::cos(w)); v.s[s] = static_cast<float>(std::sin(w));
    v.da[s] = static_cast<float>((g * v.amp[i] - v.a[s]) / CHUNK);
    v.dpc[s] = static_cast<float>((v.cpsi[i] - v.pc[s]) / CHUNK);
    v.dps[s] = static_cast<float>((v.spsi[i] - v.ps[s]) / CHUNK);
  }
  for (int s = 0; s < v.slots; s++) if (v.used[s] && v.leaving[s]) { v.da[s] = -v.a[s] / CHUNK; v.dpc[s] = v.dps[s] = 0; }
}

void Engine::process(const float *in, float *L, float *R, int n) {
  const double T = 1 / fs, lv = std::pow(10, P[level] / 20), wetMix = P[mix], dryMix = P[dry];
  const double gateV = std::pow(10, P[gate] / 20), octaves = std::pow(2.0, std::round(P[octave]));
  int i = 0;
  while (i < n) {
    const int len = std::min(n - i, CHUNK - sinceChunk);
    // the tracker first, sample by sample: a pluck strikes once its pitch is known
    for (int k = i; k < i + len; k++) {
      tracker.push(in[k], gateV);
      if (tracker.onset) { waiting = false; for (Voice &v : voices) v.held = false; }
      if (tracker.struck) { waiting = true; waitStrength = tracker.strength; waitLeft = WAIT * fs; tracker.fresh = false; }
      if (waiting) {
        if (tracker.fresh && tracker.f0 > 0) { waiting = false; f0 = tracker.f0; strikeRing(f0 * octaves, P[strike] * waitStrength * waitStrength); }
        else if (--waitLeft <= 0) { waiting = false; if (f0 > 0) strikeRing(f0 * octaves, P[strike] * waitStrength * waitStrength); }
      }
      if (tracker.fresh && tracker.f0 > 0 && !waiting) {
        f0 = tracker.f0;
        if (newest >= 0 && voices[newest].on && voices[newest].held) voices[newest].fTo = f0 * octaves;
      }
      tracker.fresh = false;
      if (tracker.env() < gateV) for (Voice &v : voices) v.held = false;
    }
    // the rings, a chunk at a time
    if (sinceChunk == 0) {
      const double dt = CHUNK * T;
      for (Voice &v : voices) {
        if (!v.on) continue;
        v.eps *= std::exp(-dt / (v.held ? P[cooling] : P[damper]));
        v.f = v.fTo + (v.f - v.fTo) * std::exp(-dt / GLIDE);
        v.age += CHUNK;
        relines(v, false);
        bool any = false;
        for (int s = 0; s < v.slots; s++) any = any || (v.used[s] && (v.a[s] > 0 || v.da[s] > 0));
        if (!any && v.eps <= EPS_END) { v.on = false; v.slots = 0; for (bool &u : v.used) u = false; for (bool &l : v.leaving) l = false; }
      }
      dirty = false;
    }
    // the oscillators
    for (int k = i; k < i + len; k++) { L[k] = 0; R[k] = 0; }
    for (Voice &v : voices) {
      if (!v.on && v.slots == 0) continue;
      const int ns = (v.slots + 7) & ~7;
      for (int k = i; k < i + len; k++) {
        float aL[8] = {}, aR[8] = {};
        float *__restrict zr = v.zr, *__restrict zi = v.zi, *__restrict a = v.a, *__restrict pc = v.pc, *__restrict ps = v.ps;
        const float *__restrict c = v.c, *__restrict s = v.s, *__restrict da = v.da, *__restrict dpc = v.dpc, *__restrict dps = v.dps;
        for (int s0 = 0; s0 < ns; s0 += 8)
          for (int j = 0; j < 8; j++) {
            const int q = s0 + j;
            const float r = c[q] * zr[q] - s[q] * zi[q], im = s[q] * zr[q] + c[q] * zi[q];
            zr[q] = r; zi[q] = im;
            a[q] += da[q]; pc[q] += dpc[q]; ps[q] += dps[q];
            aL[j] += a[q] * im;
            aR[j] += a[q] * (im * pc[q] + r * ps[q]);
          }
        float oL = 0, oR = 0;
        for (int j = 0; j < 8; j++) { oL += aL[j]; oR += aR[j]; }
        L[k] += oL; R[k] += oR;
      }
    }
    for (int k = i; k < i + len; k++) {
      const double x = in[k];
      L[k] = static_cast<float>(lv * (dryMix * x + wetMix * L[k]));
      R[k] = static_cast<float>(lv * (dryMix * x + wetMix * R[k]));
    }
    sinceChunk += len;
    i += len;
    if (sinceChunk >= CHUNK) {
      sinceChunk = 0;
      // the end of a chunk: each ramp has landed; the rotors back on the unit circle; the gone freed
      for (Voice &v : voices) {
        for (int s = 0; s < v.slots; s++) {
          if (!v.used[s]) { v.a[s] = v.da[s] = 0; continue; }
          v.da[s] = v.dpc[s] = v.dps[s] = 0;
          const float r = 1 / std::sqrt(v.zr[s] * v.zr[s] + v.zi[s] * v.zi[s] + 1e-30f);
          v.zr[s] *= r; v.zi[s] *= r;
          if (v.leaving[s] || v.a[s] <= 0) { v.used[s] = v.leaving[s] = false; v.a[s] = 0; v.zr[s] = v.zi[s] = 0; v.c[s] = 1; v.s[s] = 0; }
        }
        while (v.slots > 0 && !v.used[v.slots - 1]) v.slots--;
      }
      sincePost += CHUNK;
      if (sincePost >= static_cast<int>(fs / 30)) {
        sincePost = 0;
        const Voice *nv = newest >= 0 ? &voices[newest] : nullptr;
        const bool live = nv && nv->on;
        int on = 0;
        for (const Voice &v : voices) on += v.on;
        phuzzbox::Message msg;
        msg.type = MSG_RING;
        const double kT = live ? nv->ring.kT() : 0, f = live ? nv->f : 0;
        const float vals[] = {static_cast<float>(f0), static_cast<float>(f), static_cast<float>(live ? nv->eps : 0), static_cast<float>(kT),
                              static_cast<float>(kT * H_OVER_K_NK * f), static_cast<float>(live ? nv->ring.beta : 0), static_cast<float>(live ? nv->n : 0),
                              static_cast<float>(tracker.env()), static_cast<float>(on), static_cast<float>(live ? nv->ring.gap : 0),
                              static_cast<float>(ch.R), static_cast<float>(strikes), static_cast<float>(lastStrike)};
        msg.count = sizeof vals / sizeof *vals;
        std::copy(vals, vals + msg.count, msg.values);
        post(msg);
        if (live) {
          // the newest ring's loudest lines: frequency and amplitude (volts, before Ring and Level)
          struct Amp { float a, f; } amps[MAX_LINES];
          const double g = 1 / std::sqrt(2 * std::max(P[strike], 1e-9));
          for (int j = 0; j < nv->n; j++) amps[j] = {static_cast<float>(g * nv->amp[j]), static_cast<float>(nv->freq[j])};
          const int top = std::min(nv->n, 45);
          std::partial_sort(amps, amps + top, amps + nv->n, [](const Amp &x, const Amp &y) { return x.a > y.a; });
          for (int at = 0; at < top; at += 15) {
            phuzzbox::Message lm;
            lm.type = MSG_LINES;
            const int cnt = std::min(15, top - at);
            for (int j = 0; j < cnt; j++) { lm.values[2 * j] = amps[at + j].f; lm.values[2 * j + 1] = amps[at + j].a; }
            lm.count = static_cast<uint16_t>(2 * cnt);
            post(lm);
          }
        }
      }
    }
  }
}

} // namespace thermal
