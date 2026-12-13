// thermal-main.js — the Thermal Ring's page: the shell (shared/shell.js) and its views.

import { createPedal } from '../../shared/shell.js';
import { fit, css, animate, markNote } from '../../shared/plot.js';
import { scopeView, spectrumView } from '../../shared/views.js';
import { scratch, wasmEffect } from '../../shared/wasm.js';
import { PEDAL } from './thermal-pedal.js';

const Effect = wasmEffect(PEDAL);
const model = await Effect.ready(); // the C++ ring, for the views
const N = Effect.native(PEDAL.presets['Golden ring']).length;
const H_OVER_K = 0.04799243073366221; // nK per Hz: h/k

// A ring's thermal spectrum: its lightest line at f (Hz), holding eps quanta of it
function linesOf(P, f, eps, K = 96) {
  const v = Effect.native(P), s = scratch(model), a = s.f64(N + 3);
  a.set(v); a[N] = f; a[N + 1] = eps; a[N + 2] = K;
  model.thermal_lines(s.at);
  const head = s.f64(7), n = head[6], o = s.f64(7 + 5 * n), lines = [];
  for (let i = 0; i < n; i++) { const q = o.subarray(7 + 5 * i, 12 + 5 * i); lines.push({ f: q[1], a: q[2], c: q[3] }); }
  return { gap: head[0], c: head[1], beta: head[2], kT: head[3], lines };
}

// what the engine says, held for the views: the newest ring, and its loudest lines
const live = { f0: 0, f: 0, eps: 0, kT: 0, T: 0, lines: 0, env: 0, on: 0, strikes: 0, last: 0, rings: [], trace: [], flash: 0 };
const listen = (api) => api.on('pedal', (messages) => {
  let rings = null;
  for (const m of messages) {
    if (m.type === 1) {
      const strikes = live.strikes;
      [live.f0, live.f, live.eps, live.kT, live.T, , live.lines, live.env, live.on, , , live.strikes, live.last] = m.values;
      if (live.strikes !== strikes) live.flash = 1;
      live.trace.push(live.eps);
      if (live.trace.length > 300) live.trace.shift();
    } else if (m.type === 2) {
      rings ??= [];
      for (let j = 0; j + 1 < m.values.length; j += 2) rings.push({ f: m.values[j], a: m.values[j + 1] });
    }
  }
  if (rings) live.rings = rings;
  if (!live.on) live.rings = [];
});
let listening = false;
const once = (api) => { if (!listening) { listening = true; listen(api); } };
const hot = (kT) => { // a colour for a temperature in quanta of the note: deep red when cold, to white-hot
  const u = Math.min(1, Math.log1p(kT) / Math.log1p(20));
  const mix = (a, b) => Math.round(a + (b - a) * u);
  return `rgb(${mix(150, 255)}, ${mix(40, 236)}, ${mix(20, 200)})`;
};
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const noteName = (f) => { const k = Math.round(12 * Math.log2(f / 440) + 69); return `${NAMES[((k % 12) + 12) % 12]}${Math.floor(k / 12) - 1}`; };
const q = (v) => (v < 9.95 ? v.toFixed(2) : v.toFixed(0));

// The ring: struck at the top, glowing with its temperature, the two pickups on it.
const ringView = {
  title: 'The ring',
  caption: 'the newest ring, seen from above: each note you play strikes one sized to it, its lightest state at the note (or the Octave from it). It glows with its temperature, deep red when cold and white when hot, and flashes when struck. The left pickup is at the top, the right the Pickup angle round it (drag it). Below, the ring\'s energy over the last ten seconds, in quanta of its note: each pluck leaves Strike times its peak squared, and the ring cools while the note is held and is damped when it stops.',
  perform: true,
  mount(holder, api) {
    const canvas = document.createElement('canvas');
    holder.append(canvas);
    once(api);
    let last = performance.now(), geom = null, drag = false;
    const angleAt = (ev) => {
      const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left - geom.cx, y = ev.clientY - r.top - geom.cy;
      return Math.atan2(x, -y) * 180 / Math.PI;
    };
    canvas.addEventListener('pointerdown', (ev) => {
      if (!geom) return;
      const a = (api.P.angle * Math.PI) / 180, px = geom.cx + geom.R * Math.sin(a), py = geom.cy - geom.R * Math.cos(a);
      const r = canvas.getBoundingClientRect();
      if (Math.hypot(ev.clientX - r.left - px, ev.clientY - r.top - py) > 18) return;
      drag = true; canvas.setPointerCapture(ev.pointerId);
    });
    canvas.addEventListener('pointermove', (ev) => { if (drag) api.page.setAll({ angle: Math.round(Math.max(0, Math.min(180, angleAt(ev)))) }); });
    canvas.addEventListener('pointerup', () => { drag = false; });
    animate(canvas, () => {
      const { g, w, h } = fit(canvas);
      g.clearRect(0, 0, w, h);
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      live.flash *= Math.exp(-dt * 8);
      const P = api.P, strip = Math.max(30, Math.min(60, h * 0.22));
      const cx = w / 2, cy = (h - strip) / 2 + 2, R = Math.max(12, Math.min(w * 0.36, (h - strip) / 2 - 22));
      geom = { cx, cy, R };
      const on = live.on > 0 && live.eps > 0;
      const glow = on ? Math.min(1, Math.sqrt(live.eps / Math.max(live.last, 1e-9))) : 0;
      g.save();
      g.shadowColor = hot(live.kT); g.shadowBlur = 4 + 22 * glow + 20 * live.flash;
      g.strokeStyle = on ? hot(live.kT) : css('--grid'); g.lineWidth = 4 + 3 * live.flash;
      g.globalAlpha = on ? 0.35 + 0.65 * glow : 1;
      g.beginPath(); g.arc(cx, cy, R, 0, 2 * Math.PI); g.stroke();
      g.restore();
      // the pickups
      const a = (P.angle * Math.PI) / 180;
      g.font = '600 12px system-ui, sans-serif'; g.textAlign = 'center';
      g.fillStyle = css('--good'); g.beginPath(); g.arc(cx, cy - R, 6, 0, 2 * Math.PI); g.fill();
      g.fillText('L', cx, cy - R - 12);
      const px = cx + R * Math.sin(a), py = cy - R * Math.cos(a);
      g.fillStyle = css('--accent'); g.beginPath(); g.arc(px, py, 6, 0, 2 * Math.PI); g.fill();
      g.fillText('R', px + 16 * Math.sin(a), py - 16 * Math.cos(a) + 4);
      // the ring in words, at its centre
      g.fillStyle = css('--ink'); g.font = '600 13px system-ui, sans-serif';
      if (on) {
        g.fillText(`${noteName(live.f)} · ${live.f.toFixed(1)} Hz`, cx, cy - 6);
        g.font = '12px system-ui, sans-serif'; g.fillStyle = css('--ink-2');
        g.fillText(`kT = ${q(live.kT)} quanta · ${q(live.T)} nK`, cx, cy + 12, 2 * R - 16);
      } else {
        g.font = '12px system-ui, sans-serif'; g.fillStyle = css('--ink-2');
        g.fillText(live.f0 > 0 ? `hearing ${noteName(live.f0)}` : 'play a note', cx, cy + 4);
      }
      // the energy over the last ten seconds
      const box = { l: 8, r: w - 8, t: h - strip + 6, b: h - 6 }, tr = live.trace, top = Math.max(0.5, ...tr) * 1.1;
      const Y = (v) => box.b - ((box.b - box.t) * v) / top;
      g.strokeStyle = css('--grid'); g.lineWidth = 1; g.strokeRect(box.l, box.t, box.r - box.l, box.b - box.t);
      g.strokeStyle = hot(live.kT); g.lineWidth = 1.5; g.beginPath();
      tr.forEach((v, i) => { const X = box.r - ((box.r - box.l) * (tr.length - 1 - i)) / 299; i ? g.lineTo(X, Y(v)) : g.moveTo(X, Y(v)); });
      g.stroke();
      g.fillStyle = css('--ink-2'); g.textAlign = 'right'; g.font = '11px system-ui, sans-serif';
      g.fillText(`${q(top)} quanta`, box.r - 3, box.t + 11);
      g.textAlign = 'left'; g.fillStyle = css('--ink'); g.font = '12px system-ui, sans-serif';
      g.fillText(`${q(on ? live.eps : 0)} quanta · last pluck ${q(live.last)}`, box.l + 4, box.t + 13, box.r - box.l - 80);
    });
  },
};

// The lines: the newest ring's lines now, as loud as each sounds.
const FMIN = 20, FMAX = 8000;
const fx = (box) => (f) => box.l + ((box.r - box.l) * Math.log(f / FMIN)) / Math.log(FMAX / FMIN);
const axes = (g, w, h, box, x) => {
  g.strokeStyle = css('--grid'); g.fillStyle = css('--ink-2'); g.lineWidth = 1; g.font = '11px system-ui, sans-serif'; g.textAlign = 'center';
  for (const f of [20, 50, 100, 200, 500, 1000, 2000, 5000]) { g.beginPath(); g.moveTo(x(f), box.t); g.lineTo(x(f), box.b); g.stroke(); g.fillText(f >= 1000 ? `${f / 1000}k` : `${f}`, x(f), h - 5); }
};
const linesView = {
  title: 'The lines',
  caption: 'the newest ring\'s spectrum as it sounds: a line at each energy its states have, at its frequency (across), as loud as the energy those states hold (in dB, the loudest at the top). A soft pluck leaves the lightest states alone; a hard one fills heavier ones, and the crowd of lines moves up as the ring is hotter, then falls back to the note as it cools. The faint lines behind are the same ring at a tenth of its energy. The green dashed line is the note you are playing and the ticks its harmonics.',
  perform: true,
  mount(holder, api) {
    const canvas = document.createElement('canvas');
    holder.append(canvas);
    const legend = document.createElement('div');
    legend.className = 'legend';
    holder.after(legend);
    once(api);
    let ghost = null, at = { f: 0, eps: 0 };
    const legendOf = () => {
      const L = linesOf(api.P, 41.2, 1, 1);
      legend.innerHTML = `<span>c = ${L.c.toFixed(L.c === Math.round(L.c) ? 0 : 3)}</span><span>the gap's Δ = ${L.gap.toFixed(4)}</span><span>${live.lines} lines sounding</span>`;
    };
    api.on('params', () => { at = { f: 0, eps: 0 }; legendOf(); });
    legendOf();
    let tick = 0;
    animate(canvas, () => {
      const { g, w, h } = fit(canvas);
      g.clearRect(0, 0, w, h);
      const box = { l: 34, r: w - 8, t: 8, b: h - 18 }, x = fx(box);
      const DB = 60, y = (db) => box.t + ((box.b - box.t) * Math.min(DB, Math.max(0, -db))) / DB;
      axes(g, w, h, box, x);
      g.textAlign = 'right';
      for (const db of [0, -20, -40, -60]) { g.beginPath(); g.moveTo(box.l, y(db)); g.lineTo(box.r, y(db)); g.stroke(); g.fillText(`${db}`, box.l - 4, y(db) + 4); }
      const on = live.on > 0 && live.rings.length;
      if (on && (Math.abs(live.f - at.f) > 0.002 * at.f || Math.abs(live.eps - at.eps) > 0.05 * at.eps)) { ghost = linesOf(api.P, live.f, live.eps / 10); at = { f: live.f, eps: live.eps }; }
      const big = Math.max(1e-12, ...live.rings.map((r) => r.a));
      if (on && ghost) {
        const gb = Math.max(1e-12, ...ghost.lines.map((l) => l.a));
        g.strokeStyle = css('--accent'); g.globalAlpha = 0.22; g.lineWidth = 3;
        for (const l of ghost.lines) { const X = x(l.f); if (X < box.l || X > box.r) continue; g.beginPath(); g.moveTo(X, box.b); g.lineTo(X, y(20 * Math.log10(l.a / gb + 1e-30))); g.stroke(); }
        g.globalAlpha = 1;
      }
      g.strokeStyle = hot(live.kT); g.lineWidth = 2;
      for (const r of live.rings) {
        const X = x(r.f);
        if (X < box.l || X > box.r) continue;
        g.beginPath(); g.moveTo(X, box.b); g.lineTo(X, y(20 * Math.log10(r.a / big + 1e-30))); g.stroke();
      }
      if (++tick % 15 === 0) legendOf();
      markNote(g, x, box, api.note);
    });
  },
};

// Heat: the spectrum of a ring at the note against its energy, from cold to hot.
const heatView = {
  title: 'Heat',
  caption: 'a ring on the open E (or the note you play) from cold, at the bottom, to 300 quanta of its note, at the top: each row its thermal spectrum at that energy, a dot at each line as bright as it is loud. Cold, only the lightest line sounds; as the energy grows, heavier states fill and the spectrum climbs and spreads, its peak moving up as the temperature does. The dashed line is the newest ring\'s energy; drag up and down to set how hot a pluck of 0.3 V leaves it (Strike).',
  mount(holder, api) {
    const canvas = document.createElement('canvas');
    holder.append(canvas);
    once(api);
    let rows = null, timer = 0, geom = null, drag = false, fRows = 0;
    const ROWS = 64, ELO = 0.01, EHI = 300, PLUCK = 0.3;
    const u2e = (u) => ELO * Math.pow(EHI / ELO, u), e2u = (e) => Math.log(Math.max(e, ELO) / ELO) / Math.log(EHI / ELO);
    const update = () => {
      const P = api.P, f = live.f > 0 ? live.f : 41.2 * Math.pow(2, Math.round(P.octave));
      fRows = f;
      rows = [];
      for (let k = 0; k < ROWS; k++) {
        const u = k / (ROWS - 1), L = linesOf(P, f, u2e(u));
        const pk = Math.max(1e-30, ...L.lines.map((l) => l.a));
        rows.push({ u, lines: L.lines.map((l) => ({ f: l.f, s: l.a / pk })) });
      }
    };
    const set = (ev) => {
      if (!geom) return;
      const r = canvas.getBoundingClientRect(), u = Math.max(0, Math.min(1, (geom.b - (ev.clientY - r.top)) / (geom.b - geom.t)));
      api.page.setAll({ strike: Math.round(10 * Math.max(0.1, Math.min(1000, u2e(u) / (PLUCK * PLUCK)))) / 10 });
    };
    canvas.addEventListener('pointerdown', (ev) => { drag = true; canvas.setPointerCapture(ev.pointerId); set(ev); });
    canvas.addEventListener('pointermove', (ev) => { if (drag) set(ev); });
    canvas.addEventListener('pointerup', () => { drag = false; });
    api.on('params', () => { clearTimeout(timer); timer = setTimeout(update, 150); });
    update();
    animate(canvas, () => {
      if (!rows) return;
      if (live.f > 0 && Math.abs(live.f - fRows) > 0.03 * fRows) { clearTimeout(timer); timer = setTimeout(update, 200); fRows = live.f; }
      const { g, w, h } = fit(canvas);
      g.clearRect(0, 0, w, h);
      const box = { l: 46, r: w - 8, t: 8, b: h - 18 }, x = fx(box);
      geom = box;
      const y = (u) => box.b - (box.b - box.t) * u;
      axes(g, w, h, box, x);
      g.textAlign = 'right';
      for (const e of [0.01, 0.1, 1, 10, 100]) g.fillText(e >= 1 ? `${e}` : `${e}`, box.l - 4, y(e2u(e)) + 4);
      const dot = Math.max(1.5, (box.b - box.t) / ROWS / 1.4);
      g.fillStyle = '#ffb066';
      for (const row of rows) for (const l of row.lines) {
        const X = x(l.f);
        if (X < box.l || X > box.r) continue;
        g.globalAlpha = Math.max(0.05, Math.min(1, 1 + Math.log10(l.s + 1e-30) / 3));
        g.fillRect(X - dot / 2, y(row.u) - dot / 2, dot, dot);
      }
      g.globalAlpha = 1;
      const e = live.on > 0 && live.eps > 0 ? live.eps : api.P.strike * PLUCK * PLUCK;
      g.strokeStyle = css('--ink'); g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(box.l, y(e2u(e))); g.lineTo(box.r, y(e2u(e))); g.stroke(); g.setLineDash([]);
      g.fillStyle = css('--ink-2'); g.textAlign = 'left'; g.font = '11px system-ui, sans-serif';
      g.fillText('quanta', 4, box.t + 10);
    });
  },
};

const THERMAL_SCOPE = 'the voltage at the input (dashed) and the left channel, the ring mixed with your bass (solid), each scaled to fit. Each pluck strikes a ring a few hundredths of a second in, once its pitch is known; its lines beat against each other, with random phases.';
const THERMAL_SPECTRUM = 'what goes in (dashed) and what comes out on the left (solid), in dB of volts: the struck ring\'s lines, at its states\' energies, over your bass. Play harder and they climb. The green line is the note you are playing, and the ticks its harmonics.';

createPedal({ PEDAL, worklet: new URL('./thermal-worklet.js', import.meta.url), views: [ringView, linesView, heatView, spectrumView({ caption: THERMAL_SPECTRUM }), scopeView({ caption: THERMAL_SCOPE })] });
