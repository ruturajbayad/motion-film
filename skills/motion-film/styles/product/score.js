// Light and tidy. E flat major, plucked strings and marimba over a soft bass. The music carries it; one soft tap is heard.
export default (band, film) => {
  const at = (n) => band.at(n), b = band.beat(1), end = band.end, last = at('name'); band.room(0.6, 0.5);
  const chords = [['D#2', 'A#3', 'D#4', 'G4'], ['C2', 'G3', 'D#4', 'G4'], ['G#1', 'G#3', 'C4', 'D#4'], ['A#1', 'A#3', 'D4', 'F4']];
  for (let i = 0, t = 0; t < last - 0.1; i++, t += b * 4) { const [low, ...top] = chords[i % 4], stop = Math.min(last, t + b * 4); band.play('bass', low, t, { gain: 0.32, soft: 1600, len: 1.4 }).play('bass', low, t + b * 2.5, { gain: 0.2, soft: 1400, len: 0.8 }); top.forEach((n, j) => band.hold(j ? 'violin' : 'cello', n, t, stop + 0.25, { gain: 0.05 + 0.012 * Math.min(4, i), soft: 2200, rise: 0.5, fall: 0.4 })); [0, 1, 2, 1, 2, 0, 1, 2].forEach((j, n) => { const w = t + n * b * 0.5; if (w < last - 0.1) band.play('marimba', top[j].replace(/\d/, (d) => +d + 1), w, { gain: n % 4 ? 0.1 : 0.14, soft: 3800, len: 0.8, pan: n % 2 ? 0.25 : -0.25, loose: 0.006 }); }); }
  band.pattern('shaker', 'x.o.x.o.', at('app'), last, { gain: 0.05, soft: 8000, pan: 0.3 }).pattern('thud', 'X...x...', at('app') + 0.4, last, { gain: 0.2, soft: 500, pick: 0 });
  band.tune('pizz', 'G5 . A#5 G5 | . F5 D#5 . | D#5 . G5 D#5 | . D5 A#4 .', at('app') + 0.8, last, { step: 0.5, gain: 0.12, soft: 5200, len: 0.7 });
  band.hit('log', at('app') + 1.55, { gain: 0.1, soft: 3200, pick: 0 });
  for (const s of film.shots) if (s.enter) band.sweep(s.from + s.enter.takes * 0.5, { gain: 0.2, up: 0.4, down: 0.45, tone: 750, pan: 0.7 });
  const n = last + 0.4; band.chord('piano', ['D#2', 'A#2', 'G3', 'D#4', 'G4'], n, { gain: 0.2, soft: 2600, len: 3.2 }).chord('harp', ['D#4', 'G4', 'A#4', 'D#5', 'G5'], n, { gain: 0.13, roll: 0.05, len: 3, room: 0.8 }).hit('thud', n, { gain: 0.3, soft: 420, pick: 0 }).play('harp', 'D#6', last + 0.86, { gain: 0.14, soft: 6000, len: 2, room: 0.9 }); for (const [i, m] of [['cello', 'D#3'], ['cello', 'A#3'], ['violin', 'G4']]) band.hold(i, m, last, end - 0.2, { gain: 0.08, soft: 2400, rise: 0.4, fall: 1.2 });
};
