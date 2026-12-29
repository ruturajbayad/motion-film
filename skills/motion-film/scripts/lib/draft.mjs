// Puts a visited product (site.json) and a measured reference (study.json) together into a first film.
// The product gives every picture, word and colour. The reference gives only numbers: length, rhythm, how often it
// melts instead of cuts, how light it is, how the sound grows. The result is an ordinary film.js and score.js, meant
// to be read and rewritten.
import fs from 'node:fs';
import path from 'node:path';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), r2 = (v) => Math.round(v * 100) / 100;
// --- colour ---
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const blend = (a, b, k) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k));
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [p, q] = [lum(a), lum(b)].sort((x, y) => y - x); return (p + 0.05) / (q + 0.05); };
const vivid = (h) => (Math.max(...rgb(h)) - Math.min(...rgb(h))) / 255;
const apart = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));

// --- words: the page's own, broken where a person would breathe ---
// Every sentence starts a new line. A long one is divided so that its lines are about equally long, best after a comma
const lines = (say, most) => say.split(/(?<=[.!?])\s+/).flatMap((phrase) => {
  const w = phrase.split(' '), known = new Map();
  const best = (from) => {
    if (from === w.length) return { cost: 0, out: [] }; if (known.has(from)) return known.get(from); let top = { cost: Infinity, out: [] };
    for (let to = from + 1; to <= w.length; to++) { const line = w.slice(from, to).join(' '); if (line.length > most && to > from + 1) break; const next = best(to), cost = next.cost + 40 + (most - line.length) ** 2 * 0.6 - (/[,:;]$/.test(line) ? 45 : 0) + (to === w.length && line.length < 5 && from ? 200 : 0); if (cost < top.cost) top = { cost, out: [line, ...next.out] }; }
    known.set(from, top); return top;
  };
  return best(0).out;
});
const count = (s) => s.split(/\s+/).length;
const cut = (s, most) => { const first = s.split(/(?<=[.!?])\s+/)[0]; return first.length <= most ? first : first.split(/\s+[–—|·]\s+|:\s+/)[0]; };

// --- casting: which part of the page plays in which scene ---
// A page gives headings, pictures and short labels. A film needs events. So every part is given the kind of scene in which
// something can happen with what it has, and no kind comes twice in a row.
const short = (say, most) => { const s = cut(say.replace(/\s+/g, ' ').trim(), most).replace(/[,:;–—-]$/, ''); return s.length <= most ? s : null; };
const chunks = (say, most) => lines(say, most).map((l) => l.trim()).filter(Boolean);

export function plan(site, study, wanted) {
  // how lively: from the number of changes a second and how much moves, 0 calm to 1 fast
  const changes = study ? study.cuts + study.smooth_changes.length : 0, rate = study ? changes / study.seconds : 0.35, motion = study?.motion ?? 1;
  const energy = r2(clamp(0.6 * clamp((Math.log2(rate + 0.05) - Math.log2(0.15)) / (Math.log2(1) - Math.log2(0.15))) + 0.4 * clamp((motion - 0.35) / 1.6)));
  const melts = !study ? 0 : changes ? study.smooth_changes.length / changes : 1, lightPage = site.colors.page.find((c) => lum(c) > 0.6), dark = (lum(site.colors.ground) < 0.12 && site.parts.filter((p) => /^#/.test(p.ground ?? '') && lum(p.ground) > 0.5).length * 2 <= site.parts.length) || (study?.light ?? 1) < 0.3;   // a dark product stays dark, whatever the reference does
  const heard = study?.sound?.bpm, bpm = heard ? (heard > 130 && energy < 0.45 ? Math.round(heard / 2) : heard) : Math.round(92 + 30 * energy), half = 30 / bpm;   // a quiet film counted at 160 is really felt at 80
  const total = clamp(wanted ?? study?.seconds ?? 24, 8, 45), each = 3.7 - 1 * energy, name = site.name;

  const calls = /^(ready|get|download|try|explore|see|sign|join|start|discover|learn|meet|introducing|welcome)\b|\?$/i;   // these ask for a click; they say nothing about the product
  const usable = site.parts.filter((p) => !/\?$/.test(p.heading) && p.heading.toLowerCase() !== name.toLowerCase() && short(p.heading, 46)), telling = usable.filter((p) => !calls.test(p.heading)), parts = telling.length >= 6 ? telling : usable.filter((p) => telling.includes(p) || p.look), shown = parts.filter((p) => p.look), labels = (site.labels ?? []).filter((l) => l.length <= 24 && !/[?]$/.test(l));
  const photos = Object.entries(site.images).filter(([k, v]) => /^picture/.test(k) && v.size?.[0] >= 1100 && v.size[0] / v.size[1] > 1.2 && (v.detail ?? 0) > 0.3).map(([k]) => k), views = site.parts.filter((p) => p.look).map((p) => ({ image: p.image, look: p.look }));
  const has = { icon: !!site.images.icon, page: !!site.images.page };

  // the first scene: the headline around the sign if it is short enough to be cut in two, otherwise "Meet …"
  const head = site.headline ?? '', sentences = head.split(/(?<=[.!?])\s+/), w = sentences[0].split(' '), opener = sentences[0].length <= 24 && w.length > 1 ? [w.slice(0, Math.ceil(w.length / 2)).join(' '), w.slice(Math.ceil(w.length / 2)).join(' ')] : ['Meet', name];
  const second = sentences[1] && sentences[1].length <= 24 && opener[0] !== 'Meet' && sentences[1].split(' ').length > 1 ? sentences[1].split(' ') : null;
  const shots = [{ kind: 'hello', say: opener, ...(second ? { turn: [second.slice(0, Math.ceil(second.length / 2)).join(' '), second.slice(Math.ceil(second.length / 2)).join(' ')] } : {}), least: second ? 3.6 : 3 }];
  const promise = opener[0] === 'Meet' ? short(head, 54) : null, middle = [];
  if (promise) middle.push({ kind: 'marked', say: promise, least: 1.2 + 0.17 * count(promise), rank: 0 });

  // the middle. Every scene names the parts it uses up
  const left = [...parts], take = (p) => { left.splice(left.indexOf(p), 1); return p; }, plain = (n) => left.filter((p) => !p.look && short(p.heading, n));
  if (has.page) middle.push({ kind: 'pulled', page: true, say: null, least: 2.5, rank: 1 });
  const owner = left.find((p) => p.heading === site.labels_from); if (labels.length >= 4) middle.push({ kind: 'around', things: labels.slice(0, 7), say: owner ? short(take(owner).heading, 46) : null, least: 3, rank: 2 });
  if (views.length >= 3) middle.push({ kind: 'crowd', views: views.slice(-3), least: 2.6, rank: 5 });
  if (photos.length && parts.length > 2) { const p = left.filter((q) => count(q.heading) >= 3).at(-1); if (p) middle.push({ kind: 'glass', picture: photos[0], rows: chunks(short(take(p).heading, 46), 24).slice(0, 3), least: 2.6, rank: 4 }); }
  { const p = plain(30)[0] ?? left.filter((q) => short(q.heading, 26))[0]; if (p) middle.push({ kind: 'typed', say: short(take(p).heading, 30), least: 3.2, rank: 3 }); }
  let turn = 0; for (const p of [...left].filter((q) => q.look)) { const kind = turn++ % 2 ? 'pulled' : 'split'; middle.push({ kind, part: p, say: short(p.heading, kind === 'split' ? 40 : 46), least: 2.3 + 0.12 * count(p.heading), rank: 2.5 + turn }); }
  for (const p of left.filter((q) => !q.look).slice(0, 2)) middle.push({ kind: 'marked', say: short(p.heading, 46), least: 1.2 + 0.17 * count(p.heading), rank: 9 });

  // as many as the length allows, the best first; then in an order where neighbours differ
  const room = total - shots[0].least - 3.2; let used = 0; const chosen = []; for (const s of middle.sort((a, b) => a.rank - b.rank)) { const need = Math.max(s.least, each); if (used + need > room + 0.6 && chosen.length) continue; used += need; chosen.push(s); }
  const queue = [...chosen]; while (queue.length) { const last = shots.at(-1).kind, n = queue.findIndex((s) => s.kind !== last); shots.push(...queue.splice(Math.max(0, n), 1)); }
  shots.push({ kind: 'sign', say: name, least: 3.2 });

  // the rhythm of the reference, softened, never shorter than reading needs, and every cut on the beat
  const marks = study?.shots.map((s) => s.seconds) ?? [1], mid = [...marks].sort((a, b) => a - b)[marks.length >> 1];
  shots.forEach((s, i) => { s.weight = s.least * clamp(marks[Math.min(marks.length - 1, Math.floor(((i + 0.5) / shots.length) * marks.length))] / mid, 0.5, 2) ** 0.4; });
  const spare = total - shots.reduce((n, s) => n + s.least, 0), sum = shots.reduce((n, s) => n + s.weight, 0);
  shots.forEach((s) => { const long = Math.min(s.least + 1.4, s.least + Math.max(0, spare) * (s.weight / sum)); s.seconds = Math.round(Math.max(Math.ceil(s.least / half - 0.2), Math.round(long / half)) * half * 1000) / 1000; });
  // a reference that melts from scene to scene does so here too; the scenes themselves already move into each cut
  if (melts > 0.4) shots.forEach((s, i) => { if (i) s.enter = { how: melts > 0.8 && energy < 0.35 ? 'fade' : 'blur', takes: r2(Math.min(0.9 - 0.4 * energy, s.seconds * 0.25)) }; });

  // colours: two moods of the product's own light, and one of the opposite
  const own = [...site.colors.accents, site.colors.theme].filter((c) => /^#[0-9a-f]{6}$/i.test(c) && vivid(c) > 0.25), accents = own.filter((c, i) => own.slice(0, i).every((o) => apart(o, c) > 90)).slice(0, 3); if (!accents.length) accents.push(vivid(site.colors.ink) > 0.2 ? site.colors.ink : '#5b6b8c');
  const soft = lum(site.colors.ground) > 0.6 ? site.colors.ground : lightPage ?? '#f6f5f7', deeper = hex(rgb(soft).map((v) => (v / 255) ** 2.4 * 255)), inkDark = lum(site.colors.ink) < 0.1 ? site.colors.ink : '#111116', strong = (c, on, need) => { let q = c; for (let n = 0; n < 12 && contrast(q, on) < need; n++) q = blend(q, lum(on) > 0.4 ? '#000000' : '#ffffff', 0.12); return q; };
  const [r, g_, b] = rgb(accents[0]), warm = r > b * 1.15 && g_ > b * 1.15, night = warm ? '#5b6070' : accents[0];   // yellow, orange and lime cannot be darkened without turning to mud: then a plain grey
  // a coloured page gets a deeper shade of itself, a white one a breath of the accent. Mixing two colours would only make mud
  const light_ = (a, k, plain) => ({ top: plain ? blend('#ffffff', soft, 0.5) : blend('#ffffff', a, k * 0.2), bottom: plain && vivid(soft) > 0.05 ? deeper : blend('#ffffff', a, k), ink: inkDark, accent: strong(accents[0], soft, 2.9), dots: blend(inkDark, a, 0.25), card: '#ffffff', cardInk: inkDark }), dark_ = (k) => ({ top: blend('#0c0d13', night, k), bottom: '#08090d', ink: '#ffffff', accent: strong(accents[0], '#0c0d13', 5), dots: blend('#ffffff', night, 0.4), card: '#20222c', cardInk: '#ffffff', glow: warm ? '#7d8396' : accents[0] });
  const looks = dark ? { one: dark_(0.1), two: dark_(0.3), other: dark_(0.2) } : { one: light_(accents[0], 0.17, true), two: light_(accents[0], 0.3), other: dark_(0.16) };
  let n = 0, turned = false; shots.forEach((s, i) => { s.look = i === 0 || s.kind === 'sign' ? 'one' : (n++ % 2 ? 'one' : 'two'); if (!dark && !turned && s.kind === 'marked' && i > 1) { s.look = 'other'; turned = true; } });

  const arc = study?.sound?.loudness_arc_db ?? [-20, -18, -18, -17, -16, -15, -15, -18, -14, -16], top = Math.max(...arc);
  return { seconds: r2(shots.reduce((q, s) => q + s.seconds, 0)), energy, melts: r2(melts), dark, bpm, accent: accents[0], looks, arc: arc.map((v) => r2(clamp(1 + (v - top) / 26, 0.45))), shots };
}

const js = (v) => JSON.stringify(v).replace(/"([a-z_]\w*)":/gi, '$1: ').replace(/,(?=\S)/g, ', ');
const said = (o) => `{ ${Object.entries(o).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${k}: ${v?.raw ?? js(v)}`).join(', ')} }`;

export function draft(dir, site, p) {
  const images = {}, names = new Set(), file = (k) => { images[k] = 'site/' + site.images[k].file; return k; }, name = (kind) => { let q = kind; for (let n = 2; names.has(q); n++) q = `${kind}-${n}`; names.add(q); return q; };
  const icon = site.images.icon ? (file('icon'), { raw: 'sign' }) : null, see = (part) => ({ image: file(part.image), look: part.look }), font = site.fonts.serif ? 'serif' : 'sans', views = site.parts.filter((q) => q.look);
  const text = p.shots.map((s) => {
    const o = { name: (s.name = name(s.kind)), seconds: s.seconds }; if (s.enter) o.enter = s.enter; let kind = s.kind;
    if (kind === 'hello') Object.assign(o, { say: s.say, middle: icon, pictures: [...views.slice(0, 5).map(see), ...(site.images.page ? [{ image: file('page'), look: [0, 0, 1, 0.3] }] : [])], ...(s.turn ? { turn: { at: r2(s.seconds * 0.62), say: s.turn } } : {}), size: Math.min(0.13, r2(1.9 / (s.say.join(' ').length + 5))) });
    if (kind === 'marked') Object.assign(o, { say: s.say, size: s.say.length > 34 ? 0.095 : 0.115 });
    if (kind === 'typed') Object.assign(o, { say: s.say });
    if (kind === 'split') Object.assign(o, { say: s.say, picture: see(s.part) });
    if (kind === 'pulled') Object.assign(o, { say: s.say, picture: s.page ? { image: file('page'), look: [0, 0, 1, 0.31] } : see(s.part) });
    if (kind === 'around') Object.assign(o, { say: s.say, middle: icon ?? { raw: `'${file('page')}'` }, things: s.things });
    if (kind === 'crowd') Object.assign(o, { pictures: s.views.map(see) });
    if (kind === 'glass') Object.assign(o, { picture: file(s.picture), rows: s.rows, veil: 0.58 });
    if (kind === 'sign') Object.assign(o, { middle: icon, title: site.name, address: site.host, size: Math.min(0.17, r2(1.5 / site.name.length)) });
    return `    ${s.look}.${kind}(${said(o)})`;
  });
  const used = [...new Set(p.shots.map((s) => s.look))];
  fs.writeFileSync(path.join(dir, 'film.js'), `// ${site.name}: a first cut made from ${site.host}${p.like ? `, with the pace of ${p.like}` : ''}.
// Every picture, word and colour comes from the product's own page. Length, rhythm and light follow the reference.
//
// This is a first cut, not the film. It knows what the page says, not what the product does. Now direct it:
//   1. find the one gesture that only this product has, and give it two or three scenes of its own (references/direct.md)
//   2. replace every "split" and "pulled" with the thing actually happening
//   3. cut every line to the words somebody would say aloud
import { stage } from '/engine/scenes.js';

const FONT = '${font}';
${used.map((u) => `const ${u} = stage({ ...${js(p.looks[u])}, font: FONT });`).join('\n')}
${site.images.icon ? `
// the product's own sign, as large as asked, with (x, y) in its middle
const sign = (g, x, y, size, i) => { const { icon } = i.images, h = (size * icon.height) / icon.width; ${site.images.icon.square ? 'i.kit.card(g, x - size / 2, y - h / 2, size, h, { r: size * 0.22, depth: size * 0.2 }); i.kit.clip(g, x - size / 2, y - h / 2, size, h, size * 0.22, () => i.kit.place(g, icon, x - size / 2, y - h / 2, size, h));' : 'i.kit.place(g, icon, x - size / 2, y - h / 2, size, h);'} };
` : ''}
export default {
  title: ${JSON.stringify(site.name)}, size: [1920, 1080], fps: 60, bpm: ${p.bpm}, blur: 4,
  images: { ${Object.entries(images).map(([k, v]) => `${k}: '${v}'`).join(', ')} },
  shots: [
${text.join(',\n')},
  ],
};
`);
  fs.writeFileSync(path.join(dir, 'score.js'), score(site, p));
}

// --- sound: one of three small bands, in a key, with chords and a tune that depend on the product's name ---
function score(site, p) {
  let seed = [...site.host].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7); const pick = (list) => { seed = (seed * 48271 + 11) % 2147483647; return list[seed % list.length]; };
  const N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], key = pick([0, 2, 3, 5, 7, 9]), note = (m) => N[m % 12] + (Math.floor(m / 12) - 1);
  // chords as steps of the key, upper notes chosen so that each moves as little as it can
  const roads = p.dark ? [[9, 5, 0, 7], [9, 5, 2, 4], [9, 0, 5, 7]] : [[0, 9, 5, 7], [0, 5, 9, 7], [5, 0, 7, 9], [0, 4, 5, 7]], minor = new Set([2, 4, 9]); let before = [60, 64, 67].map((m) => m + (key > 6 ? key - 12 : key));
  const chords = pick(roads).map((step) => { const root = key + step, tones = [0, minor.has(step) ? 3 : 4, 7].map((n) => (root + n) % 12), up = before.map((m) => m), free = [...tones], next = up.map((m) => { const best = free.map((c) => { const d = (((c - m) % 12) + 18) % 12 - 6; return [Math.abs(d), m + d, c]; }).sort((a, b) => a[0] - b[0])[0]; free.splice(free.indexOf(best[2]), 1); return best[1]; }).sort((a, b) => a - b); before = next; let low = 36 + (root % 12); if (low > 43) low -= 12; return [note(low), ...next.map(note)]; });
  const tune = pick(['2.1. 0.1. 2..1 0...', '0.2. 1..2 0.1. 2...', '2..1 .0.1 2.2. 1...', '0..1 2... 1.0. 2...', '1.2. .2.1 0... 1...']);
  const band = p.energy < 0.3 ? 'calm' : p.energy < 0.65 ? 'tidy' : 'lively', name = p.shots.at(-1).name;
  const body = {
    calm: `    band.play('piano', low, t, { gain: 0.26 * e, soft: 1300, len: 5, room: 0.9 });
    top.forEach((n, j) => band.hold(j ? 'violin' : 'cello', n, t, stop + 0.4, { gain: (0.05 + 0.03 * Math.min(1, i / 3)) * e, soft: 1900, rise: 1, fall: 0.8, pan: (j - 1) * 0.35 }));
    if (i > 0) [...TUNE].forEach((c, n) => { const w = t + n * b * 0.5; if (n % 2 === 0 && c !== '.' && w < stop - 0.05) band.play('harp', higher(top[c]), w, { gain: 0.1 * e, soft: 3200, len: 2.4, room: 0.9, pan: 0.25 }); });`,
    tidy: `    band.play('bass', low, t, { gain: 0.32 * e, soft: 1500, len: 1.4 }); if (t + b * 2.5 < stop) band.play('bass', low, t + b * 2.5, { gain: 0.2 * e, soft: 1400, len: 0.8 });
    top.forEach((n, j) => band.hold(j ? 'violin' : 'cello', n, t, stop + 0.25, { gain: (0.045 + 0.02 * Math.min(1, i / 3)) * e, soft: 2200, rise: 0.5, fall: 0.4, pan: (j - 1) * 0.3 }));
    [...TUNE].forEach((c, n) => { const w = t + n * b * 0.5; if (w >= stop - 0.05 || n > 7) return; band.play('marimba', higher(top[(n * 2 + i) % 3]), w, { gain: (n % 4 ? 0.09 : 0.13) * e, soft: 3800, len: 0.8, pan: n % 2 ? 0.25 : -0.25, loose: 0.006 }); if (i > 0 && c !== '.') band.play('pizz', higher(top[c]), w, { gain: 0.14 * e, soft: 5000, len: 0.7, pan: 0.15 }); });`,
    lively: `    [0, 1.5, 2, 3.5].forEach((n, j) => { const w = t + n * b; if (w < stop - 0.05) band.play('bass', low, w, { gain: (j ? 0.26 : 0.36) * e, soft: 1900, len: 0.55 }); });
    top.forEach((n, j) => band.hold(j ? 'violin' : 'cello', n, t, stop + 0.15, { gain: (0.04 + 0.02 * Math.min(1, i / 2)) * e, soft: 2600, rise: 0.25, fall: 0.25, pan: (j - 1) * 0.3 }));
    [...TUNE].forEach((c, n) => { const w = t + n * b * 0.25; if (c !== '.' && w < stop - 0.05) band.play('pizz', higher(top[c]), w, { gain: 0.19 * e, soft: 5200, len: 0.6, pan: 0.2 }); });
    [1.5, 3.5].forEach((n) => { const w = t + n * b; if (w < stop - 0.05) top.slice(0, 2).forEach((q) => band.play('pizz', q, w, { gain: 0.07 * e, soft: 4200, len: 0.4, pan: -0.25 })); });`,
  }[band], drums = { calm: '', tidy: `\n  band.pattern('shaker', 'x.o.x.o.', FIRST, last, { gain: 0.05, soft: 8000, pan: 0.3 }).pattern('thud', 'X...x...', FIRST, last, { gain: 0.2, soft: 500, pick: 0 });`, lively: `\n  band.pattern('thud', 'X...X...', 0, last, { gain: 0.36, soft: 600, pick: 0 }).pattern('shaker', 'x.oxx.o.', FIRST, last, { gain: 0.07, soft: 8000, pan: 0.3 }).pattern('conga', '..x..x.o', FIRST, last, { gain: 0.15, soft: 5000, pan: -0.3 }).pattern('ghost', '....x..o', FIRST, last, { gain: 0.12, soft: 5000 });` }[band];
  return `// ${{ calm: 'Calm: piano in a large room, strings that grow, a few harp notes', tidy: 'Tidy: soft bass, marimba and plucked strings', lively: 'Lively: walking bass, plucked strings, marimba and hand drums' }[band]}. ${N[key]} major${p.dark ? ', leaning on its minor chords' : ''}, ${p.bpm} bpm.
// The chords and the tune are this film's own. ARC is how loud the reference was in each tenth, nothing else of its sound.
const CHORDS = ${js(chords)};
const TUNE = '${tune.replace(/ /g, '')}';   // which note of the chord, one character a step
const ARC = ${js(p.arc)};
const higher = (n) => n.replace(/\\d/, (d) => +d + 1);

export default (band, film) => {
  const b = band.beat(1), end = band.end, last = band.at('${name}'), FIRST = film.shots[1].from, arc = (t) => ARC[Math.min(9, Math.floor((t / end) * 10))]; band.room(${band === 'calm' ? '1.0, 0.75' : '0.6, 0.5'});
  for (let i = 0, t = 0; t < last - 0.2; i++, t += b * 4) { const [low, ...top] = CHORDS[i % 4], stop = Math.min(last, t + b * 4), e = arc(t);
${body} }${drums}
  // effects are rare and quiet: words and things that appear are silent, a press is a soft wooden tap, and the engine keeps only a few
  for (const c of film.cues) if (c.kind === 'click' || c.kind === 'tap') band.hit('log', c.t, { gain: 0.24, soft: 3200, pick: 0 });
  for (const s of film.shots.slice(1)) band.sweep(s.from + (s.enter?.takes ?? 0) * 0.5, { gain: 0.16, up: 0.26, down: 0.3, tone: 620 });
  // the name: one full chord, left to ring
  const [low, ...top] = CHORDS[${p.dark ? 0 : 'CHORDS.findIndex((c) => c[0].replace(/\\d/, \'\') === \'' + N[key] + '\')'}], n = last + ${r2((p.shots.at(-1).enter?.takes ?? 0) * 0.5 + 0.1)};
  band.chord('piano', [low, ...top], n, { gain: 0.24, soft: 2400, len: 4, room: 0.9 }).chord('harp', top.map(higher), n, { gain: 0.12, roll: 0.06, len: 3, room: 0.9 }).hit('thud', n, { gain: 0.3, soft: 420, pick: 0 });
  top.forEach((q, j) => band.hold(j ? 'violin' : 'cello', q, last, end - 0.15, { gain: 0.07, soft: 2200, rise: 0.4, fall: 1.2 }));
};
`;
}
