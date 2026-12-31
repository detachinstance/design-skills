# With the page: effects tied to scrolling

> Read before anything that depends on the scroll position. On documentation, tools, forms and long reads, only the reading line, the tighter bar and "to the top" have a place.

## Contents

[The position only triggers](#the-position-only-triggers) · [The position sets the pace](#the-position-sets-the-pace)

Sort the wish first: **who sets the pace?** If the position does, the picture is a function of it and turns back exactly. If the position only triggers, the movement plays once at its own speed. Mixing the two on one element makes it tremble.

What is seen on the first screen waits for nothing. What people have seen never disappears to come back. The wheel belongs to the reader: no library that smooths it where there is something to read.

## The position only triggers

### One or two sections that arrive

12 px and a fade over 450 ms, or an entrance that suits the content: a card lands, a route draws itself, a photo opens, a figure runs. Never the same rise on fifteen blocks.

```js
// In <head>: document.documentElement.classList.add('js')
const see = new IntersectionObserver((all) => { for (const { isIntersecting, target } of all) if (isIntersecting) { target.classList.add('seen'); see.unobserve(target) } })       // no negative margin: the last lines of the page would never cross it
for (const e of document.querySelectorAll('.once')) e.getBoundingClientRect().top < innerHeight ? e.classList.add('seen') : see.observe(e)
```
```css
.js .once:not(.seen) { opacity: 0; translate: 0 12px; }
.once { transition: opacity .45s, translate .45s var(--arrive); }
@media (prefers-reduced-motion: reduce) { .js .once:not(.seen) { opacity: 1; translate: none; } }
@media print { .js .once:not(.seen) { opacity: 1; translate: none; transition: none; } }
```

**Interrupted:** a jump to an anchor, a search in the page, the End key, a print: the text must be there. **Calm:** visible.

### The bar tightens

After the first screen, its content scales to .92, the second line fades, a shadow appears, in 220 ms. The height it occupies in the page does not change.

```js
let small = false
addEventListener('scroll', () => {
  const next = small ? scrollY > 24 : scrollY > 48       // two thresholds: no trembling between them
  if (next !== small) bar.classList.toggle('small', small = next)
}, { passive: true })
```

To hide it on the way down and show it on the way up, wait for 60 px in one direction, and never hide it while it has the focus. **Calm:** at once. **Avoid** a single threshold: bar shrinks, page shortens, threshold crossed back, for ever.

### Sections that hold

`scroll-snap-type: y proximity`. Use `mandatory` only if each section fits on the smallest screen, or its end cannot be reached. An observer with `rootMargin: '-50% 0px'` tells which section holds the middle, moves the chapter mark, and changes the picture beside it by 8 px and a fade in the direction of travel. **Calm:** pictures fade, no smooth scroll.

### One gesture, one scene

For an exhibition or a presentation of a few scenes. Not for an article or products. A flick on a trackpad sends dozens of events: they are one wish. 500 ms per scene; at the ends, a pull of 12 px and back.

```js
import { go, calm } from './motion.js'
let i = 0, last = 0, force = 0, way = 0, since = 0, leaving = false
const show = (n) => {
  const next = Math.max(0, Math.min(count - 1, n))
  if (next === n) { i = n; stage.ariaLabel = `${i + 1} / ${count}`; return go(track, { translate: `0 ${-100 * i}%` }, { feel: 'settle' }) }
  if (!calm()) track.animate({ translate: [`0 ${-100 * i}%`, `0 calc(${-100 * i}% + ${n < 0 ? 12 : -12}px)`, `0 ${-100 * i}%`] }, 240)
}
stage.addEventListener('wheel', (e) => {
  if (!e.deltaY) return
  const side = Math.sign(e.deltaY), quiet = e.timeStamp - last > 150, push = Math.abs(e.deltaY) > force * 1.6 + 8, turned = side !== way
  if (quiet || turned) leaving = i + side < 0 || i + side >= count       // a new gesture at the end belongs to the page
  if (!leaving) e.preventDefault()
  if (quiet || turned || (push && e.timeStamp - since > 400)) { way = side; since = e.timeStamp; show(i + side) }
  last = e.timeStamp; force = Math.abs(e.deltaY)
}, { passive: false })
```

Arrows, Page Down, dots and swipes call the same `show()`. **Interrupted:** a gesture the other way turns around at once; while the page scrolls by itself after a click in the menu, ignore chapter changes. **Calm:** scenes replace one another. **Avoid** three scenes for one flick, and a last scene that nobody can leave.

### A row of cards

`overflow-x: auto; scroll-snap-type: x mandatory` first: on touch, the system does it better than any script. Arrows move by one card with `scrollBy({ left, behavior: 'smooth' })`, and are visible without hover; the next card shows its edge, so that people know there is more. At the end, a pull of 10 to 12 px or a disabled arrow. For a mouse that throws the row, see [By hand](hand.md). **Calm:** `behavior: 'auto'`. **Avoid** a row that advances every two seconds.

**An edge that fades** says that there is more, on the side where there is more. At the start, only the right one; in the middle, both; at the end, the left one. A row that does not overflow keeps clean edges, and so does a browser that does not know these timelines.

```css
@property --l { syntax: '<length>'; inherits: false; initial-value: 0px; } @property --r { syntax: '<length>'; inherits: false; initial-value: 0px; }
.chips { overflow-x: auto; mask-image: linear-gradient(to right, transparent, #000 var(--l) calc(100% - var(--r)), transparent); }
@supports (animation-timeline: scroll()) { .chips { animation: fade-l linear both, fade-r linear both; animation-timeline: scroll(self inline); animation-range: 0 40px, calc(100% - 40px) 100%; } }
@keyframes fade-l { from { --l: 0px } to { --l: 28px } } @keyframes fade-r { from { --r: 28px } to { --r: 0px } }
```

It stays in calm mode, since it is information. The mask also cuts the focus outline of a chip: leave 4 px of `padding-block`, and let the row scroll the focused chip into view.

**The middle one is larger.** The card at the centre is at its size, its neighbours at about .93. The scroll does it, both ways. Keep the text of the neighbours at full contrast: size is enough.

```css
.stage-row { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; padding-inline: calc(50% - 110px); } .stage-row > * { flex: none; inline-size: 220px; scroll-snap-align: center; }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .stage-row > * { animation: middle linear both; animation-timeline: view(inline); }
} }
@keyframes middle { 0%, 100% { scale: .82 } 50% { scale: 1 } }
```

**Calm:** all the same size.

## The position sets the pace

### In plain CSS

Reading line, for more than three screens of text. It is a measure, so no delay, and it stays in calm mode:

```css
.read { position: fixed; inset: 0 0 auto; block-size: 3px; background: currentColor; transform-origin: left; scale: 0 1; }
@supports (animation-timeline: scroll()) { .read { animation: fill linear both; animation-timeline: scroll(root); } }
@keyframes fill { to { scale: 1 } }
```

A section whose entrance follows the scroll both ways, but not the last one of a page, which would stop half-way:

```css
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .arrives { animation: arrives linear both; animation-timeline: view(); animation-range: entry 15% cover 35%; }
} }
@keyframes arrives { from { opacity: 0; translate: 0 30px } }
```

A photo that drifts by about a tenth of its height inside its frame:

```css
.frame { overflow: clip; aspect-ratio: 3 / 2; min-block-size: 0; } .frame img { display: block; inline-size: 100%; block-size: 114%; object-fit: cover; }
@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) {
  .frame img { animation: drift linear both; animation-timeline: view(); }
} }
@keyframes drift { from { translate: 0 -12% } to { translate: 0 0 } }
```

On the first screen of an artistic page, three planes. The middle one carries the words and moves with the page. The back lags by 5 % of the screen height, the front runs ahead by 3 %: enough to feel a distance, too little to notice a trick. The back is larger than its frame by more than its shift. Calculate from the real position: a default of .5 jumps at the first turn of the wheel. **Calm:** planes locked. **Avoid** paragraphs or buttons that move at another speed than the page.

### Pages that lie on one another

Each card is `position: sticky; top: calc(8px + var(--i) * 10px)`. The next one slides over it, and it withdraws: .94, then .89, slightly darker, its upper edge showing. Three or four, not eight.

```js
import { clamp, calm } from './motion.js'
const cards = [...pile.children], cover = (over, under) => clamp(1 - (over.getBoundingClientRect().top - under.getBoundingClientRect().top - 10) / under.offsetHeight)
const lay = () => cards.map((c, i) => cards.slice(i + 1).reduce((sum, over) => sum + cover(over, c), 0)).forEach((deep, i) => {
  cards[i].style.scale = 1 - .055 * Math.min(2, deep); cards[i].style.filter = `brightness(${1 - .05 * Math.min(2, deep)})`
})
if (!calm()) { addEventListener('scroll', () => requestAnimationFrame(lay), { passive: true }); lay() }      // .pile > * { position: sticky; transform-origin: top }
```

Each card counts how much the following ones cover it, so the way back needs no code. Space the cards with `margin-top`: a `margin-bottom` pushes the first ones out before the last has covered them. A `view()` timeline does not work here: a stuck card no longer moves for it. If a card is taller than the window, its end cannot be read: leave `sticky` out on small screens.

### A stage that stays

One section per public page, two at most.

```html
<section class="story" style="--length: 220vh"><a class="skip" href="#after">Skip this part</a><div class="stage">…</div></section><div id="after"></div>
```
```css
.story { block-size: var(--length); }
.stage { position: sticky; inset-block-start: 0; block-size: 100svh; overflow: clip; }
@media (prefers-reduced-motion: reduce) { .story { block-size: auto; } .stage { position: static; block-size: auto; } }
```
```js
import { follow, part, soft, mix } from './motion.js'
follow(story, (p) => { /* the whole picture, calculated from p between 0 and 1 */ })
```

`svh` avoids a jump when a phone hides its address bar. An ancestor with `overflow: hidden` disables `sticky`: use `clip`. `draw(p)` remembers nothing, so stopping, going back and arriving in the middle all work. Allow 60 to 80 % of a screen per idea, plus a still stretch where people read. 600 % for a single movement is empty road.

#### Words

**The giant name that becomes the logo**, over about one screen of scrolling, by `transform` alone. What is behind it stays still: one thing moves.

```js
let a, b, now = 1
const measure = () => { name.style.transform = ''; a = name.getBoundingClientRect(); b = slot.getBoundingClientRect() }
const draw = (p) => {
  const t = soft(now = p)
  name.style.transform = `translate(${mix(0, b.left - a.left, t)}px, ${mix(0, b.top - a.top, t)}px) scale(${mix(1, b.width / a.width, t)})`
}
await document.fonts.ready; measure(); follow(story, draw); addEventListener('resize', () => { measure(); draw(now) })
```

`name` is fixed, with `transform-origin: 0 0`, in the same letters as the logo; `slot` is its empty place in the bar, fixed too. Two names at once, `font-size`, or an approximate arrival show immediately. Calm: the name is in the bar from the start.

**A sentence that lights up**, three lines at most, each word from 25 % to full. At 0 % the page looks empty; and nobody should have to scroll to read ordinary text.

```js
const n = words.length
follow(story, (p) => words.forEach((w, i) => { w.style.opacity = mix(.25, 1, part(p, i / n * .75, i / n * .75 + .2)) }), { lag: 0 })
```

#### One object

**A sequence of images**, for an object that opens or comes apart: something `transform` cannot draw. One `<canvas>`, 60 to 150 images, half as many on a phone.

```js
const pictures = Array.from({ length: count }, (_, i) => Object.assign(new Image(), { src: `seq/${String(i).padStart(3, '0')}.webp` }))
await pictures[0].decode()
let shown = -1, now = 0
const here = (img) => img.complete && img.naturalWidth                              // a broken picture is "complete" too, and stops everything
const draw = (p) => {
  now = p; let i = Math.round(p * (count - 1)); while (i && !here(pictures[i])) i--  // the nearest one already here
  if (i !== shown) { shown = i; pen.drawImage(pictures[i], 0, 0, canvas.width, canvas.height) }
}
follow(story, draw); for (const img of pictures) img.onload = () => draw(now)        // the right one, when it arrives late
```

Load the first, then every tenth, then the rest, when the section is near. `canvas.width` is the displayed width times the density, 2 at most. Sixty stacked `<img>` exhaust the memory. Calm: the image that explains the most.

**A tilted screen that straightens**, for an application. Flat at .45, full at .75, text from .72, nothing moves after .85.

```js
follow(story, (p) => {
  const flat = soft(part(p, 0, .45)), wide = soft(part(p, .3, .75)), told = part(p, .72, .85)
  screen.style.transform = `perspective(1100px) rotateX(${mix(16, 0, flat)}deg) scale(${mix(.86, 1, flat)})`
  screen.style.clipPath = `inset(${mix(12, 0, wide)}% ${mix(14, 0, wide)}% round ${mix(18, 0, wide)}px)`
  note.style.opacity = told; note.inert = told < .5
})
```

Text during the zoom cannot be read; a screen that stays tilted cannot be used.

#### Several works

**A gallery that moves sideways**, for three to six works. One pixel down is one pixel sideways, so the hand feels the same page.

```js
const size = () => { shift = Math.max(0, track.scrollWidth - stage.clientWidth); story.style.setProperty('--length', `calc(100svh + ${shift}px)`) }
new ResizeObserver(size).observe(track); size()
const stop = follow(story, (p) => { track.style.translate = `${-shift * p}px 0`; bar.style.scale = `${p} 1` }, { lag: 0, still: 0 })
track.addEventListener('focusin', (e) => {               // the Tab key must be able to reach the last card; a click moves nothing
  if (calm() || !e.target.matches(':focus-visible')) return
  const goal = Math.min(shift, e.target.closest('.card').offsetLeft), top = story.getBoundingClientRect().top + scrollY
  scrollTo({ top: top + goal })
})
```

`track` is a flex row as wide as the stage. On a phone and in calm mode, an ordinary strip:

```css
@media (prefers-reduced-motion: reduce) { .story .track { overflow-x: auto; } }
```

For several scenes with one object that crosses them all, see [One continuous shot](one-shot.md).

## Check

`film.mjs page.html --scroll ".story"`: every image can stand as a still picture, text is read on a still stage, and the return at 50 % is the same picture. `--audit` reports text that disappears on arrival. Then use Tab through the section, a phone, and a real trackpad.
