# Something opens, then closes

> Read for menus, hints, dialogs, drawers, folds, sidebars, search fields, command palettes and short messages.

Whatever opens has to say two things: **where it comes from**, and **what happens to the rest of the page**. That second question sorts this page: the rest stays available, the rest is stopped, or the rest makes room.

Common to all: closing takes 60 to 70 % of the opening and goes back the same way; Escape works; what is closed cannot be reached with Tab or clicked by accident (`visibility: hidden`, `inert`, or `display: none` at the end). An exit cut by `setTimeout` works on your machine and fails on a slow phone.

## The page stays available: things that float

### Menu, account, "more", select

From .96 and 4 px, on the side of the button, 180 ms; closing 120 ms. All items together: it is opened forty times a day.

```css
[popover] { inset: auto; margin: 4px 0; position-area: bottom span-right; position-try-fallbacks: flip-block; }      /* otherwise a popover opens in the middle of the screen */
[popover] { opacity: 0; scale: .96; translate: 0 -4px; transform-origin: top left; transition: opacity .12s, scale .12s, translate .12s, display .12s allow-discrete, overlay .12s allow-discrete; }
[popover]:popover-open { opacity: 1; scale: 1; translate: 0; transition-duration: .18s; transition-timing-function: var(--arrive); }
@starting-style { [popover]:popover-open { opacity: 0; scale: .96; translate: 0 -4px; } }
[popover]:not(:popover-open) { pointer-events: none; }
@media (prefers-reduced-motion: reduce) { [popover] { scale: none !important; translate: none !important; } }
```

`<button popovertarget="m">` and `<div id="m" popover>` bring Escape, click outside, the return of focus, and the button as anchor. Where `position-area` is unknown, write `top` and `left` from the button's rectangle on opening. For a list of values, the arrow turns by 180 degrees in the same time and the chosen value changes before the list has gone; the list covers the fields below, it does not push them. On a phone, a native `<select>` beats any animation.

**Interrupted:** turns around. If the menu flips above its button, its origin flips too. **Calm:** a fade. **Avoid** growth from its own centre and items that queue.

### Name of an icon

The first hint waits 300 ms and fades in 140. After that the bar is "warm": the same bubble slides to the neighbours at once (`tick`), and cools down 350 ms after the pointer has gone.

```js
let warm = false, wait, cool
const enter = (b) => { clearTimeout(cool); clearTimeout(wait); wait = setTimeout(() => { warm = true; open(b) }, warm ? 0 : 300) }
const leave = () => { clearTimeout(wait); close(); cool = setTimeout(() => { warm = false }, 350) }
bar.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') enter(b) })
bar.addEventListener('pointerleave', leave)
bar.addEventListener('focusin', (e) => e.target.matches(':focus-visible') && open(e.target)); bar.addEventListener('focusout', leave)
```

It never carries information that exists nowhere else: a finger has no hover. **Interrupted:** crossing the bar quickly opens nothing. **Calm:** no sliding. **Avoid** a trail of bubbles.

### Command palette

Opened from the keyboard by people in a hurry, so it is nearly still: from .98 and -6 px in 140 ms, at 18 % of the height; gone in 90. The highlight follows the arrow keys with no movement at all. The field has the focus before the first image, letters typed during the opening are kept, and Enter during the opening runs the command. **Calm:** 90 ms fade. **Avoid** half a second of zoom.

### Capsule that becomes a card

For something that lasts: recording, export, call. The capsule opens into the card in 400 to 500 ms, radius 999 to 16 px, contents 60 ms later.

```js
import { unfold } from './motion.js'
const set = async (open) => {
  pill.ariaExpanded = String(open)
  if (open) card.hidden = false
  card.inert = !open
  if (!open) pill.focus()
  if (await unfold(card, pill, { back: !open }) && !open) card.hidden = true
}
pill.onclick = () => set(true); closeButton.onclick = () => set(false); card.onkeydown = (e) => e.key === 'Escape' && set(false)
```

The card lies over the capsule, in the same positioned parent. **Interrupted:** `unfold` leaves from the visible shape and answers `false` to the former call, which then hides nothing. **Calm:** a fade. **Avoid** `scale(.3, .2)`: flat letters, oval corners. A single result is a short message, not a capsule.

### Short message

For the result of something done elsewhere. It names it: "3 messages archived", with "Undo". 12 px from the nearest edge in 240 ms, out by the same edge in 160; the others slide to make room.

```js
import { hide, rearrange } from './motion.js'
export function tell(text, { undo } = {}) {          // tray: <div role="status">, present from the start
  const t = Object.assign(document.createElement('p'), { textContent: text })
  if (undo) t.append(Object.assign(document.createElement('button'), { textContent: 'Undo', onclick: () => { undo(); close() } }))
  let clock; const stay = () => clearTimeout(clock), close = () => { stay(); if (!t.inert) hide(t, { to: { translate: '0 8px' }, remove: true }) }
  const wait = () => { stay(); clock = setTimeout(close, undo ? 8000 : 4000) }
  for (const n of ['pointerenter', 'focusin']) t.addEventListener(n, stay)
  for (const n of ['pointerleave', 'focusout']) t.addEventListener(n, wait)
  rearrange(tray, () => tray.append(t)); wait()
}
```

**Interrupted:** hover and focus stop the clock, closing twice does nothing more. Three at most. **Calm:** fades. **Avoid** "Success!", and a message that leaves while the hand is reaching for Undo.

## The page is stopped: dialog and drawer

A dialog is a decision. The veil fades, the window comes from .97 or 12 px below in 220 ms, and leaves in 140. If a card opened it, let the card grow instead ([The same thing, elsewhere](same-thing.md)).

```css
dialog, dialog::backdrop { opacity: 0; transition: opacity .14s, translate .14s, overlay .14s allow-discrete, display .14s allow-discrete; }
dialog { translate: 0 12px; }
dialog:not([open]) { pointer-events: none; }
dialog[open], dialog[open]::backdrop { opacity: 1; translate: 0 0; transition-duration: .22s; }
@starting-style {
  dialog[open], dialog[open]::backdrop { opacity: 0; }
  dialog[open] { translate: 0 12px; }
}
html { scrollbar-gutter: stable; } html:has(dialog:modal) { overflow: clip; }      /* the gutter always, or a short page jumps on opening */
@media (prefers-reduced-motion: reduce) { dialog { translate: none !important; } }
```

A drawer is a side room. It travels its whole width from its own edge, 320 ms in, 200 out.

```css
.drawer { position: fixed; inset: 0 0 0 auto; inline-size: min(26rem, 90vw); translate: 100% 0; visibility: hidden; transition: translate .2s var(--leave), visibility 0s .2s; }
.drawer.open { translate: 0; visibility: visible; transition: translate .32s var(--arrive), visibility 0s; }
@media (prefers-reduced-motion: reduce) { .drawer { translate: none !important; opacity: 0; transition: opacity .15s, visibility 0s .15s; } .drawer.open { opacity: 1; } }
```

- **Focus:** into the window, then back to the button that opened it. Safari does not focus a button on click, so keep it in a variable. If it no longer exists, choose the nearest useful element, never `body`.
- **Page behind:** it does not scroll, and does not jump sideways when the scrollbar goes.
- **Interrupted:** Escape during the opening closes from where it is.
- **Calm:** both fade.
- **Avoid** bounce: on a drawer it opens a slit along the edge. If a finger can drag the drawer, use only the version in [By hand](hand.md): two writers of `translate` fight.

## The page makes room

### Fold: question, details, call of a tool

```html
<h3><button aria-expanded="false" aria-controls="a1">Delivery <i class="chevron"></i></button></h3>
<div id="a1" class="fold"><div><p>Within three days.</p></div></div>
```
```css
.fold { display: grid; grid-template-rows: 0fr; visibility: hidden; transition: grid-template-rows .18s var(--leave), visibility 0s .18s; }
.fold > div { overflow: hidden; min-height: 0; }
.fold p { opacity: 0; translate: 0 -4px; transition: opacity .12s, translate .12s; }
.chevron { display: inline-block; transition: rotate .2s var(--arrive); } [aria-expanded=true] .chevron { rotate: 180deg; }      /* an inline element does not turn */
.open.fold { grid-template-rows: 1fr; visibility: visible; transition: grid-template-rows .26s var(--arrive), visibility 0s; }
.open.fold p { opacity: 1; translate: 0; transition: opacity .2s .04s, translate .2s .04s var(--arrive); }
@media (prefers-reduced-motion: reduce) { .fold, .chevron { transition: none !important; } .fold p { translate: none; } }
```
```js
document.addEventListener('click', (e) => {
  const b = e.target.closest('[aria-controls]'), fold = b && document.getElementById(b.getAttribute('aria-controls'))
  if (fold?.matches('.fold')) b.ariaExpanded = String(fold.classList.toggle('open'))
})
```

260 ms to open, 180 to close, text 40 ms later from -4 px, chevron 180 degrees. The text has its final width from the start. `<details>` with `interpolate-size: allow-keywords` also works; where it is unknown, it opens at once.

**Interrupted:** both directions are transitions. **Calm:** opens at once, the text fades. **Avoid** `max-height: 999px`: closing seems to wait, because most of the time is spent above the real height. With a thousand lines underneath, let the page jump rather than recalculate it at each image.

### Sidebar

```css
.side { inline-size: 14rem; flex: none; overflow: clip; margin-inline-end: 0; clip-path: inset(0); transition: clip-path .22s var(--arrive), margin .22s var(--arrive); }
.side a { display: grid; grid-template-columns: 3.5rem 1fr; white-space: nowrap; }
.side a span { transition: opacity .18s .05s; }
.side.small { clip-path: inset(0 10.5rem 0 0); margin-inline-end: -10.5rem; }
.side.small a span { opacity: 0; transition: opacity .1s; }
@media (prefers-reduced-motion: reduce) { .side, .side a span { transition: none !important; } }
```

Names go first (100 ms), then the panel slides under its edge (220 ms); the other way, the panel first and the names 50 ms later. Icons keep one vertical line. The panel never changes its real width, so no word is squeezed letter by letter. `margin` recalculates the main area; with a big table, change it once at the end and move the area with `translate`.

**Interrupted:** reversible. **Calm:** two states. Folded names remain for screen readers and as hints. **Avoid** `grid-template-columns` animated around text.

### Search in a bar

The magnifier does not move; the frame opens beside it in 260 ms, by `clip-path` on a field that already has its full width. People type during the movement.

```css
.find { position: relative; inline-size: 14rem; }
.find input { box-sizing: border-box; inline-size: 100%; padding-inline-start: 2.5rem; clip-path: inset(0 calc(100% - 2.5rem) 0 0 round 1.25rem); transition: clip-path .18s var(--leave); }
.find:focus-within input, .find input:not(:placeholder-shown) { clip-path: inset(0 round 1.25rem); transition: clip-path .26s var(--arrive); }
@media (prefers-reduced-motion: reduce) { .find input { transition: none; } }
```

The icon has `pointer-events: none`, and the field needs a `placeholder`: without one it never counts as empty and stays open. **Interrupted:** an empty field folds when it is left, a filled one stays. **Calm:** open at once. **Avoid** an icon that vanishes on the left while a field appears on the right. For a search whose results grow out of the same frame, see [One continuous shot](one-shot.md).

### Row of panels where one opens

Three to five options of equal value, on a wide screen. The chosen one takes about 2.5 shares of the width, the others .9; its text fades in 60 ms later from 6 px. Measure all, change the class, then `travel()` each. The narrow ones keep a number and a readable name.

```js
import { place, travel } from './motion.js'
row.addEventListener('click', (e) => {
  const chosen = e.target.closest('button'); if (!chosen) return
  const before = [...row.children].map((p) => [p, place(p)])
  for (const p of row.children) p.ariaExpanded = String(p === chosen)      // button[aria-expanded=true] { flex: 2.6 } the others .9
  for (const [p, was] of before) travel(p, was)
})
```

**Interrupted:** measures what is visible. **Calm:** new widths at once. On a phone: an ordinary fold. **Avoid** opening on hover, which shakes the row when the pointer crosses it, and a timer that changes the panel under a reader.

## Check

`film.mjs page.html --audit` opens and closes every menu, dialog, tab and fold, quickly and slowly, and follows the focus.
