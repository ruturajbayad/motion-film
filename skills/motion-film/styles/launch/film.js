// Loaf: order bread tonight, fetch it warm in the morning. An invented bakery app.
// Every scene is one event: a sentence opens for a loaf, an hour is picked, an order is typed, a loaf rises, a till is skipped.
// The scenes that any product could use come from stage(). The one that only bread has, "rise", is drawn here by hand.
import { stage } from '/engine/scenes.js';

const INK = '#2a1608', RUST = '#c4511d';
const flour = stage({ top: '#fffdf8', bottom: '#f3e2c4', ink: INK, accent: RUST, dots: '#7a5530' }), dawn = stage({ top: '#fff4ea', bottom: '#f8c9a4', ink: INK, accent: RUST, dots: '#7a3a1a' }), oven = stage({ top: '#3a1a0c', bottom: '#160803', ink: '#fff3e2', accent: '#ffa552', dots: '#d9824a', card: '#4a2614' });

// a loaf, (x, y) its middle, size its width. up: 0 flat dough to 1 baked. brown: how long it has been in the oven
const blend = (a, b, k) => `rgb(${[1, 3, 5].map((n) => Math.round(parseInt(a.slice(n, n + 2), 16) * (1 - k) + parseInt(b.slice(n, n + 2), 16) * k)).join(',')})`;
const loaf = (g, x, y, size, i, up = 1, brown = 1) => {
  const w = size / 2, h = size * (0.2 + 0.17 * up), body = () => { g.beginPath(); g.moveTo(-w, h * 0.55); g.bezierCurveTo(-w * 1.06, -h * 0.5, -w * 0.62, -h, 0, -h); g.bezierCurveTo(w * 0.62, -h, w * 1.06, -h * 0.5, w, h * 0.55); g.quadraticCurveTo(w, h * 0.9, w * 0.86, h * 0.9); g.lineTo(-w * 0.86, h * 0.9); g.quadraticCurveTo(-w, h * 0.9, -w, h * 0.55); g.closePath(); };
  g.save(); g.translate(x, y); g.save(); g.shadowColor = 'rgba(70,30,5,.35)'; g.shadowBlur = size * 0.1; g.shadowOffsetY = size * 0.05; const c = g.createLinearGradient(0, -h, 0, h); c.addColorStop(0, blend('#f6e6c8', '#d98b3d', brown)); c.addColorStop(0.65, blend('#efdab4', '#b8641f', brown)); c.addColorStop(1, blend('#dcc297', '#8a4413', brown)); g.fillStyle = c; body(); g.fill(); g.restore();
  g.save(); body(); g.clip(); g.lineCap = 'round'; for (const k of [-0.52, 0, 0.52]) { for (const [color, wide, off] of [[blend('#e0c79c', '#8a4413', brown), 0.085, 0.012], [blend('#fff6e2', '#f7dba6', brown), 0.06, 0]]) { g.strokeStyle = color; g.lineWidth = size * wide * (0.35 + 0.65 * up); g.beginPath(); g.moveTo(k * w - w * 0.13, h * 0.12 + off * size); g.quadraticCurveTo(k * w - w * 0.02, -h * 0.4 + off * size, k * w + w * 0.2, -h * 0.72 + off * size); g.stroke(); } }
  g.fillStyle = 'rgba(255,255,255,.75)'; for (let n = 0; n < 34; n++) { const a = i.kit.chance(n + 2), b = i.kit.chance(n + 71); g.beginPath(); g.arc((a * 2 - 1) * w * 0.8, -h * (0.95 - b * 0.9), size * 0.0045 * (0.6 + i.kit.chance(n + 9)), 0, 7); g.fill(); } g.restore(); g.restore();
};

// the app, drawn once and used as a picture
const screen = (title, rows, button) => ({ size: [1200, 800], draw(g, w, h, i) { const { kit } = i; g.fillStyle = '#fffaf1'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6e6cb'; g.fillRect(0, 0, w * 0.4, h); loaf(g, w * 0.2, h * 0.5, w * 0.3, i); kit.write(g, title, w * 0.46, h * 0.19, 62, { color: INK }); rows.forEach(([a, b], n) => { const y = h * (0.29 + n * 0.145); kit.card(g, w * 0.46, y, w * 0.48, h * 0.115, { r: 22, shadow: 0.06, depth: 18 }); kit.write(g, a, w * 0.485, y + h * 0.073, 34, { color: INK }); kit.write(g, b, w * 0.915, y + h * 0.073, 34, { color: RUST, align: 'right' }); }); kit.card(g, w * 0.46, h * 0.78, w * 0.48, h * 0.125, { r: 26, color: RUST, shadow: 0 }); kit.write(g, button, w * 0.7, h * 0.86, 38, { color: '#fff', align: 'center' }); } });
const order = screen('Tomorrow', [['Rye, dark', '2'], ['Sourdough', '1'], ['Seeded roll', '4']], 'Bake it for me'), ready = screen('It is warm', [['Shelf', '12'], ['Until', '9:00'], ['Paid', 'yes']], 'On my way'), shop = screen('Mill Lane', [['Opens', '6:30'], ['Rye', 'today'], ['Buns', 'Fridays']], 'Choose');

// only bread does this: dough rises and browns while a clock runs
const rise = { name: 'rise', seconds: 3.5, ground: { top: '#3a1a0c', bottom: '#160803', dots: '#d9824a', strength: 0.5 }, lens: { from: 1.2, takes: 1, drift: -0.05, leave: 0.12 }, cues: { type: [0.3, 0.7, 1.1, 1.5, 1.9, 2.3], pop: [2.55] },
  words: [{ flow: 'Baked while you sleep.', at: -0.08, every: 0.17, size: 0.095, y: 0.17, color: '#fff3e2', accent: '#ffa552', tall: { y: 0.2, size: 0.125 } }],
  over(g, i) { const { t, W, H, unit: u, ease, kit } = i, up = ease.both((t - 0.2) / 2.3, 2), y = H * (i.tall ? 0.52 : 0.6), heat = g.createRadialGradient(W / 2, y + u * 0.1, 0, W / 2, y + u * 0.1, u * 0.62); heat.addColorStop(0, `rgba(255,140,50,${0.5 * up})`); heat.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = heat; g.fillRect(0, 0, W, H); loaf(g, W / 2, y, u * 0.62, i, up + 0.12 * kit.press(t, 2.5, 0.5), ease.both((t - 0.9) / 1.6, 2)); const min = Math.floor(kit.follow([[0, 240], [2.5, 385]], t)), done = kit.pop(t, 2.55, 0.6); kit.tally(g, `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`, W / 2, y + u * 0.29, u * 0.085, { font: 'sans', color: '#ffcf99' }); if (done > 0) kit.chip(g, W / 2 + u * 0.27, y - u * 0.15, u * 0.036, 'Done', { color: '#ffa552', ink: INK, s: done, strength: 0 }); } };

export default {
  size: [1920, 1080], fps: 60, bpm: 120, blur: 4, images: {},
  shots: [
    flour.hello({ seconds: 3.5, say: ['Fresh', 'bread.'], middle: loaf, size: 0.13, turn: { at: 2.15, say: ['No', 'queue.'] }, pictures: [order, (g, x, y, s, i) => loaf(g, x, y, s * 1.2, i), ready, shop, (g, x, y, s, i) => loaf(g, x, y, s, i, 0.6, 0.6), order] }),
    dawn.choose({ seconds: 3, say: 'When are you up?', options: ['6:30', '7:15', '8:00', 'Sunday'], pick: 1 }),
    flour.typed({ seconds: 4, say: 'Two rye, one sourdough' }),
    rise,
    dawn.pulled({ seconds: 3, say: 'Warm, paid, on the shelf.', picture: ready }),
    flour.marked({ seconds: 2.5, say: 'Sleep a little longer.', on: 2 }),
    flour.sign({ seconds: 3.5, middle: loaf, title: 'Loaf', address: 'bread, tomorrow' }),
  ],
};
