// Bright and busy, never pushy. C major. Marimba counts, plucked strings answer, a small drum keeps time.
export default (band, film) => {
  band.room(0.5, 0.45); const at = (n) => band.at(n), b = band.beat(1), last = at('end') + 0.4;
  band.tune('bass', 'C2 . E2 G2 | A1 . C2 E2 | F2 . A2 C3 | G2 . F2 D2', 0, last, { gain: 0.38, soft: 2200, len: 0.5 }).tune('marimba', 'C5 G4 E5 G4 | C5 G4 D5 E5 | A4 E4 C5 E4 | A4 E4 B4 C5 | A4 F4 C5 F4 | A4 C5 F5 C5 | B4 G4 D5 G4 | B4 D5 G5 D5', 0, last, { step: 0.5, gain: 0.17, soft: 4800, len: 0.6, pan: -0.25 }).tune('pizz', '. . . E5 | . D5 C5 . | . . . C5 | . B4 A4 . | . . . F5 | . E5 C5 . | . . . D5 | . B4 G4 .', 0, last, { step: 0.5, gain: 0.17, soft: 6000, len: 0.5, pan: 0.25 });
  band.pattern('thud', 'X.......X.x.....', 0, last, { gain: 0.42, soft: 800, pick: 0 }).pattern('click', '....X.......X...', 0, last, { gain: 0.24, soft: 9000 }).pattern('shaker', 'x.x.x.xo', at('count'), last, { gain: 0.07, soft: 9000, pan: 0.35 });
  // the counter ticks as it runs, slower and slower
  for (let i = 0; i < 26; i++) { const q = i / 26, t = 0.3 + 1.6 * (1 - (1 - q) ** 0.25); band.hit('click', at('count') + t, { gain: 0.09, soft: 6000, pan: i % 2 ? 0.3 : -0.3 }); }
  // one note for each bar, climbing
  ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'G5', 'C6'].forEach((n, i) => band.play('harp', n, at('months') + 0.5 + i * 0.05, { gain: i === 11 ? 0.2 : 0.09, soft: 5000, len: 1 }));
  for (const [i, n] of [['cello', 'C3'], ['cello', 'G3'], ['violin', 'E4']]) band.hold(i, n, at('growth') + 0.3, last, { gain: (t) => 0.02 + 0.08 * Math.min(1, Math.max(0, (t - at('growth')) / 2.6)), soft: 2600, rise: 0.4, fall: 0.2 });
  for (const s of film.shots) if (s.enter) band.sweep(s.from + s.enter.takes * 0.5, { gain: 0.3, up: 0.3, down: 0.35, tone: 950, pan: 0.7 });
  band.chord('pizz', ['C3', 'G3', 'E4', 'C5'], last, { gain: 0.24, roll: 0.01, len: 1.2 }).chord('harp', ['C4', 'E4', 'G4', 'C5', 'E5'], last, { gain: 0.14, roll: 0.03, len: 2.4, room: 0.8 }).play('bass', 'C2', last, { gain: 0.42, len: 2, soft: 2000 }).hit('thud', last, { gain: 0.45, soft: 800, pick: 0 }).play('marimba', 'G5', last + b, { gain: 0.14, len: 1 }).play('marimba', 'E5', last + b * 1.5, { gain: 0.13, len: 1 }).play('marimba', 'C5', last + b * 2, { gain: 0.16, len: 1.4 });
};
