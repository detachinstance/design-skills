# Tools

> Read to go beyond the basic screenshot command, to prepare images, or when a script does not start.

Eight scripts, no installation besides Node 20 and Playwright. They look for Playwright in the project. Otherwise give its folder with `--playwright`. You do not need to read their source: `--help` lists every option. They end with 0 when all is well, 1 when there is something to look at, 2 when they could not work. None replaces a file: a new number is added, except `--force` in `compare.mjs` and `parts.mjs`.

If your environment has its own tool for one of these tasks, use it, but keep the checks of `shoot.mjs`, which ordinary screenshot tools do not make.

## shoot.mjs

### How many images

One command after a batch of changes is enough to see for yourself. As evidence for a review or a delivery, take the sizes that matter and one or two important states, and the whole page only if it is long. For directions, the first screen only. For movement, a sheet of frames or the page itself, and a film only when normal speed must be judged by someone who can play it.

### Recipes

| Question | Command |
| --- | --- |
| Is it right on both screens? | `page.html --sizes desktop,phone` |
| Can a reviewer judge it? | `--sizes desktop,desktop:full,phone --light` |
| Do these candidates differ? | the folder instead of a page, `--no-text` to compare without words |
| Is this component right? | `--element ".price-card"` |
| What follows this action? | `--do "menu open: click .menu"`, repeated for each state |
| And the other tabs? | `--states tab=orders,invoices`, only if the page already reads `?tab=` |
| What happens down the page? | `--scroll 0,50%,100% --sheet` |
| How does it open? | `--frames 8 --do "click .open"`, or `--frames 8 --entry` for the first appearance |
| Where is the problem I describe? | `--mark "1=.header a; 2=.total"` |
| Is it close to the model? | `--sizes 1440x900 --against model.png`; for a long image, `desktop:full` alone |
| Did only this part change? | `--sizes desktop:full --against before.png`, then read `identical from the top` and `from the bottom` |
| Which part of the drawing was lost? | `--sizes 1536x1024 --against design.png --zones "title=90,160,600,120; photo=700,80,800,600"` |
| Can it be used without a mouse? Does it jump while loading? | `--keyboard` |
| For someone with other settings? | `--reduced-motion`, `--dark` |
| Is my command right? | `--plan` |
| No browser here? | `--code-only` |

Each `--do` starts from a fresh page, so write the whole path from the entrance. Selectors are Playwright's: `text=Save`, `.row >> nth=1`, `button:has-text("Undo")`. An action that fails is reported and the image is still taken, to show why.

Local files are opened through a small server that only this computer can reach, and only reading requests go through. A form is not really sent. Add `--allow-writes` only with a test server. If a page needs files outside its own folder, give the project with `--root`.

### Parts of a drawing

`--zones` looks for each named area of the reference, in the pixels of the reference, in the page: `same`, `moved` with the distance, `other colours`, `different`, `missing`, or `missing or replaced` when its main colour is gone but something else is drawn there. It compares shapes of light and dark, so a sentence rewritten in the same place may be `different`, and that can be right: open both images before you report it. Only the two `missing` are faults.

### What it reports

`✗` faults: script errors, files not received, missing images, page sliding sideways, cut text, text under 11 px, weak contrast, elements stuck invisible, text covered by something else, phone fields under 16 px, dialog buttons off screen, things that react to a click but not to the keyboard, neighbours that jump by a few pixels when the pointer arrives, failed actions.

`·` habits, starting with what weighs on the page: three or more framed blocks on a screen, frames inside frames, a wall of pale cards, repeated coloured pills, icons in coloured shapes, bold everywhere, a picture whose edge falls under a text, thick progress bars, a crowded phone bar. Then what hinders reading: tight lines, shortened text, digits that do not line up, two languages, controls that only appear on hover, lines of more than 90 characters, a title nearer to the text above than to its own, a large move on hover.

Correct the faults. Change a habit, or keep it with a reason in one sentence. Do not spoil a good design to empty the list. Text over a picture or a gradient is only counted: judge it by eye.

It sees what is drawn in the state you photographed, not inside other frames or shadow components, and not the meaning. `detach-frontend` checks overlapping texts, covered controls, longer text and enlarged text, if installed.

Before sending images to a reviewer, open them: page loaded, 3D scene drawn, right state. If the frames of a movement and the final image disagree, trust the final image.

## after-edit.mjs

See [A check after each edit](after-edit.md).

## image.mjs

```sh
node <skill>/scripts/image.mjs prepare photo.png --widths 500,1000,1500 --sizes "(min-width: 700px) 50vw, 100vw" --out img
node <skill>/scripts/image.mjs prepare portrait.jpg --crop 4:5 --focus 60%,20%
node <skill>/scripts/image.mjs measure design.png --colour ground=20,20,100,40 --box menu=0,0,240,900 --css-width 1440
node <skill>/scripts/image.mjs join before.png after.png --label Before --label After --zone 0,0,800,600
```

- `prepare` never enlarges and never changes the original. Run it from the root of the site, so that the paths in the tag are right. Fill in `alt`. It reads still images: an animated one keeps its first frame only.
- `measure` gives the middle colour of a zone, so choose a zone without text.
- `join`: if the images have different scales, measure the same element in each, not the whole image, and give the widths with `--shared 240,300`.

## typeface.mjs

```sh
node <skill>/scripts/typeface.mjs poster.jpg --text "Repair café" --zone 40,60,500,90
node <skill>/scripts/typeface.mjs poster.jpg --text "Repair café" --zone 40,60,500,90 --try "Oswald:600, League Gothic, Anton"
```

For a drawing or a photograph whose typeface is unknown. It draws the same words in each candidate and puts the closest under the picture. Give one line of lettering, written exactly as in the picture, capitals included. Without `--try` it tries some fifty free families. If the letters remind you of a well-known paid one, such as Futura, Helvetica or Gill Sans, try it too with `--installed`: that is how to find the name. If nothing is close, look at the shapes, think of better candidates and run it again.

It finds the nearest among those it tried, not the name of the original. Say "close to", and compare the letters that differ most: a, g, e, R, Q, figures. Letters that were spaced, slanted or curved lower the figure. The names of the candidates are requested from Google Fonts, never the picture or the words; `--installed` uses no network.

### From the picture to the site

A name is half of the answer. Say also:

- **how sure you are**, and what would settle it: two letters that differ between the candidates, such as the tail of the `t` or the height of the `e`. Look at them in the sheet, the percentage alone proves nothing;
- **whether it may be used**: a typeface that comes with a computer shows only on those computers, and putting its file on a site needs a licence. Many well-known ones are sold, with a separate price for the web;
- **the nearest free one**, from the run without `--installed`, and what will look different. If you could not try it, call it a lead to check. A paid one that many computers have may stay first in the list, with the free one after it: some visitors then see the real letters, without any file to buy;
- **the lines that load it**, if the site is there, with a second family for the time it loads.

## parts.mjs

See [Picture or code](image-first.md#picture-or-code).

## drift.mjs

See [Does the document still match?](design-document.md#does-it-still-match).

## measure-style.mjs

```sh
node <skill>/scripts/measure-style.mjs url https://example.org --sizes 1440x900,390x844 --hover 12 --out work/source
node <skill>/scripts/measure-style.mjs image poster.jpg --crop 0,0,1200,1600 --colours 6 --out work/source
```

It writes `style.json`, `palette.png` and, for a page, screenshots and `hover.png`; for an image, `flat.png`, redrawn with only the colours found. Use `--block host` to refuse requests to a service, and `--test` to try the script on itself. It ends with 1 when a figure may be wrong, for example a cookie window left open, and with 2 on a login or error page. How to use the figures: [Studying a style](study-style.md).

- "Drawn" is the font people see. "Asked" is what the style sheet wanted.
- The shares of a page include its photographs. `colours in the code` gives the colours that were chosen.
- `grain` compares images only at the same size and compression.

## compare.mjs

See [Directions](directions.md).

## A sample people can use

For first screens to compare, no interaction is needed. For a chosen direction, make filtering, switching and details really work. In a project, use its components and tools. For a separate file, use plain scripts or a light library, without a build step, and put what it needs in `vendor/` beside it.

If you must write your own Playwright script, use a temporary profile, always close the browser, also after an error, and remove the profile.
