// Living sentences. Words arrive one after another, take their colour from left to right, and push the others aside to
// make room, so a line is never just a caption that fades in. A gap can open between two words for a picture.
//
//   words: [{ flow: 'Tap your Mac.', at: 0.1, every: 0.25 }]
//   words: [{ flow: ['Tap', 'your', { gap: 0.2, at: 1.2 }, { say: 'Mac.', at: 0.8 }] }]     '|' starts a new line
//   { say: 'Tap', at: 0, until: 1.4 }   a word or a gap that leaves again: the others close up
//   words: [{ flow: 'Search all your notes', enter: 'type' }]                               typed, with a caret
//
// over(g, i) and top(g, i) can ask where everything is right now: i.lines[0](t) gives box, words, gaps and caret.
import { clamp, mix, ease, FONTS } from './type.js';

const SPACE = 0.27;                                                        // between words, as a share of the type size
export const chance = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// when each letter of a typed line appears: a person does not type like a clock
export const typing = (say, at = 0, per = 0.055) => { let t = at; return [...say].map((c, i) => (t += per * (0.55 + 0.9 * chance(i + say.length)) * (c === ' ' ? 1.5 : 1)) - per * 0.5); };

export function flow(g, W, H, spec, shotLength, after = 0) {
  const o = { at: 0.1, every: 0.16, x: 0.5, y: 0.5, size: 0.1, font: 'sans', color: '#0b0b0f', accent: '#3b74f0', align: 'center', room: 0.86, leading: 1.14, enter: 'rise', per: 0.055, ...spec };
  const unit = Math.min(W, H), face = (font) => FONTS[font] ?? [font, 0];
  const use = (font, px, c = g) => { const [name, track] = face(font); c.font = `${font === 'sans' ? 600 : font === 'wide' ? 900 : 400} ${px}px "${name}"`; c.letterSpacing = `${track * px}px`; c.fontKerning = 'normal'; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; };
  const wide = (say, font, px) => { use(font, px); return g.measureText(say).width - face(font)[1] * px; };

  // --- one list of pieces: words, gaps and line ends, each with its own moment ---
  let next = o.at; const pieces = [];
  for (const entry of Array.isArray(o.flow) ? o.flow : [o.flow]) {
    const e = typeof entry === 'string' ? { say: entry } : entry;
    if (e.at !== undefined) next = e.at;
    if (e.gap) { pieces.push({ ...e, at: e.at ?? next }); continue; }
    for (const word of e.say.split(/\s+/).filter(Boolean)) { if (word === '|') { pieces.push({ end: true }); continue; } pieces.push({ ...e, say: word, at: next, font: e.font ?? o.font }); next += e.every ?? o.every; }
  }
  const words = pieces.filter((p) => p.say), stays = words.filter((w) => !w.until), say = (stays.length ? stays : words).map((w) => w.say).join(' ');

  // --- lines: as asked, or divided evenly when the frame is too narrow ---
  let px = o.size * unit; const asked = px, room = o.room * W, size = (p) => (p.gap ? p.gap * unit : wide(p.say, p.font, px));
  // the widest the line ever gets: words that have left make room for the ones that replace them
  const length = (list) => { const at = (t) => list.filter((p) => p.at <= t && !(p.until <= t)).reduce((n, p, i) => n + size(p) + (i ? SPACE * px : 0), 0); return Math.max(0, ...list.map((p) => at(p.at))); };
  const divide = () => {
    const lines = [[]]; for (const p of pieces) p.end ? lines.push([]) : lines.at(-1).push(p);
    return lines.flatMap((line) => {
      const parts = Math.ceil(length(line) / room); if (parts < 2) return [line];
      for (let n = parts; n <= line.length; n++) { const target = length(line) / n, out = [[]]; for (const p of line) { const now = out.at(-1), left = n - out.length; if (now.length && left && length([...now, p]) > target + size(p) * 0.5) out.push([p]); else now.push(p); } if (out.every((q) => length(q) <= room)) return out; }
      return line.map((p) => [p]);
    });
  };
  let lines = divide(); const widest = Math.max(...lines.map(length)); if (widest > room) { px *= room / widest; lines = divide(); }
  use(o.font, px); const cap = g.measureText('H').actualBoundingBoxAscent, deep = g.measureText('gp').actualBoundingBoxDescent, step = px * o.leading;
  const base = (n) => o.y * H + cap / 2 + (n - (lines.length - 1) / 2) * step;

  // --- typed letters, if that is how the line arrives ---
  const typed = o.enter === 'type', moments = typed ? typing(say, o.at, o.per) : []; if (typed) { let n = 0; for (const w of words) { w.first = n; w.at = moments[n]; n += w.say.length + 1; } }
  const shownPart = (w, t) => { const n = moments.slice(w.first, w.first + w.say.length).filter((m) => m <= t).length; return w.say.slice(0, n); };

  // --- where everything is at a moment ---
  const now = (t) => {
    const out = { words: [], gaps: [], px, cap, caret: null }; let l = Infinity, r = -Infinity, last = 0;
    lines.forEach((line, n) => {
      let total = 0; const spots = line.map((p, i) => {
        const full = p.gap ? size(p) : typed ? wide(shownPart(p, t), p.font, px) : size(p);
        const open = typed && !p.gap ? (shownPart(p, t) ? 1 : 0) : (i || p.gap ? ease.out((t - p.at + 0.04) / (p.gap ? 0.6 : 0.42), 4) : 1) * (p.until ? 1 - ease.both((t - p.until) / 0.45) : 1);
        const before = (i && total > 0 ? SPACE * px * (p.gap ? 1 : 1) : 0) * open, spot = { p, x: total + before, w: full, open }; total += before + full * open; return spot;
      });
      const start = o.x * W - (o.align === 'center' ? total / 2 : o.align === 'right' ? total : 0), y = base(n);
      for (const s of spots) { const at = { x: start + s.x, y, w: s.w * (s.p.gap ? s.open : 1), open: s.open, mid: [start + s.x + (s.w * s.open) / 2, y - cap / 2] }; if (s.p.gap) out.gaps.push(at); else { out.words.push({ ...at, say: s.p.say, piece: s.p }); if (t >= s.p.at) last = n; } }
      if (total > 0) { l = Math.min(l, start); r = Math.max(r, start + total); if (typed && n === last) out.caret = [start + total + px * 0.05, y - cap / 2]; }
    });
    if (typed && !out.caret) out.caret = [o.x * W, base(0) - cap / 2];
    const top = base(0) - cap, bottom = base(last); out.box = l < r ? [l, top, r - l, bottom - top] : [o.x * W, top, 0, cap]; return out;
  };

  const settled = now(1e6), readable = (typed ? moments.at(-1) : Math.max(...words.map((w) => w.at)) + 0.28), until = o.until ?? shotLength;
  const facts = { say, from: o.at, readable, until, arrivals: typed ? moments : words.map((w) => w.at), typed, box: [settled.box[0], base(0) - cap, settled.box[2], base(lines.length - 1) - base(0) + cap], ink: [settled.box[0], base(0) - cap, settled.box[2], base(lines.length - 1) - base(0) + cap + deep], spots: settled.words.filter((w) => w.open > 0.5).map((w) => [w.x, w.y - cap, w.w, cap]), shrunk: +(px / asked).toFixed(2), px };

  return { facts, now, behind: !!o.behind, tint: () => o.color, draw(g, t) {
    if (t > until + (o.until ? 0 : after)) return; const place = now(t);   // it stays while the next shot comes in g.save();
    for (const w of place.words) {
      const p = w.piece, q = (t - p.at) / (o.takes ?? 0.5); if (q <= 0) continue;
      const come = typed ? 1 : ease.out(q, 4), ink = p.color ?? o.color, first = p.accent ?? o.accent, text = typed ? shownPart(p, t) : p.say; if (!text) continue;
      // the colour runs through the word from left to right
      const run = typed ? 2 : mix(-0.35, 1.5, clamp((t - p.at - 0.06) / 0.62)); let fill = ink;
      if (run < 1.45) { const c = g.createLinearGradient(w.x + (run - 0.35) * w.w, 0, w.x + (run + 0.35) * w.w, 0); c.addColorStop(0, ink); c.addColorStop(1, first); fill = c; }
      const gone = p.until ? ease.in((t - p.until) / 0.2, 2) : 0; if (gone >= 1) continue; g.save(); g.globalAlpha = (typed ? 1 : clamp(q * 3.2)) * (1 - gone); const soft = typed ? 0 : (1 - ease.out(q, 3)) * px * 0.13; if (soft > 0.4) g.filter = `blur(${soft.toFixed(1)}px)`;
      const change = p.swap?.findLast((s) => t >= s.at && t < (s.until ?? Infinity)), font = change?.font ?? p.font; let x = w.x, size_ = px;
      if (change) { size_ = px * (change.size ?? 1.12); x += (w.w - wide(change.say ?? text, font, size_)) / 2; fill = change.color ?? first; }
      use(font, size_, g); g.fillStyle = fill; g.fillText(change?.say ?? text, x, w.y + ((1 - come) * 0.42 - gone * 0.35) * px); g.restore();
    }
    if (typed && o.caret !== false && t < (o.caretUntil ?? Infinity)) { const [x, y] = place.caret, still = moments.some((m) => Math.abs(m - t) < 0.22), on = still || t < o.at || (t * 1.6) % 1 < 0.6; if (on) { const h = px * 1.12, c = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); c.addColorStop(0, o.accent); c.addColorStop(1, o.color); g.fillStyle = c; g.fillRect(x, y - h / 2, px * 0.055, h); } }
    g.restore();
  } };
}
