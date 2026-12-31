---
name: detach-video
description: "Make a short animated video file, 10 to 60 seconds, with sound: announcement, product demo, explainer, real site or app filmed close; landscape, square or upright. The picture is an HTML page animated in code, recorded frame by frame as an MP4, or as a light silent loop for a web page or README, then checked. Also use to review an existing MP4: text too small or too brief, black or frozen passages, flashes, sound. The result is a film to post or send. For filmed footage that follows scrolling on a web page, use Detach-motion; for buttons, menus and page transitions, Detach-motion-effect. Not for cutting or subtitling filmed footage. — FR : Créer une courte vidéo animée avec du son (annonce, démo de produit, explication, vrai site ou appli filmés de près ; paysage, carré ou vertical) une boucle légère pour une page ou un README, ou contrôler un MP4 existant. Le résultat est un fichier vidéo, pas une animation de site."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.6.0"
---

# Detach-video

A short film holds on one idea that can be seen with the sound off. Find it first. The rest is a page of HTML, a clock and a recorder.

The page never plays by itself during the recording. It draws second 0, then second 0.033, and so on, and each drawing is photographed. Nothing is dropped, and any passage can be recorded again on its own.

Talk to the user in their language, and write the film in the language of its viewers. The scripts need Node.js 20, `ffmpeg`, `ffprobe` and Playwright. Don't install anything without agreement. Exit code 1 means "done, but look at this".

## Where to start

- **A new film**: steps 1 to 7.
- **A change to a film made here**: edit the page, then record that passage only (step 6).
- **An MP4 made elsewhere**: go to step 7. It's a review: report what you find, change nothing.

There are three stops where the user decides: the direction, the storyboard, the rough version. Show something each time, ask what to change, and wait. If they asked you to work alone, choose for them, look at each stage with fresh eyes, and explain your choices when you hand over.

## 1. Agree on the direction

Read [Direction](references/direction.md). Write down the film most people would make about this subject, put it aside, then offer three others that tell different stories. Different colours on the same story don't count.

Put the choice on one page, `direction.md` in the film's folder: who watches and where, the one thing they should remember, the story, the strongest moment, the look, the length and shape, the sound, the facts and where they come from.

Ask in the same message for whatever would change the film: real pictures, logo, screens, music, wording already approved.

## 2. Draw the storyboard

Copy a starting look into a new folder, with the helper beside it:

```sh
mkdir my-film
cp <skill folder>/assets/film.js my-film/
cp <skill folder>/assets/canvas.html my-film/index.html
```

| Look | Shape | Suits |
| --- | --- | --- |
| `canvas.html` | 1920 × 1080 | A place larger than the picture, which the camera travels through: an explanation, a journey, a before and after |
| `window.html` | 1920 × 1080 | A program at work: typing, clicking, seeing the answer |
| `phone.html` | 1080 × 1920 | An app, a message, a film for social networks |
| `screen.html` | 1920 × 1080 | Real pages, filmed as through a camera |

To film a real website or app, with close-ups and a focus that moves, read [Filming a real site or app](references/real-screen.md) before this step: the pages are captured first.

For a film that should look embroidered, painted or cut out of paper, read [A handmade look](references/materials.md). `stitches.html` is a finished example.

A look is only a start. Replace its shapes, colours and words: a film that still looks like the starter isn't finished. For a story with a character, take only `film.js` and an empty page. For a square film, give `Film` a width and height of 1080.

Lay out each scene at its key moment, with the real words and pictures, and no movement yet. If the drawing is already a function of time, such as a character made of poses, build that directly: `--board` photographs it. Declare the scenes, then make the page that shows them:

```js
film.scene('The last table', 9.4, 12.2, { look: 11.7, note: 'One table left in the sun. A click keeps it.' })
```

```sh
node <skill folder>/scripts/record.mjs my-film --board --out my-film/board
```

Show `board.html`. Someone who reads only the pictures should be able to tell the story. If two pictures say the same thing, remove one.

## 3. Make it move

Read [Movement](references/movement.md) for the helper and its traps. In short:

```js
const film = Film({ width: 1920, height: 1080, seconds: 14 })
film.look('#map', { at: 0, fill: 0.9 })                          // the camera frames an element
film.look('#table', { at: 4, for: 1.2, fill: 0.5 })              // and goes to another
film.move('.card', { at: 2, gap: 0.1, from: { y: 300 } })        // things arrive one after another
film.text('#title', { at: 5 })                                   // words come up from behind a line
film.cursor([{ at: 6, to: '#field' }, { at: 7, to: '#save', click: true }])
film.sound('pop', 2.1)
film.start()
```

Open `index.html` in a browser to watch it, without sound. Space pauses it, and the bar goes to any moment.

- The camera moves for a reason: to come closer, to show everything, to follow, to go somewhere else. Otherwise it stays.
- One thing moves at a time, or several as one group. The eye can't follow two stories.
- Something is always happening, then something stops. Keep one short rest before the strongest moment, and a second event for the last third.
- Each thing happens because of the one before. An object that goes from one scene to the next, or a set that something pushes away, is worth more than any transition. For a set that moves, a curtain, a chain reaction or a living character, read [Scenes](references/scenes.md).
- No more than three flashes in a second, anywhere in the picture. They can cause seizures.

Use the user's real screens, pictures and logo before drawing anything: [Pictures and facts](references/pictures.md). Keep credits. Label invented figures and screens "Example data" in the picture.

## 4. Add the sound

Ten short effects are calculated by the skill, so there are no rights to clear. Place them on what is seen: a landing, a click, a change. Music and voice come from the user.

```js
film.sound('thud', 0.7)
film.music('music.mp3', { volume: 0.5, fadeOut: 1.8 })
film.voice('voice.wav', { at: 1.2 })
```

The music goes down by itself while the voice speaks. [Sound](references/sound.md) covers the effects, music licences and rhythm.

## 5. Show a rough version

```sh
node <skill folder>/scripts/record.mjs my-film --out my-film/rough.mp4 --size 540 --fps 15
node <skill folder>/scripts/review.mjs my-film/rough.mp4 --page my-film
```

Fix what the review finds. Then look at the pictures yourself, write down the three weakest points, correct them, and start again: at least three rounds, as [Checking](references/checking.md) explains. Then send the rough version with its sound. Changing the story here costs minutes.

## 6. Record the film

```sh
node <skill folder>/scripts/record.mjs my-film --out my-film/film.mp4                  # 1080p, 30 per second
node <skill folder>/scripts/record.mjs my-film --out my-film/film-4k.mp4 --size 2160   # 4K
node <skill folder>/scripts/record.mjs my-film --out my-film/film.mp4 --from 5 --to 8  # that passage again
node <skill folder>/scripts/record.mjs my-film --out my-film/film.mp4 --sound          # the sound again
node <skill folder>/scripts/record.mjs my-film --out my-film/stills --still 2.5,11     # pictures
```

**A loop for a page or a README** is one animated picture without sound. Write a film of 4 to 9 seconds whose end returns to its beginning, then:

```sh
node <skill folder>/scripts/record.mjs my-loop --out my-loop/loop.webp --size 540 --fps 20
```

It says so if the end does not meet the start, or if the file is heavy. Put a sentence in `alt` that tells what happens. On a web page, offer a still to people who ask for less motion: `<picture><source media="(prefers-reduced-motion: reduce)" srcset="still.png"><img src="loop.webp" alt="…"></picture>`.

`--size` is the short side. Temporary files go to the system's folder; if it can't be written to, set `TMPDIR`. Add `--playwright <folder>` if the project doesn't have Playwright.

Beside the film, `film.parts` keeps one piece per second, which is what makes a small correction quick. If a change touches the whole film, such as a colour or a font, record it all again with `--force`: the other pieces would keep the old one. Record outside the folder you will hand over, or delete this one when the film is accepted.

## 7. Review it

```sh
node <skill folder>/scripts/review.mjs my-film/film.mp4 --page my-film
```

It reports flashes, a wrong picture between two good ones, black or still passages, missing, silent or clipped sound, and loudness. With `--page`, it also measures every text marked `data-read`: its size on an upright phone, whether there's time to read it, its contrast, and whether something covers it. It names the missing fonts and lists the numbers written in the page: compare them with the agreed facts. Mark each sentence the viewer needs, and leave the small words of a screen unmarked.

✗ needs correcting. · needs a look, and may be intended. Then open the three pictures it makes: `sheet.jpg` for the whole film, `phone.jpg` at the real size of a phone, `sound.png` for the sound. Check each thing the user asked for against a precise second of the film, and look at both sides of every change of scene. The script can't tell whether the film is clear or good-looking. You can: [Checking](references/checking.md).

You probably can't hear the result. Say so, and ask the user to listen once.

## Hand over

Give the MP4 first, then the folder that made it. Say what is invented, which credits must appear with the film, which music licence applies, and what nobody has checked: the sound by ear, a real phone.

For real volume, use `detach-3d` if it is installed, and place its clip in the page. This skill doesn't cut subjects out of their background, or edit someone speaking to the camera.
