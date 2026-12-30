---
name: detach-motion
description: "Turn filmed, generated or existing footage into a web animation that follows scrolling, dragging, the pointer, touch, tilt, sound, data or a button: a product that opens, a character that looks at the cursor, a camera that moves through a place. Use to agree on the shot, write prompts for its images and video, order them from Magnific, Higgsfield, Gemini or OpenAI, remove a green background, make loops and in-between images, prepare light files and play them. Not for button, menu or page transitions made in code, or for editing a film. — FR : Transformer une vidéo ou une suite d’images en animation web qui suit le défilement, le glisser, le pointeur, le toucher, l’inclinaison, le son ou un bouton. Pour cadrer le plan, écrire les prompts, commander images et vidéo, détourer un fond vert, alléger et jouer les fichiers."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.3.0"
---

# Detach-motion

Film what code cannot draw: material, light, a body, a mechanism. Leave the rest to code: moving, fading, resizing.

If a CSS transition, an SVG or a live 3D object the project already has would do as well, say so. They weigh less and are easier to change.

Answer in the user's language. The scripts need Node.js 20, `ffmpeg` and `ffprobe`. Each has `--help`. Exit code 1 means "done, but look at this": read the lines that start with `·`, do not pass over them.

## Where to start

- **The footage exists.** Run `look.mjs footage`, look at the sheet of images, write the contract from what is really there, then go to step 3. Nothing is generated.
- **The idea is clear, the footage does not exist.** Start at step 1.
- **The idea is vague** ("something alive on the home page"). Read [Finding an idea](references/ideas.md) and propose three directions at most.
- **Something is broken** in an existing animation. Read [Checking](references/checking.md), the part on symptoms.

## The working folder

Keep the work where the user can find it again: `source/`, `images/`, `shots/`, `film/` (to publish) and `film-check/` (to look at). Beside them, four small files follow the shot from the wish to the page. `contract.json` is the wish, written by you with the user. `choice.json` is the technical answer to it, from `choose.mjs`. `pilot.json` remembers what a person saw and accepted. `film.json` describes the finished film, from `prepare.mjs`: number of images, stops, background to remove. The page reads that last one; never copy its figures by hand. When one of the four changes, redo what comes after it.

## 1. Agree on the shot

Write the contract from the request, in the user's own words. Add nothing: no extra character, mood or story. Ask only for a missing line that would change the footage, the kind of file or what counts as a success.

```json
{
  "subject": "One brass compass, the one in the photos",
  "neverChanges": ["engraving on the lid", "proportions", "position of the base"],
  "style": "as in the photos",
  "action": "The lid opens until it is vertical",
  "background": "page",
  "scene": null,
  "driver": "scroll",
  "control": "follow",
  "space": "line",
  "pages": "free",
  "joined": true,
  "ratio": "16:9",
  "place": { "where": "top of the home page", "display": "960x540", "dpr": 2, "screens": 3 },
  "still": "the open compass, with its caption",
  "plan": { "seconds": 3, "fps": 24, "images": ["K0 closed", "K1 open"] }
}
```

Four questions are often mixed up. Answer them one by one:

1. **Who owns the background?** `film` if light, contact with the ground, depth or a camera move tie the subject to its place. `page` only if the subject must really float over the page's own background. A film with its background is simpler and never has a coloured rim.
2. **Who drives?** `driver` is only the source of the signal.
3. **How does the film advance?** `follow`: the image depends on the signal, and stops with it. `steps`: a gesture chooses the next stop, the film goes there by itself, and comes back from where it is if the person changes their mind. `time`: it plays alone. Scrolling can do all three.
4. **What shape are the images?** `line` has two ends. `circle` closes on itself. `grid` answers two directions at once. `states` do not follow each other. Never flatten a grid or states into one line.

`pages` says how the page itself moves (`free`, `paged`, `none`). It decides nothing about the film. `joined` is true when each shot must continue the one before.

The ratio comes from the real place on the page, not from habit: often 16:9 for a wide opening, 9:16 for a full phone, 1:1 for a portrait in a card. If the place has another shape, write in the contract what will be cropped. Every image and film then keeps this ratio.

## 2. Plan the images

Cut the action into key images, K0, K1, K2… One main change between two neighbours. If the sentence contains "then", it is probably two shots. A shot lasts 3 to 6 seconds.

Decide now: the stop where the page rests, what happens at both ends (stop or loop), what a quick second gesture does (change direction is the usual answer), and the still version. For a character or a precise product, write an identity sheet: the marks someone could check on any image.

To know which movements code should do and which need footage, how to hide a change of scene and how to count the images, read [Planning the shots](references/planning.md).

## 3. Choose the file and the player

```sh
node <skill folder>/scripts/choose.mjs contract.json --out choice.json
```

Three deliveries are possible: a **plain film** with its background, a **green film** whose background is removed in the page, an **atlas** (all the transparent images in one WebP). The script counts pixels, memory and images per screen; do not ask the user to choose a format. If it reports a problem, change the plan before producing anything. Run it again when the number of images or the display size changes, and with `--source` once the footage exists.

Read [Choosing the file](references/choosing.md) when the answer surprises you or does not fit.

## 4. Make the key images

If the shot is filmed or rendered in 3D, read [Obtaining the footage](references/footage.md).

If images or video are generated, read [Writing the prompts](references/prompts.md). Use the tool the user already has. If there is none, `generate.mjs` orders from Magnific, Higgsfield, Gemini or OpenAI with the user's own key: read [Ordering images and shots](references/generating.md).

```sh
node <skill folder>/scripts/generate.mjs image K0.txt images/K0.png --with magnific --clear          # shows the order, sends nothing
node <skill folder>/scripts/generate.mjs image K0.txt images/K0.png --with magnific --clear --price
node <skill folder>/scripts/generate.mjs image K0.txt images/K0.png --with magnific --clear --send --most 40
```

Before **each** paid step, state the number of tries and the price, and wait for a yes. `--most` is the amount they accepted, never yours. A yes for one image is not a yes for the series. Keys and passwords never go into a file, a command, a log or the conversation.

Make and check the images before any video: correcting an image costs far less.

```sh
node <skill folder>/scripts/images.mjs check images/K0.png --display 960x540 --dpr 2
node <skill folder>/scripts/images.mjs back images/K0.png images/K0-green.png
```

With `background: page`, the image must have a real transparent background. The green is added afterwards by the second command, on a copy. For a film with its background, check with `--opaque`.

## 5. Try one shot on the page

Only the first shot, all the way: video (`generate.mjs video`, or the user's tool), preparation, player, real place on the page. The wrong idea shows as soon as you scroll: too long, too slow, the interesting moment under a title.

Show it. When the person says yes, record what they saw:

```sh
node <skill folder>/scripts/pilot.mjs approve pilot.json --by "Name" --contract contract.json --first images/K0.png --last images/K1.png --video shots/1.mp4 --page page.png
```

Never write this approval in their place. If the shot fails, repair what comes before it: the image, the prompt or the plan. Not the player.

## 6. Make the other shots

Before each one: `pilot.mjs check pilot.json`, and agreement on the cost. `generate.mjs` makes this check itself with `--shot 2 --pilot pilot.json`. If `joined` is true, the next shot starts from the image **really** at the end of the previous film, not from the one that was planned:

```sh
node <skill folder>/scripts/look.mjs ends shots/1.mp4 shots/1-ends
node <skill folder>/scripts/look.mjs join shots/1.mp4 shots/2.mp4
```

Look at every shot from beginning to end. Stop at the first one that fails: errors add up from shot to shot.

## 7. Prepare the files

```sh
node <skill folder>/scripts/prepare.mjs shot.mp4 film/ --use scroll --width 1280 --phone 720 --plan choice.json
node <skill folder>/scripts/prepare.mjs shot.mp4 film/ --use scroll --key auto
node <skill folder>/scripts/prepare.mjs turn.mp4 film/ --use atlas --key auto --loop --width 360
node <skill folder>/scripts/prepare.mjs 1.mp4 2.mp4 3.mp4 film/ --states closed,open,inside,closed-again
```

- `--use scroll` or `drag`: every image can be reached directly. Heavier than a normal video: that is the price of moving freely in both directions. Also right for steps, which go backwards.
- `--use play`: a normal, light video, for a shot that only plays forwards.
- `--use atlas`: transparent images in one file. `--use frames`: separate WebP images, for a phone that seeks badly.

Sources are never changed and nothing is replaced. Open `film-check/images.jpg`, and `backgrounds.jpg` for a transparent subject, before going further. Aim for less than about 4 MB for a computer and 2 MB for a phone; `--max-mb` finds the quality.

Read [Preparing the files](references/preparing.md) for green backgrounds, loops, images in between, drift, weight and several shots.

## 8. Play it

Copy [assets/player.js](assets/player.js) into the project.

```html
<section class="film" style="height: 400vh">
  <div style="position: sticky; top: 0; height: 100vh">
    <video src="film/film.mp4" poster="film/poster.webp" data-last="film/last.webp" muted playsinline preload="none" aria-label="The compass opens"></video>
  </div>
</section>
<script type="module">
  import { scrollFilm } from './player.js'
  scrollFilm(document.querySelector('.film'))
</script>
```

For a green film or an atlas, put a `<canvas>` in place of the video and give the player `film.json`:

```js
import { loadFilm, scrollFilm } from './player.js'
scrollFilm(document.querySelector('.film'), { film: await loadFilm('film/film.json') })
```

400vh suits three seconds of film. A module does not run when the page is opened by a double click: use a local server or, if the page must open that way, remove the word `export` in the file and load it with a plain `<script src>`.

- Text over the film is real HTML, never inside the images. `scrollFilm(section, { each: (p) => … })` gives the position in the film, from 0 to 1, to show a caption at the right moment. With reduced motion, `each` is not called: leave all captions visible.
- A film and its poster are labelled so that their colours match. Browsers and screens still never show quite the same tint in a video and in the page: fade the edges of a plain film with a CSS `mask-image` gradient so that the join does not show.
- On a phone, `object-fit: cover` cuts the sides. Choose what stays with `object-position`, or prepare a second, narrower film.
- Give each strong moment some rest: a few images almost still, or a longer distance.
- The page stays complete if the film never arrives: the poster and the text say the essential.

Pointer, touch, tilt, sound, data, steps, paged sections and playing alone each have a function. Read [Playing it well](references/playing.md) for these, for rhythm and for a film that stutters.

## 9. Check

1. Slowly down, slowly up, very fast, stopping anywhere, arriving in the middle from a link.
2. A real phone, or say that you did not have one: seeking differs from one device to another.
3. A slow network, a missing file, reduced motion, the keyboard alone.
4. The joins between two shots, image by image.
5. The contract, line by line. "Almost" is a no.

[Checking](references/checking.md) gives the full pass for each way of playing, and where to look when something is wrong.

To show someone how an atlas becomes an animation, read [The page that explains](references/explainer.md).

## Hand over

Give the page, the sources, the prompts, the prepared files, the four JSON files and the commands used, so a shot can be replaced. State the weight, the origin of the footage and its rights, and what was not tested.
