// A small acoustic band having a good time. A major. Plucked strings carry the tune, the double bass walks,
// congas and shaker keep it moving. It thins out once, before the cup, so that the return feels like sunshine.
export default (band) => {
  const at = (n) => band.at(n), cup = at('cup'), drip = at('drip'), name = at('name'), b = band.beat(1); band.room(0.45, 0.4);
  const groove = (from, to, full = 1) => {
    band.pattern('shaker', 'xoXoxoXo', from, to, { gain: 0.1, soft: 9000, pan: 0.35, swing: 0.12 }).pattern('conga', 'X..x..x.|x..x.oX.', from, to, { gain: 0.3 * full, pick: 1, swing: 0.12, pan: -0.25 }).pattern('conga', '......o.|....x..x', from, to, { gain: 0.26 * full, pick: 2, swing: 0.12, pan: -0.1 });
    band.pattern('thud', 'X.......X.....o.', from, to, { gain: 0.5 * full, soft: 900, pick: 0 }).pattern('click', '....X.......X...', from, to, { gain: 0.26 * full, soft: 9000 }).pattern('ghost', '....x.......x..o', from, to, { gain: 0.12 * full, soft: 6000 }); };
  band.tune('bass', 'A1 . A1 C#2 | D2 . D2 F#2 | E2 . E2 G#1', 0, cup, { gain: 0.42, soft: 2600, len: 0.5 }); groove(0, cup);
  const tune = 'C#5 . E5 A4 | . B4 C#5 . | D5 . F#5 D5 | . A4 . B4 | B4 . E5 B4 | . G#4 A4 .';
  band.tune('pizz', tune, 0, cup, { step: 0.25, gain: 0.2, soft: 7000, pan: 0.2, len: 0.5 }).tune('marimba', 'A3 . . E4 | . . C#4 . | D4 . . A3 | . . F#4 . | E4 . . B3 | . . G#3 .', 0, cup, { step: 0.25, gain: 0.17, soft: 5000, pan: -0.3, len: 0.6 });
  // the breath
  band.hold('cello', 'D3', cup, drip, { gain: 0.1, soft: 2600 }).hold('violin', 'A3', cup, drip, { gain: 0.085, soft: 3400 }).hold('violin', 'F#4', cup, drip, { gain: 0.07, soft: 3400 });
  band.tune('harp', 'D4 F#4 A4 D5 | F#5 D5 A4 F#4 | E4 A4 B4 E5', cup, drip, { step: 0.25, gain: 0.15, len: 1.6, room: 0.8 }).pattern('shaker', 'o.x.o.x.', cup, drip, { gain: 0.08, soft: 8000 }).play('bass', 'D2', cup, { gain: 0.4, soft: 2000, len: 1.6 }); band.pattern('ghost', 'ooxxXX', drip - b * 1.5, drip, { gain: 0.22, soft: 7000 });
  // back in, and home
  groove(drip, name, 1.1); band.tune('bass', 'D2 . F#2 A2 | E2 . G#1 B1', drip, name, { gain: 0.45, soft: 2800, len: 0.5 }).tune('pizz', 'F#5 . D5 A4 | . D5 F#5 . | E5 . B4 G#4 | B4 C#5 D5 E5', drip, name, { step: 0.25, gain: 0.22, soft: 7000, pan: 0.2, len: 0.5 }).tune('marimba', 'D4 . . A3 | . F#4 . . | E4 . . B3 | . G#4 . B4', drip, name, { step: 0.25, gain: 0.19, soft: 5000, pan: -0.3, len: 0.6 });
  band.chord('pizz', ['A3', 'C#4', 'E4', 'A4'], name, { gain: 0.24, len: 1.2, roll: 0.012 }).chord('harp', ['A2', 'E4', 'A4', 'C#5', 'E5'], name, { gain: 0.16, len: 3, roll: 0.03, room: 0.8 }).play('bass', 'A1', name, { gain: 0.5, len: 2.4, soft: 2200 }).hit('thud', name, { gain: 0.55, soft: 900, pick: 0 }).hit('tamb', name, { gain: 0.08, soft: 9000 });
  band.play('marimba', 'E5', name + b, { gain: 0.16, len: 1, pan: 0.2 }).play('marimba', 'C#5', name + b * 1.5, { gain: 0.15, len: 1, pan: -0.2 }).play('marimba', 'A4', name + b * 2, { gain: 0.18, len: 1.6 }).play('bass', 'A1', name + b * 2, { gain: 0.36, len: 1.4, soft: 1800 });
  // a wooden tap on the quick cuts, air on the big ones
  for (const [i, n] of ['rain', 'cups', 'leaf', 'steam', 'rings', 'dawn'].entries()) band.hit(i % 2 ? 'claves' : 'log', at(n), { gain: 0.24, soft: 6000, pan: i % 2 ? 0.3 : -0.3 });
  for (const n of ['sunrise', 'swirl', 'cup', 'drip', 'name']) band.sweep(at(n), { gain: 0.3, tone: 1000, pan: n.length % 2 ? 0.6 : -0.6 });
};
