# The same thing, elsewhere

> Read when something that people already see changes place, size or neighbours: selected tab, sorted list, next step, card that becomes a page, change of page.

## Contents

[A marker among fixed places](#a-marker-among-fixed-places) · [Neighbours in a row: pages, steps of a form, slides](#neighbours-in-a-row-pages-steps-of-a-form-slides) · [A group that changes](#a-group-that-changes) · [Cards held in the hand](#cards-held-in-the-hand) · [A small thing becomes the large one](#a-small-thing-becomes-the-large-one) · [From page to page](#from-page-to-page)

The eye follows an object only if it stays one object. So: one element, measured before and after, moved between the two. A cross-fade between two copies shows a ghost in the middle. The rest of the page gives way first and returns last.

## A marker among fixed places

### Tabs, segmented control, tab bar

One marker slides in 230 ms and takes the width of its new label. Labels change colour at once. The first display, a resize and the arrival of fonts place it without movement.

```css
.tabs { position: relative; display: inline-flex; }
.tabs::before { content: ''; position: absolute; inset: 0; z-index: -1; background: var(--marker); clip-path: inset(0 var(--r, 100%) 0 var(--l, 0px) round 8px); }
.tabs.ready::before { transition: clip-path .23s var(--tick); }
@media (prefers-reduced-motion: reduce) { .tabs::before { transition: none !important; } }
```
```js
const mark = (tabs) => {
  const on = tabs.querySelector('[aria-selected=true]')
  tabs.style.setProperty('--l', on.offsetLeft + 'px')
  tabs.style.setProperty('--r', tabs.clientWidth - on.offsetLeft - on.offsetWidth + 'px')
}
new ResizeObserver(([e]) => { e.target.classList.remove('ready'); mark(e.target); requestAnimationFrame(() => e.target.classList.add('ready')) }).observe(tabs)
// on each choice: change aria-selected, then mark(tabs)
```

Cutting a full-width layer keeps the corners round while the width changes. Use `isolation: isolate` if the marker passes behind the background. On a phone's tab bar with equal columns, `translate: calc(var(--i) * 100%)` is enough, and only the chosen icon rises: .92, 1.06, 1.

Where the browser knows anchors, CSS finds the place by itself, and the script is no longer needed. Keep the script for the others:

```css
@supports (anchor-scope: --chosen) {
  .tabs { anchor-scope: --chosen; } .tabs [aria-selected=true] { anchor-name: --chosen; }
  .tabs::before, .tabs.ready::before { position-anchor: --chosen; inset: anchor(top) anchor(right) anchor(bottom) anchor(left); clip-path: none; border-radius: 8px; transition: inset .23s var(--tick); }
}
```

`anchor-scope` keeps two groups on one page from sharing a marker. In the script, begin with `if (!CSS.supports('anchor-scope: --chosen'))`.

**Interrupted:** ten taps give one path. The content below is replaced at once, with a fade of 120 ms at most. **Calm:** the marker is there. **Avoid** two backgrounds that fade with no path between them, a marker that grows from nothing on loading, and all icons jumping together.

### Progress along steps

A line fills towards the next point in 400 ms, and the point lights up when the line reaches it, about 250 ms later. Going back is faster. One number, the current step, drives everything in CSS, so it can go from 1 to 4 or return. Say "Step 2 of 4" in text. **Calm:** colours. **Avoid** a point lit before its line, and `width`.

## Neighbours in a row: pages, steps of a form, slides

Forward comes from the right, back from the left. One line decides it: `const side = Math.sign(next - current)`.

- **Numbered pages:** 14 px and a fade in 200 ms, the marker of the page slides. Keep the old page, dimmed, until the new one is ready. Five quick clicks show the fifth page only.
- **Form in steps:** 16 px in 300 ms while the frame takes its new height, so the buttons slide instead of jumping. Two or three fields need no steps. Keep what was typed, put the focus in the first field, validate before leaving.
- **Introduction in two or three screens:** the picture travels a little further than the text, which follows 45 ms later. "Skip" is always visible. Never on each opening of the application.
- **Gallery in one place:** old and new side by side, moving together. If the old one leaves first, there is an empty image. Give an `iframe` its address when opening, not after the movement.

```js
import { go, show } from './motion.js'
function step(frame, next) {                          // frame: overflow: clip, no padding; next: a hidden sibling
  const old = frame.querySelector('.on'); if (old === next) return
  const side = next.compareDocumentPosition(old) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  const tall = frame.offsetHeight                     // what is seen now, even in the middle of a movement
  frame.getAnimations().forEach((a) => a.cancel())
  old.classList.remove('on'); old.hidden = true; next.classList.add('on')
  frame.style.height = 'auto'; next.hidden = false
  const goal = frame.offsetHeight
  go(frame, { height: goal + 'px' }, { from: { height: tall + 'px' }, feel: 'settle' }).then((ok) => { if (ok) frame.style.height = '' })
  show(next, { from: { translate: `${16 * side}px 0` }, feel: 'settle' })
  next.querySelector('input, select, textarea')?.focus({ preventScroll: true })
}
```

Height is a real layout change; it is fine for one small frame. **Calm:** `go` sets the height at once and the step fades. **Avoid** the same side for both directions, and picture and text that leave in different directions.

## A group that changes

Three roles, three movements. What leaves fades at .96 in 140 ms, out of the flow. What stays slides to its new place in 300 to 400 ms. What comes fades into a space already open.

```js
import { hide } from './motion.js'
function removeRow(row) {
  if (row.inert) return                                       // a second click does not count
  const next = row.nextElementSibling ?? row.previousElementSibling ?? title
  hide(row, { to: { translate: '10px 0' }, focus: next.querySelector('button') ?? next, remove: true })     // the others close the gap
}
```

`title` is the heading of the list, with `tabindex="-1"`: it receives the focus when nothing is left.

With a filter on a grid, copies of the leaving cards let the others move at once:

```js
import { calm, rearrange } from './motion.js'
function filter(grid, keep) {
  const box = grid.getBoundingClientRect(), was = new Map([...grid.children].map((e) => [e, e.getBoundingClientRect()]))
  grid.querySelectorAll('.ghost').forEach((g) => g.remove())          // left by the previous click
  if (!calm()) for (const [e, r] of was) if (!keep(e) && !e.hidden && !e.matches('.ghost')) {
    const g = e.cloneNode(true); g.classList.add('ghost'); g.inert = true; g.removeAttribute('id')
    Object.assign(g.style, { position: 'absolute', margin: 0, left: r.x - box.x + 'px', top: r.y - box.y + 'px', width: r.width + 'px', height: r.height + 'px' })
    grid.append(g); g.animate({ opacity: 0, scale: .96 }, { duration: 140, fill: 'forwards' }).finished.then(() => g.remove(), () => {})
  }
  rearrange(grid, () => { for (const e of grid.children) if (!e.matches('.ghost')) e.hidden = !keep(e) })
}
```

`grid` needs `position: relative; overflow: clip; align-content: start`. The position of the copies is written on the element, because a later `.card { position: relative }` would put them back in the flow. If the height of the grid moves too, measure the new places before fixing the old height, otherwise rows stretch and cards cross.

**Interrupted:** starts from where each card is seen. Above twenty visible items, move only those near the change. **Calm:** change, then fade the new ones. **Avoid** a list that disappears and returns, and a neighbour that slides under the pointer and is deleted by the second click of a double click.

## Cards held in the hand

These are pictures of a set; none of them replaces a list that must be compared.

- **Fan.** Five cards on one spot, `transform-origin: 50% 125%`, open to 9 degrees and 28 px each, 25 ms apart. Choosing the middle one lifts it by 14 px to 1.04 while the others gather behind at .92. Beyond 35 degrees nobody can read.
- **Two faces.** A member card turns by 180 degrees in 400 to 500 ms under `perspective: 900px`, one light crossing it as it passes the edge. Both faces have `backface-visibility: hidden`, and the hidden one is `inert`. Calm: the faces fade.
- **Ring.** Five covers in an arc: front at 1; neighbours at ±76 px, .85, 16 degrees; back at ±118 px, .72, 26 degrees, paler. A card that goes from one end to the other passes behind, not across the front. It does not turn by itself.

All three are one formula applied to the distance from the front card:

```css
.ring, .fan { display: grid; place-items: center; } .ring > *, .fan > * { grid-area: 1/1; }      /* all on one spot */
.ring > * { --d: calc(var(--i) - var(--front)); --a: max(var(--d), -1 * var(--d)); transition: transform .49s var(--settle), opacity .22s; z-index: calc(9 - var(--a));
  transform: perspective(800px) translateX(calc(var(--d) * 100px / (1 + .33 * var(--a)))) rotateY(calc(var(--d) * -14deg)) scale(calc(1 - .15 * var(--a))); opacity: calc(1 - .3 * var(--a)); }
.fan > * { transform-origin: 50% 125%; transition: transform .49s calc(var(--i) * 25ms) var(--settle); transform: rotate(calc((var(--i) - 2) * 1.5deg)); }
.fan.open > * { transform: translateX(calc((var(--i) - 2) * 28px)) rotate(calc((var(--i) - 2) * 9deg)); }
@media (prefers-reduced-motion: reduce) { .ring > *, .fan > * { transition: opacity .15s; } }
```
```js
const half = Math.floor(ring.children.length / 2), turn = (front) => [...ring.children].forEach((c, n, all) => {   // --front stays 0
  c.style.setProperty('--i', ((n - front + half) % all.length + all.length) % all.length - half)
})
```

**Interrupted:** transitions. Arrows and buttons do the same as a click. For a pile that is thrown away card by card, see [By hand](hand.md).

## A small thing becomes the large one

Card to panel, tile to stage, thumbnail to page, cover to player. The frame travels in 400 to 500 ms, in 260 when it returns. New text comes 50 ms after the start; on the way back it leaves first, in 100.

```js
import { place, travel, go } from './motion.js'
card.onclick = () => {
  const from = place(card)
  const large = card.classList.toggle('large')          // new layout, no transition; .more { opacity: 0 }
  travel(card, from, { feel: large ? 'settle' : { duration: 260 } })
  go(card.querySelector('.more'), { opacity: large ? '1' : '0' }, large ? { delay: 50 } : { duration: 100 })
}
```

`travel()` uses one scale and cuts the surplus with `clip-path`. Two different scales on something that contains text, a photo or an `iframe` squeeze it; animating the width of a large frame shows white at its edge. `clip-path` also cuts shadows: put them on a parent, or fade them in at the end.

- **Tile in a grid:** the same call; raise its `z-index` until it has arrived, fade the others in 140 ms, and let it go back to its cell, not to the centre.
- **Cover to player:** the frame travels, the round button swells to 1.08 and fades, the controls rise by 8 px 60 ms later. Keep the cover until the first image of the film is there, otherwise it flashes black.
- **Picture in full screen:** closing brings it back to its thumbnail, if that is still on the screen. Dragging it away: [By hand](hand.md).

**Interrupted:** each click measures the visible place. **Calm:** the new state fades in. **Avoid** a panel that always comes from the centre, and two titles, one per layer, slightly apart.

## From page to page

Ask first whether anything has to move. A view opened forty times a day is replaced at once.

**Neighbouring views of one application:** 10 to 14 px in the direction of travel, less than 450 ms in all.

```js
export async function change(update, kind = 'swap') {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update()
  document.documentElement.dataset.change = kind       // forward, back, swap
  const t = document.startViewTransition(update); t.ready.catch(() => {})
  await t.finished.catch(() => {})                      // interrupted by the next one: not an error
}
```
```css
::view-transition-group(*) { animation-duration: .32s; animation-timing-function: var(--arrive); }
::view-transition-old(root) { animation: go-out .14s var(--leave) both; }
::view-transition-new(root) { animation: come-in .28s var(--arrive) both; }
[data-change=forward]::view-transition-new(root) { --x: 12px } [data-change=back]::view-transition-new(root) { --x: -12px }
@keyframes go-out { to { opacity: 0 } } @keyframes come-in { from { opacity: 0; translate: var(--x, 0) } }
.top-bar { view-transition-name: bar; }                 /* does not move with the page */
```

A click during the movement falls on a picture of the page: keep it short, or use `::view-transition { pointer-events: none }`. Two elements with the same name cancel everything, so give the name just before and remove it after.

**Real pages:** two lines of CSS in both, same origin. The bar and the clicked cover carry the same names on both sides.

```css
@view-transition { navigation: auto; }
@media (prefers-reduced-motion: reduce) { @view-transition { navigation: none; } }
```

Elsewhere the page simply opens. Do not hold back the click to fade the page out: it adds waiting, and Back may show a white page. For the direction, listen to `pagereveal` and compare `navigation.activation.from.url`. If the system has animated the gesture (`popstate` with `event.hasUAVisualTransition`), add nothing.

**List to detail:** the clicked picture becomes the head of the detail in 350 to 450 ms.

```js
card.onclick = (e) => {
  e.preventDefault()
  const img = card.querySelector('img'); img.style.viewTransitionName = 'subject'
  change(async () => {
    img.style.viewTransitionName = ''
    render(card.href)                                     // its cover has view-transition-name: subject
    await Promise.race([cover.decode().catch(() => {}), new Promise((r) => setTimeout(r, 200))])
  }, 'forward')
}
```
```css
::view-transition-group(subject) { overflow: clip; }
::view-transition-old(subject), ::view-transition-new(subject) { inline-size: 100%; block-size: 100%; object-fit: cover; }
```

This is the most natural of all and the most fragile: double click, Back in the middle, resized window, row out of sight. In each case the final page must be right without the journey, and a missing row means a fade.

**Two worlds with nothing in common:** a curtain covers in 220 ms, the page changes underneath, it leaves by the other side in 260. Rare and solemn.

```js
import { calm } from './motion.js'
let wanted, busy
async function curtain(update) {
  if (calm()) return update()
  wanted = update; if (busy) return    // the last choice wins
  busy = true
  const slide = (from, to, duration) => veil.animate({ clipPath: [from, to] }, { duration, easing: 'cubic-bezier(.7, 0, .3, 1)', fill: 'forwards' }).finished
  await slide('inset(0 100% 0 0)', 'inset(0)', 220)
  try { while (wanted) { const now = wanted; wanted = null; await now() } }          // the new page and its first picture are ready
  finally { await slide('inset(0)', 'inset(0 0 0 100%)', 260); busy = false; if (wanted) curtain(wanted) }
}
```
```css
.veil { position: fixed; inset: 0; clip-path: inset(0 100% 0 0); }
```

A new destination chosen during the covering replaces the former one. No logo pause in the middle.

**Coming back:** the scroll position is right on the first image, the list does not play its entrance again, and the row just read keeps a pale tint for 450 ms. Real pages do this alone; an application notes `scrollY` and the row, restores both in the update that shows the list, then calls `row.focus({ preventScroll: true })`. In calm mode the tint stays: it is information.

After every change, the focus goes to the new title and `document.title` changes.

## Check

`film.mjs page.html --click "a.card" --press Escape`: in the middle image, the main object exists once. Then Back twice, quickly.
