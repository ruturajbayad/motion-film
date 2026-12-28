// A music box for a small world. D major, no beginning and no end: notes near the end ring on into the start.
export default (band) => {
  band.room(1.2, 0.8); const L = band.end;
  band.tune('harp', 'D4 A4 D5 F#5 | A5 F#5 D5 A4 | B3 F#4 B4 D5 | F#5 D5 B4 F#4 | G3 D4 G4 B4 | D5 B4 G4 D4 | A3 E4 A4 C#5 | E5 C#5 A4 E4', 0, L, { step: 0.25, gain: 0.16, soft: 4200, len: 1.8, room: 0.85, loose: 0.012 });
  for (const [a, low, mid, top] of [[0, 'D3', 'A3', 'F#4'], [2, 'B2', 'F#3', 'D4'], [4, 'G2', 'D3', 'B3'], [6, 'A2', 'E3', 'C#4']]) { band.hold('cello', low, a - 0.25 + (a ? 0 : L), a + 2.35 + (a ? 0 : L), { gain: 0.12, soft: 1800, rise: 0.6, fall: 0.6 }).hold('cello', mid, a - 0.25 + (a ? 0 : L), a + 2.35 + (a ? 0 : L), { gain: 0.09, soft: 2200, rise: 0.6, fall: 0.6 }).hold('violin', top, a - 0.25 + (a ? 0 : L), a + 2.35 + (a ? 0 : L), { gain: 0.07, soft: 2600, rise: 0.7, fall: 0.7 }); band.play('piano', low, a, { gain: 0.2, soft: 1200, len: 3 }); }
  band.play('piano', 'A5', 1.5, { gain: 0.08, soft: 3000, room: 1, pan: 0.3 }).play('piano', 'F#5', 3.5, { gain: 0.08, soft: 3000, room: 1, pan: -0.3 }).play('piano', 'D5', 5.5, { gain: 0.08, soft: 3000, room: 1, pan: 0.3 }).play('piano', 'E5', 7.5, { gain: 0.08, soft: 3000, room: 1, pan: -0.3 });
};
