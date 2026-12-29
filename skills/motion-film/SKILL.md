---
name: motion-film
description: Makes short, professional motion videos with real recorded instruments, entirely from code, on Windows, Linux or Mac. Covers mystery teasers, product and app demos, launch films, brand mood films, photo stories, animated numbers and charts, kinetic text and seamless loops, with smooth transitions, camera moves, motion blur, and a clean or a dithered print look. Give it a live product link and it takes the real screens, words and colours from the page; give it a reference video too and it matches that pace and energy without copying it. Use it whenever someone wants a video, teaser, promo, trailer, launch clip, intro, outro, animated logo or text, a "something is coming" post, a video for X, Instagram, TikTok, YouTube or a website, or says "make a video like this", "make a video of my website", "here is my link", "animate this", "hype my product", even if they never say the word motion. Not for editing long footage, subtitles, talking heads or voice-over.
license: MIT for the code; sounds CC0; fonts OFL. See THIRD-PARTY.md in the repository or sounds/CREDITS.md and fonts/
compatibility: Node 20 or newer. ffmpeg and a Chromium browser (Chrome, Edge or Chromium); both can be installed by npm.
---

# Motion film

You write two small files: `film.js` (the picture) and `score.js` (the sound). One command turns them into an mp4.
Every picture is drawn by code and every note is a real instrument. No image, video or music generator is involved, so the result belongs to the person and looks like nobody else's.

`FILM` below means `node <this skill's folder>/scripts/film.mjs`.

## 1. Get ready (first time only)

```
cd <this skill's folder> && npm install
FILM setup
```

If setup says something is missing, it also says the command that fixes it. Ask the person before installing anything outside this folder (a browser, system packages).

## 2. Understand what they want

Read the conversation first; most answers are already there. What you need:

- **What is it about, and what is the one thing a viewer should feel or remember?** Look at the real thing: their site, app, photos, colours.
- **How much may it say?** If they want mystery ("don't share details"), list the name, site and logo in `secret: [...]`, and do not use `make`, which shows them. The check then fails if any of them appears in the text.
- **Where will it be posted?** That decides the shape: wide, tall or square.
- **Is there a reference video?** Then do step 3.

Ask at most one short round of questions, and only for what changes the film. Otherwise choose, and say what you chose.

## 3. If they gave a product link, a reference video, or both

**A link** (with or without a video):

```
FILM make my-film --site acme.com --like their-video.mp4
```

This visits the page, measures the video, and writes a first film that already runs: real screens, words and colours from the product, pace and energy from the reference. Tell the person what you found, then read `references/site.md` and `references/direct.md`, which say how to turn that first cut into a real film. **Never hand over the first version untouched**: it knows what the page says, not what the product does. Give at least two scenes to the thing only this product can do. Skip step 4 and go on with step 5.

If they gave a link but no video, do not hold things up: leave out `--like`, and mention that a video they admire would steer the pace.

**Only a video:**

```
FILM study their-video.mp4
```

Look at `study.jpg` and read `study.json`. Then read `references/study.md`, which explains how to turn it into decisions.
Take its **pace, energy, light and way of moving**. Never take its shots, drawings, words, characters, logo or music: those belong to whoever made it. If the person asks for an exact copy, offer a film in the same spirit and say why.

## 4. Pick a starting style

| Style | Feels like | Good for | Look |
|---|---|---|---|
| `launch` | playful, exact, something happens in every scene | a launch, an app, any product film. **Start here when unsure** | clean |
| `product` | calm, confident, camera glides | an app, a site, a tool | clean |
| `silk` | slow light on beautiful material | brand, fashion, perfume, luxury | clean |
| `photos` | warm, a little nostalgic | their own pictures, travel, events | clean |
| `numbers` | bright, busy, clear | results, reports, year in review | clean |
| `words` | the sentence is the picture | a statement, a quote, a launch line | clean |
| `loop` | calm, never ends | a website hero, a background | clean |
| `glimpse` | mystery, something is coming | a teaser that hides the subject | print |
| `groove` | cheerful, fast, cuts on the beat | a launch, food, events | print |

"Clean" is full colour with smooth edges. "Print" is dots of ink (dithering). Any style can use either look, and one film can mix them. **Do not reach for print unless the person likes that look**: it is a strong flavour, not a default.

```
FILM new my-film --style product
```

A style is a worked example, not a template. Keep its bones (how energy rises, how sound follows picture) and replace every scene, word, colour and tune with ones made for this subject. If someone who knows the style would recognise it in your film, you have not finished.

## 5. Write the film

First write the shots as plain sentences and check them against `references/story.md`. Then:

- `references/direct.md`: how to make scenes in which something happens, and the ready scenes. Read it for every product, app or launch film.
- `references/site.md`: only for a film made from a product link.
- `references/picture.md`: the `film.js` format, scenes, cameras, transitions, text, charts, screens and photos. Read it before writing `film.js`.
- `references/sound.md`: the `score.js` format, the instruments, and what makes a score sound expensive. Read it before writing `score.js`.

## 6. Look, listen, fix

```
FILM sheet my-film                 one picture of every shot
FILM frames my-film 1.2,3.45       exact moments at full size
FILM check my-film                 measures picture, words and sound
FILM render my-film                the finished video
FILM compare my-film               next to its reference: pace, movement, light (films made with --like)
```

Use `--shape tall` or `--shape square` with any of these.

Open `out/sheet.png` and really look. Things that are nearly always wrong in a first version:

- text lying on top of the subject, or on something as bright as the text
- a drawing you can only recognise because you know what it should be
- two shots with the same colours next to each other
- something touching the edge by accident
- a transition you have not looked at: check two or three moments inside each one with `frames`

Fix everything `check` marks FIX. Then ask yourself what a tired creative director would send back, and fix that too.

You cannot hear the result. Say so, tell the person what the measurements show, and ask them to play it once with sound.

## 7. Hand it over

Give them the mp4, its length and shape, and one sentence about the idea. If it is a secret teaser, confirm that no name appears in the text, and that the file carries no title.
The sounds are free to use, also commercially; a credit is a kindness their makers ask for: *"Instrument recordings: VSCO 2 Community Edition by Versilian Studios"*.

## What keeps it from looking machine-made

- **Music carries the film; effects are rare and quiet.** Never a sound for every word or every part. See "Effects" and "Sounds must not collide" in `references/sound.md`.
- **Something happens in every scene.** A cause and an effect, not a picture with a heading.
- **One idea.** Say it in a sentence. A shot that does not serve it goes.
- **Specific things.** Not "abstract shapes": *this* chair, *that* kitchen light, their own button.
- **Few colours, chosen.** Three at most in a calm film. A different world in every shot only if speed is the point.
- **Contrast in time.** A long shot, three short ones, a breath. Even spacing is what makes films feel generated.
- **Few words.** Four at a time. Never explain what the picture already shows.
- **Motion with weight.** Things start slowly or stop slowly, never both ends linear. One thing leads, others follow a moment later.
- **An ending.** Stop on the strongest frame and let the last note ring. No fade to a list of features.
- **Avoid by name:** purple-blue gradients with floating orbs because nothing else came to mind, glowing grids, particles for no reason, emoji, "Introducing", "Revolutionize", "seamless", three icons in a row.
