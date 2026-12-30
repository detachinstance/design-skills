# The page that explains

> Read when the user wants to show how a sheet of images becomes an animation, for a class, a client or a portfolio.

`explain.mjs` makes one page from any atlas. On the left, all the images, with the current one framed; on the right, the result and the way its number is found. A second tab can show the original film. Nothing in it belongs to one project: change the title, not the page.

```sh
node <skill folder>/scripts/explain.mjs film/film.json how.html --film source.mp4 --lang fr --title "Comment bouge la boussole"
```

Pick the driver for the room where it will be shown. On a stage or in a video, `time` leaves your hands free (`--mode loop`, `back` or `once`, with a pause button). At a table, `drag` lets people stop on one image, also with the arrow keys and on a phone. To defend a choice made for a page, take what that page uses: `angle` for a loop that follows the pointer all around, `x` for a line followed from left to right, `scroll` with `--screens` for the length. Under 24 images per window height the script warns that steps will be seen, which may be exactly what you want to show.

An atlas made elsewhere works with `--atlas sheet.webp --images 96 --columns 12`, if its cells all have the same size. A green film does not: it has no sheet to show.

The page contains the player; the atlas and the film stay beside it, so move them together. Open it from a server before sharing it. The frame shows the image really drawn: if it differs from the result anywhere, at the ends for example, the fault is real. On a phone the two parts are one above the other, and for `scroll` only the result remains.
