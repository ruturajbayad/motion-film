// PHOTOS: your own pictures as a moving story. The camera drifts over every photo; each change continues that movement.
// To use yours: put the files next to this one and name them below, for example  images: { one: 'beach.jpg', two: 'table.jpg' }.
// A name without a file gets a drawn landscape, so the film runs before you have chosen. Only use pictures you may use.
const images = {};

// drawn stand-ins (a place, a time of day)
const MOODS = { one: ['#fbd3a4', '#f08a6b', '#7b3f61', 3], two: ['#cfe8f5', '#7fb3cf', '#1f4e6b', 11], three: ['#f7e6b5', '#c7b255', '#4f6b3a', 23], four: ['#f3c6d3', '#a86a9a', '#3a2350', 37], five: ['#f0b9c9', '#6a5aa8', '#1d1a45', 52], six: ['#dfe9d8', '#8fb39a', '#24463f', 71] }, made = new Map();
const picture = (name, given) => { if (given[name]) return given[name]; if (made.has(name)) return made.get(name); const [sky, mid, dark, seed] = MOODS[name] ?? MOODS.one, c = document.createElement('canvas'), W = (c.width = 1920), H = (c.height = 1280), g = c.getContext('2d', { willReadFrequently: true }), at = (n) => { const v = Math.sin(n * 12.9 + seed) * 43758.5; return v - Math.floor(v); }, blend = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, blend(sky, mid, 0.55)); s.addColorStop(0.6, sky); g.fillStyle = s; g.fillRect(0, 0, W, H); const x = W * (0.25 + 0.5 * at(1)), y = H * (0.3 + 0.12 * at(2)), glow = g.createRadialGradient(x, y, 60, x, y, 620); glow.addColorStop(0, 'rgba(255,250,230,.95)'); glow.addColorStop(0.14, 'rgba(255,244,214,.45)'); glow.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H); g.fillStyle = '#fffaea'; g.beginPath(); g.arc(x, y, 74, 0, 7); g.fill();
  for (let l = 0; l < 6; l++) { const base = H * (0.52 + l * 0.085), k = l / 5, up = 150 - l * 14; const f = g.createLinearGradient(0, base - up, 0, base + 220); f.addColorStop(0, blend(blend(sky, mid, 0.5 + k * 0.5), dark, k * 0.85)); f.addColorStop(1, blend(blend(sky, mid, 0.25 + k * 0.6), dark, k * 0.75)); g.fillStyle = f; g.beginPath(); g.moveTo(0, H); const p = [at(l + 5) * 6, at(l + 15) * 6, at(l + 25) * 6]; for (let i = 0; i <= W; i += 6) g.lineTo(i, base - up * (0.5 * Math.sin(i * 0.0021 * (1 + l * 0.12) + p[0]) + 0.3 * Math.sin(i * 0.0052 + p[1]) + 0.1 * Math.sin(i * 0.017 + p[2]))); g.lineTo(W, H); g.fill(); }
  made.set(name, c); return c; };
const full = (name, move) => (g, i) => { const m = move(i.t); i.kit.photo(g, picture(name, i.images), 0, 0, i.W, i.H, m); if (m.dim) { const s = g.createLinearGradient(0, i.H * 0.45, 0, i.H); s.addColorStop(0, 'rgba(10,8,20,0)'); s.addColorStop(1, `rgba(10,8,20,${m.dim})`); g.fillStyle = s; g.fillRect(0, 0, i.W, i.H); } };

export default {
  title: 'Photos', size: [1920, 1080], fps: 60, bpm: 84, images, paper: '#f4efe6',
  shots: [
    { name: 'open', seconds: 3.4, over: full('one', (t) => ({ zoom: 1.22 - 0.035 * t, panY: 0.2, dim: 0.5 })), words: [{ say: 'That one summer', at: 0.7, y: 0.8, size: 0.16, enter: 'focus', takes: 0.8 }] },
    { name: 'coast', seconds: 2.6, enter: { how: 'push', takes: 0.9 }, over: full('two', (t) => ({ zoom: 1.16, panX: -0.7 + 0.32 * t })) },
    { name: 'three', seconds: 3.4, paper: '#f4efe6', enter: { how: 'cover', takes: 0.9, from: 'bottom' }, over(g, { t, W, H, images, kit, ease, tall }) { const m = Math.min(W, H) * 0.05, n = 3, w = tall ? W - 2 * m : (W - (n + 1) * m) / n, h = tall ? (H - (n + 1) * m) / n : H - 2 * m; ['three', 'four', 'six'].forEach((p, i) => { const e = ease.out((t - 0.25 - i * 0.13) / 1.1), x = tall ? m : m + i * (w + m), y = (tall ? m + i * (h + m) : m) + (1 - e) * H * 0.55; kit.photo(g, picture(p, images), x, y, w, h, { r: m * 0.5, zoom: 1.25 - 0.05 * t, panX: (i - 1) * 0.5 + 0.1 * t }); }); } },
    { name: 'dusk', seconds: 2.4, enter: { how: 'zoom', takes: 0.9 }, over: full('five', (t) => ({ zoom: 1.1 + 0.05 * t, dim: 0.35 })) },
    { name: 'close', seconds: 3.6, enter: { how: 'fade', takes: 1.1 }, over: full('six', (t) => ({ zoom: 1.12 + 0.012 * t, dim: 0.75 })), words: [{ say: 'Let\u2019s go back.', at: 0.9, y: 0.76, size: 0.19, enter: 'focus', takes: 0.9, stay: true }] },
  ],
};
