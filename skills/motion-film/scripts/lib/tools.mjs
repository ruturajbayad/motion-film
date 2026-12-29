// Finds what this computer already has: ffmpeg and a Chromium browser. Works the same on Windows, Linux and macOS.
import { spawnSync, spawn } from 'node:child_process'; import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
export const HOME = path.resolve(import.meta.dirname, '../..'); const need = createRequire(import.meta.url);
export const stop = (msg) => { console.error('\n' + msg + '\n'); process.exit(1); };

let found; export function ffmpegPath() { if (found) return found; const tries = [process.env.MOTION_FFMPEG, 'ffmpeg']; try { tries.push(need('ffmpeg-static')); } catch {} for (const t of tries) if (t && spawnSync(t, ['-version'], { stdio: 'ignore' }).status === 0) return (found = t); stop(`ffmpeg was not found. In ${HOME} run "npm install", or install ffmpeg and try again.`); }
// sound goes in through a file: on a Mac, much data through a pipe can leave both sides waiting for each other for ever
export const ffmpeg = (args, input) => {
  const dir = input && fs.mkdtempSync(path.join(os.tmpdir(), 'motion-sound-')), file = dir && path.join(dir, 'in.raw'); let r;
  try { if (input) fs.writeFileSync(file, input); r = spawnSync(ffmpegPath(), ['-hide_banner', '-nostdin', ...args.map((a, i) => (file && a === '-' && args[i - 1] === '-i' ? file : a))], { maxBuffer: 2 ** 31 - 1 }); } finally { if (dir) fs.rmSync(dir, { recursive: true, force: true }); }
  if (r.status !== 0) throw Error('ffmpeg: ' + (r.error?.message ?? r.stderr.toString().trim().split('\n').slice(-4).join('\n'))); return { out: r.stdout, log: r.stderr.toString() }; };
export const ffmpegPipe = (args) => spawn(ffmpegPath(), ['-hide_banner', '-v', 'error', ...args], { stdio: ['pipe', 'ignore', 'inherit'] });
export const floats = (b) => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));

export async function browser() {
  let pw; try { pw = need('playwright-core'); } catch { stop(`One package is missing. In ${HOME} run "npm install" and try again.`); }
  const args = ['--hide-scrollbars', '--force-color-profile=srgb', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])], why = [];
  for (const how of [process.env.MOTION_BROWSER && { executablePath: process.env.MOTION_BROWSER }, {}, { channel: 'chrome' }, { channel: 'msedge' }, { channel: 'chromium' }].filter(Boolean)) try { return await pw.chromium.launch({ headless: true, args, ...how }); } catch (e) { why.push(e.message.split('\n')[0]); }
  stop(`No Chromium browser could start. In ${HOME} run "npx playwright-core install chromium" (add --with-deps on Linux) and try again.\n` + why.join('\n')); }

const TYPES = new Map('html:text/html js,mjs:text/javascript json:application/json svg:image/svg+xml png:image/png jpg,jpeg:image/jpeg webp:image/webp woff2:font/woff2 ttf:font/ttf otf:font/otf'.split(' ').flatMap((pair) => { const [ends, type] = pair.split(':'); return ends.split(',').map((e) => ['.' + e, type]); }));
// The browser gets its files from here. Only this computer can connect, and only three folders can be read.
export async function serve(filmDir) {
  const open = { engine: path.join(HOME, 'engine'), fonts: path.join(HOME, 'fonts'), film: path.resolve(filmDir) };
  const answer = async (request, reply) => { try { const [folder, ...inner] = new URL(request.url, 'http://local').pathname.slice(1).split('/').map(decodeURIComponent), root = open[folder]; if (!root) throw 0; const file = path.join(root, ...inner), within = path.relative(root, file); if (within.startsWith('..') || path.isAbsolute(within)) throw 0; const body = await fs.promises.readFile(file); reply.setHeader('cache-control', 'no-cache'); reply.setHeader('content-type', TYPES.get(path.extname(file).toLowerCase()) ?? 'application/octet-stream'); reply.end(body); } catch { reply.statusCode = 404; reply.end(); } };
  const server = http.createServer(answer).listen({ host: '127.0.0.1', port: 0 }); await new Promise((up, no) => server.once('listening', up).once('error', no)); return { url: `http://localhost:${server.address().port}/engine/stage.html`.replace('localhost', '127.0.0.1'), close: () => { server.close(); server.closeAllConnections(); } }; }
