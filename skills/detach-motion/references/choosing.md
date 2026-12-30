# Choosing the file

> Read when `choose.mjs` gives an unexpected answer or reports a problem, or when the user asks why.

## How the choice is made

The background speaks first. If it belongs to the film, the answer is a plain film, whatever the length. Nothing will be removed, so no green anywhere.

If the subject floats on the page, the question becomes: can all the images be open at once? An atlas lets the page jump to any image without waiting, which a character that follows the pointer needs. But an open image costs four bytes per pixel, whatever its file weighs. The script accepts one atlas, 4096 pixels wide and high at most, and 192 MB open. Beyond, a film takes over: a green one, whose background the page removes.

Two exceptions. A long line read in order (scroll, sound, steps, time) becomes a film from 180 images, even if it would fit: it weighs much less. A `grid` never becomes a film, because a film has only one direction; if it does not fit, reduce it.

How the film advances is a separate matter. Any of the three files can follow, go by steps or play alone.

## Two examples to redo by hand

*A mascot looks around, 240 × 240 on the page, density 2, 60 images.* Each image needs 480 pixels. 4096 ÷ 480 gives 8 across and 8 down, so 64 places: it fits. Open, it takes 53 MB. An atlas.

*The same mascot at 400 × 400.* Each image needs 800 pixels: 5 × 5, 25 places for 60 images. It does not fit, and becomes a green film. Making cells of 500 pixels would "fit" by blurring the picture: a promise broken in silence. If the user accepts a smaller mascot, change the contract and run the script again.

## When it does not pass

- **The footage is too small.** Many video tools stop near 768 or 1080 lines. Never enlarge. Lower the density served, or show it smaller. Example: a film of 1920 × 1080 shown on 1440 × 810 has 1.33 pixels for each point, not 2. Put 1.33 in the contract and tell the user that it will look softer on a dense screen. Write the decision in the contract, and measure the real file with `look.mjs`: the name of a quality level in a tool is not a size.
- **Too few images for the scroll.** Shorten the section, or make a longer shot. Images in between come last.
- **The grid is too big.** 5 × 3 positions may be enough where 9 × 9 were planned. Otherwise separate the two directions, or show it smaller.
- **States do not fit together.** They have no reason to share a file. One choice for each state or each passage.
- **States or a grid with a filmed background.** One film for each, chosen by the page.

After any change, run it again. An old `choice.json` proves nothing; `prepare.mjs --plan` refuses to work against it.

## Limits of the calculation

192 MB, 4096 pixels, 180 images and 24 images per window are careful starting points, not laws. If you know the devices, `--memory`, `--texture`, `--film-from` and `--per-screen` change them. A real cheap phone has the last word.
