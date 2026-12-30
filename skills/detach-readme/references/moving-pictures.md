# Moving pictures

> Read once the user has agreed to a GIF.

A GIF is worth it when the order of events is the message: a command and its answer, a drag, a change of state. A logo that floats is not worth 3 MB on a phone.

## Make it

1. Write a small HTML page with CSS animations, at the size of the picture. Start from the still image that was approved.
2. Record it. The script moves the animation clock itself, so no frame is lost:

```sh
node <skill folder>/scripts/make-gif.mjs title.html --out assets/title.gif --width 1200 --height 420 --seconds 5
```

It needs Playwright and [ffmpeg](https://ffmpeg.org). It also saves a still image of the final state, for people who prefer no movement.

## Settings to start from

- 4 to 6 seconds, 20 frames a second, one or two things moving.
- The picture is complete and still for at least two seconds, so it can be read.
- The last frame joins the first without a jump. Hold, then fade back, or end where you began.
- No flashing. More than three flashes a second can trigger a seizure.
- Over 3 MB: fewer frames a second, a smaller picture, flat colours, in that order.

## Show the still version to those who ask for it

```html
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/title.png">
  <img src="assets/title.gif" width="100%" alt="The command runs and lists two broken links">
</picture>
```

Look at the beginning, the still moment, the end and the return to the beginning before delivering.
