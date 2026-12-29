// Moving words. A line is laid out once, letter by letter, then every frame is worked out from the time alone.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
export const ease = { out: (k, p = 4) => 1 - (1 - clamp(k)) ** p, in: (k, p = 3) => clamp(k) ** p, both: (k, p = 3) => { k = clamp(k); return k < 0.5 ? (2 * k) ** p / 2 : 1 - (2 - 2 * k) ** p / 2; }, spring: (k) => (k <= 0 ? 0 : 1 - Math.exp(-6.5 * k) * Math.cos(9 * k)) };

export const FONTS = { serif: ['Instrument Serif', -0.018], sans: ['Instrument Sans', -0.03], wide: ['Big Shoulders Display', -0.005] };

// how one letter behaves: q runs 0 to 1 as it arrives. dx, dy and blur are shares of the type size
const ENTER = {
  rise: (q) => { const e = ease.out(q); return { a: Math.min(1, e * 1.3), dy: (1 - e) * 0.5, blur: (1 - e) * 0.15 }; },
  drop: (q) => { const e = ease.spring(q); return { a: clamp(q * 6), dy: (e - 1) * 0.45, blur: 0 }; },
  type: (q) => ({ a: q > 0 ? 1 : 0, dy: 0, blur: 0 }),
  focus: (q) => { const e = ease.out(q, 3); return { a: e, dy: 0, blur: (1 - e) * 0.3 }; },
  spread: (q, side) => { const e = ease.out(q, 5); return { a: clamp(q * 3), dy: 0, dx: side * (1 - e) * 1.1, blur: (1 - e) * 0.05 }; },
  set: () => ({ a: 1, dy: 0, blur: 0 }),
};

export function line(g, W, H, spec, shotLength, after = 0) {
  const o = { at: 0, x: 0.5, y: 0.82, size: 0.2, font: 'serif', color: '#ffffff', enter: 'rise', align: 'center', room: 0.86, ...spec }, [face, track] = FONTS[o.font] ?? [o.font, 0];
  if (!ENTER[o.enter]) throw Error(`Unknown way in: "${o.enter}". Use one of ${Object.keys(ENTER).join(', ')}.`);
  let px = o.size * Math.min(W, H); const set = () => { g.font = `${o.weight ?? (o.font === 'sans' ? 600 : o.font === 'wide' ? 900 : 400)} ${px}px "${face}"`; g.letterSpacing = `${(o.track ?? track) * px}px`; g.fontKerning = 'normal'; g.textBaseline = 'alphabetic'; };
  set(); const wide = (s) => g.measureText(s).width, asked = px; if (wide(o.say) > o.room * W) { px *= (o.room * W) / wide(o.say); set(); }
  const total = wide(o.say) - (o.track ?? track) * px, cap = g.measureText('H').actualBoundingBoxAscent, seen = g.measureText(o.say), left = o.x * W - (o.align === 'center' ? total / 2 : o.align === 'right' ? total : 0), base = o.y * H + cap / 2;
  const every = o.step ?? { rise: 0.022, drop: 0.03, type: 0.045, focus: 0.012, spread: 0, set: 0 }[o.enter], takes = o.takes ?? { rise: 0.34, drop: 0.5, type: 0.01, focus: 0.5, spread: 0.6, set: 0.001 }[o.enter], glyphs = []; let n = 0;
  for (const c of o.say) { const before = o.say.slice(0, n); n += c.length; glyphs.push({ c, x: left + wide(before + c) - wide(c), i: glyphs.length }); }
  // Every letter is drawn once, checked, and kept as a small picture. Moving a picture is smoother than asking the
  // browser to draw the letter again at each new position, and it always comes out the same.
  const pad = Math.ceil(px * 0.35), sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
  for (const q of glyphs) { if (q.c === ' ') continue; const w = Math.ceil(wide(q.c)) + pad * 2, h = Math.ceil(px * 1.5) + pad, bx = Math.floor(q.x) - pad, by = Math.floor(base - px * 1.05) - Math.ceil(pad / 2), stamp = () => { const [c, d] = sheet(w, h); d.font = g.font; d.fontKerning = 'normal'; d.textBaseline = 'alphabetic'; d.fillStyle = '#fff'; d.fillText(q.c, q.x - bx, base - by); return [c, d.getImageData(0, 0, w, h).data]; }; let [a, seen] = stamp(); for (let tries = 0; tries < 6; tries++) { const [b, again] = stamp(); if (seen.every((v, i) => v === again[i])) break; a = b; seen = again; } Object.assign(q, { mask: a, bx, by }); }
  let painted; const paint = (tint) => { if (tint === painted) return; painted = tint; for (const q of glyphs) if (q.mask) { const [c, d] = sheet(q.mask.width, q.mask.height); d.drawImage(q.mask, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = tint; d.fillRect(0, 0, c.width, c.height); q.art = c; } };
  const done = o.at + every * (glyphs.length - 1) + takes * 0.6, until = o.until ?? shotLength + after, away = o.stay || (after && !o.until) ? 0 : 0.14; g.letterSpacing = '0px';
  return { facts: { say: o.say, from: o.at, readable: done, until: Math.min(until, shotLength) - away, box: [left, base - cap, total, cap], ink: [left, base - seen.actualBoundingBoxAscent, total, seen.actualBoundingBoxAscent + seen.actualBoundingBoxDescent], shrunk: +(px / asked).toFixed(2), px }, tint: (t) => (o.color.call ? o.color(t) : o.color), draw(g, t) {
    if (t < o.at || t > until) return; const out = away ? clamp((t - until + away) / away) ** 2 : 0, scale = 1 + (o.settle ?? 0.045) * (1 - ease.out((t - o.at) / 1.2, 2)), cx = left + total / 2, tint = o.color.call ? o.color(t) : o.color; g.save(); g.translate(cx, base); g.scale(scale, scale); g.translate(-cx, -base); paint(tint); g.imageSmoothingEnabled = true;
    for (const { c, i, art, bx, by } of glyphs) { if (c === ' ') continue; const q = (t - o.at - i * every) / takes; if (q <= 0 && o.enter !== 'set') continue; const m = ENTER[o.enter](q, ((i + 0.5) / glyphs.length) * 2 - 1), blur = (m.blur + out * 0.12) * px; g.globalAlpha = m.a * (1 - out); if (g.globalAlpha < 0.004) continue; g.filter = blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : 'none'; g.drawImage(art, bx + (m.dx ?? 0) * px, by + (m.dy + out * 0.2) * px); }
    g.restore(); g.filter = 'none'; g.globalAlpha = 1; } };
}
