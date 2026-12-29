// Runs a film in the browser, one frame at a time. Nothing here uses the clock: frame 100 always looks the same.
import { printer } from './print.js';
import { joiner, entrance } from './join.js';
import * as drawing from './kit.js';
import * as ui from './ui.js';
import { flow } from './flow.js';
import { line, clamp, mix, ease, FONTS } from './type.js';

const kit = { ...drawing, ...ui };
// lens: how a shot is seen as a whole, words included. It starts close and settles, keeps drifting, and leaves with a push
const seen = (l, t, len) => { if (!l) return 1; if (l.call) return l(t, t / len); const { from = 1.3, takes = 0.9, drift = 0.04, leave = 0.12, away = 0.16 } = l; return 1 + (from - 1) * (1 - ease.out(t / takes, 4)) + drift * (0.5 - t / len) - leave * ease.in((t - len + away) / away, 3); };

const ask = new URLSearchParams(location.search);
async function start() {
  const film = (await import('/film/film.js')).default, tall = ask.get('shape') === 'tall', square = ask.get('shape') === 'square';
  const [W, H] = tall ? [1080, 1920] : square ? [1080, 1080] : film.size ?? [1920, 1080], fps = film.fps ?? 60, bpm = film.bpm ?? 120;
  for (const [name, file, weight] of [['Instrument Serif', 'instrument-serif-400.ttf', 400], ['Instrument Sans', 'instrument-sans-600.woff2', 600], ['Big Shoulders Display', 'big-shoulders-display-900.woff2', 900]]) document.fonts.add(await new FontFace(name, `url(/fonts/${file})`, { weight: String(weight) }).load());
  for (const [name, f] of Object.entries(film.fonts ?? {})) { document.fonts.add(await new FontFace(name, `url(/film/${f.file})`).load()); FONTS[name] = [name, f.track ?? 0]; }
  const images = {}; for (const [name, file] of Object.entries(film.images ?? {})) { const i = new Image(); i.src = '/film/' + file; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.naturalWidth || 1600, height: i.naturalHeight || 1200 }); c.getContext('2d', { willReadFrequently: true }).drawImage(i, 0, 0, c.width, c.height); images[name] = c; }   // unpacked once, so the first use looks like every other

  const page = document.body.appendChild(Object.assign(document.createElement('canvas'), { width: W, height: H })), g = page.getContext('2d', { willReadFrequently: true }), spare = () => { const c = Object.assign(document.createElement('canvas'), { width: W, height: H }); return c.getContext('2d', { willReadFrequently: true }); }, ink = printer(W, H, ask.get('detail'));
  let frames = 0; const shots = film.shots.map((s, i) => { const len = Math.round(((s.seconds ?? (s.beats * 60) / bpm)) * fps); if (!(len > 0)) throw Error(`Shot ${i + 1} needs beats or seconds.`); const shot = { ...s, name: s.name ?? 'shot' + (i + 1), from: frames, len, enter: i || film.loop ? entrance(s.enter, s.name) : null }; frames += len; if (s.scene || s.paint) ink.warm(shot); return shot; });
  shots.forEach((s, i) => { const next = shots[(i + 1) % shots.length], after = next.enter?.takes ?? 0; if (s.enter && s.enter.takes > s.len / fps) throw Error(`Shot "${s.name}" is shorter than its entrance.`); s.lines = (s.words ?? []).map((w) => (w.flow ? flow : line)(g, W, H, { ...w, ...(tall ? w.tall : square ? w.square : {}) }, s.len / fps, after)); });

  // one shot at one moment. During an entrance the shot before runs on past its end, so k can go a little over 1
  const shoot = (g, s, t, only = s.lines) => {
    const k = (t * fps) / Math.max(1, s.len - 1), info = { t, k, W, H, tall, unit: Math.min(W, H), images, clamp, mix, ease, kit, lines: s.lines.map((l) => l.now), length: s.len / fps, square }; g.reset(); g.fillStyle = s.paper ?? '#000000'; g.fillRect(0, 0, W, H);
    const cam = { x: 0, y: 0, zoom: s.zoom?.(t, k) ?? 1, turn: 0, ...s.camera?.(t, k) }, move = () => { g.translate(W / 2, H / 2); g.rotate(cam.turn); g.scale(cam.zoom, cam.zoom); g.translate(-W / 2 - cam.x * W, -H / 2 - cam.y * H); };   // x and y: where the camera looks, as a share of the frame from its middle
    const z = seen(s.lens ?? film.lens, t, s.len / fps), lens = (z) => { if (z !== 1) { g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); } };
    if (s.ground) { g.save(); lens(Math.max(1, 1.03 + (z - 1) * 0.4)); ui.ground(g, W, H, s.ground.call ? s.ground(t, k) : s.ground, t, k, images); g.restore(); }
    if (s.scene || s.paint) { const { canvas, cell, dots } = ink.print(s, t, k, info); g.save(); if (!s.still) move(); g.imageSmoothingEnabled = !dots; g.imageSmoothingQuality = 'high'; g.drawImage(canvas, 0, 0, canvas.width * cell, canvas.height * cell); g.restore(); }
    g.save(); lens(z); for (const l of only) if (l.behind) l.draw(g, t);
    if (s.over) { g.save(); if (s.camera) move(); s.over(g, info); g.restore(); } for (const l of only) if (!l.behind) l.draw(g, t);
    if (s.top) { g.save(); if (s.camera) move(); s.top(g, info); g.restore(); } g.restore(); };
  let first, second, join, sum; const whole = (g, s, t) => { const e = s.enter; if (!e || t >= e.takes) return shoot(g, s, t); first ??= spare(); second ??= spare(); join ??= joiner(W, H); const before = shots.at(shots.indexOf(s) - 1); shoot(first, before, before.len / fps + t); shoot(second, s, t); g.reset(); g.drawImage(join(first.canvas, second.canvas, e, clamp((t + 0.5 / fps) / e.takes)), 0, 0); };
  // motion blur: the average of several moments while the shutter is open (half a frame, as in a film camera)
  const draw = (f) => { f = clamp(Math.round(f), 0, frames - 1); const s = shots.findLast((q) => q.from <= f), t = (f - s.from) / fps, n = Math.round(s.blur ?? film.blur ?? 0); if (n < 2) return whole(g, s, t); sum ??= spare(); g.reset(); for (let i = 0; i < n; i++) { whole(sum, s, Math.max(0, t + ((i + 0.5) / n - 0.5) * 0.5 / fps)); g.globalAlpha = 1 / (i + 1); g.drawImage(sum.canvas, 0, 0); } g.globalAlpha = 1; };
  const facts = { light: ink.light, W, H, fps, bpm, frames, secret: film.secret ?? [], loop: !!film.loop, shots: shots.map((s) => ({ name: s.name, from: s.from / fps, length: s.len / fps, enter: s.enter && { how: s.enter.how, takes: s.enter.takes }, words: s.lines.map((l) => l.facts) })),
    // everything that happens on screen, in seconds, so that the score can answer it: words landing, letters typed, and whatever a shot lists under cues
    cues: shots.flatMap((s) => [...s.lines.flatMap((l) => (l.facts.arrivals ?? [l.facts.from]).map((t) => ({ t: s.from / fps + t, kind: l.facts.typed ? 'type' : 'word', shot: s.name }))), ...Object.entries(s.cues ?? {}).flatMap(([kind, all]) => [all].flat().map((t) => ({ t: s.from / fps + t, kind, shot: s.name })))]).filter((c) => c.t < frames / fps).sort((a, b) => a.t - b.t) };
  // the browser changes how it smooths edges once a 3D layer has touched a canvas. Touch them all now, so frame 100 looks the same whenever it is drawn
  if (shots.some((s) => s.enter || s.scene || s.paint)) { first = spare(); second = spare(); sum = spare(); join = joiner(W, H); first.fillRect(0, 0, 1, 1); second.fillRect(0, 0, 1, 1); const c = join(first.canvas, second.canvas, entrance({ how: 'fade' }, ''), 0); for (const q of [first, second, sum, g]) { q.drawImage(c, 0, 0); q.reset(); } }
  draw(0); const tiny = Object.assign(document.createElement('canvas'), { width: 32, height: 18 }), tg = tiny.getContext('2d', { willReadFrequently: true });
  window.film = { facts, draw,
    png: async (f) => { draw(f); const b = await new Promise((r) => page.toBlob(r, 'image/png')), u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); },
    // how well a line stands out from what lies behind it: the contrast (1 none, 21 black on white) that all but the worst twentieth of its area reaches
    contrast: (n, m) => { const s = shots[n], l = s.lines[m], t = Math.min(l.facts.until, Math.max(l.facts.readable + 0.05, s.enter?.takes ?? 0)), spots = l.facts.spots?.length ? l.facts.spots : [l.facts.ink]; first ??= spare(); const lin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), lum = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]); shoot(first, s, t, s.lines.filter((q) => q !== l)); const sg = tg, behind = spots.flatMap(([x, y, w, h]) => { sg.clearRect(0, 0, 32, 18); sg.drawImage(first.canvas, x, y, w, h, 0, 0, 32, 18); return [...sg.getImageData(0, 0, 32, 18).data]; }); sg.clearRect(0, 0, 32, 18); sg.fillStyle = l.tint(t); sg.fillRect(0, 0, 1, 1); const own = lum(sg.getImageData(0, 0, 1, 1).data, 0), all = []; for (let i = 0; i < behind.length; i += 4) { const b = lum(behind, i); all.push((Math.max(own, b) + 0.05) / (Math.min(own, b) + 0.05)); } return all.sort((a, b) => a - b)[Math.floor(all.length / 20)]; },
    light: (f) => { draw(f); tg.drawImage(page, 0, 0, 32, 18); const d = tg.getImageData(0, 0, 32, 18).data, o = []; for (let i = 0; i < d.length; i += 4) o.push(Math.round(d[i] * 0.2126 + d[i + 1] * 0.7152 + d[i + 2] * 0.0722)); return o; } };
}
start().catch((e) => { window.broken = e.stack || String(e); });
