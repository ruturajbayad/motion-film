// Slow piano over a bed of strings. D flat major, wide open chords, long echoes. Silence is part of the tune.
export default (band, film) => {
  band.room(1.6, 0.95); const at = (n) => band.at(n), end = band.end;
  const bed = [[0, at('drops') + 0.7, ['C#2', 'G#2', 'F3'], ['C#4', 'G#4']], [at('drops') + 0.3, at('light') + 0.6, ['A#1', 'F2', 'C#3'], ['F4', 'G#4']], [at('light') + 0.2, at('name') + 0.6, ['F#1', 'C#2', 'A#2'], ['C#4', 'A#4']], [at('name') + 0.3, end - 0.1, ['C#2', 'G#2', 'F3'], ['C#4', 'F4']]];
  for (const [a, z, low, high] of bed) { band.play('piano', low[0], a + 0.05, { gain: 0.26, soft: 900, len: 4.5 }); for (const n of low.slice(1)) band.hold('cello', n, a, z, { gain: 0.12, soft: 1500, rise: 1, fall: 0.9 }); for (const n of high) band.hold('violin', n, a + 0.3, z, { gain: 0.06, soft: 2300, rise: 1.3, fall: 1 }); }
  for (const [t, n, g] of [[0.9, 'G#5', 0.15], [1.7, 'F5', 0.13], [2.5, 'D#5', 0.12], [at('drops') + 1.2, 'C#5', 0.15], [at('drops') + 2, 'F5', 0.13], [at('drops') + 2.8, 'G#5', 0.14], [at('light') + 0.9, 'A#5', 0.16], [at('light') + 1.7, 'F5', 0.13], [at('name') + 0.9, 'G#5', 0.16], [at('name') + 1.4, 'C#6', 0.13], [at('name') + 2.2, 'F5', 0.11]]) band.play('piano', n, t, { gain: g, soft: 2300, len: 3, room: 1, pan: g > 0.14 ? -0.2 : 0.2 });
  band.chord('harp', ['C#3', 'G#3', 'C#4', 'F4', 'G#4', 'C#5'], at('name') + 0.9, { gain: 0.1, roll: 0.09, len: 3, soft: 3500, room: 1 });
  for (const s of film.shots) if (s.enter) band.sweep(s.from + s.enter.takes * 0.5, { gain: 0.12, up: 0.7, down: 0.8, tone: 500, pan: 0.5, room: 0.7 });
};
