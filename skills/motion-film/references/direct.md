# Direct: from a first cut to a film people send to each other

Read this for every launch, product or app film. It is about what separates a professional piece from pictures with captions.

## The one rule

**In every scene something happens, and a viewer could say what.** "The sentence gets fixed." "She picks 7:15." "The keys fall off." If the best description of a scene is "a screenshot with a heading", it is not a scene yet.

| Looks generated | Looks directed |
|---|---|
| the heading says "Fix your writing" over a screenshot | a wrong sentence is on screen; two taps; the wrong words turn over one by one |
| "Voice typing" and a microphone | we start inside the text field, words appear as somebody speaks, the camera falls back and there is the whole computer |
| "Works on calls" and a picture of a call | one tap, the badge turns red, and the music goes dull too |
| "No shortcuts" | four keys stand there, get tapped, and fly off |

## Work in this order

1. **Find the gesture.** What does a hand, a voice or a word *do* with this product? Tap, drag, ask, swipe, drop. That gesture returns through the whole film and everything reacts to it: the ground, the character, the sound. One product, one gesture.
2. **Write the events**, one line each: *cause, effect, seconds*. No headings yet.
3. **Then the words**, six at most a scene, as somebody would say them. "Two taps. Fixed." not "AI-powered grammar correction".
4. **Cast.** Use `stage()` scenes for events they fit. Write the two or three that only this product has by hand, with `kit`. If every scene comes from `stage()`, the film is not finished.
5. **Give it somebody.** A mascot, a cursor with a name, a hand, a loaf. Something that reacts makes people care. If the product has a character, use its real pictures, in several moods.
6. **Plan the light.** Two related grounds that alternate, and one scene that is the opposite (dark in a light film). Same colours twice in a row only by choice.

## The scenes in `/engine/scenes.js`

```js
import { stage } from '/engine/scenes.js';
const day = stage({ top: '#fffdf8', bottom: '#f3e2c4', ink: '#2a1608', accent: '#c4511d', dots: '#7a5530' });
```

`card` and `cardInk` are the colours of tiles, `glow` the light under them, `font` serif, sans, wide or your own.

| Scene | What happens | Give it |
|---|---|---|
| `hello` | a line opens in the middle and pictures stream through; may change its words | `say: ['Tap your', 'Mac.'], middle, pictures, turn: { at, say }` |
| `marked` | corner marks hold a line, a pointer tries a word in other letters | `say, on` (which word) |
| `typed` | a huge caret types, the camera falls back, the line is in a field and is sent | `say, around` |
| `choose` | answers pop up, a finger takes one | `say, options, pick` |
| `pulled` | a hand pulls a small picture open | `say, picture` |
| `split` | words on one side, the product on the other | `say, picture, tag` |
| `around` | a thing in the middle, everything it does around it | `middle, things, say, tag` |
| `crowd` | screens rise, named pointers work in them | `pictures, names` |
| `glass` | rows of text on a full picture, lines crossing | `picture, rows, shade` |
| `sign` | the sign lands, the name follows, the ground answers | `middle, title, address` |

Each returns an ordinary shot. Change anything: `day.hello({ …, top(g, i) { … } })`, `{ ...day.sign({ … }), seconds: 4 }`.
A picture is a name from `images`, `{ image, look }` for a part of one, `(g, x, y, size, i) => …`, or `{ draw: (g, w, h, i) => …, size }` for a screen drawn once.

## How it should move

- **No scene starts empty and none starts still.** The first word is already arriving in the first frame: `at: -0.1`. Look at the first frame after every cut.
- **The lens never rests.** `lens: { from: 1.3, takes: 0.9, drift: 0.05, leave: 0.14 }`: starts close, settles, drifts, and pushes away into the cut. Two movements meeting make a hard cut feel smooth.
- **Words push.** `flow` lines make room for each new word. Words take their colour from left to right.
- **Cause, then effect, 0.05 to 0.15 s later.** A tap lands, *then* rings run, *then* the thing changes, *then* somebody smiles.
- **Nothing holds longer than reading needs.** If nothing new has happened for 0.8 s, cut or let something else happen.
- **Things come from somewhere.** Out of the button that was pressed, out of the gap that opened. Not from nowhere, not all at once.
- **Go from very close to very wide** at least once. It is the strongest move there is.

## Sound that carries

The picture is busy, so the sound is not. A small tune with a steady band carries the film; **words and things that appear are silent**. Two to five soft effects in half a minute, on the moments that matter: the tap that starts it, the name at the end. Name those moments on the shot, `cues: { tap: [1.2] }`, and read them in the score from `film.cues` (`{ t, kind, shot }`). The engine keeps effects few and quiet; see "Effects" in `references/sound.md`. When a scene changes its mood, change the *music* (fewer instruments, a duller sound), not the number of effects.

## Before you call it done

Make a strip of pictures, three a second, over the whole film (`frames`), and go through it as the strictest person you know:

- Is any frame empty, or nearly?
- Can you name the event in every scene?
- Do two neighbours have the same layout?
- Is a hand or a character covering a word?
- Is there anything here that could be in another product's film? Then it is not about this one yet.
