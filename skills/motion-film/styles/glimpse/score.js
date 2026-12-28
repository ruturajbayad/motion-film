// Quiet, then slowly nearer, then nothing. F# minor; the tension chord is C#7.
// The rule of this style: every two seconds something joins, and one second before the end everything is taken away.
export default (band) => {
  const at = (n) => band.at(n), up = (t, a, b, p = 1.6) => Math.min(1, Math.max(0, (t - a) / (b - a))) ** p, arrive = at('sonar') + 0.5, dark = at('dark'); band.room(1.1, 0.75);
  // alone in the dark
  band.play('piano', 'F#1', 0, { gain: 0.42, soft: 900 }).play('piano', 'F#2', 0, { gain: 0.2, soft: 1200 }).hit('boom', 0, { gain: 0.16, soft: 160 });
  band.play('piano', 'C#5', at('surface') + 0.05, { gain: 0.13, soft: 2600, pan: 0.25, room: 0.9 }).play('piano', 'A4', at('surface') + 0.5, { gain: 0.11, soft: 2600, pan: -0.25, room: 0.9 });
  // one note for each creature, climbing
  [['jelly', 'F#4'], ['shoal', 'A4'], ['eye', 'C#5'], ['bubbles', 'F#5']].forEach(([n, m], i) => band.play('harp', m, at(n), { gain: 0.15, len: 2, soft: 3600, pan: i % 2 ? 0.3 : -0.3, room: 0.8 })); band.play('piano', 'F#1', at('jelly'), { gain: 0.3, soft: 800 });
  // the strings come in under a slow pulse and open up
  const a = at('window'), swell = (t) => 0.05 + 0.13 * up(t, a, arrive), bright = (t) => 700 + 2600 * up(t, a, dark, 2);
  for (const [inst, n] of [['cello', 'F#2'], ['cello', 'C#3'], ['violin', 'A3']]) band.hold(inst, n, a, at('trench') + 0.75, { gain: swell, soft: bright, rise: 0.8, fall: 0.5 });
  for (const [inst, n] of [['cello', 'C#2'], ['cello', 'B2'], ['violin', 'F4']]) band.hold(inst, n, at('trench') + 0.45, arrive + 0.15, { gain: swell, soft: bright, rise: 0.5, fall: 0.2 });
  for (const [inst, n] of [['cello', 'F#2'], ['cello', 'C#3'], ['violin', 'A3'], ['violin', 'F#4']]) band.hold(inst, n, arrive - 0.05, at('beam') + 0.3, { gain: 0.15, soft: bright, rise: 0.12, fall: 0.5 });
  for (const [inst, n] of [['cello', 'C#2'], ['cello', 'G#2'], ['violin', 'B3'], ['violin', 'F4']]) band.hold(inst, n, at('beam'), dark, { gain: (t) => 0.12 + 0.12 * up(t, at('beam'), dark), soft: bright, rise: 0.4, fall: 0.02 });
  for (let t = a; t < dark - 0.01; t += 0.5) { const near = 0.4 + 0.6 * up(t, a, arrive, 1); band.play('spic', t >= at('trench') + 0.5 && t < arrive ? 'C#2' : t >= at('beam') ? 'C#2' : 'F#2', t, { gain: 0.16 * near, len: 0.5, soft: 1400 }).hit('thud', t, { gain: 0.2 * near, soft: 240, pick: 0 }); }
  band.play('piano', 'F#5', at('trench') + 0.12, { gain: 0.12, soft: 3000, pan: -0.2, room: 0.9 }).play('piano', 'F5', at('trench') + 0.66, { gain: 0.12, soft: 3000, pan: 0.2, room: 0.9 });
  // it arrives
  band.chord('piano', ['C#3', 'F3', 'G#3', 'B3'], arrive, { back: true, gain: 0.11, len: 1.5, soft: 2600 });
  band.hit('boom', arrive, { gain: 0.42, soft: 260 }).hit('gong', arrive, { gain: 0.1, soft: 1200, len: 3 }).chord('piano', ['F#1', 'F#2', 'C#3', 'A3', 'F#4', 'C#5'], arrive, { gain: 0.2, soft: 2800 });
  band.play('harp', 'A4', at('scales'), { gain: 0.15, soft: 3600, room: 0.8 }).play('harp', 'C#5', at('tentacle'), { gain: 0.15, soft: 3600, room: 0.8 }).play('harp', 'F5', at('beam'), { gain: 0.15, soft: 3600, room: 0.8 });
  band.chord('piano', ['F3', 'B3', 'F4', 'G#4'], dark, { back: true, gain: 0.13, len: 1.3, soft: 3200 });
  // air on the cuts: long between scenes, short and light between creatures
  for (const [n, g] of [['surface', 0.12], ['jelly', 0.2], ['window', 0.2], ['trench', 0.22], ['sonar', 0.3], ['scales', 0.34], ['beam', 0.36], ['dark', 0.36]]) band.sweep(at(n), { gain: g, pan: n.length % 2 ? 0.6 : -0.6 });
  for (const [n, g] of [['shoal', 0.13], ['eye', 0.13], ['bubbles', 0.13], ['tentacle', 0.26]]) band.sweep(at(n), { gain: g, up: 0.1, down: 0.13, tone: 1100 });
  // lights out
  band.silence(dark); band.hit('boom', dark + 0.01, { gain: 0.34, soft: 200 }).play('piano', 'F#1', dark + 0.01, { gain: 0.42, soft: 800, len: 3 });
  band.play('piano', 'C#5', dark + 1.32, { gain: 0.15, soft: 2600, len: 1, pan: -0.2, room: 0.8 }).play('piano', 'F5', dark + 1.5, { gain: 0.15, soft: 2600, len: 1, pan: 0.2, room: 0.8 });
};
