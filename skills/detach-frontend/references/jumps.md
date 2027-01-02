# A page that jumps

> Read when content moves by itself, during loading or after an action.

People lose their line, or press the wrong button. On the developer's machine everything arrives at once, so nobody sees it.

## Measure

From the project, with the page running:

```sh
node <skill folder>/scripts/jumps.mjs http://localhost:3000/page --do "click #filters" --images <new folder>
```

It opens the page on a phone screen and a desktop screen, with an empty cache. The network is slow: 1,000 kbit/s and a 300 ms delay, unless `--network` says otherwise. On desktop, scrollbars take up room, as they do on Windows. The script watches the page load, scrolls down once, then does each `--do` in order. `click` and `hover` are available.

- Choose the actions people really do: open a menu, change tab, filter, show an error. Read the page to find them.
- It never submits a form, stays on the page when a link is clicked, and blocks requests other than `GET`. What depends on a real submission needs a test server and another method.
- Use a local page or an address the user has given. It does not sign in.
- Prefer the production build: a development server adds its own delays.

## Read the result

`✗` marks something that moved by itself. `·` marks a movement less than half a second after an action. Judge those: opening an answer is expected to push the text below, but a button should not grow when its label changes.

Each line names what moved, not what pushed it. The culprit is usually above or beside. "Just before" lists what arrived at that moment: a clue to check in the code. The images show the screen before and after, with the moved elements outlined.

It also gives the moment when the main content appeared (LCP) and the weight received while loading. Compare them only with a run on the same `--network`.

CLS is the largest burst of unexpected movement: shifts less than one second apart, over five seconds at most. A page is good up to 0.1 and poor above 0.25 ([definition and thresholds](https://web.dev/articles/cls)). Those thresholds apply to three visits out of four from real people, so one run here is only an indication. A button that slips away as you press it deserves a fix even at 0.02.

## Find the cause

| What moves | Often | Repair |
| --- | --- | --- |
| Everything below an image, a video or a frame | Its size is unknown until it arrives | `width` and `height`, or `aspect-ratio` |
| The whole page, early | A banner added at the top | Reserve its height, or lay it over the page |
| Text that wraps differently | The final font replaces the first one | A fallback adjusted with `size-adjust` and `ascent-override`, or `font-display: optional` |
| What follows a list or a card | A placeholder of the wrong height | The same structure and size as the content |
| By about one margin | The new child's margin comes out of its reserved box | `display: flow-root` on the box |
| Neighbours of a number | Figures of different widths, or one more figure | `font-variant-numeric: tabular-nums`, and room for the largest number |
| The page behind a window | The scrollbar disappears | `scrollbar-gutter: stable` on `html` |
| A button and what follows | "Send" becomes "Sending…", an error appears | Room for the longest label, a reserved line for the error |
| An element that slides | An animation of `top`, `left`, `height` or a margin | `transform` |

Several shifts often share one cause: repair the shared component once.

Hiding the page until everything is ready, fading the content in or waiting longer does not repair anything. Visitors wait more, and the jump is still there.

## Measure again

Run exactly the same command, with another folder for the images. Compare element by element, not only the score. If the result varies, repeat three times on each side.

## What it cannot see

- **Safari and Firefox.** Neither reports layout shifts, according to [MDN's compatibility data](https://github.com/mdn/browser-compat-data/blob/main/api/LayoutShift.json) in December 2026. The script measures in Chromium. The same causes exist elsewhere, but a jump specific to Safari has to be looked for by eye.
- **Movement the browser leaves out** ([specification](https://wicg.github.io/layout-instability/)): under 3 px, through `transform`, off screen, or an element that grows without its start moving.
- **The inside of frames.** The CLS measured on real visits counts it, this one does not.
- **More than five elements per shift.** The browser names the five largest. An element inside a web component may have no name.
- **What nobody triggered**: a message after ten minutes, a signed-in page, a step not listed with `--do`.

## Report

Give, for each cause: the screen, the moment, what moved and by how many pixels, why, and the repair with its file and line. Then the figures before and after, under the same conditions, and what could not be measured.
