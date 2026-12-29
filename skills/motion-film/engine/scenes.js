// Whole scenes, each built around one small event that a viewer can follow: something is typed, dragged, chosen, opened.
// Give them your words and pictures and they return ordinary shots, so anything in them can be changed or replaced:
//
//   import { stage } from '/engine/scenes.js';
//   const s = stage({ top: '#f5f3f7', bottom: '#d6def2', ink: '#0b0b0f', accent: '#3b74f0' });
//   shots: [ s.hello({ seconds: 3.5, say: ['Meet', 'Acme'], pictures: ['icon', 'screen'] }), { ...s.sign({ … }), seconds: 4 } ]
//
// Pictures are names from `images`, or { image, look: [left, top, width, height] } for a part of one, or your own
// (g, x, y, size, i) => … to draw something, or { draw: (g, w, h, i) => …, size: [1280, 800] } for a screen that you draw once. Everything fits wide, tall and square.
import { clamp, mix, ease } from './type.js';
import * as kit from './kit.js';
import * as ui from './ui.js';

const drawn = new WeakMap();
const get = (i, p) => {
  if (p.draw) { if (!drawn.has(p)) { const [w, h] = p.size ?? [1280, 800], c = Object.assign(document.createElement('canvas'), { width: w, height: h }); p.draw(c.getContext('2d', { willReadFrequently: true }), w, h, i); drawn.set(p, c); } return drawn.get(p); }
  const { image, look } = typeof p === 'string' ? { image: p } : p, img = i.images[image]; if (!img) throw Error(`There is no image called "${image}".`); return look ? ui.crop(img, look) : img; };
// a picture as a card of about the same area whatever its shape
const put = (g, i, p, x, y, size, o = {}) => { if (typeof p === 'function') { g.save(); g.globalAlpha *= o.a ?? 1; p(g, x, y, size * (o.s ?? 1), i); g.restore(); return; } const img = get(i, p), shape = clamp(img.width / img.height, 0.5, 2.4); ui.picture(g, img, x, y, size * Math.sqrt(shape), { r: size * 0.09, ...o }); };
const wordsOf = (say) => (Array.isArray(say) ? say.join(' ') : say);

export function stage(look = {}) {
  const L = { top: '#f5f3f6', bottom: '#d5ddf1', ink: '#0b0b0f', accent: '#3b74f0', dots: '#0b0b0f', panel: null, font: 'sans', card: '#ffffff', cardInk: null, glow: null, ...look }; L.cardInk ??= L.ink; L.glow ??= L.accent;
  const field = { top: L.top, bottom: L.bottom }, dotted = { ...field, dots: L.dots }, line = (o) => ({ color: L.ink, accent: L.accent, font: L.font, ...o });
  // the lens a scene starts and leaves with. Every cut lands in the middle of a movement
  const lens = (o = {}) => ({ from: 1.3, takes: 0.9, drift: 0.05, leave: 0.14, ...o });

  return {
    look: L,

    // Two halves of a line are pushed apart by a stream of pictures that show what this is about.
    // say: ['first half', 'second half']; middle: what sits in the gap; pictures: what streams past;
    // turn: { at, say: ['new first half', 'new second half'] } changes the words half way
    hello({ name = 'hello', seconds = 3.6, say, middle, pictures = [], open = seconds * 0.34, size = 0.105, turn, ...more }) {
      const [first, second = ''] = [say].flat(), many = pictures.length;
      return { name, seconds, ground: dotted, lens: lens({ from: 1.45 }), cues: { pop: [open, ...pictures.map((_, n) => open + 0.08 + n * 0.06)] },
        words: [line({ flow: [{ say: first, at: -0.16, until: turn && turn.at }, ...(turn ? [{ say: turn.say[0], at: turn.at + 0.08, every: 0.14 }] : []), { gap: size * 2.1, at: open }, ...(second ? [{ say: second, at: -0.16 + first.split(' ').length * 0.24, until: turn && turn.at + 0.06 }] : []), ...(turn?.say[1] ? [{ say: turn.say[1], at: turn.at + 0.36 }] : [])], every: 0.24, size, tall: { size: size * 0.86 }, square: { size: size * 0.86 } })],
        over(g, i) {
          const { t, unit: u } = i, gap = i.lines[0](t).gaps[0], [x, y] = gap ? gap.mid : [i.W / 2, i.H / 2], q = t - open; if (q <= 0) return;
          const slope = i.tall ? 0.2 : 0.42, drift = q * 0.05;
          pictures.forEach((p, n) => { const side = n % 2 ? 1 : -1, far = (Math.floor(n / 2) + 1) * side, e = ease.out((q - 0.05 * Math.abs(far)) / 0.75, 4), d = far * (i.tall ? 0.26 : 0.215) * e + drift * side + side * 0.03 * e; put(g, i, p, x + d * u * slope + Math.sin(n * 2.4) * u * 0.035 * e, y + d * u, u * 0.205, { s: ui.pop(q, 0.05 * Math.abs(far), 0.7), turn: Math.sin(n * 1.9) * 0.07 * (1 - 0.3 * e), a: clamp(q * 5) }); });
          if (middle) put(g, i, middle, x, y, u * size * 1.75, { s: ui.pop(q, 0, 0.7), turn: (1 - ease.out(q / 0.8)) * -0.5 });
        }, ...more };
    },

    // A line is being worked on: corner marks hold it, a pointer comes over and tries the last word in other letters
    marked({ name = 'marked', seconds = 2.8, say, size = 0.11, on = -1, try: tries = ['serif', 'wide', 'serif'], ...more }) {
      const all = wordsOf(say).split(' '), last = all.length - 1, chosen = on < 0 ? last : on, every = Math.min(0.24, (seconds * 0.36) / all.length), lands = -0.1 + last * every, from = lands + 0.42, look_ = tries.map((font, n) => ({ font, at: from + n * 0.13, until: from + (n + 1) * 0.13, color: L.accent }));
      return { name, seconds, ground: field, lens: lens({ from: 1.25 }), cues: { click: [from] },
        words: [line({ flow: all.map((w, n) => ({ say: w, at: -0.1 + n * every, ...(n === chosen ? { swap: look_ } : {}) })), size, tall: { size: size * 1.25 } })],
        top(g, i) { const { t, unit: u } = i, now = i.lines[0](t); ui.handles(g, now.box, { q: (t - 0.05) / 0.5, color: '#8a90a3', size: u * 0.012, pad: u * 0.07 }); const w = now.words[chosen], [x, y] = ui.glide([[0, i.W * 0.62, i.H * 0.95], [from - 0.05, w.mid[0], w.mid[1] + u * 0.05], [seconds, w.mid[0] + u * 0.03, w.mid[1] + u * 0.08]], t, 0.55); if (t > from - 0.6) ui.cursor(g, x, y, u * 0.055, { color: L.ink, down: ui.press(t, from) }); }, ...more };
    },

    // Seen from very close, a caret types; the camera falls back in steps, and the line turns out to be in a field that is then sent
    typed({ name = 'typed', seconds = 4, say, size = 0.07, send = true, around = [], ...more }) {
      const text = wordsOf(say), per = Math.min(0.075, (seconds * 0.5) / text.length), at = 0.35, moments = ui.typing(text, at, per), done = moments.at(-1), third = moments[Math.min(3, moments.length - 1)] + 0.1, shut = done + 0.12, sent = shut + 0.5;
      return { name, seconds, ground: field, cues: { click: send ? [sent] : [], pop: around.map((_, n) => sent + 0.08 + n * 0.05) },
        lens: (t) => mix(mix(5, 1.5, ease.both((t - third) / 0.45)), 1, ease.both((t - shut + 0.3) / 0.6)) * (1 + 0.03 * (1 - t / seconds)) - 0.14 * ease.in((t - seconds + 0.16) / 0.16, 3),
        words: [line({ flow: text, enter: 'type', at, per, size, room: 0.7, caretUntil: sent, tall: { size: size * 0.95 } })],
        over(g, i) {
          const { t, unit: u } = i, [x, y, w, h] = i.lines[0](t).box, q = ease.out((t - shut) / 0.55, 4); if (q <= 0) return; const tall = Math.max(h, u * 0.05) + u * 0.085, long = w + u * 0.24, cx = x + w / 2 + u * 0.05, cy = y + h / 2, bx = cx + long / 2 - tall / 2;
          around.forEach((p, n) => { const [o] = ui.orbit(around.length, t, { x: bx, y: cy, rx: u * 0.16, ry: u * 0.16, at: sent + 0.05, speed: 0.6 }).slice(n, n + 1); put(g, i, p, o.x, o.y, u * 0.085, { s: o.s, a: o.a, r: u * 0.02 }); });
          ui.tile(g, cx, cy, mix(w + u * 0.1, long, q), tall, { r: tall * 0.3, color: L.card, glow: L.glow, a: q, strength: 0.24 }); if (send) { const down = ui.press(t, sent), b = tall * 0.62 * (1 - 0.1 * down) * ui.pop(t, shut + 0.12); ui.tile(g, bx, cy, b, b, { r: b * 0.3, color: down > 0 || t > sent ? L.accent : ui.fade(L.accent, 0.35), strength: 0 }); g.save(); g.strokeStyle = t > sent ? '#ffffff' : L.ink; g.lineWidth = b * 0.075; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(bx, cy + b * 0.2); g.lineTo(bx, cy - b * 0.2); g.moveTo(bx - b * 0.16, cy - b * 0.04); g.lineTo(bx, cy - b * 0.2); g.lineTo(bx + b * 0.16, cy - b * 0.04); if (b > 1) g.stroke(); g.restore(); }
        },
        top(g, i) { if (!send) return; const { t, unit: u } = i, [x, y, w, h] = i.lines[0](t).box, tall = Math.max(h, u * 0.05) + u * 0.085, bx = x + w / 2 + u * 0.05 + (w + u * 0.24) / 2 - tall / 2, [hx, hy] = ui.glide([[0, bx + u * 0.4, i.H * 1.1], [sent, bx, y + h / 2 + u * 0.008], [seconds, bx + u * 0.03, y + h / 2 + u * 0.05]], t, 0.6); if (t > shut) ui.hand(g, hx, hy, u * 0.085, { down: ui.press(t, sent) }); }, ...more };
    },

    // A line on one side, the product on the other. Each half moves by itself
    split({ name = 'split', seconds = 3.2, say, picture, panel = L.card, size = 0.095, tag, ...more }) {
      return { name, seconds, ground: { ...dotted, ...(L.panel ? { top: L.panel, bottom: L.panel } : {}) }, lens: lens({ from: 1.12, leave: 0.06 }), cues: { pop: [0.05] },
        words: [line({ flow: say, at: 0, every: 0.2, size, x: 0.27, room: 0.42, tall: { x: 0.5, y: 0.24, room: 0.84, size: size * 1.05 }, square: { x: 0.5, y: 0.2, room: 0.86, size: size * 0.85 } })],
        over(g, i) {
          const { t, k, W, H, unit: u } = i, narrow = H >= W, e = ease.out(t / 0.8, 5), img = get(i, picture), [x, y, w, h] = narrow ? [0, H * mix(1, i.tall ? 0.42 : 0.38, e), W, H] : [W * mix(1.02, 0.52, e), 0, W * 0.6, H]; g.fillStyle = panel; g.fillRect(x, y, w, h);
          const room = narrow ? [W * 0.86, H * (i.tall ? 0.5 : 0.52)] : [W * 0.43, H * 0.8], s = Math.min(room[0] / img.width, room[1] / img.height), cx = narrow ? W / 2 : x + W * 0.24, cy = narrow ? y + (H - H * (i.tall ? 0.42 : 0.38)) / 2 : H / 2;
          ui.picture(g, img, cx, cy + u * 0.03 * (1 - 2 * k) + (1 - ease.out((t - 0.15) / 0.9)) * u * 0.3, img.width * s * mix(1.04, 1, k), { r: u * 0.022, glow: L.glow }); if (tag) { const [hx, hy] = ui.glide([[0, W, H], [1, cx + u * 0.1, cy + u * 0.12], [seconds, cx + u * 0.05, cy + u * 0.06]], t, 0.8); ui.cursor(g, hx, hy, u * 0.036, { label: tag, color: L.accent }); }
        }, ...more };
    },

    // A hand takes the corner of a small picture and pulls it open until it fills the view
    pulled({ name = 'pulled', seconds = 3.4, say, picture, size = 0.08, ...more }) {
      const grab = 0.7, open = Math.min(1.5, seconds * 0.5), y = 0.14;
      return { name, seconds, ground: field, lens: lens({ from: 1.15 }), cues: { click: [grab], pop: [open] },
        words: say ? [line({ flow: say, at: -0.08, every: 0.16, size, y, tall: { y: 0.16, size: size * 1.2 }, square: { size: size * 0.95 } })] : [],
        top(g, i) {
          const { t, W, H, unit: u } = i, img = get(i, picture), s = Math.min((W * 0.86) / img.width, (H * (i.tall ? 0.62 : say ? 0.66 : 0.84)) / img.height), top_ = H * (say ? (i.tall ? 0.27 : 0.25) : 0.08), e = ease.both((t - grab) / open, 2.6), z = mix(0.34, 1, e), w = img.width * s * z, h = img.height * s * z, L0 = W / 2 - (img.width * s) / 2, l = mix(L0 + u * 0.12, L0, e), tp = mix(top_ + u * 0.1, top_, e), show = ease.out((t - 0.1) / 0.5);
          g.save(); g.globalAlpha = show; ui.picture(g, img, l + w / 2, tp + h / 2, w, { r: u * 0.008, glow: L.glow }); ui.handles(g, [l, tp, w, h], { kind: 'box', color: L.accent, size: u * 0.014, q: 1 - ease.both((t - grab - open - 0.25) / 0.3) }); g.restore();
          const held = t > grab && t < grab + open, [hx, hy] = held || t > grab + open ? [l + w, tp + h] : ui.glide([[0, W * 0.8, H * 1.1], [grab, l + w, tp + h]], t, 0.55), after = ease.both((t - grab - open - 0.2) / 0.6); ui.hand(g, hx + after * u * 0.1, hy + after * u * 0.35, u * 0.09, { down: held ? 1 : 0 });
        }, ...more };
    },

    // A question, some answers, and a finger that takes one
    choose({ name = 'choose', seconds = 3.2, say, options, pick = 0, size = 0.075, ...more }) {
      const at = Math.min(1.7, seconds * 0.55);
      return { name, seconds, ground: field, lens: lens({ from: 1.4 }), cues: { pop: options.map((_, n) => 0.25 + n * 0.09), click: [at] },
        words: [line({ flow: say, at: -0.1, every: 0.12, size, y: 0.2, tall: { y: 0.24, size: size * 1.25 } })],
        over(g, i) {
          const { t, W, H, unit: u } = i, cols = i.tall || options.length < 4 && H >= W ? 1 : options.length === 3 ? 3 : 2, rows = Math.ceil(options.length / cols), wide = i.tall ? W * 0.84 : W * (H >= W ? 0.88 : 0.8), gap = u * 0.03, w = (wide - gap * (cols - 1)) / cols, h = Math.min(u * 0.19, (H * 0.6) / rows - gap), px = Math.min(h * 0.34, ...options.map((o) => (w * 0.8) / (ui.width(g, o, 100) / 100))), mid = H * (i.tall ? 0.56 : 0.6);
          options.forEach((o, n) => { const s = ui.pop(t, 0.25 + n * 0.09, 0.8), on = n === pick ? ease.out((t - at) / 0.25) : 0, down = n === pick ? ui.press(t, at) : 0, x = W / 2 - wide / 2 + w / 2 + (n % cols) * (w + gap), y = mid + (Math.floor(n / cols) - (rows - 1) / 2) * (h + gap); ui.tile(g, x, y, w, h, { s: s * (1 - 0.04 * down), r: u * 0.03, color: L.card, glow: on > 0 ? L.accent : '#4a5580', strength: 0.12 + 0.3 * on }, () => { if (on > 0) { g.globalAlpha *= on; g.fillStyle = L.accent; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, u * 0.03); g.fill(); g.globalAlpha /= on; } kit.write(g, o, 0, px * 0.35, px, { align: 'center', color: on > 0.5 ? '#ffffff' : L.cardInk }); }); if (n === pick) i.spot = [x + w * 0.24, y + h * 0.18]; });
          const [x, y] = i.spot, [hx, hy] = ui.glide([[0, W * 0.6, H * 1.15], [at - 0.35, x + u * 0.05, y + u * 0.06], [at, x, y], [seconds, x + u * 0.02, y + u * 0.03]], t, 0.7); ui.tap(g, x, y, u * 0.16, t - at, { color: '#ffffff' }); ui.hand(g, hx, hy, u * 0.13, { down: ui.press(t, at) });
        }, ...more };
    },

    // One thing in the middle and everything it works with around it, on lines, slowly turning
    around({ name = 'around', seconds = 3.8, middle, things, tag, say, ...more }) {
      return { name, seconds, ground: { ...dotted, waves: [{ x: 0.5, y: say ? 0.56 : 0.5, at: 0 }] }, lens: lens({ from: 1.35, leave: 0.3, away: 0.22 }), cues: { pop: things.map((_, n) => 0.02 + n * 0.07) },
        words: say ? [line({ flow: say, at: -0.05, every: 0.14, size: 0.08, y: 0.115, tall: { y: 0.15, size: 0.1 }, square: { size: 0.064 } })] : [],
        over(g, i) {
          const { t, W, H, unit: u } = i, x = W / 2, y = H * (say ? 0.56 : 0.5), places = ui.orbit(things.length, t, { x, y, rx: i.tall ? W * 0.34 : Math.min(W * 0.36, H * 0.62), ry: i.tall ? H * 0.25 : H * (say ? 0.31 : 0.36), at: 0, each: 0.07, speed: 0.16 });
          places.forEach((o, n) => ui.wire(g, [x, y], [o.x, o.y], clamp((t - 0.1 - n * 0.07) / 0.5), { color: ui.fade(L.ink, 0.22), width: u * 0.0018, bend: n % 2 ? 0.14 : -0.14 }));
          const one = (o, n) => { const p = things[n]; if (typeof p === 'string' && !i.images[p]) ui.chip(g, o.x, o.y, u * (i.square ? 0.031 : 0.038), p, { s: o.s, a: o.a, glow: L.glow, strength: 0.32, color: L.card, ink: L.cardInk }); else put(g, i, p, o.x, o.y, u * 0.12, { s: o.s, a: o.a, glow: L.glow, r: u * 0.02 }); };
          places.forEach((o, n) => !o.front && one(o, n)); const b = ui.pop(t, -0.12, 0.8), glow = g.createRadialGradient(x, y, 0, x, y, u * 0.27); glow.addColorStop(0, ui.fade(L.glow, 0.42)); glow.addColorStop(1, ui.fade(L.glow, 0)); g.fillStyle = glow; g.fillRect(x - u * 0.3, y - u * 0.3, u * 0.6, u * 0.6); put(g, i, middle, x, y + Math.sin(t * 2.2) * u * 0.006, u * 0.27, { s: b, glow: L.glow }); places.forEach((o, n) => o.front && one(o, n));
          if (tag) { const [hx, hy] = ui.glide([[0, W * 1.02, H * 1.02], [1.5, x + u * 0.12, y + u * 0.2], [seconds, x + u * 0.07, y + u * 0.17]], t, 1); ui.cursor(g, hx, hy, u * 0.042, { label: tag, color: L.accent }); }
        }, ...more };
    },

    // Several screens rise at different speeds, each with somebody at work in it
    crowd({ name = 'crowd', seconds = 3.4, pictures, names = [], say, ...more }) {
      const spots = [[0.33, 0.6, 0.62], [0.74, 0.5, 0.5], [0.6, 0.82, 0.56], [0.2, 0.86, 0.4]], tallSpots = [[0.42, 0.42, 0.72], [0.66, 0.6, 0.66], [0.36, 0.77, 0.7], [0.72, 0.88, 0.5]], colours = [L.accent, L.ink, '#17a7c4', '#d9517b'];
      return { name, seconds, ground: field, lens: lens({ from: 1.1 }), cues: { pop: pictures.map((_, n) => 0.05 + n * 0.12) },
        words: say ? [line({ flow: say, at: -0.05, every: 0.14, size: 0.08, y: 0.13, tall: { y: 0.15, size: 0.095 } })] : [],
        over(g, i) { const { t, k, W, H, unit: u } = i, list = i.tall ? tallSpots : spots, at = pictures.slice(0, 4).map((p, n) => { const e = ease.out((t + 0.22 - n * 0.12) / 0.95, 5), [x, y, w] = list[n], img = get(i, p), size = Math.min(w * (i.tall ? W : H * 1.5), (H * 0.68 * img.width) / img.height); return [W * x, H * (y + (1 - e) * 0.9 - 0.05 * k * (n + 1)), size, (size * img.height) / img.width, p]; }); at.forEach(([x, y, w, , p]) => ui.picture(g, get(i, p), x, y, w, { r: u * 0.018, glow: L.glow })); at.forEach(([x, y, w, h], n) => { if (!names[n]) return; const f = ui.glide([[0, x + w * 0.5, y + h * 0.7], [0.9 + n * 0.15, x + w * 0.12, y + h * 0.1], [1.9 + n * 0.2, x - w * 0.18, y - h * 0.12], [seconds + 0.4, x + w * 0.2, y - h * 0.02]], t, 0.7); ui.cursor(g, f[0], f[1], u * 0.036, { label: names[n], color: colours[n], a: clamp((t - 0.3 - n * 0.1) * 5) }); }); }, ...more };
    },

    // A real picture fills the frame; lines cross it and rows of text lie on it like glass
    glass({ name = 'glass', seconds = 3, picture, rows, veil = 0.42, shade, y = 0.5, size = 0.062, ...more }) {
      const { image, look } = typeof picture === 'string' ? { image: picture } : picture, step = 0.62, gap = size * 2.3, wide = 1920 / 1080;
      return { name, seconds, ground: { image, look, shade, veil: typeof veil === 'string' ? veil : `rgba(10,11,18,${veil})`, from: 1.16, to: 1.04 }, lens: lens({ from: 1.06, leave: 0.05 }), cues: { pop: rows.map((_, n) => n * step) },
        words: rows.map((r, n) => { const off = (n - (rows.length - 1) / 2) * gap; return { flow: r, at: 0 + n * step, every: 0.1, size, color: '#ffffff', accent: L.accent, y: y + off, tall: { y: 0.5 + off / wide } }; }),
        over(g, i) { const { t, W, H, unit: u } = i; rows.forEach((_, n) => { const q = (t + 0.12 - n * step) / 0.55; if (q <= 0) return; const w = W * (i.tall ? 0.8 : H >= W ? 0.72 : 0.4), h = u * size * 1.95, b = [W / 2 - w / 2, H * (i.tall ? 0.5 : y) + (n - (rows.length - 1) / 2) * gap * u - h / 2, w, h]; g.fillStyle = `rgba(255,255,255,${0.17 * ease.out(q)})`; g.fillRect(b[0] + (w / 2) * (1 - ease.out(q, 4)), b[1], w * ease.out(q, 4), h); ui.handles(g, b, { kind: 'cross', q, color: '#ffffff', W, H, size: u * 0.008 }); ui.handles(g, b, { kind: 'corners', q, color: '#ffffff', size: u * 0.008 }); }); }, ...more };
    },

    // The end: the sign lands, the name comes out of it, and the ground answers
    sign({ name = 'sign', seconds = 3.8, middle, title, address, size = 0.17, ...more }) {
      const land = -0.02;
      return { name, seconds, ground: { ...dotted, waves: [{ x: 0.5, y: 0.35, at: land + 0.12 }] }, lens: { from: 1.25, takes: 1.1, drift: 0.04, leave: 0 }, cues: { land: [land + 0.1] },
        words: [line({ flow: title, at: land + 0.3, every: 0.12, size, y: 0.65, room: 0.84, tall: { y: 0.55, size: size * 1.05 } }), ...(address ? [line({ flow: address, at: land + 0.75, size: 0.042, y: 0.8, tall: { y: 0.625, size: 0.05 } })] : [])],
        over(g, i) { const { t, W, H, unit: u } = i, y = H * (i.tall ? 0.37 : 0.35), drop = ui.pop(t, land - 0.1, 0.85); if (middle) put(g, i, middle, W / 2, y + (drop - 1) * u * 0.12, u * 0.3, { s: clamp(drop, 0, 1.3), glow: L.glow, r: u * 0.06 }); }, ...more };
    },
  };
}
