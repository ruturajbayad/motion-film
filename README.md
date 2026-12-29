# motion-film

**A skill that lets your coding agent make short, professional videos: teasers, app demos, brand films, photo stories, animated numbers, moving text and loops.**

Tell it what your video is about, or give it **the link to your product and a video you like**, and it makes a new one in that spirit, with real instruments.

![Moments and transitions from the built-in styles](docs/moments.gif)

**Watch them with sound:** [product](https://github.com/ruturajbayad/motion-film/releases/download/v1.0.0/product.mp4) · [silk](https://github.com/ruturajbayad/motion-film/releases/download/v1.0.0/silk.mp4) · [photos](https://github.com/ruturajbayad/motion-film/releases/download/v1.0.0/photos.mp4) · [numbers](https://github.com/ruturajbayad/motion-film/releases/download/v1.0.0/numbers.mp4) · [words](https://github.com/ruturajbayad/motion-film/releases/download/v1.0.0/words.mp4) · [loop](https://github.com/ruturajbayad/motion-film/releases/download/v1.0.0/loop.mp4) · [glimpse](https://github.com/ruturajbayad/motion-film/releases/download/v1.0.0/glimpse.mp4) · [groove](https://github.com/ruturajbayad/motion-film/releases/download/v1.0.0/groove.mp4)

These are the untouched examples that come with the skill.

- **Every picture is drawn by code.** No image or video generator.
- **Every note is a real instrument,** recorded by people. No music generator.
- **Smooth when it should be, sharp when it should be:** ten transitions, camera moves, motion blur, hard cuts on the beat.
- **Two looks:** clean full colour, or dots of ink.
- **Works on Windows, Linux and Mac.** Wide, tall and square.
- **It checks its own work:** can the text be read in time, does the text stand out from what is behind it, do two lines touch, does anything flash too fast, is the sound level right, does the loop close.

## Install

```
npx skills add ruturajbayad/motion-film
```

Or copy the folder `skills/motion-film` into the place where your agent looks for skills (for Claude Code: `~/.claude/skills`).

You need [Node 20 or newer](https://nodejs.org). The first time, the agent runs `npm install` in the skill's folder and checks the rest. If your computer has no Chrome, Edge or Chromium, or no ffmpeg, it tells you how to add them.

## Use

Just ask:

> Make a 10 second teaser for my game. Don't show the name.

> Here is my product, acme.com, and a video I like, `reference.mp4`. Make me one.

> Make a video like `reference.mp4`, but about my bakery.

> Turn these eight photos into a calm 15 second film for Instagram.

> Animate our yearly numbers. They are in `results.csv`.

## The nine styles

| Style | What it is | Look |
|---|---|---|
| `launch` | a product film in which every scene is one small thing happening | clean |
| `product` | an app or website, with a pointer and a gliding camera | clean |
| `silk` | slow light on beautiful material | clean |
| `photos` | your own pictures as a moving story | clean |
| `numbers` | figures and charts that build themselves | clean |
| `words` | the sentence is the picture | clean |
| `loop` | one scene that never ends | clean |
| `glimpse` | a mystery teaser that hides its subject | print |
| `groove` | a cheerful launch, cut on the beat | print |

![One moment from each style](docs/styles.jpg)

They are worked examples to start from, not templates to fill in. The lessons behind them come from films that were made, measured and corrected by hand; no model was trained on anybody's videos.

## If you give it your product link

It opens the public page the way a visitor would and collects the real screens, the headline, the colours, the icon and the main button. From those it makes a first film, and your agent then works on it. It never signs in and never accepts cookies for you. If your page needs a login, give it screenshots.

Add a reference video and the first film already has its length, rhythm and energy. Everything you see and read still comes from your product.

```
node scripts/film.mjs make my-film --site acme.com --like reference.mp4
```

## If you give it a reference video

It measures pace, cuts, smooth changes, colours and how loud each part is, and uses that to decide how *your* film should feel. It does not reuse anything from the video. The pictures, words and music of a reference stay with the people who made them.

## Without an agent

```
cd skills/motion-film && npm install
node scripts/film.mjs new my-film --style silk
node scripts/film.mjs render my-film
```

`node scripts/film.mjs` alone lists every command.

## Credits

**The sound of this project is the work of the people behind [VSCO 2: Community Edition](http://vis.versilstudios.net/vsco-community.html)**, a free orchestra given to everyone:

- **Versilian Studios**, who made and published it
- **Sam Gossner** and **Simon Dalzell (Ivy Audio)**, who recorded it
- **Elan Hickler / Soundemote**, who cut the samples

Their recordings are in the public domain (CC0) and live at [github.com/sgossner/VSCO-2-CE](https://github.com/sgossner/VSCO-2-CE). They kindly ask for a credit, and that nobody sells the samples themselves. If you make a film with this skill, please pass the credit on:

> Instrument recordings: VSCO 2 Community Edition by Versilian Studios

The typefaces are **Instrument Serif**, **Instrument Sans** and **Big Shoulders Display**, by their project authors, under the SIL Open Font License. Frames are drawn in a browser opened by **Playwright** (Microsoft), and videos are written by **FFmpeg**.

The full list with licences is in [THIRD-PARTY.md](THIRD-PARTY.md).

## Who owns the films

You do. You may use them for anything, also to earn money, without asking or paying. You are responsible for what you bring yourself: photos, logos, fonts, music and claims.

## Good to know

- It runs on computers, not on phones.
- Without a graphics card it works too. It then draws backgrounds at half size to stay quick (`--detail full` turns that off). Films with 3D scenes can still take several minutes.
- An agent cannot hear. It measures the sound, but listen once before you post.

## Licence

Code: [MIT](LICENSE). Sounds: CC0. Typefaces: SIL Open Font License.
