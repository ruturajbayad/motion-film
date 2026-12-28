// GLIMPSE: ten seconds that show a lot and say almost nothing.
// Example subject: something that lives at the bottom of the sea. Replace every scene with pieces of your own subject.
const NIGHT = ['#03050f', '#0a1538', '#16336e', '#2f6ea8', '#8fd3e8', '#ff9d2e', '#fff3c4'];

// drifting specks, brighter near the light
const SPECKS = `
float specks(vec2 p, float size) { p.y += T * .05; vec2 c = floor(p * size), f = fract(p * size) - .5; vec2 o = vec2(rnd(c), rnd(c + 40.)) - .5; return step(.72, rnd(c + 9.)) * ramp(.13, .04, length(f - o * .6)); }
`;

export default {
  title: 'Glimpse', size: [1920, 1080], fps: 60, bpm: 120, secret: [],
  shots: [
    { name: 'mouth', beats: 2, scene: { look: 'print', inks: ['#02030a', '#0b1533', '#1d3a63', '#7a4a2a', '#e07b22', '#ffc65a', '#fff6d6'], grain: 0.6, drive: (t) => ({ A: Math.min(1, t / 0.45) ** 2 }), code: SPECKS + `
      // a light comes on, and it is hanging in front of teeth
      float teeth(float x, float side) { float n = x * 6.5 + side * .37, i = floor(n), f = fract(n) - .5; return (.17 + .12 * rnd(vec2(i, side + 5.))) * (1. - 2. * abs(f)) ; }
      vec3 scene(vec2 p) {
        vec2 l = vec2(.07 * sin(T * 2.6), -.01 + .015 * sin(T * 4.)); float r = length(p - l), glow = A;
        vec3 c = mix(vec3(.01, .02, .05), vec3(.03, .07, .17), ramp(.9, .1, r)); c += vec3(.5, .24, .07) * glow * exp(-r * 4.2);
        c += vec3(.9, .6, .3) * specks(p, 16.) * glow * exp(-r * 2.4);
        float curve = .16 * p.x * p.x, up = .36 - curve - teeth(p.x, 1.), lo = -.37 + curve + teeth(p.x + .06, 0.);
        float lit = glow * (.16 + 1.15 * exp(-r * 2.6)); vec3 ivory = vec3(1., .82, .56);
        if (p.y > up) { float e = p.y - up; c = ivory * lit * (.55 + .6 * ramp(.0, .12, e)) * (.8 + .3 * noise(p * vec2(60., 8.))); if (p.y > .37 - curve) c = vec3(.2, .07, .09) * lit * (1.2 + noise(p * 14.)); }
        if (p.y < lo) { float e = lo - p.y; c = ivory * lit * (.55 + .6 * ramp(.0, .12, e)) * (.8 + .3 * noise(p * vec2(60., 8.))); if (p.y < -.38 + curve) c = vec3(.2, .07, .09) * lit * (1.2 + noise(p * 14.)); }
        float stalk = abs(p.x - l.x * ramp(.6, .0, p.y) - .1 * sin(p.y * 4.) * p.y) - .006; if (p.y > l.y) c = mix(c, vec3(.55, .3, .12) * lit * 1.2, fill(stalk));
        return mix(c, vec3(1., .97, .8), ramp(.075, .06, r) * (.15 + .85 * glow)); }` } },

    { name: 'surface', beats: 2, scene: { look: 'print', inks: ['#04060f', '#0e1b45', '#23407e', '#4f7fb5', '#b9e0ee', '#fff5cf'], grain: 0.45, code: `
      vec3 scene(vec2 p) {
        float sky = .06; vec2 m = vec2(.56, .27); vec3 c = mix(vec3(.13, .22, .47), vec3(.03, .05, .14), ramp(.0, .5, p.y - sky));
        vec2 st = floor(p * 46.); c += step(.965, rnd(st)) * ramp(.13, .07, length(fract(p * 46.) - .5)) * ramp(.12, .3, p.y); float r = length(p - m); c += vec3(.35, .45, .6) * exp(-r * 6.) * .7; c = mix(c, vec3(1., .95, .8) * (.86 + .2 * clouds(p * 14.)), ramp(.105, .1, r));
        float veil = clouds(vec2(p.x * 1.6 + T * .06, p.y * 7.)); c = mix(c, vec3(.2, .3, .55), ramp(.5, .75, veil) * .6);
        if (p.y < sky) { float d = sky - p.y, z = .09 / (d + .035); vec2 w = vec2(p.x * z * 5., z * 7. + T * .9); float s = clouds(w) * .7 + noise(w * vec2(3., 5.) - T) * .3; c = mix(vec3(.12, .24, .5), vec3(.015, .03, .09), ramp(.0, .42, d)); c += vec3(.12, .22, .38) * ramp(.52, .72, s);
          float path = exp(-pow(abs(p.x - m.x) / (.05 + d * .3), 2.) * 2.); c = mix(c, vec3(1., .96, .8), ramp(.5, .6, s) * path); }
        return c; }` }, words: [{ say: 'Deep down', at: 0.04, step: 0.014, takes: 0.3, x: 0.42, y: 0.78, size: 0.22, tall: { x: 0.5 }, square: { x: 0.5 } }] },

    { name: 'jelly', beats: 0.5, scene: { look: 'print', inks: ['#2a0a4a', '#6a1f8f', '#c13fb0', '#ff7ac0', '#ffc6de', '#fff4f7'], grain: 0.5, code: SPECKS + `
      vec3 scene(vec2 p) { p *= .92; vec2 q = p - vec2(0., .1 + .05 * T); float beat = .5 + .5 * sin(T * 7.), w = .3 + .03 * beat, dome = length(q * vec2(1., 1.15 + .1 * beat)) - w; vec3 c = mix(vec3(.45, .1, .55), vec3(.14, .03, .28), ramp(-.1, .8, length(p - vec2(0., .1)))); c += .25 * specks(p, 13.);
        for (int i = 0; i < 9; i++) { float f = float(i) - 4., x = f * .058 + .03 * sin(q.y * 11. + T * 6. + f) * ramp(0., -.4, q.y); float d = abs(q.x - x) - (.011 + .006 * rnd(f + 20.)); if (q.y < -.02 && q.y > -.62 - .1 * rnd(f + 30.)) c = mix(c, mix(vec3(1., .55, .8), vec3(.6, .15, .6), ramp(-.05, -.6, q.y)), fill(d)); }
        float hem = -.03 + .02 * sin(q.x * 44. + T * 5.); if (dome < 0. && q.y > hem) { float n = -dome / w; vec3 j = mix(vec3(1., .86, .92), vec3(.95, .3, .68), ramp(.02, .55, n)); j = mix(j, vec3(1., .62, .82), ramp(.35, .9, .5 + .5 * sin(atan(q.x, q.y + .1) * 17.)) * .6 * ramp(.0, .3, n)); j += ramp(.09, .05, length(q - vec2(-.12, .17))) * .5; c = j; }
        return c; }` } },
    { name: 'shoal', beats: 0.5, scene: { look: 'print', inks: ['#013a3f', '#04716c', '#19b39a', '#8ff0cf', '#f4fff0', '#ff6b3d'], grain: 0.4, code: `
      float fish(vec2 q) { float body = length(q * vec2(1., 2.3)) - .1, tail = max(abs(q.y) - (q.x + .06) * -.62, abs(q.x + .13) - .045); return min(body, tail); }
      vec3 scene(vec2 p) { vec3 c = mix(vec3(.02, .3, .3), vec3(.1, .72, .62), ramp(-.5, .6, p.y + .3 * p.x)); c += .12 * ramp(.5, .8, clouds(vec2(p.x * 3. - p.y * 2., T * .7)));
        for (int l = 0; l < 3; l++) { float f = float(l), s = 3.3 - f * .75; vec2 q = turn(-.16) * p * s + vec2(-T * (1.6 + f * .8) + f * 3.1, f * .4); q.y += .08 * sin(q.x * 2. + T * 5.); vec2 i = floor(q / vec2(.46, .3)); q.x += .23 * mod(i.y, 2.); i = floor(q / vec2(.46, .3)); vec2 z = q - (i + .5) * vec2(.46, .3); z.y += .012 * sin(z.x * 30. - T * 30. + rnd(i) * 6.); float d = fish(z) / s; bool odd = l == 2 && rnd(i + 3.) > .86; vec3 k = odd ? vec3(1., .42, .22) : mix(vec3(.02, .42, .42), vec3(.9, 1., .92), f / 2.); k *= .72 + .5 * ramp(-.05, .05, z.y); if (length(z - vec2(.055, .012)) < .011) k = vec3(.0, .15, .17); c = mix(c, k, fill(d) * step(.18, rnd(i + f * 7.))); }
        return c; }` } },
    { name: 'eye', beats: 0.5, scene: { look: 'print', inks: ['#0b1028', '#23305c', '#51639a', '#a3b4d8', '#ffb52e', '#fff2c0'], grain: 0.55, code: `
      vec3 scene(vec2 p) { float r = length(p * vec2(.86, 1.)), a = atan(p.y, p.x); float fold = clouds(vec2(r * 9. - .4 * sin(a * 3.), a * 1.2)) ; vec3 c = mix(vec3(.1, .14, .3), vec3(.5, .58, .8), fold * ramp(-.6, .5, p.y + .3 * r)); c *= .55 + .7 * ramp(.35, .55, abs(fract(r * 6.5 + .5 * fold) - .5) * 2.);
        float lid = .24 - .05 * sin(p.x * 4. + 1.) - .5 * p.x * p.x, low = -.2 + .42 * p.x * p.x; if (p.y < lid && p.y > low) { vec2 g = p - vec2(-.02 + .06 * K, .0); float q = length(g); c = vec3(.05, .05, .12); vec3 iris = mix(vec3(1., .85, .45), vec3(.85, .45, .08), ramp(.05, .2, q)) * (.7 + .5 * noise(vec2(atan(g.y, g.x) * 14., q * 9.))); c = mix(c, iris, ramp(.205, .195, q)); c = mix(c, vec3(.02, .02, .06), fill(slab(g, vec2(.12, .035), .03))); c += ramp(.045, .03, length(g - vec2(-.09, .09))); c *= .35 + .65 * ramp(.0, .09, lid - p.y); }
        return c; }` } },
    { name: 'bubbles', beats: 0.5, scene: { look: 'print', inks: ['#c2410c', '#ff6b1a', '#ffa14a', '#ffd79a', '#fff7e6', '#7a1f08'], grain: 0.45, code: `
      vec3 scene(vec2 p) { vec3 c = mix(vec3(.8, .27, .05), vec3(1., .62, .26), ramp(-.5, .5, p.y)); c += .1 * sin(p.x * 9. + p.y * 4. + T * 3.);
        for (int i = 0; i < 22; i++) { float f = float(i), z = .025 + .1 * pow(rnd(f + 2.), 2.); vec2 o = vec2((rnd(f + 50.) - .5) * 1.9 + .03 * sin(T * 6. + f), mod(rnd(f + 90.) + T * (.4 + z * 5.), 1.4) - .7), q = p - o; float r = length(q) / z; if (r < 1.) { c = mix(c, vec3(1., .8, .5), .25 + .35 * pow(r, 4.)); c = mix(c, vec3(1., .97, .9), ramp(.86, .95, r) * (.4 + .6 * ramp(-.6, .8, q.y / z - q.x / z))); c = mix(c, vec3(1.), ramp(.24, .16, length(q / z - vec2(-.38, .42)))); c = mix(c, vec3(.75, .25, .06), .45 * ramp(.5, .95, r) * ramp(.2, -.9, q.y / z)); } }
        return c; }` } },

    { name: 'window', beats: 2, scene: { look: 'print', inks: ['#05080f', '#14203a', '#1c5a78', '#35a7b8', '#a7e7e4', '#c98a3a', '#f6d79a'], grain: 0.5, code: SPECKS + `
      // a thick brass window; something very big goes past
      vec3 scene(vec2 p) { float r = length(p), R0 = .4; vec3 wall = mix(vec3(.05, .07, .13), vec3(.12, .16, .28), ramp(-.4, .6, p.y - .2 * p.x)); wall *= .85 + .25 * noise(p * vec2(4., 60.)); vec3 c = wall;
        if (r < R0) { vec3 sea = mix(vec3(.04, .2, .32), vec3(.22, .68, .74), ramp(-.4, .45, p.y + .2 * sin(p.x * 2. + T))); sea += .2 * ramp(.55, .8, clouds(vec2(p.x * 4. + p.y * 1.5, T * .5))) * ramp(-.2, .4, p.y); sea = mix(sea, vec3(.8, 1., .95), specks(p, 15.) * .6);
          vec2 q = p - vec2(.95 - 1.15 * K, -.02 + .03 * sin(T * 2.)); float thick = .235 * pow(ramp(-.72, -.35, q.x), .6) * ramp(1.25, .1, q.x), mid = .03 * sin(q.x * 3.), skin = max(abs(q.y - mid) - thick, -q.x - .7); vec3 k = mix(vec3(.02, .05, .12), vec3(.1, .3, .42), ramp(-.08, .2, q.y - mid)); if (q.y < mid - .06) k = mix(k, vec3(.45, .75, .78), .5 * ramp(.2, .6, .5 + .5 * sin((q.y - mid) * 170.)) * ramp(.5, .0, q.x)); float slit = length((q - vec2(-.44, .015)) * vec2(1., 1.15)); k = mix(k, vec3(.02, .04, .08), ramp(.05, .042, slit)); k = mix(k, vec3(1., .8, .42), ramp(.036, .03, slit)); k = mix(k, vec3(.02), ramp(.02, .015, slit)); k += ramp(.009, .005, length(q - vec2(-.452, .028))); sea = mix(sea, k, fill(skin)); c = sea * (.55 + .5 * ramp(R0, R0 - .13, r)); c += .16 * ramp(.03, .0, abs(p.x + p.y * .8 + .23)) * ramp(R0, .1, r); }
        float ring = abs(r - .445) - .05; if (ring < 0.) { float a = atan(p.y, p.x), lit = .5 + .5 * dot(normalize(p), normalize(vec2(-.5, .8))) * sign(r - .445); c = mix(vec3(.24, .13, .06), vec3(1., .82, .5), .15 + .75 * lit); vec2 b = vec2(mod(a + .2618, .5236) - .2618, r - .445); b.x *= .445; float bolt = length(b); c = mix(c, vec3(.2, .11, .05), ramp(.026, .022, bolt)); c = mix(c, vec3(1., .86, .56), ramp(.019, .013, length(b - vec2(-.002, .003)))); }
        c *= mix(.45, 1., ramp(.0, .05, abs(r - .52) + step(r, .5))); return c; }` } },

    { name: 'trench', beats: 3, scene: { look: 'print', inks: ['#02040c', '#081530', '#10305c', '#1f6088', '#57b6c4', '#ffb03a', '#fff2c2'], grain: 0.55, drive: (t) => ({ A: Math.min(1, Math.max(0, (t - 0.12) / 0.5)) }), code: SPECKS + `
      vec3 scene(vec2 p) { vec3 c = mix(vec3(.02, .06, .15), vec3(.12, .42, .55), ramp(-.1, .62, p.y + .06 * sin(p.x * 3.))); for (int i = 0; i < 5; i++) { float f = float(i), x = (f - 2.) * .3 + .08 * sin(T * .6 + f * 2.); c += vec3(.1, .26, .28) * ramp(.09, .0, abs(p.x - x + (p.y - .5) * (.25 * (f - 2.)))) * ramp(-.2, .5, p.y) * .7; }
        for (int i = 0; i < 4; i++) { float f = float(i), gap = .62 - f * .13, x = abs(p.x + .06 * sin(f * 3.)) + .09 * (noise(vec2(p.y * 6. + f * 9., f + step(0., p.x) * 5.)) - .5) + .05 * noise(vec2(p.y * 23., f)) + .12 * p.y; if (x > gap + .28) c = mix(vec3(.05, .17, .28), vec3(.01, .02, .05), f / 3.) * (.8 + .5 * noise(p * vec2(9., 30.))); }
        vec2 l = vec2(.04 * sin(T * 1.7), .11 + .02 * sin(T * 2.3)); float r = length(p - l); c += vec3(1., .5, .12) * A * exp(-r * 7.) * .8; c += vec3(.9, .8, .5) * specks(p, 18.) * A * exp(-r * 3.5); vec2 q = p - vec2(l.x * .4, -.06); float face = length(q * vec2(.72, 1.)) - .17; if (face < 0.) c = vec3(.02, .03, .07) + vec3(.5, .24, .06) * A * ramp(-.03, .0, face) * ramp(-.05, .16, q.y);
        for (int s = -1; s < 2; s += 2) c += vec3(1., .75, .3) * A * ramp(.017, .011, length(q - vec2(float(s) * .085, .03)));
        float arm = abs(length((p - vec2(l.x * .5 + .07, .105)) * vec2(1., .8)) - .07) - .004; if (p.x > l.x - .005 && p.y > .09) c = mix(c, vec3(.3, .18, .08), fill(arm) * A); return mix(c, vec3(1., .96, .78), ramp(.03, .022, r) * A); }` }, words: [{ say: 'something is awake.', at: 0.22, step: 0.017, takes: 0.3, y: 0.86, size: 0.19 }] },

    { name: 'sonar', beats: 2, scene: { look: 'print', inks: ['#010b08', '#03281d', '#076b45', '#17c97a', '#b4ffd0'], grain: 0.6, code: `
      vec3 scene(vec2 p) { float r = length(p), a = atan(p.y, p.x), hand = T * 5.2 + 1.2, behind = mod(hand - a, 6.28318); vec3 c = vec3(.01, .1, .07) * ramp(.9, .2, r); float rings = ramp(.004, .001, abs(mod(r + .055, .11) - .055)); c += vec3(.02, .3, .2) * (rings + ramp(.003, .001, min(abs(p.x), abs(p.y)))) * step(r, .47); if (r < .47) c += vec3(.05, .75, .45) * exp(-behind * 1.5) * .75; c = mix(c, vec3(.1, .8, .5), ramp(.006, .002, abs(r - .47)));
        for (int i = 0; i < 6; i++) { float f = float(i), aa = rnd(f + 3.) * 6.28, rr = .13 + .28 * rnd(f + 8.); vec2 o = vec2(cos(aa), sin(aa)) * rr; float seen = exp(-mod(hand - aa, 6.28318) * 1.1); c += vec3(.6, 1., .8) * ramp(.016, .008, length(p - o)) * seen; }
        vec2 o = vec2(-.2, .16); float big = length((p - o) * turn(.5) * vec2(.55, 1.)) + .02 * noise(p * 40.); float seen = exp(-mod(hand - atan(o.y, o.x), 6.28318) * .8); return c + vec3(.7, 1., .82) * ramp(.075, .06, big) * seen; }` } },
    { name: 'scales', beats: 0.5, scene: { look: 'print', inks: ['#4a0714', '#a3122b', '#f03a47', '#ff8a72', '#ffd9c2'], grain: 0.45, code: `
      vec3 scene(vec2 p) { p = turn(.35) * p; p.x += .02 * sin(p.y * 7. + T * 9.); vec3 c = vec3(.25, .02, .06); for (int k = 0; k < 2; k++) { vec2 g = vec2(.2, .17), q = p + (k == 0 ? vec2(0.) : g * .5); vec2 i = floor(q / g), z = (fract(q / g) - .5) * g; for (int j = 1; j >= 0; j--) { vec2 w = z - vec2(0., g.y * (float(j) - .3)); float r = length(w); if (r < .108 && w.y < .05) { float shine = .5 + .5 * sin((i.x + i.y - float(j)) * .9 + T * 8.); c = mix(vec3(.55, .05, .13), vec3(1., .5, .4), ramp(.02, .1, r) * (.35 + .65 * shine)); c = mix(c, vec3(1., .86, .76), ramp(.092, .1, r) * shine); } } } return c; }` } },
    { name: 'tentacle', beats: 0.5, scene: { look: 'print', inks: ['#0c4a2f', '#128a55', '#3fd08a', '#c4f7cf', '#5a1846', '#e0559a', '#ffc4dc'], grain: 0.45, code: `
      vec3 scene(vec2 p) { vec3 c = mix(vec3(.05, .36, .22), vec3(.25, .82, .55), ramp(-.5, .6, p.y - p.x * .4)); c += .1 * sin(length(p - .5) * 40. - T * 9.); float best = 9., side = 0., along = 0., wide = 0.; for (int i = 0; i < 90; i++) { float s = float(i) / 89., a = 1.9 + s * 5.4 + .15 * sin(T * 5.); float rad = .52 * (1. - s * .9); vec2 o = vec2(.12, -.03) + vec2(cos(a), sin(a)) * rad + vec2(0., -.03 * s), q = p - o; float w = .125 * (1. - s) + .014, d = length(q) - w; if (d < best) { best = d; side = dot(q, vec2(cos(a), sin(a))) / w; along = s + dot(q, vec2(-sin(a), cos(a))) / (rad * 5.4 + .02); wide = w; } }
        c *= mix(.6, 1., ramp(-.01, .07, best)); if (best < 0.) { c = mix(vec3(.4, .1, .32), vec3(.96, .42, .66), ramp(-1., .7, side)); float n = pow(along, .8) * 24., f = (fract(n) - .5); vec2 u = vec2(side + .5, f * 1.1); float r = length(u); if (side < .2) { c = mix(c, vec3(1., .8, .88), ramp(.42, .36, r)); c = mix(c, vec3(.55, .14, .4), ramp(.2, .15, r)); } c += .25 * ramp(.25, .0, abs(side - .62)); }
        return c; }` } },
    { name: 'beam', beats: 2, scene: { look: 'print', inks: ['#05060f', '#141a3a', '#2f3b70', '#7f86b0', '#ffd98a', '#fffbe6'], grain: 0.5, drive: (t) => ({ A: -2.5 + 2.2 * t }), code: `
      vec3 scene(vec2 p) { vec2 lamp = vec2(-.45, .2), q = p - lamp; vec3 c = mix(vec3(.16, .2, .4), vec3(.03, .04, .1), ramp(-.1, .5, p.y)); float fog = clouds(vec2(p.x * 2. - T * .15, p.y * 4.)); c += .1 * fog; float a = atan(q.y, q.x), swing = sin(A) * .34 + .02, d = abs(a - swing); float cone = ramp(.17, .02, d) * step(0., q.x) * exp(-length(q) * .55); c += vec3(1., .85, .5) * cone * (.65 + .7 * fog);
        float sea = -.2 + .012 * sin(p.x * 21. + T * 4.); if (p.y < sea) { c = mix(vec3(.1, .13, .28), vec3(.02, .03, .08), ramp(.0, .3, sea - p.y)); c += vec3(1., .85, .5) * ramp(.55, .7, noise(vec2(p.x * 14. + T, (sea - p.y) * 60. - T * 2.))) * cone * 1.3; c += .12 * ramp(.6, .75, noise(vec2(p.x * 20., p.y * 90. + T * 3.))); }
        float rock = -.17 + .1 * exp(-pow((p.x + .45) * 3.2, 2.)) + .03 * noise(vec2(p.x * 22., 1.)) - .5 * ramp(-.2, .1, p.x); if (p.y < rock) c = vec3(.02, .025, .06) * (1. + noise(p * 30.)); vec2 t = p - vec2(-.45, 0.); float w = .045 - .06 * (t.y + .1) * .35; if (abs(t.x) < w && t.y > -.12 && t.y < .16) { c = mod(t.y * 11. + .3, 1.) > .5 ? vec3(.5, .52, .68) : vec3(.12, .13, .27); c *= .6 + .7 * ramp(.03, -.03, t.x); } if (abs(t.x) < .05 && abs(t.y - .165) < .008) c = vec3(.03); if (abs(t.x) < .027 && abs(t.y - .2) < .028) c = vec3(1., .95, .75); if (abs(t.x) < .034 - (t.y - .228) * .5 && t.y > .228 && t.y < .275) c = vec3(.03);
        c += vec3(1., .8, .4) * exp(-length(q) * 13.) * .5; return c; }` } },

    { name: 'dark', beats: 4, scene: { look: 'print', inks: ['#000000', '#140a04', '#4a2208', '#c7661a', '#ffc257', '#fff6d6'], grain: 0.55, drive: (t) => ({ A: Math.min(1, t / 0.25) * (1 - 0.94 * Math.max(0, 1 - Math.abs(t - 1.32) / 0.07) - 0.94 * Math.max(0, 1 - Math.abs(t - 1.5) / 0.06)) }), code: `
      // everything gone but the small light. It blinks twice
      vec3 scene(vec2 p) { vec2 l = vec2(.05 * sin(T * 1.9), .13 + .012 * sin(T * 2.7)); float r = length(p - l); vec3 c = vec3(1., .5, .12) * A * (exp(-r * 9.) * .75 + ramp(.35, .0, r) * .08); return mix(c, vec3(1., .96, .82), ramp(.04, .03, r) * A); }` }, words: [{ say: 'Not yet.', at: 0.5, y: 0.7, size: 0.2, stay: true }] },
  ],
};
