// A small dry band in F major with a tune of its own. The music carries the film; effects are rare and quiet.
// Words and things that appear make no sound. film.cues lists the presses, so the few taps stay right when the picture changes.
const CHORDS = [['F2', 'A3', 'C4', 'F4'], ['D2', 'A3', 'D4', 'F4'], ['A#1', 'A#3', 'D4', 'F4'], ['C2', 'G3', 'C4', 'E4']];
export default (band, film) => {
  const bar = band.beat(4), chord = (t) => CHORDS[Math.floor((t + 0.01) / bar) % 4], rise = band.at('rise'), pulled = band.at('pulled'), sign = band.at('sign'); band.room(0.6, 0.45);
  const groove = (from, to, full) => { for (let t = from, n = 0; t < to - 0.05; t += 0.25, n++) { const [low, ...top] = chord(t); if ([0, 3, 6].includes(n % 8)) band.play('bass', low, t, { gain: 0.4, soft: 1800, len: 0.42 }); if ([0, 3, 5, 6].includes(n % 8)) band.play('pizz', top[n % 3], t, { gain: 0.14 * full, soft: 5000, pan: 0.3, len: 0.35 }); } band.pattern('thud', 'X...x...X..x....', from, to, { gain: 0.4 * full, soft: 700, pick: 0 }).pattern('shaker', 'o.xoo.xo', from, to, { gain: 0.055 * full, soft: 7000, pan: 0.3, swing: 0.1 }).pattern('conga', '....o..x....o.xo', from, to, { gain: 0.15 * full, pick: 1, pan: -0.3, soft: 5000 }); };
  groove(1, rise, 0.8); groove(pulled, sign, 1);
  // night: the drums go home, strings grow with the dough
  for (const [n, from] of [['F2', 0], ['C3', 0.6], ['A3', 1.2], ['F4', 1.8]]) band.hold(n < 'D' ? 'cello' : /4/.test(n) ? 'violin' : 'cello', n, rise + from, pulled + 0.1, { gain: 0.085, soft: 1900, rise: 0.8, fall: 0.3 });
  // a small tune over the band, so that the music carries the film. The words themselves are silent
  for (const [from, to] of [[1, rise], [pulled, sign]]) band.tune('marimba', 'C5 . A4 . | F4 . G4 A4 | . . F4 . | D4 . F4 . | D5 . C5 . | A#4 . A4 F4 | . G4 . E4 | G4 . . .', from, to, { step: 0.5, gain: 0.12, soft: 3400, len: 0.7, pan: -0.2 });
  // the only effects: a soft wooden tap where something is pressed. The engine keeps a few and plays them quietly
  for (const c of film.cues) if (c.kind === 'click') band.hit('log', c.t, { gain: 0.24, soft: 3200, pick: 0 });
  for (const s of film.shots.slice(1)) band.sweep(s.from, { gain: s.name === 'sign' || s.name === 'pulled' ? 0.13 : 0.2, tone: 620, up: 0.22, down: 0.24 });
  band.chord('harp', ['F3', 'A3', 'C4', 'F4', 'A4'], sign + 0.06, { gain: 0.2, roll: 0.035, len: 3, room: 0.8 }).play('bass', 'F1', sign + 0.06, { gain: 0.48, soft: 1700, len: 2.6 }).hit('thud', sign + 0.06, { gain: 0.55, soft: 800, pick: 0 }).hold('cello', 'F2', sign + 0.1, sign + 3.1, { gain: 0.08, soft: 1700 });
};
