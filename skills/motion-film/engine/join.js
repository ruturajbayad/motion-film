// Smooth ways from one scene to the next. Both scenes keep moving while they change places.
// A shot asks for one with  enter: { how: 'push', takes: 0.7, from: 'right' }. Without it, the shot starts on a plain cut.
export const WAYS = ['fade', 'push', 'cover', 'wipe', 'iris', 'zoom', 'blur', 'liquid', 'spin', 'pixels'];
const FROM = { right: [1, 0], left: [-1, 0], top: [0, 1], bottom: [0, -1] };

const CODE = `#version 300 es
precision highp float; precision highp sampler2D; precision highp int;
uniform sampler2D OLD, NEW; uniform vec2 SIZE, WAY, AT; uniform float Q, S; uniform int HOW; out vec4 dot_;
vec3 lin(vec3 c) { return c * c; }
vec2 inside(vec2 u) { return 1. - abs(1. - mod(u, 2.)); }                       // mirrored edges: a blur never picks up black
vec3 old(vec2 u) { return lin(textureLod(OLD, inside(u), 0.).rgb); }
vec3 new_(vec2 u) { return lin(textureLod(NEW, inside(u), 0.).rgb); }
float hash(vec2 c) { uvec2 i = uvec2(ivec2(c)); uint v = i.x * 1597334677u ^ i.y * 3812015801u; v ^= v >> 15; v *= 0x846ca68bu; return float((v ^ (v >> 16)) >> 8) / 16777216.; }
float soft(vec2 p) { vec2 c = floor(p), f = p - c; f *= f * (3. - 2. * f); c += 64.; return mix(mix(hash(c), hash(c + vec2(1, 0)), f.x), mix(hash(c + vec2(0, 1)), hash(c + 1.), f.x), f.y); }
void main() {
  vec2 u = gl_FragCoord.xy / SIZE, wide = vec2(SIZE.x / SIZE.y, 1.), p = (u - AT) * wide; float mid = 4. * Q * (1. - Q), grit = hash(gl_FragCoord.xy); vec3 c = vec3(0.);
  if (HOW == 0) c = mix(old(u), new_(u), Q);
  else if (HOW == 1) { for (int i = 0; i < 20; i++) { vec2 v = u + WAY * (Q + S * ((float(i) + grit) / 20. - .5)); float side = dot(v - .5, WAY); c += side > .5 ? new_(v - WAY) : old(v); } c /= 20.; }
  else if (HOW == 2) { vec2 v = u - WAY * (1. - Q); float side = dot(v - .5, WAY) + .5; bool on = side > 0.; c = on ? new_(v) : old(u + WAY * Q * .22) * (1. - .55 * Q) * (1. - .5 * exp(side * 14.)); }
  else if (HOW == 3) { vec2 tilt = normalize(WAY + vec2(WAY.y, WAY.x) * .35); float far = dot(abs(tilt), wide) * .5, edge = dot((u - .5) * wide, tilt); c = mix(old(u + WAY * Q * .03), new_(u - WAY * (1. - Q) * .06), smoothstep(-.07, .07, edge - mix(far + .07, -far - .07, Q))); }
  else if (HOW == 4) { float r = length(p), reach = length((abs(AT - .5) + .5) * wide) * Q, on = smoothstep(1.5 / SIZE.y, -1.5 / SIZE.y, r - reach); vec3 lit = new_(AT + (u - AT) * mix(.72, 1., Q)); c = mix(old(AT + (u - AT) * (1. - .08 * Q)) * (1. - .3 * exp(-max(r - reach, 0.) * 16.) * step(.001, Q)), lit, on); }
  else if (HOW == 5) { for (int i = 0; i < 24; i++) { float s = ((float(i) + grit) / 24. - .5) * .34 * mid; c += mix(old(AT + (u - AT) * exp(-Q * 1.5 + s)), new_(AT + (u - AT) * exp((1. - Q) * 1.1 + s)), smoothstep(.3, .7, Q)); } c /= 24.; }
  else if (HOW == 6) { float a = grit * 6.2832; for (int i = 0; i < 32; i++) { float r = sqrt((float(i) + .5) / 32.) * .055 * mid; vec2 o = vec2(cos(a), sin(a)) * r / wide; a += 2.39996; c += mix(old(u + o), new_(u + o), smoothstep(.25, .75, Q)); } c /= 32.; }
  else if (HOW == 7) { vec2 g = (u - .5) * wide * 2.1; float n = soft(g + 7.) * .8 + soft(g * 2.3 + 31.) * .2, along = dot(u - .5, WAY) + .5, gate = n * .55 + along * .95, line = gate - mix(1.6, -.1, Q), near = exp(-line * line * 60.); vec2 bend = vec2(soft(g + 11.) - .5, soft(g + 23.) - .5); c = mix(old(u + bend * .5 * Q * (.3 + near)), new_(u - bend * .5 * (1. - Q) * (.3 + near)), smoothstep(-.035, .035, line)) + near * mid * .05; }
  else if (HOW == 8) { for (int i = 0; i < 24; i++) { float s = ((float(i) + grit) / 24. - .5) * .5 * mid; vec2 a = vec2(cos(Q * 1.7 + s), sin(Q * 1.7 + s)), b = vec2(cos((Q - 1.) * 1.7 + s), sin((Q - 1.) * 1.7 + s)); vec2 o = vec2(a.x * p.x - a.y * p.y, a.y * p.x + a.x * p.y), n = vec2(b.x * p.x - b.y * p.y, b.y * p.x + b.x * p.y); c += mix(old(AT + o * (1. - .35 * mid) / wide), new_(AT + n * (1. - .35 * mid) / wide), smoothstep(.35, .65, Q)); } c /= 24.; }
  else { float side = min(SIZE.x, SIZE.y) / 27.; vec2 tile = floor(gl_FragCoord.xy / side), m = (tile + .5) * side / SIZE; float along = dot(m - .5, WAY) + .5, turn_ = (hash(tile) * .45 + (1. - along) * .55) * .86, age = (Q - turn_) / .14; c = age < 0. ? old(u) : age < 1. ? mix(old(m), new_(m), step(.35, age)) : new_(u); }   // block by block: each is one flat colour for a moment
  dot_ = vec4(sqrt(c) + (grit - .5) / 255., 1.);
}`;

export function joiner(W, H) {
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H }), gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, alpha: false });
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error('join: ' + gl.getShaderInfoLog(s)); return s; }, p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, `#version 300 es\nvoid main(){vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,0.,1.);}`)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, CODE)); gl.linkProgram(p); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray()); gl.viewport(0, 0, W, H);
  const at = (n) => gl.getUniformLocation(p, n), tex = [0, 1].map((n) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; });
  gl.uniform1i(at('OLD'), 0); gl.uniform1i(at('NEW'), 1); gl.uniform2f(at('SIZE'), W, H); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); const u = { Q: at('Q'), S: at('S'), HOW: at('HOW'), WAY: at('WAY'), AT: at('AT') };
  return (before, after, enter, share) => {
    // heavy at both ends, quick in the middle: how a camera on rails moves
    const q = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (6 * x - 15) + 10); }, plain = enter.how === 'fade' || enter.how === 'blur', e = plain ? share : q(share), speed = plain ? 0 : (q(share + 0.02) - q(share - 0.02)) * 0.7;
    [before, after].forEach((c, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); });
    gl.uniform1f(u.Q, e); gl.uniform1f(u.S, speed); gl.uniform1i(u.HOW, WAYS.indexOf(enter.how)); gl.uniform2f(u.WAY, ...FROM[enter.from]); gl.uniform2f(u.AT, enter.at[0], 1 - enter.at[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); return canvas; };
}
export const entrance = (e, name) => { if (!e) return null; const o = { how: 'fade', takes: 0.6, from: 'right', at: [0.5, 0.5], ...(typeof e === 'string' ? { how: e } : e) }; if (!WAYS.includes(o.how)) throw Error(`Shot "${name}": unknown entrance "${o.how}". Use one of ${WAYS.join(', ')}.`); if (!FROM[o.from]) throw Error(`Shot "${name}": enter.from is right, left, top or bottom.`); return o; };
