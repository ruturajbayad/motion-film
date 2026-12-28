// The sound says the same sentence: a mess, a breath, one note, a line, the end. C minor turning to E flat major.
export default (band) => {
  const at = (n) => band.at(n), b = band.beat(1); band.room(0.7, 0.55);
  // too many notes, literally
  const all = ['C4', 'D#5', 'G4', 'F#4', 'B4', 'C#5', 'A4', 'D5', 'F4', 'G#4', 'A#4', 'E5']; for (let i = 0; i < 46; i++) { const t = 0.02 + i * 0.022; band.play(['pizz', 'marimba', 'harp'][i % 3], all[(i * 7) % 12], t, { gain: 0.07 + 0.002 * i, len: 0.35, soft: 5200, pan: ((i * 5) % 9) / 9 - 0.45 }); if (i % 3 === 0) band.hit('click', t, { gain: 0.12, soft: 7000, pan: ((i * 2) % 7) / 7 - 0.4 }); }
  for (let i = 0; i < 13; i++) band.hit('click', 0.52 + i * 0.03, { gain: 0.16, soft: 5000 }); band.play('bass', 'C2', 0.5, { gain: 0.3, len: 1, soft: 1500 }).hit('thud', 0.5, { gain: 0.3, soft: 500, pick: 0 });
  band.silence(at('breath'), 0.05);
  // one long breath
  const d = at('breath'); band.play('piano', 'D#2', d + 0.02, { gain: 0.3, soft: 1000, len: 4 }).play('piano', 'A#4', d + 0.2, { gain: 0.16, soft: 2200, room: 0.9 }); for (const [i, n, g] of [['cello', 'D#3', 0.11], ['cello', 'A#3', 0.09], ['violin', 'G4', 0.08]]) band.hold(i, n, d + 0.1, at('one') + 0.3, { gain: g, soft: 2400, rise: 0.9, fall: 0.7 });
  // one page, one thought
  const o = at('one'); band.play('marimba', 'D#4', o + 0.2, { gain: 0.26, len: 1.4, soft: 4000 }).play('bass', 'C2', o + 0.2, { gain: 0.34, len: 1.4, soft: 1800 }).play('marimba', 'G4', o + 0.78, { gain: 0.26, len: 1.4, soft: 4000 }).play('bass', 'G#1', o + 0.78, { gain: 0.34, len: 1.4, soft: 1800 }); band.hit('thud', o + 0.34, { gain: 0.3, soft: 420, pick: 0 }); band.hold('cello', 'C3', o, at('line') + 0.2, { gain: 0.07, soft: 1800 });
  // the line is drawn: a bow moves as the pen moves
  const l = at('line'), draw = (t) => 0.05 + 0.12 * Math.min(1, Math.max(0, (t - l) / 1.3)); for (const [i, n] of [['cello', 'G#2'], ['cello', 'D#3'], ['violin', 'C4'], ['violin', 'D#4']]) band.hold(i, n, l, l + 1.45, { gain: draw, soft: (t) => 1500 + 1800 * draw(t) * 6, rise: 0.25, fall: 0.35 }); for (const [i, n] of [['cello', 'A#2'], ['violin', 'D4'], ['violin', 'F4']]) band.hold(i, n, l + 1.25, at('name') + 0.1, { gain: 0.15, soft: 3000, rise: 0.25, fall: 0.15 }); band.tune('pizz', 'D#4 G4 C5 D#5 | D5 A#4 F4 D4', l, at('name'), { step: 0.375, gain: 0.15, soft: 5000, len: 0.6 });
  // home
  const n = at('name'); band.chord('piano', ['D#2', 'A#2', 'G3', 'D#4', 'A#4'], n, { gain: 0.24, soft: 2400, len: 4 }).hit('boom', n, { gain: 0.26, soft: 240 }).chord('harp', ['D#4', 'G4', 'A#4', 'D#5'], n + 0.05, { gain: 0.13, roll: 0.06, len: 2.5, room: 0.9 }); band.play('piano', 'G5', n + b * 2, { gain: 0.1, soft: 2800, room: 1 });
  for (const [s, g] of [['breath', 0.26], ['one', 0.22], ['line', 0.18], ['name', 0.28]]) band.sweep(at(s), { gain: g, up: 0.24, pan: s.length % 2 ? 0.6 : -0.6 });
};
