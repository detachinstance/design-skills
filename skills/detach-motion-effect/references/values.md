# Values and words that change

> Read for figures, charts, gauges, live rows, and for a word or a line that changes in place.

Movement here is part of the information: which direction, how much, which one. So it starts from the **former value**, never from zero for effect, and screen readers receive the final value once.

What is not a quantity does not count upwards: page, year, version, phone or order number.

## One figure

- **A step of one or two:** the digit slides by a line in 230 ms, up when it grows, down when it falls.
- **A jump:** it runs for 400 to 600 ms and slows down. If the former value is unknown, start at about four fifths of the goal, or show the value.
- **Several times a second:** no movement; a pale flash of the cell that changed.

```js
import { tally, calm } from './motion.js'
tally(total, 1640, { from: 1280, format: (n) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n) })

function slideDigit(slot, value) {                     // <b class="slot" data-v="5"><span style="grid-area:1/1">5</span></b>, inline-grid, overflow: clip
  const up = value > Number(slot.dataset.v ?? 0) ? 1 : -1, old = slot.lastElementChild
  slot.querySelectorAll('.gone').forEach((e) => e.remove())
  const fresh = Object.assign(document.createElement('span'), { textContent: value, style: 'grid-area:1/1' })
  slot.append(fresh); slot.dataset.v = value
  if (calm() || !old) return old?.remove()
  old.classList.add('gone'); old.ariaHidden = 'true'
  const t = { duration: 230, easing: 'cubic-bezier(.2,.8,.2,1)' }
  fresh.animate({ translate: [`0 ${up * 100}%`, '0 0'] }, t)
  old.animate({ translate: ['0 0', `0 ${-up * 100}%`] }, t).finished.then(() => old.remove(), () => {})
}
```

`font-variant-numeric: tabular-nums` always, and room for the longest value: otherwise the unit beside it trembles. Not twelve figures on opening a dashboard. **Interrupted:** continues from the figure on screen. **Calm:** the final value.

## A quantity drawn

### Chart, first time

Only if the chart is the subject of the page. The curve is drawn along time in 500 ms, bars rise from 15 % of their height, all within the same half second. The last point swells to 1.4 and returns. Axes and labels do not take part.

```css
.curve { stroke-dasharray: 1; animation: draw .5s var(--arrive) backwards; }   /* <path pathLength="1"> */
@keyframes draw { from { stroke-dashoffset: 1 } }
.bar { transform-box: fill-box; transform-origin: bottom; animation: grow .45s var(--slow-settle) backwards; animation-delay: calc(var(--i) * 20ms); }
@keyframes grow { from { scale: 1 .15; opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .curve, .bar { animation: none } }
```

A dashed curve cannot be drawn like this: reveal it with a rectangle in a `clipPath`. In a chart library, give these times to its own option. **Avoid** twenty bars at 100 ms each, and a CSS `transform` on a group already placed by its `transform` attribute, which throws it into the corner.

### Same chart, other data

Each bar goes from its old height to the new one in 300 to 450 ms, with the axis. A curve moves its points if there are as many as before; otherwise the two curves fade in 200 ms. **Interrupted:** leaves from the visible height; data that arrives during the first drawing ends it. **Calm:** new heights. **Avoid** destroying the chart to draw it again from zero, since nobody then sees what went up. `scale` also flattens round corners: use a separate cap, or `clip-path`.

### Ring, gauge

From the old value to the new in 450 ms, starting at noon. At 100 %, the colour changes and the figure rises to 1.05, once.

```css
.ring circle { fill: none; stroke-width: 4; stroke-linecap: round; rotate: -90deg; transform-origin: center; }
.ring .value { stroke-dasharray: 100; stroke-dashoffset: calc(100 - var(--pct)); transition: stroke-dashoffset .45s var(--arrive); }   /* pathLength="100" */
.ring[data-pct="0"] .value { opacity: 0; }      /* a round end draws a dot at zero */
@media (prefers-reduced-motion: reduce) { .ring .value { transition: none; } }
```

`role="progressbar"` with `aria-valuenow`. If the share is unknown, use a sign of waiting. True progress never goes back and never says 100 % early. **Calm:** the arc is in place. **Avoid** starting from zero at each render.

**What CSS cannot animate by itself.** A gradient jumps from one state to the next, because the browser does not know that the variable inside it is a length, an angle or a number. Declare it, and it becomes a value like the others:

```css
@property --share { syntax: '<percentage>'; inherits: false; initial-value: 0%; }
.pie { inline-size: 64px; aspect-ratio: 1; border-radius: 50%; background: conic-gradient(currentColor var(--share), rgb(0 0 0 / .12) 0); transition: --share .45s var(--arrive); }
@media (prefers-reduced-motion: reduce) { .pie { transition: none; } }
```

Set `--share` in `style`. Each image is painted again, so keep it small, and prefer `transform` when both can do it. A figure counted this way lives in `content`, where it cannot be copied and may be read halfway: write real figures in the page.

## A row that joins a live list

It depends on what the reader is doing. At the top: rows slide down by one place in 300 ms, the new one fades in with a tint that goes in 500. Further down, or with text selected: nothing moves, and a small button says "3 new rows".

```js
import { rearrange } from './motion.js'
let waiting = []
const insert = (rows) => rearrange(list, () => { list.prepend(...rows); while (list.children.length > 200) list.lastElementChild.remove() })
feed.onmessage = ({ data }) => {
  waiting.unshift(row(JSON.parse(data)))
  if (scroller.scrollTop < 4 && getSelection().isCollapsed) { insert(waiting); waiting = [] }
  else { more.hidden = false; more.textContent = `${waiting.length} new rows` }
}
more.onclick = () => { scroller.scrollTop = 0; insert(waiting); waiting = []; more.hidden = true }
```

Several per second: group them every 500 ms, without sliding. **Calm:** no sliding, the tint stays for a second. **Avoid** a table that blinks at each message.

## A word changes in place

### One word in a fixed sentence

"Made for *designers*", then *engineers*. The old word leaves upwards in 140 ms, the new one rises from 70 % below in 240, and the slot slides to its new width (`tick`), so that the full stop does not jump. Best on a click; alone, not faster than every 2.8 s, with a way to stop it, and never off screen.

```js
import { go, hide, show } from './motion.js'
async function say(slot, word) {                       // the h1 has a full aria-label
  const old = slot.lastElementChild, next = Object.assign(document.createElement('span'), { textContent: word, className: 'word' })
  const from = slot.getBoundingClientRect().width
  old.style.position = 'absolute'; slot.append(next)
  slot.getAnimations().forEach((a) => a.cancel()); slot.style.width = 'auto'
  go(slot, { width: slot.getBoundingClientRect().width + 'px' }, { from: { width: from + 'px' }, feel: 'tick' }).then((ok) => { if (ok) slot.style.width = '' })
  hide(old, { to: { translate: '0 -100%' }, remove: true })
  show(next, { from: { translate: '0 70%' }, duration: 240 })
}
```
```css
.slot { display: inline-block; position: relative; overflow: clip; white-space: nowrap; vertical-align: bottom; } .word { display: inline-block; }
```

**Interrupted:** each word leaves on its own. **Calm:** the word is replaced. **Avoid** fading the whole sentence for one word, and any rotation in a warning or a table.

### Letters that decode

A technical or playful brand, a code, a title. 360 to 480 ms: letters lock from left to right, the others change at random. Fixed-width digits or a monospaced font, otherwise the line shakes. Never for an error, a price, a balance, health or administration: people would wonder whether the figure is wrong.

```js
import { calm } from './motion.js'
function decode(el, text, ms = 420) {
  const odd = '/<>=+*#01', id = el.run = {}; el.ariaLabel = text
  if (calm()) return void (el.textContent = text)
  const t0 = performance.now(), draw = (t) => {
    if (el.run !== id) return
    const locked = Math.floor(Math.max(0, t - t0) / ms * text.length)
    el.textContent = text.slice(0, locked) + [...text.slice(locked)].map((c) => c === ' ' ? c : odd[Math.random() * odd.length | 0]).join('')
    if (locked < text.length) requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}
```

### Light along a word

When a state has been reached: one bright band crosses the letters in 650 ms, then the plain colour returns. One short word per screen; never a paragraph, a label or an error, and never `infinite`, which makes a shop sign.

```css
.glint { background: linear-gradient(110deg, currentColor 42%, var(--gold, #d8a838) 50%, currentColor 58%) 100% 0 / 250% 100% no-repeat; background-clip: text; -webkit-text-fill-color: transparent; }
.glint.go { background-position: 0 0; transition: background-position .65s var(--slow-settle); }
@media (prefers-reduced-motion: reduce) { .glint { background: none; -webkit-text-fill-color: currentColor; } }
```

The base colour of the band is the text colour, so the letters stay readable throughout. Beyond 100 % or below 0, the background leaves part of the word, which disappears. Remove `glint` when finished.

## A strip that never ends

Logos, tags. Two identical halves; the shift is exactly one half **with its gap**, otherwise it jumps at each turn. Constant speed, about 40 px per second. On hover it slows to a quarter within 280 ms instead of braking hard. One strip per page; never for information that must be read.

```html
<div class="strip"><ul>…</ul><ul aria-hidden="true">…</ul></div><button aria-pressed="false">Pause</button>
```

```css
.strip { display: flex; overflow: clip; } .strip ul { display: flex; flex: none; gap: 2rem; padding: 0 2rem 0 0; margin: 0; list-style: none; }
@media (prefers-reduced-motion: reduce) { .strip { overflow-x: auto; } }
```

```js
const speed = 40, halves = [...strip.children], run = halves.map((u) => u.animate({ translate: ['0 0', '-100% 0'] }, { duration: u.offsetWidth / speed * 1000, iterations: Infinity }))
let rate = 1, goal = 1, seen = true
const ease = () => { rate += (goal - rate) * .12; if (Math.abs(goal - rate) < .01) rate = goal; run.forEach((a) => a.updatePlaybackRate(rate)); if (rate !== goal) requestAnimationFrame(ease) }
const want = (n) => { goal = n; ease() }
strip.onpointerenter = () => want(.25); strip.onpointerleave = () => want(1)
const off = matchMedia('(prefers-reduced-motion: reduce)')
const update = () => run.forEach((a) => off.matches || button.ariaPressed === 'true' || !seen ? a.pause() : a.play())
new IntersectionObserver(([e]) => { seen = e.isIntersecting; update() }).observe(strip)
button.onclick = () => { button.ariaPressed = String(button.ariaPressed !== 'true'); update() }
off.addEventListener('change', update); update()
```

The padding at the end of each half is the missing gap. One half must be at least as wide as the strip, with the size of its pictures known (`width`, `height`) before the script runs. Links in it: also slow down on focus. **Calm:** still, and it can be scrolled by hand. **Avoid** changing `animation-duration` on hover, which throws the strip to another place.

## Check

`--click "#month" --rapid "#month"`: bars keep one base line and never pass through zero. `--timeline 2000@".strip"`: every image is shifted by the same distance.
