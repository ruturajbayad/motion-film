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
| `play(inst, note, t, { gain, len, soft, pan, room, back, drive })` | one note. `soft` takes off brightness above that many Hz. `back` plays it backwards, growing into `t`. `drive` 1 to 6 thickens it like an amplifier: for a pop bass that is heard on a phone |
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
- **The music carries the film, not the effects.** Words, letters, cards and icons arrive in silence. See "Effects" below.
- **Air** belongs to two or three big changes of place, not to every cut, and is felt more than noticed: `gain` 0.1 to 0.25, `tone` 500 to 800. On a transition put it in the middle and make it as long: `band.sweep(s.from + s.enter.takes / 2, { up: 0.4, down: 0.45 })`.

## Effects: few and quiet

**Never a sound for every word, every letter or every part of the picture.** People told us this is tiring and sounds like a toy. Write music that would be good with closed eyes; then ask which two to five moments in half a minute deserve a sound at all. Usually: the one press that starts everything, and the arrival of the name.

The engine holds you to it, in every film:

- Whatever a score plays while it walks through `film.cues` counts as an effect. `word`, `type` and `pop` are silent.
- A tap, a click or a landing is heard at most once in five seconds, at half its written loudness. Air on cuts shares that allowance and is always fitted under the music around it.
- `band.effects(false)` leaves them all out. `band.effects({ every: 2.5, level: 0.7, silent: ['word', 'type'] })` allows more. **Only when the person asks for it.**

Do not go round it with a `band.hit` at typed-in times for things that appear. `check` counts the effects and says when there are too many.

## Sounds must not collide

People hear it as "the sound collapses": a word's note a hair beside the beat, two basses at once, a loud drum that pushes everything else down. The engine prevents the worst by itself, in every film:

- A sound that starts on one of `film.cues` belongs to the picture and **comes first**. If a beat is within 45 ms it moves onto the beat; the band leaves out its own note next to it when that is the same instrument or a similar height.
- One low drum and one bass note at a time. The bass bows to the drum, the band bows a little to the picture.
- A note half a step beside the chord moves to the chord, and old notes that would rub are damped.
- Deep sounds are levelled apart from the rest.

`{ free: true }` leaves a sound exactly as written, `{ front: true }` puts one first that is not a cue. `check` reports what is still wrong.

That is a net, not an arrangement. Write with room in the first place:

- **Lanes.** Bass and thud below, one chord instrument in the middle, the picture's notes above, a shaker on top. Never two parts in one lane.
- **Let the tune breathe.** A bar of tune, a bar of rest, rather than notes all the time.
- **Start on the bar.** A groove that starts at a shot must start on a beat: make shots whole beats long.
- **Two or three instruments at once, five in the whole film.**

## What makes it sound cheap (people told us)

- **Hissing build-ups.** A cymbal played backwards, or bright noise that grows, is heard as "seeeee". `check` looks for this. Grow with low strings or a backwards piano chord instead.
- A bell or chime on the last frame. Use something low.
- Funky bass and drums under something mysterious or elegant.
- A sound for every word or every thing that appears. The most common complaint of all.
- A swish on every cut, or a different effect on each.
- Loud from the first second: then there is nowhere to go.

## Moods to start from

| Mood | Key and speed | Instruments |
|---|---|---|
| something is coming | F# minor, 120, felt as 60 | piano F#1, quiet low strings, thud, one harp note for each glimpse |
| calm and tidy | E flat major, 100 | marimba, pizzicato, soft bass |
| luxurious | D flat major, 72 | piano with a long echo, held strings, harp once |
| cheerful | A major, 120 | pizz, marimba, walking bass, conga, shaker |
| warm memory | G major, 84 | harp, piano tune, strings that grow |
| hyped | E minor, 125 to 130 | thud on every beat, snare on 2 and 4, driven bass between the beats, piano chords off the beat, a short hook, one silence before the drop |
| bright facts | C major, 110 | marimba, bass, light drum, clicks |

## Loudness

The mix is set to -15 LUFS with peaks below -1 dB, which suits every social network. Balance with `gain`; do not chase loudness.
