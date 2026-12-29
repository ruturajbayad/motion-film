// Visits a product's public page and brings back what a film needs: sharp pictures of the real thing, its name and
// words, its colours, and where its main button is. It only looks. It never signs in, clicks, or fills anything in.
import fs from 'node:fs';
import path from 'node:path';
import { browser, stop } from './tools.mjs';

const WIDE = { width: 1440, height: 900 }, PHONE = { width: 390, height: 844 };
const PAGE_SCREENS = 3;      // how much of a long page is kept as one tall picture, in screens
const MOST_PARTS = 8, MOST_PICTURES = 8;
const PHONE_NAME = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

export const address = (given) => {
  let url;
  try { url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(given) ? given : (/^(localhost|127\.)/.test(given) ? 'http://' : 'https://') + given); } catch { stop(`"${given}" is not a web address.`); }
  if (!/^https?:$/.test(url.protocol)) stop('Only http and https addresses can be visited.');
  return url;
};

async function arrive(context, url) {
  const page = await context.newPage();
  let reply;
  try { reply = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 45000 }); } catch (e) {
    // browsers word an error page without content in their own ways, so the server itself is asked
    const code = /NAME_NOT_RESOLVED|CONNECTION_REFUSED/.test(e.message) ? 0 : await context.request.get(url.href, { timeout: 15000 }).then((r) => r.status(), () => 0);
    stop(code >= 400 || /RESPONSE_CODE_FAILURE/.test(e.message) ? `${url.host} answered with an error${code >= 400 ? ` (${code})` : ''} and an empty page. Is the address right?` : /NAME_NOT_RESOLVED|CONNECTION_REFUSED/.test(e.message) ? `Nothing answers at ${url.host}. Is the address right?` : `${url.host} did not open: ${e.message.split('\n')[0]}`); }
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  if (reply && !reply.ok() && reply.status() !== 304) stop(`${url.host} answered with an error (${reply.status()}). If the page needs a login or keeps robots out, ask the person for screenshots instead.`);
  if (/^(just a moment|attention required|access denied|are you a robot)/i.test(await page.title())) stop(`${url.host} keeps automatic visitors out. Ask the person for screenshots instead.`);
  // walk down the page once, so that pictures which load late and parts which fade in are there
  await page.evaluate(async () => {
    const rest = (ms) => new Promise((go) => setTimeout(go, ms));
    for (let y = 0, n = 0; y < document.documentElement.scrollHeight && n < 40; y += innerHeight * 0.7, n++) { scrollTo({ top: y, behavior: 'instant' }); await rest(120); }
    scrollTo({ top: 0, behavior: 'instant' });
    await document.fonts.ready;
    await Promise.race([Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((go) => { i.onload = i.onerror = go; }))), rest(4000)]);
    await rest(500);
  });
  await tidy(page);
  return page;
}

// cookie bars and chat bubbles are taken out of the picture. Nothing is accepted on the person's behalf
const tidy = (page) => page.evaluate(() => {
  for (const e of document.querySelectorAll('body *')) {
    const s = getComputedStyle(e), b = e.getBoundingClientRect(), about = `${e.id} ${e.getAttribute('class') ?? ''} ${e.getAttribute('aria-label') ?? ''} ${e.getAttribute('title') ?? ''}`, floats = s.position === 'fixed' || s.position === 'sticky' || e.tagName === 'DIALOG';
    if (!floats || e.tagName === 'HEADER' || e.tagName === 'NAV') continue;
    const cookie = /cookie|consent|gdpr/i.test(about) || (/cookie|consent/i.test(e.innerText ?? '') && (e.innerText ?? '').length < 1500);
    const chat = /intercom|crisp|drift|zendesk|hubspot|chat-?(widget|bubble|launcher)|recaptcha/i.test(about) && b.width < 500;
    if (cookie || chat) e.style.setProperty('display', 'none', 'important');
  }
  document.documentElement.style.overflow = document.body.style.overflow = 'visible';
});

// everything below runs inside the page
const read = () => {
  // The words as a visitor sees them. Pages often animate a headline word by word, each in its own box with no space
  // between, so a visible gap or a new line counts as a space too.
  const text = (e, most = 160) => {
    if (!e) return ''; let out = '', last = null; const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), r = document.createRange();
    for (let n; (n = walk.nextNode()); ) {
      const own = n.parentElement, s = getComputedStyle(own); if (!n.data.trim()) { out += ' '; continue; } if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(own.tagName) || s.display === 'none' || s.visibility === 'hidden') continue;
      r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 && b.height < 2) continue;
      if (last && (Math.abs(b.top + b.height / 2 - last.top - last.height / 2) > parseFloat(s.fontSize) * 0.5 || b.left - last.right > parseFloat(s.fontSize) * 0.12)) out += ' '; out += n.data; last = b;
    }
    return out.replace(/\s+/g, ' ').replace(/ ([.,!?;:])/g, '$1').trim().slice(0, most);
  };
  const meta = (n) => document.querySelector(`meta[property="${n}"],meta[name="${n}"]`)?.content?.trim() ?? '';
  const dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  // any way of writing a colour, as #rrggbb; nothing when it is see-through
  const hex = (c) => { dot.clearRect(0, 0, 1, 1); dot.fillStyle = '#000'; dot.fillStyle = c; dot.fillRect(0, 0, 1, 1); const [r, g, b, a] = dot.getImageData(0, 0, 1, 1).data; return a < 200 ? null : '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join(''); };
  const vivid = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return (Math.max(...v) - Math.min(...v)) / 255; };
  const box = (e) => { const b = e.getBoundingClientRect(); return [b.left + scrollX, b.top + scrollY, b.width, b.height].map(Math.round); };
  const seen = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 4 && b.height > 4 && s.visibility !== 'hidden' && +s.opacity > 0.1 && b.left < innerWidth && b.right > 0; };
  const ground = (e) => { for (; e; e = e.parentElement) { const h = hex(getComputedStyle(e).backgroundColor); if (h) return h; } return '#ffffff'; };
  const tall = document.documentElement.scrollHeight;

  const h1 = [...document.querySelectorAll('h1')].find(seen) ?? [...document.querySelectorAll('h2')].find(seen);
  const button = [...document.querySelectorAll('a,button,[role=button]')].filter(seen).map((e) => {
    const s = getComputedStyle(e), b = box(e), own = hex(s.backgroundColor), painted = s.backgroundImage !== 'none';
    const words = text(e, 60), fits = words && words.length < 34 && b[2] > 70 && b[3] > 28 && b[3] < 110 && b[1] < innerHeight * 1.2;
    return { e, words, box: b, color: own, ink: hex(s.color), score: fits && (own || painted) ? (own ? vivid(own) : 0.6) + (own && own !== ground(e.parentElement) ? 0.5 : 0) + (b[2] * b[3]) / 40000 + (b[1] > 100 ? 0.4 : 0) + (/download|start|try|get|buy|join|sign up|install|book|order|shop/i.test(words) ? 0.6 : 0) : 0 };
  }).sort((a, b) => b.score - a.score)[0];

  // how much of the page each colour covers, and which strong colours it uses on purpose
  const cover = {}, accents = {};
  for (const e of document.querySelectorAll('body, body *')) {
    if (!seen(e)) continue; const s = getComputedStyle(e), b = e.getBoundingClientRect(), bg = hex(s.backgroundColor), area = Math.min(b.width, innerWidth) * b.height;
    if (bg) { cover[bg] = (cover[bg] ?? 0) + area; if (vivid(bg) > 0.3) accents[bg] = (accents[bg] ?? 0) + Math.sqrt(area) * (e.matches('a,button') ? 3 : 1); }
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()), c = own && hex(s.color); if (c && vivid(c) > 0.35) accents[c] = (accents[c] ?? 0) + Math.sqrt(area) * 0.4;
  }
  const rank = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([h]) => h);

  // the parts of the page: from each heading, up to the largest block that is still about that heading alone.
  // Prices, questions, small print and other people's words and faces do not belong in a film
  const skip = /\bfaq\b|question|pricing|\bprice|pay once|plans?\b.*\b(for|and)|testimonial|loved by|people (say|are saying)|what .*(say|think)|reviews?\b|newsletter|subscribe|privacy|terms|cookie|changelog|blog|discount|coupon|\d ?% off/i;
  const parts = [], heads = [...document.querySelectorAll('h1,h2,h3')].filter((h) => seen(h) && parseFloat(getComputedStyle(h).fontSize) >= 18 && !h.closest('[aria-hidden=true]') && text(h).length > 2 && !skip.test(text(h)) && !h.closest('footer,nav,dialog'));
  for (const h of heads) {
    let e = h; const level = h.tagName;
    for (let up = h.parentElement; up && up !== document.body && up.tagName !== 'MAIN'; up = up.parentElement) { const b = up.getBoundingClientRect(); if (b.height > innerHeight * 1.25 || heads.some((o) => o !== h && o.tagName <= level && up.contains(o))) break; e = up; }
    const b = box(e); if (b[2] < 220 || b[3] < 130 || parts.some((p) => p.box.every((v, i) => Math.abs(v - b[i]) < 8))) continue;
    const say = [...e.querySelectorAll('p,li')].filter(seen).map((p) => text(p, 220)).find((t) => t.length > 12) ?? '', shows = [...e.querySelectorAll('img,video,canvas,svg')].filter((i) => { const q = i.getBoundingClientRect(); return q.width > 160 && q.height > 100; }).length;
    h.dataset.motionPart = parts.length; e.dataset.motionBlock = parts.length;
    parts.push({ heading: text(h, 120), level: +level[1], text: say, box: b, shows, ground: ground(e) });
  }

  const logo = [...document.querySelectorAll('header img,header svg,nav img,nav svg,a[href="/"] img,a[href="/"] svg,[class*=logo] img,[class*=logo] svg,img[class*=logo],img[alt*=logo i]')].filter((e) => seen(e) && !e.closest('button,[role=button]')).find((e) => { const b = e.getBoundingClientRect(); return b.width > 16 && b.width < 420 && b.height > 14 && b.height < 160 && b.top < 200; });
  // short labels that belong together (buttons, tags, a list of features): the family with the most members
  const families = new Map(); for (const e of document.querySelectorAll('button,li,[role=tab],[role=listitem],[class*=chip],[class*=tag],[class*=pill],[class*=badge]')) { if (!seen(e) || e.closest('nav,header,footer,dialog,form,table,[aria-hidden=true]')) continue; const say = text(e, 60); if (say.length < 3 || say.length > 24 || say.split(' ').length > 4 || /\d|[$€£%@©]|sign|log ?in|cookie|download|buy|learn more|read more|next|prev|close|menu|play|pause|show|copy/i.test(say) || skip.test(say)) continue; const home = e.parentElement, list = families.get(home) ?? families.set(home, []).get(home); if (!list.includes(say)) list.push(say); }
  const family = [...families].filter(([home, l]) => l.length >= 4 && !skip.test(text(home.closest('section') ?? home, 400).slice(0, 60))).sort((a, b) => b[1].length - a[1].length)[0], labels = family?.[1].slice(0, 12) ?? [], from = family && heads.filter((h) => h.compareDocumentPosition(family[0]) & 4).at(-1);
  logo?.setAttribute('data-motion-logo', '');
  const pictures = [...document.images].filter((i) => seen(i) && i.naturalWidth >= 500 && i.getBoundingClientRect().width > 160).sort((a, b) => b.naturalWidth * b.naturalHeight - a.naturalWidth * a.naturalHeight).map((i) => ({ from: i.currentSrc || i.src, about: i.alt.trim().slice(0, 120), size: [i.naturalWidth, i.naturalHeight] }));
  const icons = [...document.querySelectorAll('link[rel~=apple-touch-icon],link[rel~=icon]')].map((l) => ({ from: l.href, size: parseInt(l.sizes?.value) || (/apple/.test(l.rel) ? 180 : /svg/.test(l.type + l.href) ? 170 : 32) })).sort((a, b) => b.size - a.size);
  const face = (e) => (e ? getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g, '').replace(/^__|_[0-9a-f]{6}$/g, '').replace(/_/g, ' ').trim() : '');
  return {
    title: document.title.trim(), site: meta('og:site_name') || meta('application-name'), about: meta('description') || meta('og:description'), headline: text(h1, 140), under: text(h1?.parentElement?.querySelector('p'), 240), language: document.documentElement.lang || '',
    button: button?.score > 0.8 ? { words: button.words, box: button.box, color: button.color, ink: button.ink } : null,
    colors: { ground: ground(h1 ?? document.body), page: rank(cover).slice(0, 6), ink: h1 ? hex(getComputedStyle(h1).color) : '#111111', accents: rank(accents).slice(0, 5), theme: meta('theme-color') },
    fonts: { serif: /(^|,)\s*(ui-)?serif\s*$|georgia|times/i.test(h1 ? getComputedStyle(h1).fontFamily : ''), headline: face(h1), text: face(document.querySelector('p')) }, height: tall, parts, labels, labels_from: from ? text(from, 120) : '', pictures, icons, logo: !!logo,
  };
};

// a picture with next to nothing on it: something did not load, or has not faded in
const busy = (page, png) => page.evaluate(async (data) => { const i = new Image(); i.src = 'data:image/png;base64,' + data; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: 72, height: 45 }), g = c.getContext('2d'); g.drawImage(i, 0, 0, 72, 45); const d = g.getImageData(0, 0, 72, 45).data, v = Array.from({ length: d.length / 4 }, (_, n) => d[n * 4] + d[n * 4 + 1] + d[n * 4 + 2]), usual = [...v].sort((a, b) => a - b)[v.length >> 1]; return v.filter((q) => Math.abs(q - usual) > 45).length / v.length; }, png.toString('base64'));
const empty = async (page, png) => (await busy(page, png)) < 0.03;

const nameOf = (r, url) => {
  // "Acme: do more" or "Do more | Acme": the name is the piece that is also in the address
  const plain = (s) => s.toLowerCase().replace(/[^\p{L}\d]/gu, ''), host = plain(url.hostname.replace(/^www\./, '').split('.').slice(0, -1).join('')), pieces = [r.site, ...r.title.split(/\s+[|·•–—-]\s+|:\s+/)].map((s) => s.trim()).filter(Boolean);
  return pieces.find((p) => plain(p) && host && (host.includes(plain(p)) || plain(p).includes(host))) || r.site || pieces[0] || url.hostname;
};

const ENDS = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'image/avif': 'avif' };

export async function visit(given, outDir) {
  const url = address(given), img = path.join(outDir, 'img');
  fs.mkdirSync(img, { recursive: true });
  const b = await browser();
  const keep = async (context, from, name) => { try { const r = await context.request.get(from, { timeout: 15000 }), end = ENDS[(r.headers()['content-type'] ?? '').split(';')[0]], body = await r.body(); if (!r.ok() || !end || body.length > 25e6) return null; fs.writeFileSync(path.join(img, `${name}.${end}`), body); return `img/${name}.${end}`; } catch { return null; } };
  try {
    const desk = await b.newContext({ viewport: WIDE, deviceScaleFactor: 2, reducedMotion: 'reduce' }), page = await arrive(desk, url), found = await page.evaluate(read);
    const shot = async (name, box) => { const [x, y, w, h] = box, X = Math.max(0, x), clip = { x: X, y: Math.max(0, y), width: Math.min(WIDE.width - X, w), height: Math.min(h, found.height - y) }; if (clip.width < 40 || clip.height < 40) return null; await page.screenshot({ path: path.join(img, `${name}.png`), clip, fullPage: true, animations: 'disabled' }); return `img/${name}.png`; };
    const site = { address: url.href, host: url.hostname.replace(/^www\./, ''), name: nameOf(found, url), title: found.title, about: found.about, headline: found.headline, under: found.under, language: found.language, colors: found.colors, fonts: found.fonts, button: found.button, labels: found.labels, labels_from: found.labels_from, images: {} };
    const add = (name, file, more) => { if (file) site.images[name] = { file, ...more }; return file; };

    const long = Math.min(found.height, WIDE.height * PAGE_SCREENS); add('page', await shot('page', [0, 0, WIDE.width, long]), { size: [WIDE.width, long], what: 'the top of the page, as one tall picture' });
    if (found.logo) try { await page.locator('[data-motion-logo]').first().screenshot({ path: path.join(img, 'logo.png'), omitBackground: true, animations: 'disabled' }); add('logo', 'img/logo.png', { what: 'the logo from the top of the page. It may carry the page colour behind it' }); } catch {}
    for (const i of found.icons) if (i.size >= 120 && add('icon', await keep(desk, i.from, 'icon'), { what: 'the app icon' })) break;
    // some icons are full squares that the phone or computer is meant to round off
    if (site.images.icon) site.images.icon.square = await page.evaluate(async (from) => { try { const i = new Image(); i.src = from; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = c.getContext('2d'); g.drawImage(i, 0, 0, 64, 64); const a = (x, y) => g.getImageData(x, y, 1, 1).data[3]; return Math.min(a(1, 1), a(62, 1), a(1, 62), a(62, 62)) > 200; } catch { return false; } }, `data:${Object.entries(ENDS).find(([, e]) => site.images.icon.file.endsWith('.' + e))[0]};base64,${fs.readFileSync(path.join(outDir, site.images.icon.file)).toString('base64')}`).catch(() => false);

    // Floating headers would lie across every other picture. Then each part is pictured the way a visitor meets it: by
    // scrolling there and waiting, because many pages only show a part once it is on screen.
    await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position, b = e.getBoundingClientRect(); if (p === 'fixed' || (p === 'sticky' && b.height < 160)) e.style.setProperty('visibility', 'hidden', 'important'); } });
    site.parts = []; const places = [];
    const best = found.parts.map((p, i) => ({ ...p, i })).filter((p) => !(p.level === 1 && p.box[1] < 300)).sort((a, c) => (c.shows > 0) - (a.shows > 0) || a.level - c.level || a.i - c.i);
    for (const p of best) {
      if (site.parts.length >= MOST_PARTS) break;
      const { y, look } = await page.evaluate(async (i) => { const h = document.querySelector(`[data-motion-part="${i}"]`), e = document.querySelector(`[data-motion-block="${i}"]`), b = e.getBoundingClientRect(), q = h.getBoundingClientRect(), whole = b.height > innerHeight * 0.45 && b.height <= innerHeight; scrollTo({ top: whole ? scrollY + b.top - (innerHeight - b.height) / 2 : scrollY + q.top - innerHeight * 0.14, behavior: 'instant' }); await new Promise((go) => setTimeout(go, 900));
        // the most interesting piece on screen: the largest picture that is neither a detail nor the whole background
        const sees = (i) => { const b = i.getBoundingClientRect(), l = Math.max(0, b.left), t = Math.max(0, b.top), w = Math.min(innerWidth, b.right) - l, v = Math.min(innerHeight, b.bottom) - t; return { box: [l / innerWidth, t / innerHeight, w / innerWidth, v / innerHeight], share: w > 0 && v > 0 ? (w * v) / (innerWidth * innerHeight) : 0, whole: w * v > b.width * b.height * 0.8 }; };
        const largest = (list, least) => list.map(sees).filter((q) => q.whole && q.share > least && q.share < 0.72 && q.box[2] / q.box[3] < 2.6 && q.box[3] / q.box[2] < 4).sort((a, c) => c.share - a.share)[0], shown = (i) => getComputedStyle(i).visibility !== 'hidden' && +getComputedStyle(i).opacity > 0.5;
        const piece = largest([...document.querySelectorAll('img,video,canvas,svg,picture')].filter((i) => shown(i) && !i.closest('header,nav,footer')), 0.05)
          // many pages build their pictures out of plain boxes: then the largest painted box that holds no heading
          ?? largest([...document.querySelectorAll('body *')].filter((i) => { const s = getComputedStyle(i); return !i.closest('header,nav,footer') && !i.contains(h) && !i.querySelector('h1,h2') && shown(i) && (s.backgroundImage !== 'none' || s.boxShadow !== 'none' || (parseFloat(s.borderRadius) > 0 && !/, 0\)$|transparent/.test(s.backgroundColor))); }), 0.08);
        return { y: Math.round(scrollY), look: piece ? piece.box.map((v) => +v.toFixed(3)) : null }; }, p.i);
      if (places.some((o) => Math.abs(o - y) < WIDE.height * 0.6)) continue;
      const png = await page.screenshot({ animations: 'disabled' }); if (await empty(page, png)) continue;
      places.push(y); const name = `part${site.parts.length + 1}`, file = `img/part-${site.parts.length + 1}.png`; fs.writeFileSync(path.join(outDir, file), png);
      add(name, file, { size: [WIDE.width, WIDE.height], what: p.heading }); site.parts.push({ image: name, heading: p.heading, text: p.text, shows_a_picture: p.shows > 0, ground: p.ground, look, y });
    }
    site.parts.sort((a, c) => a.y - c.y);
    const had = new Set(); let n = 0;
    for (const p of found.pictures) { if (n >= MOST_PICTURES) break; if (had.has(p.from) || !/^https?:/.test(p.from)) continue; had.add(p.from); if (add(`picture${n + 1}`, await keep(desk, p.from, `picture-${n + 1}`), { size: p.size, what: p.about })) { n++; const saved = site.images[`picture${n}`]; saved.detail = await busy(page, fs.readFileSync(path.join(outDir, saved.file))).then((v) => Math.round(v * 100) / 100, () => 0); } }

    const pocket = await b.newContext({ viewport: PHONE, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: PHONE_NAME, reducedMotion: 'reduce' }), small = await arrive(pocket, url);
    const deep = Math.min(PHONE.height * 2.5, await small.evaluate(() => document.documentElement.scrollHeight));
    await small.screenshot({ path: path.join(img, 'phone.png'), clip: { x: 0, y: 0, width: PHONE.width, height: deep }, fullPage: true, animations: 'disabled' }); add('phone', 'img/phone.png', { size: [PHONE.width, deep], what: 'the page on a phone' });

    // one picture to look at
    const board = await b.newPage({ viewport: { width: 1500, height: 400 } }), tiles = Object.entries(site.images).map(([k, v]) => { const type = path.extname(v.file).slice(1); return `<div><img src="data:image/${{ jpg: 'jpeg', svg: 'svg+xml' }[type] ?? type};base64,${fs.readFileSync(path.join(outDir, v.file)).toString('base64')}"><b>${k}</b></div>`; }).join('');
    await board.setContent(`<style>body{margin:0;padding:12px;background:#777;color:#fff;font:14px system-ui}#c{display:flex;gap:6px;margin-bottom:12px}#c i{width:90px;height:44px;border:1px solid #fff}#t{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start}img{max-width:350px;max-height:330px;display:block;margin-bottom:4px}</style><div id=c>${[site.colors.ground, site.colors.ink, ...site.colors.accents].map((c) => `<i style="background:${c}"></i>`).join('')}</div><div id=t>${tiles}</div>`);
    await board.screenshot({ path: path.join(outDir, 'site.png'), fullPage: true });
    fs.writeFileSync(path.join(outDir, 'site.json'), JSON.stringify(site, null, 1));
    return site;
  } finally { await b.close(); }
}
