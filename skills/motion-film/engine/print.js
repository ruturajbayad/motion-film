// Draws a shot's scene, in one of two looks.
// 'clean' (the default) is full colour at full size, four samples a pixel, smooth edges, no dots.
// 'print' is lit at low resolution, then printed with a handful of inks.
// For every dot we look for the pair of inks whose mixture comes closest to the wanted colour, and an
// 8 x 8 ordered screen decides which of the two lands there. Mixing is done in linear light, the way eyes do it.

const HELPERS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 R;            // size of the print in dots
uniform vec2 H;            // half the frame in scene units: p runs from -H to H
uniform float T, K;        // seconds since the shot began; how far through it we are, 0 to 1
uniform float A, B, C, D;  // free controls, set by the shot's drive()
uniform sampler2D LAYER;   // whatever the shot's paint() drew
uniform sampler2D SCREEN;
uniform vec3 INK[8]; uniform int INKS; uniform float GRAIN;
out vec4 dot_;
const float PI = 3.14159265359;

// whole-number scrambling, so every graphics card draws the same picture
uint mixbits(uint v) { v ^= v >> 16; v *= 0x7feb352du; v ^= v >> 15; v *= 0x846ca68bu; return v ^ (v >> 16); }
float rnd(float n) { return float(mixbits(uint(int(floor(n))) + 77u) >> 8) / 16777216.; }
float rnd(vec2 c) { ivec2 i = ivec2(floor(c)); return float(mixbits(uint(i.x) * 1597334677u ^ uint(i.y) * 3812015801u) >> 8) / 16777216.; }
float noise(vec2 p) { vec2 c = floor(p), f = p - c; f *= f * (3. - 2. * f);
  return mix(mix(rnd(c), rnd(c + vec2(1, 0)), f.x), mix(rnd(c + vec2(0, 1)), rnd(c + 1.), f.x), f.y); }
mat2 turn(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
float clouds(vec2 p) { float sum = 0., amp = .5; for (int i = 0; i < 5; i++) { sum += amp * noise(p); p = turn(.65) * p * 2.03 + 17.; amp *= .5; } return sum; }
float ramp(float a, float b, float x) { return smoothstep(a, b, x); }
float disc(vec2 p, float r) { return length(p) - r; }
float slab(vec2 p, vec2 half_, float round_) { vec2 q = abs(p) - half_ + round_; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - round_; }
float strip(vec2 p, vec2 a, vec2 b, float r) { vec2 ab = b - a; float h = clamp(dot(p - a, ab) / dot(ab, ab), 0., 1.); return length(p - a - ab * h) - r; }
float ball(vec3 p, float r) { return length(p) - r; }
float brick(vec3 p, vec3 half_, float round_) { vec3 q = abs(p) - half_ + round_; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - round_; }
float drum(vec3 p, float r, float h, float round_) { vec2 q = vec2(length(p.xz) - r, abs(p.y) - h) + round_; return min(max(q.x, q.y), 0.) + length(max(q, 0.)) - round_; }
float melt(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float fill(float d) { return smoothstep(.0025, -.0025, d); }   // distance -> coverage
`;

// added only when a scene defines  float solid(vec3 p)
const SOLID = `
float solid(vec3 p);
float march(vec3 eye, vec3 ray, float far) { float t = .02; for (int i = 0; i < 110; i++) { float d = solid(eye + ray * t); if (d < .0008 * t + .0004) return t; t += d * .85; if (t > far) break; } return -1.; }
vec3 normal(vec3 q) { vec2 e = vec2(.0015, -.0015); return normalize(e.xyy * solid(q + e.xyy) + e.yyx * solid(q + e.yyx) + e.yxy * solid(q + e.yxy) + e.xxx * solid(q + e.xxx)); }
float shade(vec3 q, vec3 light, float reach) { float lit = 1., t = .03; for (int i = 0; i < 28; i++) { float d = solid(q + light * t); lit = min(lit, 10. * d / t); t += clamp(d, .015, .18); if (lit < .01 || t > reach) break; } return clamp(lit, 0., 1.); }
float crease(vec3 q, vec3 n) { float s = 0., w = 1.; for (int i = 1; i < 5; i++) { float h = .035 * float(i); s += (h - solid(q + n * h)) * w; w *= .7; } return clamp(1. - 3. * s, 0., 1.); }
vec3 lens(vec2 p, vec3 eye, vec3 at, float zoom) { vec3 f = normalize(at - eye), r = normalize(cross(f, vec3(0, 1, 0))), u = cross(r, f); return normalize(f * zoom + r * p.x + u * p.y); }
`;

// smooth edges by looking four times inside every pixel; a grain finer than one step of brightness stops gradients from banding
const CLEAN = `
void main() {
  vec3 sum = vec3(0.); float n = 0.; vec4 top = texture(LAYER, gl_FragCoord.xy / R);
  for (int i = 0; i < 4; i++) { if (i > 0 && GRAIN < -.5) break; vec2 o = GRAIN < -.5 ? vec2(0.) : vec2(float(i & 1) - .5, float(i >> 1) - .5) * .5; o = mat2(.89, .45, -.45, .89) * o; vec3 c = clamp(scene(((gl_FragCoord.xy + o) / R * 2. - 1.) * H), 0., 1.); sum += c * c; n++; }
  vec3 c = mix(sqrt(sum / n), top.a > 0. ? top.rgb / top.a : vec3(0.), top.a); float g = rnd(gl_FragCoord.xy) + rnd(gl_FragCoord.xy + 311.) - 1.;
  dot_ = vec4(c + g / 255. + (rnd(gl_FragCoord.xy + floor(T * 24.) * 97.) - .5) * max(GRAIN, 0.) * .12, 1.);
}`;

const PRINT = `
vec3 lin(vec3 c) { return c * c; }
void main() {
  vec2 p = (gl_FragCoord.xy / R * 2. - 1.) * H;
  vec3 want = clamp(scene(p), 0., 1.);
  vec4 top = texture(LAYER, gl_FragCoord.xy / R);
  want = lin(mix(want, top.a > 0. ? top.rgb / top.a : vec3(0.), top.a));
  float cut = texelFetch(SCREEN, ivec2(gl_FragCoord.xy) & 7, 0).r, best = 1e9; vec3 low = lin(INK[0]), high = low; float part = 0.;
  for (int i = 0; i < INKS; i++) for (int j = i; j < INKS; j++) {
    vec3 a = lin(INK[i]), d = lin(INK[j]) - a, w = vec3(.55, 1., .4); float len = dot(d * w, d), m = len > 0. ? clamp(dot((want - a) * w, d) / len, 0., 1.) : 0.;
    vec3 miss = want - a - d * m; float cost = dot(miss * w, miss) + len * m * (1. - m) * (1. - GRAIN) * .5;   // a loud pair costs more: that keeps flat areas calm
    if (cost < best) { best = cost; low = a; high = a + d; part = m; } }
  dot_ = vec4(sqrt(part > cut ? high : low), 1.);
}`;

// the ordered screen: interleave the bits of x^y and y
const screen = () => { const s = new Uint8Array(64); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { let v = 0; for (let b = 0; b < 3; b++) v |= ((((x ^ y) >> b) & 1) << (5 - 2 * b)) | (((y >> b) & 1) << (4 - 2 * b)); s[y * 8 + x] = v * 4 + 2; } return s; };
export const rgb = (hex) => { const v = parseInt(hex.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255].map((c) => c / 255); };

export const lookOf = (shot) => shot.scene?.look ?? 'clean';
export function printer(W, H, asked) {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw Error('This browser has no WebGL 2. Run "node scripts/film.mjs setup" for help.');
  // no graphics card: the processor does the work. Then clean scenes are drawn at half size, once a pixel, and smoothly enlarged
  const info = gl.getExtension('WEBGL_debug_renderer_info'), slow = /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)), light = asked === 'light' || (slow && asked !== 'full');
  const half = W >= H ? [W / H / 2, 0.5] : [0.36, (0.36 * H) / W], made = new Map();
  const texture = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  texture(0); texture(1); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 8, 8, 0, gl.RED, gl.UNSIGNED_BYTE, screen());
  gl.bindVertexArray(gl.createVertexArray());
  const compile = (code, name, look) => {
    const stage = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const top = src.split('\n').findIndex((l) => l.includes('//@scene')) + 1; throw Error(`Shot "${name}": ` + gl.getShaderInfoLog(s).replace(/0:(\d+)/g, (_, n) => 'scene line ' + (n - top))); } return s; };
    const p = gl.createProgram(); gl.attachShader(p, stage(gl.VERTEX_SHADER, `#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0.,1.);}`));
    gl.attachShader(p, stage(gl.FRAGMENT_SHADER, HELPERS + (/float\s+solid\s*\(/.test(code) ? SOLID : '') + '\n//@scene\n' + code + (look === 'print' ? PRINT : CLEAN))); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(`Shot "${name}": ` + gl.getProgramInfoLog(p));
    const at = {}; return { p, u: (n) => (at[n] ??= gl.getUniformLocation(p, n)) }; };
  const layer = document.createElement('canvas'), pen = layer.getContext('2d');
  return { canvas, layer, half, light,
    warm(shot) { made.set(shot, compile(shot.scene?.code ?? 'vec3 scene(vec2 p){return vec3(0.);}', shot.name, lookOf(shot))); },
    print(shot, t, k, info) {
      const s = shot.scene ?? {}, dots = lookOf(shot) === 'print', cell = Math.max(light && !dots ? 2 : 1, Math.round(((s.cell ?? (dots ? 4 : 1)) * Math.min(W, H)) / 1080)), w = Math.ceil(W / cell), h = Math.ceil(H / cell), { p, u } = made.get(shot);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h; } pen.reset();
      if (shot.paint) { pen.save(); shot.paint(pen, { ...info, w, h, cell }); pen.restore(); }
      gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer);
      gl.useProgram(p); gl.uniform2f(u('R'), w, h); gl.uniform2f(u('H'), ...half); gl.uniform1f(u('T'), t); gl.uniform1f(u('K'), k); const d = s.drive?.(t, k) ?? {}; for (const n of 'ABCD') gl.uniform1f(u(n), d[n] ?? 0);
      const inks = s.inks ?? ['#000000', '#ffffff']; gl.uniform1i(u('INKS'), Math.min(8, inks.length)); gl.uniform1f(u('GRAIN'), dots ? s.grain ?? 0.5 : s.quick || light ? -1 : s.grain ?? 0); gl.uniform3fv(u('INK[0]'), inks.slice(0, 8).flatMap(rgb)); gl.uniform1i(u('LAYER'), 0); gl.uniform1i(u('SCREEN'), 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3); return { canvas, cell, dots }; } };
}
