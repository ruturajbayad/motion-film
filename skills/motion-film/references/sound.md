# Sound: writing score.js

```js
export default (band, film) => {
  band.room(1.0, 0.7);                              // size of the hall, how much of it we hear
  band.play('piano', 'F#2', 0, { gain: 0.3 });
  band.sweep(band.at('second'), { gain: 0.2 });
};
```

Times are seconds. `band.at('name')` is when that shot begins, `band.beat(n)` is n beats, `band.end` the end, `film.shots` all shots with `from`, `length` and `enter`. Tie sounds to shots by name and they move along when you change a length.

## Playing

| | |
|---|---|
| `play(inst, note, t, { gain, len, soft, pan, room, back })` | one note. `soft` takes off brightness above that many Hz. `back` plays it backwards, growing into `t` |
| `chord(inst, notes, t, { roll, width, … })` | several; `roll` spreads them like a harp |
| `hold(inst, note, from, to, { gain, soft, rise, fall })` | a long bowed note. `gain` and `soft` may be functions of time: that is a swell |
| `tune(inst, 'C4 . E4 G4', from, to, { step })` | a line, one word a step, `.` is a rest. Repeats |
| `pattern(drum, 'X..o', from, to, { step, swing })` | X loud, x normal, o soft |
| `hit(drum, t, { gain, pick, tune })` | one hit |
| `sweep(t, { gain, up, down, tone })` | air moving past, loudest at `t`, for a cut or a transition |
| `silence(t)` | everything stops, echoes too |
| `file('song.mp3', t, { start, gain })` | the person's own music. Ask whether they may use it: most songs may not be used in a video that is posted |

`FILM sounds` lists the instruments and their range. They are real recordings; stay within a few notes of the range.

## What makes it sound expensive

- **Fewer notes.** One piano note in a large room beats eight tracks. Start with one sound.
- **Low and warm.** `soft` between 900 and 3000 for piano and strings. Brightness is saved for the one moment that deserves it.
- **One key, four chords at most.** Lead each note of a chord to the nearest note of the next.
- **Things join one at a time.** Every couple of seconds something comes in. That is what "building" means.
- **Take it away before the end.** One second of near silence makes the last note enormous.
- **Sound follows picture.** What moves on screen can be heard: a note for each bar of a chart, a click for a click. Quietly.
- **Air on cuts** should be felt more than noticed: `gain` 0.12 to 0.35, `tone` 500 to 1100. On a transition put it in the middle and make it as long: `band.sweep(s.from + s.enter.takes / 2, { up: 0.4, down: 0.45 })`.

## What makes it sound cheap (people told us)

- **Hissing build-ups.** A cymbal played backwards, or bright noise that grows, is heard as "seeeee". `check` looks for this. Grow with low strings or a backwards piano chord instead.
- A bell or chime on the last frame. Use something low.
- Funky bass and drums under something mysterious or elegant.
- A different effect on every cut. Choose one family and stay in it.
- Loud from the first second: then there is nowhere to go.

## Moods to start from

| Mood | Key and speed | Instruments |
|---|---|---|
| something is coming | F# minor, 120, felt as 60 | piano F#1, quiet low strings, thud, one harp note for each glimpse |
| calm and tidy | E flat major, 100 | marimba, pizzicato, soft bass |
| luxurious | D flat major, 72 | piano with a long echo, held strings, harp once |
| cheerful | A major, 120 | pizz, marimba, walking bass, conga, shaker |
| warm memory | G major, 84 | harp, piano tune, strings that grow |
| bright facts | C major, 110 | marimba, bass, light drum, clicks |

## Loudness

The mix is set to -15 LUFS with peaks below -1 dB, which suits every social network. Balance with `gain`; do not chase loudness.
