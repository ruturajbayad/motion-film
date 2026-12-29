// Parts of an interface that behave: hands, named cursors, selection handles, fields, keys, sliders, sound waves, taps.
// Like the rest of the kit they are drawn from the values you pass in. Sizes are pixels; multiply by `unit`.
import { clamp, mix, ease, FONTS } from './type.js';
import { card, clip, place, write } from './kit.js';
import { chance, typing } from './flow.js';
export { chance, typing };

const round = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); };
export const fade = (hex, a) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(',')},${a})`;
export const width = (g, say, px, font = 'sans') => { const [face, track] = FONTS[font] ?? [font, 0]; g.save(); g.font = `${font === 'sans' ? 600 : font === 'wide' ? 900 : 400} ${px}px "${face}"`; g.letterSpacing = `${track * px}px`; const w = g.measureText(say).width - track * px; g.restore(); return w; };

// --- time ---
// something appearing with a little too much enthusiasm, then settling
export const pop = (t, at = 0, takes = 0.7) => ease.spring((t - at) / takes);
// 0 to 1 and back: a press that goes down fast and comes up slower
export const press = (t, at, takes = 0.32) => { const q = (t - at) / takes; return q <= 0 || q >= 1 ? 0 : q < 0.35 ? ease.out(q / 0.35, 2) : 1 - ease.both((q - 0.35) / 0.65, 2); };
// a hand moving between places. stops: [[time, x, y], ...]. It arrives at each time, takes a slight curve, and slows down before it lands
export const glide = (stops, t, takes = 0.6) => {
  let at = stops.findLast((s) => s[0] <= t); const next = stops.find((s) => s[0] > t); if (!at) return stops[0].slice(1); if (!next) return at.slice(1);
  const lasts = Math.min(takes, next[0] - at[0]), q = ease.both((t - next[0] + lasts) / lasts, 2.6), dx = next[1] - at[1], dy = next[2] - at[2], bend = Math.sin(Math.PI * q) * 0.1; return [at[1] + dx * q - dy * bend, at[2] + dy * q + dx * bend];
};

// --- hands and cursors ---
const HAND = ['....XX.......', '...X..X......', '...X..X......', '...X..X......', '...X..XXX....', '...X..X..XX..', '...X..X..X.X.', '.XXX..X..X..X', 'X..X........X', 'X...........X', '.X..........X', '..X.........X', '..X........X.', '...X......X..', '...X......X..', '...XXXXXXXX..'];
// (x, y) is the tip of the finger. down: 0 to 1
export const hand = (g, x, y, size, { down = 0, color = '#0b0b0f', a = 1 } = {}) => {
  const s = (size / HAND.length) * (1 - 0.12 * down); g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(-0.16); g.shadowColor = `rgba(20,24,50,${0.34 - 0.14 * down})`; g.shadowBlur = size * (0.3 - 0.18 * down); g.shadowOffsetY = size * (0.16 - 0.1 * down); g.translate(-5 * s, 0);
  g.fillStyle = '#ffffff'; g.beginPath(); HAND.forEach((row, j) => { const from = row.indexOf('X'), to = row.lastIndexOf('X'); g.rect(from * s, j * s, (to - from + 1) * s, s * 1.04); }); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = color; g.beginPath(); HAND.forEach((row, j) => [...row].forEach((c, i) => c === 'X' && g.rect(i * s, j * s, s * 1.04, s * 1.04))); g.fill(); g.restore(); };
// an arrow with a name tag, as in a shared document
export const cursor = (g, x, y, size, { label, color = '#0b0b0f', ink = '#ffffff', down = 0, a = 1 } = {}) => {
  const s = (size / 20) * (1 - 0.14 * down); g.save(); g.globalAlpha *= a; g.translate(x, y); g.shadowColor = 'rgba(20,24,50,.28)'; g.shadowBlur = size * 0.35; g.shadowOffsetY = size * 0.12;
  g.beginPath(); for (const [px, py] of [[0, 0], [4.8, 17.4], [8.6, 10.2], [16.2, 7.4]]) g.lineTo(px * s, py * s); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 2.4 * s; g.strokeStyle = label ? color : '#ffffff'; g.stroke(); g.shadowColor = 'transparent'; g.fillStyle = color; g.fill();
  if (label) { const px = size * 0.62, w = width(g, label, px) + px * 1.5, h = px * 1.85; card(g, size * 0.72, size * 0.92, w, h, { r: h / 2, color, shadow: 0.2, depth: size * 0.4 }); write(g, label, size * 0.72 + px * 0.75, size * 0.92 + h * 0.665, px, { color: ink }); }
  g.restore(); };
// a finger or a tap landing: rings that run outwards. q 0 to 1
export const tap = (g, x, y, r, t, { color = '#3b74f0', rings = 3 } = {}) => { if (t <= 0) return; g.save(); for (let i = 0; i < rings; i++) { const q = (t - i * 0.09) / 0.75; if (q <= 0 || q >= 1) continue; g.globalAlpha = (1 - q) ** 1.6 * 0.75; g.strokeStyle = color; g.lineWidth = r * 0.06 * (1 - q * 0.7); g.beginPath(); g.arc(x, y, r * (0.15 + 0.85 * ease.out(q, 3)), 0, 7); g.stroke(); } g.restore(); };

// --- selection ---
// marks around a box [x, y, w, h]: 'corners' (four small squares), 'box' (a frame with handles), 'cross' (lines through the whole frame). q opens it
export const handles = (g, [x, y, w, h], { kind = 'corners', q = 1, color = '#3b74f0', fill, size = 10, pad = 0, W = 0, H = 0 } = {}) => {
  if (q <= 0) return; const e = ease.out(q, 4), grow = pad * mix(1.9, 1, e), l = x - grow, t = y - grow, r = x + w + grow, b = y + h + grow; g.save(); g.globalAlpha *= clamp(q * 3); g.strokeStyle = color; g.lineWidth = Math.max(1.5, size * 0.17);
  if (kind === 'cross') { g.globalAlpha *= 0.55; g.beginPath(); for (const v of [l, r]) { g.moveTo(v, H * (0.5 - 0.5 * e)); g.lineTo(v, H * (0.5 + 0.5 * e)); } for (const v of [t, b]) { g.moveTo(W * (0.5 - 0.5 * e), v); g.lineTo(W * (0.5 + 0.5 * e), v); } g.stroke(); }
  if (kind === 'box') { if (fill) { g.fillStyle = fill; g.fillRect(l, t, r - l, b - t); } g.strokeRect(l, t, r - l, b - t); }
  if (kind !== 'cross') for (const [cx, cy] of [[l, t], [r, t], [l, b], [r, b]]) { g.fillStyle = kind === 'box' ? '#ffffff' : color; g.fillRect(cx - size / 2, cy - size / 2, size, size); if (kind === 'box') g.strokeRect(cx - size / 2, cy - size / 2, size, size); }
  g.restore(); };

// --- things to press ---
// a white tile with coloured light under it. (x, y) is its middle
export const tile = (g, x, y, w, h, { r = h * 0.28, color = '#ffffff', glow = '#3b74f0', strength = 0.28, line, s = 1, a = 1 } = {}, draw) => { if (s <= 0.01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.save(); g.shadowColor = fade(glow, strength); g.shadowBlur = Math.min(w, h) * 0.45; g.shadowOffsetY = Math.min(w, h) * 0.16; g.fillStyle = color; round(g, -w / 2, -h / 2, w, h, r); g.fill(); g.restore(); if (line) { g.strokeStyle = line; g.lineWidth = 2; round(g, -w / 2, -h / 2, w, h, r); g.stroke(); } draw?.(w, h); g.restore(); };
// a short text on a tile. Gives back its width
export const chip = (g, x, y, px, say, { color = '#ffffff', ink = '#0b0b0f', glow, line, s = 1, a = 1, strength, pad = 0.95, tall = 2.15, r } = {}) => { const w = width(g, say, px) + px * pad * 2, h = px * tall; tile(g, x, y, w, h, { color, glow: glow ?? '#3b4a80', strength: strength ?? 0.2, line, s, a, r: r ?? h / 2 }, () => write(g, say, 0, px * 0.35, px, { color: ink, align: 'center' })); return w; };
// a key on a keyboard, seen slightly from above
export const key = (g, x, y, size, say, { down = 0, color = '#ffffff', side = '#c9cfdf', ink = '#0b0b0f', wide = 1, s = 1, a = 1, turn = 0 } = {}) => { if (s <= 0.01) return; const w = size * wide, h = size, d = size * 0.13; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(turn); g.scale(s, s); g.save(); g.shadowColor = 'rgba(30,36,70,.26)'; g.shadowBlur = size * 0.3; g.shadowOffsetY = size * 0.16; g.fillStyle = side; round(g, -w / 2, -h / 2, w, h + d, size * 0.24); g.fill(); g.restore(); const y0 = -h / 2 + d * down; g.fillStyle = color; round(g, -w / 2, y0, w, h, size * 0.24); g.fill(); write(g, say, 0, y0 + h * 0.5 + size * 0.15, size * 0.42, { color: ink, align: 'center' }); g.restore(); };
export const toggle = (g, x, y, h, q, { on = '#3b74f0', off = '#d5d9e4' } = {}) => { const w = h * 1.75, r = h * 0.41; g.save(); g.fillStyle = off; round(g, x - w / 2, y - h / 2, w, h, h); g.fill(); g.globalAlpha *= clamp(q); g.fillStyle = on; round(g, x - w / 2, y - h / 2, w, h, h); g.fill(); g.restore(); g.save(); g.shadowColor = 'rgba(0,0,0,.2)'; g.shadowBlur = h * 0.2; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + mix(-1, 1, q) * (w / 2 - h / 2), y, r, 0, 7); g.fill(); g.restore(); };
export const slider = (g, x, y, w, q, { color = '#3b74f0', track = '#ced3e0', size = 20 } = {}) => { g.save(); g.lineCap = 'round'; g.lineWidth = size * 0.42; g.strokeStyle = track; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.stroke(); g.strokeStyle = color; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * q, y); g.stroke(); g.fillStyle = '#fff'; g.lineWidth = size * 0.22; g.beginPath(); g.arc(x + w * q, y, size * 0.8, 0, 7); g.fill(); g.stroke(); g.restore(); };
// a voice: bars that follow a made-up but steady speech. level 0 to 1
export const voice = (g, x, y, w, h, t, { color = '#3b74f0', bars = 28, level = 1 } = {}) => { if (level <= 0) return; const step = w / bars; g.save(); g.fillStyle = color; for (let i = 0; i < bars; i++) { const u = (i / (bars - 1)) * 2 - 1, talk = Math.abs(Math.sin(t * 9 + i * 0.9) * Math.sin(t * 5.3 - i * 0.41) + 0.35 * Math.sin(t * 13 + i * 2.1)), v = h * (0.09 + 0.91 * level * clamp(talk) * (1 - u * u * 0.75)); round(g, x - w / 2 + i * step + step * 0.24, y - v / 2, step * 0.52, v, step); g.fill(); } g.restore(); };

// --- things around things ---
// places on a tilted ring. Gives [{ x, y, s, a, front }], in the order they were asked for
export const orbit = (n, t, { x, y, rx, ry = rx, at = 0, each = 0.06, speed = 0.25, start = -Math.PI / 2 } = {}) => Array.from({ length: n }, (_, i) => { const q = (t - at - i * each) / 0.8, e = ease.out(q, 4), turn = start + (i / n) * Math.PI * 2 + speed * t - (1 - e) * 1.6, deep = Math.sin(turn); return { x: x + Math.cos(turn) * rx * e, y: y + deep * ry * e, s: pop(q * 0.8, 0, 0.8) * (1 + 0.16 * deep), a: clamp(q * 4), front: deep > 0 }; });
// a curved line from one place to another, drawn up to q
export const wire = (g, [ax, ay], [bx, by], q, { color = '#0b0b0f', width: lw = 2, bend = 0.18 } = {}) => { if (q <= 0) return; const cx = (ax + bx) / 2 - (by - ay) * bend, cy = (ay + by) / 2 + (bx - ax) * bend, e = clamp(q); g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 40; i++) { const u = (i / 40) * e, v = 1 - u; g.lineTo(v * v * ax + 2 * v * u * cx + u * u * bx, v * v * ay + 2 * v * u * cy + u * u * by); } g.stroke(); g.restore(); };
// part of a picture as a picture of its own: look = [left, top, width, height] as shares
const cuts = new Map(), ids = new WeakMap(); let made = 0;
export const crop = (img, look = [0, 0, 1, 1]) => { if (!ids.has(img)) ids.set(img, ++made); const name = ids.get(img) + ':' + look.join(); if (!cuts.has(name)) { const [l, t, w, h] = look, c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(img.width * w)), height: Math.max(1, Math.round(img.height * h)) }); c.getContext('2d', { willReadFrequently: true }).drawImage(img, -Math.round(img.width * l), -Math.round(img.height * t)); cuts.set(name, c); } return cuts.get(name); };
// a picture on its own card, middle at (x, y), as wide as asked
export const picture = (g, img, x, y, w, { r = w * 0.05, turn = 0, s = 1, a = 1, glow = '#28305c', strength = 0.3 } = {}) => { if (s <= 0.01 || a <= 0) return; const h = (w * img.height) / img.width; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(turn); g.scale(s, s); g.save(); g.shadowColor = fade(glow, strength); g.shadowBlur = w * 0.1; g.shadowOffsetY = w * 0.045; g.fillStyle = '#80838c'; round(g, -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3, r); g.fill(); g.restore(); clip(g, -w / 2, -h / 2, w, h, r, () => place(g, img, -w / 2, -h / 2, w, h)); g.restore(); };
// the front of a laptop. (x, y) is the middle of the screen, w its width. Draw inside from 0,0
export const laptop = (g, x, y, w, { ratio = 0.64, body = '#d3d6dd', edge = '#15161b' } = {}, draw) => { const h = w * ratio, b = w * 0.017, foot = w * 0.04, over = w * 0.085; g.save(); g.shadowColor = 'rgba(20,24,50,.34)'; g.shadowBlur = w * 0.08; g.shadowOffsetY = w * 0.045; g.fillStyle = edge; round(g, x - w / 2, y - h / 2, w, h, w * 0.028); g.fill(); g.fillStyle = body; g.beginPath(); g.roundRect(x - w / 2 - over, y + h / 2 - 1, w + over * 2, foot, [2, 2, foot * 0.9, foot * 0.9]); g.fill(); g.restore(); const shine = g.createLinearGradient(0, y + h / 2, 0, y + h / 2 + foot); shine.addColorStop(0, '#f4f5f8'); shine.addColorStop(0.35, body); shine.addColorStop(1, '#9ca0ac'); g.fillStyle = shine; g.beginPath(); g.roundRect(x - w / 2 - over, y + h / 2 - 1, w + over * 2, foot, [2, 2, foot * 0.9, foot * 0.9]); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; round(g, x - w * 0.075, y + h / 2 - 1, w * 0.15, foot * 0.32, foot * 0.3); g.fill(); clip(g, x - w / 2 + b, y - h / 2 + b, w - 2 * b, h - 2 * b, w * 0.016, () => { g.fillStyle = '#fff'; g.fillRect(x - w / 2, y - h / 2, w, h); g.translate(x - w / 2 + b, y - h / 2 + b); draw?.(w - 2 * b, h - 2 * b); }); };

// --- the ground everything stands on ---
// a soft field of light with a quiet pattern of dots that comes and goes. A tap can send a wave through the dots:
//   ground: { top: '#f7f4ee', bottom: '#dfe6f7', dots: '#0b0b0f', waves: [{ x: 0.5, y: 0.5, at: 1.2 }] }
//   ground: { image: 'field', veil: 'rgba(0,0,0,.4)', soft: 0 }     a picture, slowly moving. shade: '#3a4f96' turns day into evening
const softened = new Map();
export const ground = (g, W, H, o, t, k, images) => {
  const unit = Math.min(W, H);
  if (o.image) { let img = images[o.image]; if (!img) throw Error(`ground: there is no image called "${o.image}".`); if (o.look) img = crop(img, o.look); if (o.soft) { const name = o.image + o.soft + (o.look ?? ''); if (!softened.has(name)) { const c = Object.assign(document.createElement('canvas'), { width: 480, height: Math.round((480 * img.height) / img.width) }), d = c.getContext('2d', { willReadFrequently: true }); d.filter = `blur(${o.soft}px)`; d.drawImage(img, -o.soft * 2, -o.soft * 2, c.width + o.soft * 4, c.height + o.soft * 4); softened.set(name, c); } img = softened.get(name); } const s = Math.max(W / img.width, H / img.height) * mix(o.from ?? 1.12, o.to ?? 1.03, ease.out(k, 2)), w = img.width * s, h = img.height * s; place(g, img, (W - w) / 2 + ((o.panX ?? 0) * (w - W)) / 2, (H - h) / 2 + ((o.panY ?? 0) * (h - H)) / 2, w, h); }
  else if (o.lights) {   // coloured lights behind frosted glass: they drift, and grow with pulse
    g.fillStyle = o.base ?? '#0b0b0f'; g.fillRect(-W, -H, W * 3, H * 3);
    o.lights.forEach(({ x, y, r = 0.8, color }, n) => { const px = (x + 0.07 * Math.sin(t * 0.9 + n * 2.1)) * W, py = (y + 0.08 * Math.cos(t * 0.7 + n * 1.7)) * H, rr = r * Math.max(W, H) * (1 + (o.pulse ?? 0) * (n % 2 ? 0.6 : 1)), c = g.createRadialGradient(px, py, 0, px, py, rr); for (let q = 0; q <= 8; q++) c.addColorStop(q / 8, fade(color, (0.5 + 0.5 * Math.cos((Math.PI * q) / 8)) ** 1.3)); g.fillStyle = c; g.fillRect(-W, -H, W * 3, H * 3); });
  }
  else { const c = g.createLinearGradient(0, 0, W * 0.12, H); c.addColorStop(0, o.top ?? '#f3f2f5'); c.addColorStop(1, o.bottom ?? '#d5dcf0'); g.fillStyle = c; g.fillRect(-W, -H, W * 3, H * 3); g.fillStyle = c; g.fillRect(0, 0, W, H); }
  if (o.shade) { g.globalCompositeOperation = 'multiply'; g.fillStyle = o.shade; g.fillRect(-W, -H, W * 3, H * 3); g.globalCompositeOperation = 'source-over'; }
  if (o.veil) { g.fillStyle = o.veil; g.fillRect(-W, -H, W * 3, H * 3); }
  if (!o.dots) return;
  const step = unit * 0.0128, block = 4, cols = Math.ceil(W / step / block), rows = Math.ceil(H / step / block), waves = (o.waves ?? []).filter((w) => t > w.at && t < w.at + 1.6), levels = [[], [], [], []]; g.save(); g.fillStyle = o.dots;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const n = i * 57.3 + j * 131.7, life = Math.sin(t * (0.5 + chance(n)) + chance(n + 9) * 40), some = chance(n + 3) < (o.share ?? 0.34) ? clamp(life * 1.4 + 0.35) : 0;
    let near = false; const bx = (i + 0.5) * block * step, by = (j + 0.5) * block * step; for (const w of waves) { const r = (t - w.at) * unit * 1.15; if (Math.abs(Math.hypot(bx - w.x * W, by - w.y * H) - r) < unit * 0.16) near = true; }
    if (!some && !near) continue;
    for (let b = 0; b < block; b++) for (let a = 0; a < block; a++) { const x = (i * block + a + 0.5) * step, y = (j * block + b + 0.5) * step; let v = some && chance(n + a * 7 + b * 13) < 0.72 ? 0.34 * some : 0; if (near) for (const w of waves) { const r = (t - w.at) * unit * 1.15, d = Math.abs(Math.hypot(x - w.x * W, y - w.y * H) - r) / (unit * 0.1); if (d < 1) v = Math.max(v, (1 - d) * (1 - (t - w.at) / 1.6)); } if (v > 0.04) levels[Math.min(3, Math.floor(v * 4))].push(x, y); }
  }
  levels.forEach((list, n) => { const s = step * [0.15, 0.2, 0.3, 0.42][n]; g.globalAlpha = [0.4, 0.55, 0.7, 0.9][n] * (o.strength ?? 0.8); g.beginPath(); for (let i = 0; i < list.length; i += 2) g.rect(list[i] - s / 2, list[i + 1] - s / 2, s, s); g.fill(); }); g.restore();
};
