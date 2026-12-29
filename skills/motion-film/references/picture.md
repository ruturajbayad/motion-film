# Picture: writing film.js

Contents: the file · scenes · looks · 3D · drawing on top · camera · transitions · words · kit · shapes · rules · speed

## The file

```js
export default {
  size: [1920, 1080], fps: 60, bpm: 120,
  blur: 4,                        // motion blur: 0 off, 4 good, 8 fine. Makes rendering that many times slower
  loop: false,                    // true: the last frame leads into the first
  secret: ['Acme', 'acme.com'],   // check fails if these appear in any text
  fonts: { Brand: { file: 'brand.woff2', track: -0.02 } },   // only fonts the person may use
  images: { shot: 'screen.png' }, // next to film.js
  shots: [
    { name: 'open',
      seconds: 2.5,               // or beats: 4
      paper: '#f4efe6',           // plain background
      scene: { code: `vec3 scene(vec2 p) { return vec3(0.); }` },   // light and material
      over(g, info) {},           // crisp drawing on top (Canvas 2D)
      camera: (t, k) => ({ x: 0, y: 0, zoom: 1 + 0.05 * k, turn: 0 }),
      enter: { how: 'push', takes: 0.8, from: 'right' },
      words: [{ say: 'Hello.', at: 0.4, y: 0.8, size: 0.2 }] },
  ],
};
```

`t` is seconds since the shot began, `k` goes 0 to 1 through it. During the next shot's transition a shot runs on, so `k` may pass 1.

## Scenes: light and material

`scene.code` is GLSL for WebGL 2 and must define `vec3 scene(vec2 p)`, which gives the colour at a point. `p` is 0,0 in the middle; y runs from -.5 to .5 in a wide film, x from -.36 to .36 in a tall one.

You also have: `T` seconds, `K` progress, `H` half the frame, `A B C D` numbers from `drive: (t, k) => ({ A: … })`, `PI`.

| | |
|---|---|
| `rnd(n)`, `rnd(vec2)` | a fixed random number, the same on every computer |
| `noise(p)`, `clouds(p)` | smooth randomness; clouds has detail |
| `ramp(a, b, x)` | smooth step from a to b (also backwards) |
| `turn(angle)` | rotation: `turn(.3) * p` |
| `disc(p, r)`, `slab(p, half, round)`, `strip(p, a, b, r)` | distance to flat shapes |
| `fill(d)` | a distance as a crisp shape: `c = mix(c, red, fill(disc(p, .2)))` |

## Looks

- **clean**, the default: full size, smooth edges. `scene.grain` 0 to 1 adds film grain; 0.1 to 0.2 suits dark, slow films.
- **print**: `scene: { look: 'print', inks: ['#…', …], grain: 0.5, cell: 4 }`. Up to 8 inks, mixed with dots. `cell` is the dot size. Give it a dark, a light and the real colours of the subject: a shadow without its own ink turns into the wrong colour. `paint(g, { t, k, w, h })` draws on this low-resolution layer, so the drawing is printed too.

## 3D

Define `float solid(vec3 p)`, the distance to the nearest surface, from `ball`, `brick`, `drum`, and `melt(a, b, k)` to join softly. Then:

```glsl
float solid(vec3 p) { p.xz = turn(T * .4) * p.xz; return melt(ball(p, .5), brick(p - vec3(.5, 0, 0), vec3(.3), .05), .2); }
vec3 scene(vec2 p) {
  vec3 eye = vec3(0, .4, 3.), ray = lens(p, eye, vec3(0), 1.7);
  float t = march(eye, ray, 8.); if (t < 0.) return vec3(.1);
  vec3 q = eye + ray * t, n = normal(q), light = normalize(vec3(-.6, .8, .5));
  float lit = max(dot(n, light), 0.) * shade(q + n * .005, light, 3.);
  return vec3(.9, .4, .3) * (.3 + lit) * (.5 + .5 * crease(q, n));
}
```

`shade` is shadow, `crease` darkens corners. What makes it look real: a coloured shadow (never black), one highlight, a slightly bright rim, something for it to stand on.

## Drawing on top: over(g, info)

Canvas 2D at full size, in pixels. `info` has `t, k, W, H, unit, tall, images, clamp, mix, ease, kit`. `unit` is the short side: multiply sizes by it and the film works in every shape.

`ease.out(q, power)`, `ease.in`, `ease.both`, `ease.spring(q)`: `q` runs from 0 to 1.

## Living sentences

`{ flow: 'Tap your Mac.', at: -0.1, every: 0.2, size: 0.1, color, accent }` in `words`: words arrive one by one, take their colour from `accent` to `color`, and push the others aside. Long lines divide themselves in narrow films. A list gives control: `flow: ['Tap', { gap: 0.2, at: 1 }, { say: 'Mac.', at: 0.6, until: 2 }, '|', 'new line']`. A gap opens room for a picture. `swap: [{ font, at, until }]` shows a word in other letters for a moment. `enter: 'type'` types it with a caret. `behind: true` puts the line behind the drawing.

`i.lines[0](t)` tells `over` and `top` where the line is now: `box`, `words`, `gaps[0].mid`, `caret`.

## More layers of a shot

| | |
|---|---|
| `ground` | `{ top, bottom, dots, waves: [{ x, y, at }] }`, soft light with a living pattern; a wave runs through the dots. Or `{ base, lights: [{ x, y, r, color }], pulse }`, glowing colours that drift behind the words; let `pulse` jump with the beat. Or `{ image, from, to, veil, shade, soft }`, a picture that moves slowly |
| `lens` | `{ from, takes, drift, leave }`, how the whole shot is seen, words included. Or a function of `t, k` |
| `top(g, i)` | like `over`, but in front of the words: hands and pointers |
| `cues` | `{ tap: [1.2], pop: [1.3] }`, moments for the score (`film.cues`) |

## Interface parts (also in kit)

`hand`, `cursor` (with a name `label`), `tap` (rings), `press(t, at)`, `pop(t, at)`, `glide([[time, x, y], …], t)` for a hand's path, `handles` (`corners`, `box`, `cross`), `tile`, `chip`, `key`, `toggle`, `slider`, `voice`, `orbit`, `wire`, `laptop`, `picture`, `crop`, `typing`, `chance`. Each is explained in one line in `engine/ui.js`.

## kit

| | |
|---|---|
| `follow([[0, a], [1.2, b]], t)` | glide between values or lists of values |
| `card(g, x, y, w, h, { r, color, shadow, depth, line })` | a rounded card |
| `windowed(g, x, y, w, h, { title }, (w, h) => …)` | an app window; draw inside from 0,0 |
| `phone(g, x, y, w, {}, (w, h) => …)` | a phone |
| `photo(g, img, x, y, w, h, { r, zoom, panX, panY })` | a picture that fills a box, with a slow camera |
| `place(g, img, x, y, w, h)` | a picture or logo as it is. Use this instead of `g.drawImage`, which can shimmer when it shrinks a picture |
| `pointer(g, x, y, size, press)` | a mouse pointer; `press` 0 to 1 plays a click |
| `write(g, text, x, y, px, { font, color, align, a, room })` | small text inside a drawing |
| `tally(g, count(n), x, y, px, { color, align })` | a running number that does not shiver. Give that shot `blur: 0`, or the digits smear into each other |
| `bars`, `graph`, `ring` | charts that build themselves |
| `morph(g, x, y, r, 'circle', 'star', q)` | one shape becoming another: circle, square, diamond, triangle, hexagon, star, flower, drop, or your own function of the angle |

Real screens beat drawn ones. For a real screenshot: `kit.windowed(g, …, (w, h) => kit.photo(g, images.shot, 0, 0, w, h))`, and move the camera to the part that matters.

## Camera

`x` and `y` are where it looks, as shares of the frame from the middle; `zoom` 1 is everything. `still: true` keeps the background in place while the drawing moves, which gives depth.

## Transitions

`enter: { how, takes, from, at }` on the shot that comes in. `how`: fade, push, cover, wipe, iris, zoom, blur, liquid, spin, pixels. `from`: right, left, top, bottom. `at`: the centre for iris, zoom and spin, as shares from the top left. Point it at the thing you are leaving or going to. In a loop the first shot may have one too.

## Words

`{ say, at, x, y, size, font, color, enter, align, stay, until, step, takes, room }`. Place and size are shares of the frame. `font`: serif, sans, wide, or your own. `enter`: rise, drop, type, focus, spread, set. `stay: true` holds to the end. `tall: {…}` and `square: {…}` change any of these for those shapes.

## Rules

- Everything comes from `t` and `k`. No `Math.random`, no clock, nothing remembered between frames: frames are drawn in parallel and out of order.
- Never flash more than three times a second. `check` measures it. Some people get seizures.
- Leave 5% of the frame free at the edges.
- Only pictures, fonts and logos the person has the right to use.

## Speed

Drawing is slowest with 3D scenes and high `blur`. While working, use `sheet` and `frames`. A heavy background may use `cell: 2`. Without a graphics card the engine switches to a light mode by itself: backgrounds at half size, text and drawings at full size. `--detail light` asks for it anywhere, which is handy for a quick look; `--detail full` turns it off.
