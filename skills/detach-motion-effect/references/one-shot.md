# One continuous shot

> Read when a chain of states should feel like a single camera movement: search that opens, file that lands in a list, purchase told by scrolling, list to detail to full screen.

The test is simple. Take any two neighbouring images. Point at each thing in the second and say where it was in the first. If one of them has no answer, it was swapped, and the shot is cut there.

## How to get there

**Pick the thread:** the photo, the file, the button. It is one element, in a layer above the rest, from the first state to the last. In its former and future homes, an invisible slot keeps the room.

**Measure its homes** with the page laid out as in each state. For a home in a drawer that is still on its way, measure with the drawer in place, then add the distance the drawer has left. Again after a resize.

**Write one function of one number.** From `p` it calculates rectangles (`mixBox`), corners, veil, strokes, captions. No timer and no "already done": this is what lets it run backwards.

**Hide the joins.** There are three hiding places: inside a detail that fills the screen, behind a surface that covers it for one image, or in a shape that two scenes share. A button that opens into the confirmation is the third kind.

**Give the background its distance** with a veil in the colour of the page, up to 70 %. Fading the texts themselves lets lines show through one another.

**Leave still stretches,** and put the reading there. Add a link to skip a long section.

Inside a component, four habits follow: what appears comes out of what was touched; the room opens before the thing drops into it; sizes change by `clip-path` or by real width on something light, never by unequal scale; and the last thing opened closes first, faster.

## List, detail, full screen

The same picture goes through three rectangles with corners of 8, 10 and 0 px: 450 ms forwards, 260 back. Texts leave first and return last.

```js
import { place, travel } from './motion.js'
const steps = ['list', 'detail', 'full']
const go = (d) => {
  const n = Math.max(0, Math.min(2, steps.indexOf(box.dataset.step) + d)); if (steps[n] === box.dataset.step) return
  const from = place(picture); box.dataset.step = steps[n]; travel(picture, from)
}
addEventListener('keydown', (e) => e.key === 'Escape' && go(-1))
```

Back and Escape go up one level, not two; tie them to the browser history. **Interrupted:** measured from the visible place. **Calm:** levels replace one another. **Avoid** a second dark window over the first.

## Search: button, field, results

One frame at the right of the bar has three shapes. A circle of 36 px; a field of 280 px opening leftwards in 300 ms with the magnifier on its edge; the same frame opening downwards for the results, four rows 30 ms apart, over a 55 % veil. Choosing a row sends its thumbnail to the main picture. It folds height first, then width 80 ms later.

```html
<search class="find" data-step="closed"><div class="find-frame"><button aria-label="Search"></button><input type="search" aria-label="Search the catalogue" role="combobox" aria-expanded="false" aria-controls="found"><ul id="found" role="listbox"></ul></div></search>
```
```css
.find-frame { position: absolute; inset: 6px 14px auto auto; inline-size: 280px; block-size: 236px; background: #fff; clip-path: inset(0 0 200px 244px round 18px); transition: clip-path .3s var(--arrive); }
[data-step=field] .find-frame { clip-path: inset(0 0 200px 0 round 18px); }
[data-step=results] .find-frame { clip-path: inset(0 0 0 0 round 14px); }
.find button { z-index: 1; position: absolute; inset: 0 auto auto 0; inline-size: 36px; block-size: 36px; translate: 244px 0; transition: translate .3s var(--arrive); }
.find:not([data-step=closed]) button { translate: 0; }
.find input { position: absolute; inset: 0 auto auto 36px; inline-size: 230px; block-size: 36px; border: 0; } .find ul { margin: 0; padding: 44px 8px 0; list-style: none; }
.find input, .find li { opacity: 0; transition: opacity .1s; }
.find:not([data-step=closed]) input { opacity: 1; transition: opacity .18s .1s; }
[data-step=results] li { opacity: 1; transition: opacity .2s calc(30ms * var(--i)); }
@media (prefers-reduced-motion: reduce) { .find * { transition-property: opacity !important; } }
```
```js
import { travel } from './motion.js'
const to = (step) => {                                // the closed field cannot be reached with Tab
  find.dataset.step = step; input.ariaExpanded = String(step === 'results'); input.tabIndex = step === 'closed' ? -1 : 0; found.inert = step !== 'results' }
to('closed'); let folding
const close = () => { to('field'); button.focus(); clearTimeout(folding); folding = setTimeout(() => to('closed'), 80) }
button.onclick = () => { clearTimeout(folding); to('field'); input.focus() }
find.onkeydown = (e) => { if (e.key === 'Escape') close() }
input.oninput = async () => {
  const asked = input.value, rows = await search(asked)
  if (asked !== input.value || find.dataset.step === 'closed') return      // too late: something else was typed, or it is closed
  fill(rows); to(rows.length ? 'results' : 'field')
}
found.onclick = (e) => {
  const row = e.target.closest('li'); if (!row) return
  const thumb = row.querySelector('img'); cover.src = thumb.src; cover.alt = thumb.alt
  travel(cover, thumb, { feel: 'stage' }); close()
}
```

The arrow keys through the rows are yours to add (`aria-activedescendant`). **Interrupted:** each shape is a CSS state, so Escape half-way closes what is visible. **Calm:** sizes at once, fades remain. **Avoid** three swaps in a row: button gone, field faded in, separate list faded in.

## Sending a file

The tile in the hand (3 degrees) straightens and travels into a gap that opens in the list. The row's own tint is the progress. At the end the tint gathers into a disc on the right in 420 ms and the tick is drawn there; the percentage gives way to "2.4 MB, just now".

```js
import { go, travel, rearrange, calm } from './motion.js'
async function add(file, tile) {                       // tile: what the pointer holds, or the button
  const row = makeRow(file)                            // .tint, .name, .figure, .mark > svg path
  rearrange(list, () => list.prepend(row))
  travel(row, tile)
  const tint = row.querySelector('.tint'), figure = row.querySelector('.figure')
  try { await send(file, (part) => { tint.style.scale = `${part} 1`; figure.textContent = Math.round(part * 100) + ' %' }) }
  catch { row.dataset.state = 'failed'; return offerRetry(row) }
  row.dataset.state = 'done'; figure.textContent = `${size(file)}, just now`; say(`${file.name} added`)
  tint.style.scale = '1'
  if (calm()) return
  const r = row.getBoundingClientRect(), m = row.querySelector('.mark').getBoundingClientRect()
  await go(tint, { clipPath: `inset(${m.y - r.y}px ${r.right - m.right}px ${r.bottom - m.bottom}px ${m.x - r.x}px round ${m.width / 2}px)` }, { from: { clipPath: 'inset(0px 0px 0px 0px round 10px)' }, feel: 'settle' })
}
```
```css
.tint { position: absolute; inset: 0; background: var(--ok-pale); transform-origin: left; scale: 0 1; transition: scale .2s linear, background-color .2s .3s; }
[data-state=done] .tint { background: var(--ok); }
.mark path { stroke-dasharray: 1; stroke-dashoffset: 1; } /* pathLength="1" */ [data-state=done] .mark path { stroke-dashoffset: 0; transition: stroke-dashoffset .2s .4s var(--arrive); }
```

The row is `position: relative; overflow: clip`. The disc is measured in pixels: if the width of the list may change afterwards, replace the tint by a plain disc once it has arrived. The row exists from the drop, and sending never waits for the movement. Several files: only the first travels. **Interrupted:** cancelling folds the row; a failure offers "Try again" in it. **Calm:** the tint still advances, since it informs. **Avoid** a bar that disappears and an unrelated green tick; and a bar reduced to a dot with `scaleX`, which gives a square.

## A purchase told by scrolling

To explain a service on a public page; the real purchase keeps its buttons. Four screens of scrolling, held as in [With the page](scroll.md). One picture tells it. It grows from the shelf into its detail. A bag comes up from below; the picture gets smaller above it, falls in, and disappears behind its front. The bag takes the weight, then its front opens until it is the last screen. People read in three still stretches: the detail, the bag that is closed, the end.

The bag has two uses. It hides the picture without a fade, and since the last screen has its colour, nobody sees where one becomes the other.

```js
import { calm, follow, part, soft, mix, mixBox } from './motion.js'
const inStage = (el) => { const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.x - s.x, y: r.y - s.y, w: r.width, h: r.height } }
let shelf, detail, front, above
const measure = () => {
  bag.style.translate = '0'; [shelf, detail, front] = [cell, frame, bag].map(inStage)
  const w = front.w * .55, h = Math.min(front.h * .8, w * detail.h / detail.w)
  above = { x: front.x + (front.w - w) / 2, y: front.y - h - 30, w, h }               // over the bag, ready to fall
}
const draw = (p) => {
  const grow = soft(part(p, .07, .27)), rise = soft(part(p, .42, .55)), fall = part(p, .57, .66) ** 2, open = soft(part(p, .77, .93))
  const box = rise ? mixBox(detail, above, rise) : mixBox(shelf, detail, grow)
  Object.assign(thread.style, { translate: `${box.x}px ${box.y + fall * (above.h + 50)}px`, width: box.w + 'px', height: box.h + 'px', borderRadius: mix(4, 14, grow) + 'px' })
  bag.style.translate = `0 ${(1 - rise) * front.h + 14 * Math.sin(Math.PI * part(p, .645, .71))}px`      // comes up, then takes the weight
  veil.style.opacity = .85 * rise; text.style.opacity = part(p, .21, .29) * (1 - part(p, .4, .45))
  count.textContent = fall === 1 ? 1 : 0
  end.style.visibility = open ? 'visible' : 'hidden'
  end.style.clipPath = `inset(${front.y * (1 - open)}px ${(stage.clientWidth - front.x - front.w) * (1 - open)}px 0 ${front.x * (1 - open)}px)`
  tick.style.strokeDashoffset = 1 - part(p, .91, .98)
}
if (!calm()) {
  await document.fonts.ready; measure(); let now = 0
  follow(story, (p) => draw(now = p)); addEventListener('resize', () => { measure(); draw(now) })
}
```

In the stage, from back to front: `cell`, `frame` and `text`, `veil` in the colour of the page, `thread` (the picture, `left: 0; top: 0; object-fit: cover`), `bag` on the lower edge, `end`. Width and height really change here, on one absolute element with a cropped photo: cheap, and nothing is squeezed. The fall is `t²`, the only movement that accelerates to its end: this gives the weight. The stage needs a text version for screen readers and `inert` on hidden parts. **Interrupted:** scrolling up plays it backwards. **Calm:** ordinary blocks, one under the other, with `thread`, `bag` and `end` put in the flow by CSS. **Avoid** a bag that is still rising when the picture falls, and a screen that arrives from elsewhere at the end.

## The same between two real pages

The browser does it: cover and title keep their `view-transition-name`, 400 ms for the cover, 160 for the old page, text 60 ms later. Code in [The same thing, elsewhere](same-thing.md).

## Check

`--scroll ".story"` for the scrolled version, `--click "#next" --click "#next" --timeline 1600` and `--rapid` for the others. Then do the test of the two neighbouring images on the sheet.
