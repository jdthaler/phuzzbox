// 2dcft-main.js — the Conformal Ring's page: the shell (shared/shell.js) and its views.

import { createPedal } from '../../shared/shell.js';
import { fit, css, animate, markNote } from '../../shared/plot.js';
import { scopeView, spectrumView } from '../../shared/views.js';
import { scratch, wasmEffect } from '../../shared/wasm.js';
import { PEDAL } from './2dcft-pedal.js';
import { onLine, member, theoryId } from './2dcft-theories.js';
import { noteOf } from '../../shared/tuner.js';

const Effect = wasmEffect(PEDAL);
const model = await Effect.ready(); // the C++ ring, for the views
const N = Effect.native(PEDAL.presets['Golden ring']).length;
const ON_LINE = (P) => onLine(P) && !member(P).R; // the Radius moves the ring

// the ring's lines at inverse temperature beta (0: cold), as the engine plays them: at the note the
// ring is sized to now, when it follows the bass
const sized = (P) => (P.size !== 'fixed' && live.f > 0 ? { ...P, note: Math.min(400, Math.max(20, live.f)) } : P);
function linesOf(P, beta = 0, fmax = 21600) {
  const v = Effect.native(sized(P)), s = scratch(model), a = s.f64(N + 3);
  a.set(v); a[N] = beta; a[N + 1] = fmax; a[N + 2] = 1; // (the lines the engine plays)
  model.cft_lines(s.at);
  const head = s.f64(5), n = head[4], o = s.f64(5 + 11 * n);
  const lines = [];
  for (let i = 0; i < n; i++) {
    const q = o.subarray(5 + 11 * i, 16 + 11 * i);
    lines.push({ f: q[0], w: q[1], d: q[2], gamma: q[3], cL: Math.hypot(q[4], q[5]), cR: Math.hypot(q[6], q[7]), argR: Math.atan2(q[7], q[6]) - Math.atan2(q[5], q[4]), key: q[8] });
  }
  return { dNote: head[0], hOverK: head[1], c: head[2], lines };
}
// β at a temperature in nK (0: cold), and the energy there
const betaAt = (P, nK) => (nK > 0 ? linesOf(P, 0, 1).hOverK / nK : 0);

// what the engine says, held for the views: the heat, and its loudest lines ringing now
const live = { Q: 0, T: 0, beta: 0, power: 0, Qbath: 0, f: 0, heard: 0, rings: [], trace: [] };
const listen = (api) => api.on('pedal', (messages) => {
  let rings = null;
  for (const m of messages) {
    if (m.type === 1) {
      [live.Q, live.T, live.beta, live.power, live.Qbath] = m.values;
      [live.f, live.heard] = [m.values[8] ?? 0, m.values[9] ?? 0];
      live.trace.push(live.T);
      if (live.trace.length > 300) live.trace.shift();
    } else if (m.type === 2) {
      rings ??= [];
      for (let j = 0; j + 1 < m.values.length; j += 2) rings.push({ f: m.values[j], a: m.values[j + 1] });
    }
  }
  if (rings) live.rings = rings;
});
let listening = false;
const once = (api) => { if (!listening) { listening = true; listen(api); } };
const hot = (T) => { // a colour for a temperature in nK: blue when cold, through violet, to orange
  const u = Math.min(1, Math.log1p(T) / Math.log1p(15));
  const mix = (a, b) => Math.round(a + (b - a) * u);
  return `rgb(${mix(96, 251)}, ${mix(165, 146)}, ${mix(250, 60)})`;
};
const nK = (T) => `${T < 9.95 ? T.toFixed(2) : T.toFixed(1)} nK`;

// The ring: the source and the pickups on it, its temperature, its turning and the flux through it.
const ringView = {
  title: 'The ring',
  caption: 'the ring of the theory, seen from above, with the note it is sized to at its centre (your bass\'s, when it follows it). Your bass is the source at the top: it pushes on the operator there. The right pickup sits its angle round one way and the left its angle round the other (at 0° the left listens at the source itself); drag either. The ring glows with its temperature, blue when cold and orange when hot, and the trace below is its temperature over the last ten seconds, with the bath\'s as a dashed line. Each push of the source sends energy round the ring both ways at the speed of its waves, drawn here a turn a second (in a ring sounding at the open E it goes round 41 times a second). The arrows are the ring turning (Rotation), and a flux through it is drawn at the centre.',
  perform: true,
  mount(holder, api) {
    const canvas = document.createElement('canvas');
    holder.append(canvas);
    once(api);
    const pulses = [];
    let last = performance.now(), spin = 0, geom = null, drag = null;
    // the right pickup round one way (clockwise, as drawn), the left the other
    const angleAt = (ev) => {
      const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left - geom.cx, y = ev.clientY - r.top - geom.cy;
      return Math.atan2(x, -y) * 180 / Math.PI;
    };
    const at = (deg) => { const a = (deg * Math.PI) / 180; return [geom.cx + geom.R * Math.sin(a), geom.cy - geom.R * Math.cos(a)]; };
    canvas.addEventListener('pointerdown', (ev) => {
      if (!geom) return;
      const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      const near = (deg) => { const [px, py] = at(deg); return Math.hypot(x - px, y - py); };
      const dR = near(api.P.angle), dL = near(-api.P.langle);
      if (Math.min(dR, dL) > 18) return;
      drag = dR <= dL ? 'angle' : 'langle'; canvas.setPointerCapture(ev.pointerId);
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (!drag) return;
      const a = angleAt(ev) * (drag === 'angle' ? 1 : -1);
      api.page.setAll({ [drag]: Math.round(Math.max(0, Math.min(180, a))) });
    });
    canvas.addEventListener('pointerup', () => { drag = null; });
    animate(canvas, () => {
      const { g, w, h } = fit(canvas);
      g.clearRect(0, 0, w, h);
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const P = api.P, strip = Math.max(30, Math.min(60, h * 0.22));
      const cx = w / 2, cy = (h - strip) / 2 + 2, R = Math.max(12, Math.min(w * 0.36, (h - strip) / 2 - 22));
      geom = { cx, cy, R };
      // energy put in at the source runs round both ways, a turn a second, fading as the ring rings down
      if (Math.random() < Math.min(1, live.power * dt * 4)) pulses.push({ at: 0, life: 1 });
      for (const p of pulses) { p.at += dt; p.life *= Math.exp(-dt * 6.9 / Math.max(0.2, P.decay)); }
      while (pulses.length && (pulses[0].life < 0.03 || pulses.length > 60)) pulses.shift();
      // the ring, glowing with its temperature
      const T = live.T;
      g.save();
      g.shadowColor = hot(T); g.shadowBlur = 4 + 18 * Math.min(1, Math.log1p(T) / Math.log1p(15));
      g.strokeStyle = hot(T); g.lineWidth = 5;
      g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
      g.restore();
      for (const p of pulses) for (const dir of [1, -1]) {
        const a = dir * 2 * Math.PI * p.at;
        g.beginPath(); g.arc(cx + R * Math.sin(a), cy - R * Math.cos(a), 3.5, 0, 2 * Math.PI);
        g.fillStyle = css('--ink'); g.globalAlpha = Math.min(1, p.life); g.fill(); g.globalAlpha = 1;
      }
      // turning: arrows round the ring, moving
      spin += dt * 2 * Math.PI * 0.25 * P.rotation;
      if (Math.abs(P.rotation) > 0.005) {
        g.strokeStyle = css('--ink-2'); g.fillStyle = css('--ink-2'); g.lineWidth = 1.5;
        for (let k = 0; k < 6; k++) {
          const a0 = spin + (k * Math.PI) / 3, a1 = a0 + 0.35 * Math.sign(P.rotation), rr = R + 12;
          g.beginPath(); g.arc(cx, cy, rr, a0 - Math.PI / 2, a1 - Math.PI / 2, P.rotation < 0); g.stroke();
          const tx = cx + rr * Math.sin(a1), ty = cy - rr * Math.cos(a1), ux = Math.cos(a1) * Math.sign(P.rotation), uy = Math.sin(a1) * Math.sign(P.rotation);
          g.beginPath(); g.moveTo(tx + 6 * ux, ty + 6 * uy); g.lineTo(tx - 3 * uy, ty + 3 * ux); g.lineTo(tx + 3 * uy, ty - 3 * ux); g.fill();
        }
      }
      // the flux, threading the ring
      if (theoryId(P) === 'circle' && P.flux > 0.004) {
        g.strokeStyle = '#a78bfa'; g.lineWidth = 2;
        g.beginPath(); g.arc(cx, cy, Math.min(14, R * 0.2), 0, 2 * Math.PI); g.stroke();
        g.fillStyle = '#a78bfa'; g.font = '12px system-ui, sans-serif'; g.textAlign = 'center';
        g.fillText(`Φ = ${P.flux.toFixed(2)} Φ₀`, cx, cy + Math.min(14, R * 0.2) + 16);
      }
      // the note the ring is sized to: the bass's, or the Ring note
      const fRing = P.size !== 'fixed' && live.f > 0 ? live.f : P.note;
      g.fillStyle = css('--ink'); g.font = '600 13px system-ui, sans-serif'; g.textAlign = 'center';
      g.fillText(`${noteOf(fRing).name} · ${fRing.toFixed(1)} Hz`, cx, cy - (theoryId(P) === 'circle' && P.flux > 0.004 ? 22 : 0) + 4);
      if (P.size !== 'fixed') { g.fillStyle = css('--ink-2'); g.font = '11px system-ui, sans-serif'; g.fillText(live.heard > 0 ? (P.size === 'bands' ? 'the loudest band\'s ring' : 'sized to your bass') : (P.size === 'bands' ? 'a ring in every band' : 'waiting for a note'), cx, cy - (theoryId(P) === 'circle' && P.flux > 0.004 ? 22 : 0) + 20); }
      // the source, and the pickups: the right round one way, the left the other
      g.font = '600 12px system-ui, sans-serif'; g.textAlign = 'center';
      const onSource = P.langle === 0 && P.angle === 0 ? 'source · L R' : P.langle === 0 ? 'source · L' : P.angle === 0 ? 'source · R' : 'source';
      g.fillStyle = css('--good'); g.beginPath(); g.arc(cx, cy - R, 7, 0, 2 * Math.PI); g.fill();
      g.fillText(onSource, cx, cy - R - 12);
      for (const [deg, name, colour] of [[P.angle, 'R', '--accent'], [-P.langle, 'L', '--good']]) {
        if (deg === 0) continue;
        const a = (deg * Math.PI) / 180, px = cx + R * Math.sin(a), py = cy - R * Math.cos(a);
        g.fillStyle = css(colour); g.beginPath(); g.arc(px, py, 6, 0, 2 * Math.PI); g.fill();
        g.fillText(name, px + 16 * Math.sin(a), py - 16 * Math.cos(a) + 4);
      }
      // the temperature over the last ten seconds
      const box = { l: 8, r: w - 8, t: h - strip + 6, b: h - 6 }, tr = live.trace, top = Math.max(1, P.bath * 1.2, ...tr) * 1.1;
      const Y = (v) => box.b - ((box.b - box.t) * v) / top;
      g.strokeStyle = css('--grid'); g.lineWidth = 1; g.strokeRect(box.l, box.t, box.r - box.l, box.b - box.t);
      if (P.bath > 0) { g.setLineDash([3, 3]); g.beginPath(); g.moveTo(box.l, Y(P.bath)); g.lineTo(box.r, Y(P.bath)); g.stroke(); g.setLineDash([]); }
      g.strokeStyle = hot(T); g.lineWidth = 1.5; g.beginPath();
      tr.forEach((v, i) => { const X = box.r - ((box.r - box.l) * (tr.length - 1 - i)) / 299; i ? g.lineTo(X, Y(v)) : g.moveTo(X, Y(v)); });
      g.stroke();
      g.fillStyle = css('--ink-2'); g.textAlign = 'right'; g.font = '11px system-ui, sans-serif';
      g.fillText(`${nK(top)}`, box.r - 3, box.t + 11);
      // the heat, in words
      g.textAlign = 'left'; g.font = '12px system-ui, sans-serif'; g.fillStyle = css('--ink');
      g.fillText(`${nK(T)} · ${live.Q < 9.95 ? live.Q.toFixed(2) : live.Q.toFixed(0)} quanta · bath ${nK(P.bath)}`, box.l + 4, box.t + 13, box.r - box.l - 60);
    });
  },
};

// The lines: the ring's response, line by line, now and cold, and what rings.
const FMIN = 20, FMAX = 8000;
const linesView = {
  title: 'The lines',
  caption: 'the ring\'s answer, line by line: each line is an energy the operator can move the ring by, at its frequency (across), as tall as the ring answers a sine there (in dB, the strongest at the top). Solid lines are the ring at its temperature now; the faint ones behind are the ring at the bath\'s, so you can see heat bring new lines in. A line\'s colour is where it sounds: green at the left pickup alone, orange at the right, white in both (a line whose states spin is heard turned at the right pickup). The dots are the lines ringing now, as loud as they ring. The green dashed line is the note you are playing and the ticks its harmonics: a line near one of them rings.',
  perform: true,
  mount(holder, api) {
    const canvas = document.createElement('canvas');
    holder.append(canvas);
    const legend = document.createElement('div');
    legend.className = 'legend';
    holder.after(legend);
    once(api);
    let cold = null, now = null, atBeta = -1, timer = 0, atF = 0;
    const peakOf = (L) => Math.max(1e-30, ...L.lines.map((l) => Math.max(l.cL, l.cR) / l.gamma));
    const update = () => {
      const P = api.P, Tb = P.bath;
      cold = linesOf(P, betaAt(P, Tb));
      atBeta = -1;
      legend.innerHTML = `<span>c = ${cold.c.toFixed(cold.c === Math.round(cold.c) ? 0 : 3)}</span><span>the note's Δ = ${cold.dNote.toFixed(4)}</span><span>${cold.lines.length} lines in reach at the bath</span>`;
    };
    api.on('params', () => { clearTimeout(timer); timer = setTimeout(update, 60); });
    update();
    animate(canvas, () => {
      if (!cold) return;
      // the lines at the engine's temperature, again when it has moved by more than 2 %
      // (and when the ring has been resized to a new note: the lines at rest too)
      if (Math.abs(live.f - atF) > 0.01 * atF) { atF = live.f; update(); }
      if (atBeta < 0 || Math.abs(live.beta - atBeta) > 0.02 * Math.max(atBeta, 1e-9) || (live.beta === 0) !== (atBeta === 0)) { now = linesOf(api.P, live.beta); atBeta = live.beta; }
      const { g, w, h } = fit(canvas);
      g.clearRect(0, 0, w, h);
      const box = { l: 34, r: w - 8, t: 8, b: h - 18 };
      const x = (f) => box.l + ((box.r - box.l) * Math.log(f / FMIN)) / Math.log(FMAX / FMIN);
      const DB = 60, y = (db) => box.t + ((box.b - box.t) * Math.min(DB, Math.max(0, -db))) / DB;
      g.strokeStyle = css('--grid'); g.fillStyle = css('--ink-2'); g.lineWidth = 1; g.font = '11px system-ui, sans-serif'; g.textAlign = 'center';
      for (const f of [20, 50, 100, 200, 500, 1000, 2000, 5000]) { g.beginPath(); g.moveTo(x(f), box.t); g.lineTo(x(f), box.b); g.stroke(); g.fillText(f >= 1000 ? `${f / 1000}k` : `${f}`, x(f), h - 5); }
      g.textAlign = 'right';
      for (const db of [0, -20, -40, -60]) { g.beginPath(); g.moveTo(box.l, y(db)); g.lineTo(box.r, y(db)); g.stroke(); g.fillText(`${db}`, box.l - 4, y(db) + 4); }
      const pk = peakOf(now ?? cold);
      const stick = (l, alpha, width) => {
        const X = x(l.f);
        if (X < box.l || X > box.r) return;
        const a = Math.max(l.cL, l.cR) / l.gamma, db = 20 * Math.log10(a / pk + 1e-30);
        const left = l.cL / (l.cL + l.cR + 1e-30);
        const c = left > 0.75 ? css('--good') : left < 0.25 ? css('--accent') : css('--ink');
        g.strokeStyle = c; g.globalAlpha = alpha; g.lineWidth = width;
        g.beginPath(); g.moveTo(X, box.b); g.lineTo(X, y(db)); g.stroke(); g.globalAlpha = 1;
      };
      for (const l of cold.lines) stick(l, 0.22, 3);
      for (const l of (now ?? cold).lines) stick(l, 0.95, 1.5);
      // what rings now
      const big = Math.max(1e-9, ...live.rings.map((r) => r.a));
      for (const r of live.rings) {
        const X = x(r.f);
        if (X < box.l || X > box.r || r.a < big * 1e-3) continue;
        const Y = y(20 * Math.log10(r.a / big));
        g.beginPath(); g.arc(X, Y, 2 + 4 * Math.sqrt(r.a / big), 0, 2 * Math.PI); g.fillStyle = css('--ink'); g.globalAlpha = 0.8; g.fill(); g.globalAlpha = 1;
      }
      markNote(g, x, box, api.note);
    });
  },
};

// Spectral flow: the lines against the radius (on the circle and the orbifold), or against the
// temperature (on the other theories, which have no radius).
const flowView = {
  title: 'Spectral flow',
  caption: 'the lines of a cold ring against its radius (up), each a dot at its frequency (across), as strong as it is bright: on the circle the momentum lines stay where they are while the oscillations (2R², 4R² … times the note) and windings climb away; at R = 1 every line is a whole multiple of the note. Drag up and down to move the radius. A theory with no radius (T, O, I, the minimal models and those past c = 1) shows its lines against the temperature instead, from cold at the bottom to 20 nK at the top, and dragging sets the bath. The dashed line is where the ring is now.',
  mount(holder, api) {
    const canvas = document.createElement('canvas');
    holder.append(canvas);
    once(api);
    let rows = null, byRadius = true, timer = 0, geom = null, drag = false;
    const ROWS = 72, RLO = 1, RHI = 8, TLO = 0, THI = 20;
    const update = () => {
      const P = api.P;
      byRadius = ON_LINE(P);
      rows = [];
      for (let k = 0; k < ROWS; k++) {
        const u = k / (ROWS - 1);
        const Q = byRadius ? { ...P, radius: RLO * Math.pow(RHI / RLO, u) } : P;
        const beta = byRadius ? 0 : betaAt(P, TLO + (THI - TLO) * u);
        const L = linesOf(Q, beta, FMAX);
        const pk = Math.max(1e-30, ...L.lines.map((l) => Math.max(l.cL, l.cR) / l.gamma));
        rows.push({ u, lines: L.lines.map((l) => ({ f: l.f, s: Math.max(l.cL, l.cR) / l.gamma / pk })) });
      }
    };
    const set = (ev) => {
      if (!geom) return;
      const r = canvas.getBoundingClientRect(), u = Math.max(0, Math.min(1, (geom.b - (ev.clientY - r.top)) / (geom.b - geom.t)));
      if (byRadius) api.page.setAll({ radius: Math.round(1000 * RLO * Math.pow(RHI / RLO, u)) / 1000 });
      else api.page.setAll({ bath: Math.round(10 * (TLO + (THI - TLO) * u)) / 10 });
    };
    canvas.addEventListener('pointerdown', (ev) => { drag = true; canvas.setPointerCapture(ev.pointerId); set(ev); });
    canvas.addEventListener('pointermove', (ev) => { if (drag) set(ev); });
    canvas.addEventListener('pointerup', () => { drag = false; });
    api.on('params', () => { clearTimeout(timer); timer = setTimeout(update, 150); });
    update();
    let atF = 0, lastF = 0;
    animate(canvas, (t) => {
      // the ring resized to a new note: its lines again, at most four times a second
      if (Math.abs(live.f - atF) > 0.02 * atF && performance.now() - lastF > 250) { atF = live.f; lastF = performance.now(); update(); }
      if (!rows) return;
      const { g, w, h } = fit(canvas);
      g.clearRect(0, 0, w, h);
      const box = { l: 40, r: w - 8, t: 8, b: h - 18 };
      geom = box;
      const x = (f) => box.l + ((box.r - box.l) * Math.log(f / FMIN)) / Math.log(FMAX / FMIN);
      const y = (u) => box.b - (box.b - box.t) * u;
      g.strokeStyle = css('--grid'); g.fillStyle = css('--ink-2'); g.lineWidth = 1; g.font = '11px system-ui, sans-serif'; g.textAlign = 'center';
      for (const f of [20, 50, 100, 200, 500, 1000, 2000, 5000]) { g.beginPath(); g.moveTo(x(f), box.t); g.lineTo(x(f), box.b); g.stroke(); g.fillText(f >= 1000 ? `${f / 1000}k` : `${f}`, x(f), h - 5); }
      g.textAlign = 'right';
      const ticks = byRadius ? [[1, 'R 1'], [2, '2'], [4, '4'], [8, '8']] : [[0, '0 nK'], [5, '5'], [10, '10'], [20, '20']];
      for (const [v, s] of ticks) { const u = byRadius ? Math.log(v / RLO) / Math.log(RHI / RLO) : (v - TLO) / (THI - TLO); g.fillText(s, box.l - 4, y(u) + 4); }
      const dot = Math.max(1.5, (box.b - box.t) / ROWS / 1.6);
      g.fillStyle = css('--accent');
      for (const row of rows) for (const l of row.lines) {
        const X = x(l.f);
        if (X < box.l || X > box.r) continue;
        g.globalAlpha = Math.max(0.06, Math.min(1, 1 + Math.log10(l.s + 1e-30) / 4));
        g.fillRect(X - dot / 2, y(row.u) - dot / 2, dot, dot);
      }
      g.globalAlpha = 1;
      const P = api.P, uNow = byRadius ? Math.log(P.radius / RLO) / Math.log(RHI / RLO) : Math.min(1, live.T / THI);
      g.strokeStyle = css('--ink'); g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(box.l, y(uNow)); g.lineTo(box.r, y(uNow)); g.stroke(); g.setLineDash([]);
      markNote(g, x, box, api.note);
    });
  },
};

const CFT_SCOPE = 'the voltage at the input (dashed) and the left channel, the ring at the source mixed with your bass (solid), each scaled to fit. The ring rings on after each note, at its own lines.';
const CFT_SPECTRUM = 'what goes in (dashed) and what comes out on the left (solid), in dB of volts: the ring lifts the frequencies of its lines, sharply, and rings on at them; heat it and new lines come in. The green line is the note you are playing, and the ticks its harmonics.';

createPedal({ PEDAL, worklet: new URL('./2dcft-worklet.js', import.meta.url), views: [ringView, linesView, flowView, spectrumView({ caption: CFT_SPECTRUM }), scopeView({ caption: CFT_SCOPE })] });
