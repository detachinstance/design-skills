# By hand: drag, throw, pinch, pull

> Read when a finger or a mouse moves an object directly.

A dragged object has three moments, and each has its own law.

1. **Held.** The object is where the finger is, with no transition and no smoothing. Not even in calm mode: the person is moving it.
2. **Beyond a limit.** Each pixel of finger moves it less. This is how it says "there is nothing further".
3. **Let go.** The destination comes from the place **and** the speed: `place + speed × 140 ms`, then the nearest stop. The spring starts with that speed. Judging by the place alone ("more than half?") refuses the short quick flick that everybody makes.

`grab()` in the [kit](kit.md) does the three. Caught in the middle of its return, the object stays under the finger. In calm mode it goes to its stop at once.

Around the object:

- `touch-action` tells the browser which direction it keeps: `pan-y` for a sideways drag. `grab()` sets it.
- Follow the pointer with `setPointerCapture`, otherwise a quick hand loses the object.
- A movement of less than 4 px is a click.
- Everything a drag does, a button does too, and the keyboard with it.
- Only `translate` moves. `margin-left` recalculates the page at each image.

## One recipe, seven objects

What changes from one object to the other is the axis, the stops, and what follows behind.

| Object | Stops | What follows the hand | Where to take care |
| --- | --- | --- | --- |
| Item of a list | One per place | Scale 1.02, deeper shadow | 1.1 with an angle looks like a toy. Offer "Move up", "Move down" |
| Bottom panel | Open, half, low: 0, 56, 98 px for a small one | Veil | A piece of panel 120 px below the edge, so that pulling up shows no gap |
| Row with hidden actions | 0 and -116 px | Actions grow from .8 as they are uncovered | One open row at a time; a visible "More" button does the same |
| Strip of cards | The left edge of each card | Nothing | Try CSS `scroll-snap` first |
| Page pushed back from the edge | 0 and the width | The former page comes from -25 % with its brightness | Only from a 24 px zone at the edge; a phone's browser already has this gesture, so only in an installed application |
| Pile of cards | 0, or away | An angle that grows with the distance, 12° at most | Below |
| Photo that is closed by pulling down | 0, or away at 64 px | Scale 1 to .65 over 420 px, veil gone at 260 px | Goes back to its thumbnail, does not fade in the centre |

```js
import { grab } from './motion.js'
grab(panel, { handle: bar, axis: 'y', min: 0, max: 98, stops: [0, 56, 98], onMove: (y) => { veil.style.opacity = 1 - Math.max(0, y) / 98 } })

let open
for (const row of rows) {
  const s = grab(row, { axis: 'x', min: -116, max: 0, stops: [-116, 0], feel: 'tick', onMove: (x) => row.parentElement.style.setProperty('--seen', Math.min(1, -x / 116)) })
  row.addEventListener('pointerdown', () => { if (open !== s) open?.to(0); open = s })
}
```

```js
import { grab, rearrange } from './motion.js'
const step = 96                                        // height of a place, gap included. [data-up] { scale: 1.02; z-index: 1 }
const carry = (card, here, all) => {
  const up = (on) => card.toggleAttribute('data-up', on), handle = card.querySelector('.handle')
  handle.onpointerdown = (e) => up(!e.button)
  return grab(card, { handle, min: -here * step, max: (all.length - 1 - here) * step, stops: all.map((_, i) => (i - here) * step), feel: 'tick', onRest: (y) => {
    up(false); if (!y) return
    rearrange(list, () => { all[here + y / step][y > 0 ? 'after' : 'before'](card); card.style.translate = '' })
    held.forEach((h) => h.stop()); held = [...list.children].map(carry)            // the places have changed
  } })
}
let held = [...list.children].map(carry)
```

```js
import { grab } from './motion.js'
const stops = [...strip.children].map((c) => strip.firstElementChild.offsetLeft - c.offsetLeft); let i = 0
const s = grab(strip, { axis: 'x', min: stops.at(-1), max: 0, stops, onRelease: ({ stop }) => { i = stops.indexOf(stop); return stop } })
next.onclick = () => s.to(stops[i = Math.min(stops.length - 1, i + 1)])      // counts from the goal: two quick clicks, two cards
```

### A pile thrown card by card

Under 80 px of predicted distance the card returns; beyond, it leaves on that side and gets paler. The next ones come forward as soon as the hand opens, not when the first has gone. The order in the page is the order of the pile, so CSS knows everything.

```css
.pile { display: grid; } .pile > * { grid-area: 1/1; touch-action: pan-y; transition: scale .49s var(--settle), top .49s var(--settle), opacity .22s; position: relative; }
.pile > :nth-last-child(2) { scale: .94; top: 10px; opacity: .85; } .pile > :nth-last-child(3) { scale: .88; top: 20px; opacity: .6; } .pile > :nth-last-child(n+4) { opacity: 0; }
.pile:has(> .gone) > :nth-last-child(2) { scale: 1; top: 0; opacity: 1; } .pile:has(> .gone) > :nth-last-child(3) { scale: .94; top: 10px; opacity: .85; }
@media (prefers-reduced-motion: reduce) { .pile > * { transition: none; } }
```

```js
import { grab } from './motion.js'
let hand
const deal = () => {
  const top = pile.lastElementChild, far = pile.offsetWidth * 1.2
  hand = grab(top, { axis: 'x', min: -far, max: far,
    onMove: (x) => { top.style.rotate = `${12 * Math.tanh(x / 200)}deg`; top.style.opacity = 1 - Math.max(0, Math.abs(x) - 80) / (far - 80) },
    onRelease: ({ aim }) => { if (Math.abs(aim) < 80) return 0; top.classList.add('gone'); top.style.pointerEvents = 'none'; return Math.sign(aim) * far },
    onRest: (x) => { if (!x) return; hand.stop(); top.classList.remove('gone'); top.style.cssText = ''; pile.prepend(top); chosen(top, Math.sign(x)); deal() } })
}
const send = (side) => { const top = pile.lastElementChild; if (top.matches('.gone')) return; top.classList.add('gone'); hand.to(side * pile.offsetWidth * 1.2) }
no.onclick = () => send(-1); yes.onclick = () => send(1); deal()
```

**Avoid** a top card that fades where it is: nobody sees which way it went.

## Pull to refresh

The legal place of the list is 0, so the whole pull meets resistance. At 40 px of list the arrow turns and the text says "Release to refresh". Released beyond it, the list waits at 34 px until the data is there. It takes over only when the list is at its top.

```js
import { go, stretch } from './motion.js'
let y0 = null, y = 0
list.addEventListener('touchstart', (e) => { if (!list.ariaBusy) list.getAnimations().forEach((a) => a.cancel()); y0 = scroller.scrollTop <= 0 && !list.ariaBusy ? e.touches[0].clientY : null; y = 0 }, { passive: true })
list.addEventListener('touchmove', (e) => {
  if (y0 === null) return
  const pull = e.touches[0].clientY - y0
  if (pull <= 0 && !y) { y0 = null; return }           // an ordinary scroll: leave it to the browser
  e.preventDefault(); y = stretch(Math.max(0, pull))
  list.style.translate = `0 ${y}px`; sign.style.setProperty('--pull', Math.min(1, y / 40)); sign.toggleAttribute('data-ready', y > 40)
}, { passive: false })
const release = async () => {
  if (y0 === null || !y) return
  y0 = null
  if (y > 40) { list.ariaBusy = 'true'; go(list, { translate: '0 34px' }, { feel: 'settle' }); await refresh().catch(tellFailure); list.ariaBusy = null }
  go(list, { translate: '0 0px' }, { feel: 'settle' })
}
list.addEventListener('touchend', release); list.addEventListener('touchcancel', release)
```

Set `overscroll-behavior-y: contain` on the scroller, or the browser refreshes the page too. A "Refresh" button exists beside it. **Avoid** a list that falls as fast as the finger.

## Hold for a menu

The person must see that the hold is counted: the card shrinks to .96 during 380 ms, then rises to 1.02 with a shadow, and the menu opens from its edge in 200 ms. A finger that moves by 8 px wanted to scroll: cancel.

```js
let wait, from, held
card.addEventListener('pointerdown', (e) => { if (e.button) return; from = [e.clientX, e.clientY]; held = false; card.dataset.hold = ''; wait = setTimeout(() => { held = true; delete card.dataset.hold; openMenu() }, 380) })
card.addEventListener('click', (e) => { if (held) { held = false; e.preventDefault(); e.stopImmediatePropagation() } }, true)     // letting go is not a click
const drop = () => { clearTimeout(wait); delete card.dataset.hold }
card.addEventListener('pointermove', (e) => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) drop() })
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) card.addEventListener(n, drop)
card.addEventListener('contextmenu', (e) => { e.preventDefault(); drop(); openMenu() })     // right click, menu key
```

`openMenu` does nothing if the menu is open. Use `popover="manual"` and close it yourself: `auto` counts the finger that lets go as a click outside.  `-webkit-touch-callout: none; user-select: none` on the card. **Calm:** no shrinking, the menu fades in. A visible button opens the same menu. **Avoid** 400 ms without any sign: people let go.

## Look closer, move around

A photo in a viewer and a board larger than the window obey the same rule: **the point under the fingers stays under the fingers.** [`assets/explore.js`](../assets/explore.js) keeps that point, for one finger, two, a trackpad pinch and a double click.

```js
import { explore } from './explore.js'
const photo = explore(frame, picture, { low: 1, high: 2.5, near: 1.85 })
const board = explore(window_, plane, { low: 1, high: 1.6, slack: 80 })
focusB.onclick = () => board.to(1.14, { centre: { x: 620, y: 240 } }); home.onclick = () => board.home()
```

- Beyond the limits of size it gets heavier, then returns. The background never shows around a photo (`slack: 0`); a board may leave its frame by 80 px.
- A board always has a visible "Back to the centre". Without it, one throw loses everything. Text pages and shops are not boards.
- While a photo is enlarged, pulling down moves it; the gesture that closes it works only at size 1.
- **Calm:** the fingers still move it, arrivals are immediate.
- **Avoid** a zoom that always aims at the centre: what one wanted to see leaves the screen.

## Compare two pictures

Before and after, two versions, day and night. The two have the same size and the same framing. Nothing slides: only the cut moves, and it is a real `<input type="range">` that moves it, so the keyboard and screen readers come free. The earlier picture is on the left, as one reads.

```html
<div class="compare" style="--at: 50%">
  <div><img src="after.jpg" alt="The same kitchen, with the wall taken down" width="800" height="500"><b aria-hidden="true">After</b></div>
  <div class="over"><img src="before.jpg" alt="The kitchen before the work" width="800" height="500"><b aria-hidden="true">Before</b></div>
  <input type="range" min="0" max="100" step="any" value="50" aria-label="Share of the picture before the work">
</div>
```
```css
.compare { position: relative; display: grid; overflow: clip; direction: ltr; }
.compare > * { grid-area: 1/1; min-inline-size: 0; }
.compare :is(img, svg) { display: block; inline-size: 100%; block-size: 100%; object-fit: cover; }
.compare .over { clip-path: inset(0 calc(100% - var(--at)) 0 0); }
.compare b { position: absolute; inset: 12px 12px auto auto; padding: 4px 10px; background: rgb(0 0 0 / .7); color: #fff; } .compare .over b { inset: 12px auto auto 12px; }
.compare::after { content: ''; position: absolute; inset: 0 auto 0 var(--at); inline-size: 3px; translate: -50%; background: #fff; box-shadow: 0 0 0 1px rgb(0 0 0 / .35); pointer-events: none; }
.compare input { position: relative; z-index: 1; margin: 0 -22px; appearance: none; background: none; cursor: ew-resize; touch-action: pan-y; outline: none; }
.compare input::-webkit-slider-thumb { appearance: none; inline-size: 44px; block-size: 44px; border: 3px solid #fff; border-radius: 50%; background: rgb(0 0 0 / .45); }
.compare input::-moz-range-thumb { box-sizing: border-box; inline-size: 44px; block-size: 44px; border: 3px solid #fff; border-radius: 50%; background: rgb(0 0 0 / .45); }
.compare:has(input:focus-visible) { outline: 3px solid; outline-offset: 3px; }
```
```js
const cut = () => { range.parentNode.style.setProperty('--at', `${range.value}%`); range.setAttribute('aria-valuetext', `${Math.round(range.value)} % before`) }
range.oninput = cut; cut()
```

- The range is 22 px wider than the picture on each side, half its handle. So the line follows the centre of the handle, and at both ends one picture is seen whole.
- `step="any"`: with whole numbers, the cut jumps by 8 px on a picture of 800.
- Each label is inside its own picture and is cut with it: it can never sit on the other one.
- Start where the difference shows, not always in the middle. If the handle covers it, lower the handle in proportion to the picture: `translate: 0 20cqi` on the thumb, `container-type: inline-size` on `.compare`.
- On a phone, look at what the labels hide. If it is the subject, put them at the bottom.
- Drawings work as well as photos: an inline `<svg>` can take the place of the `<img>`. The headings that named the two pictures become one, and the labels.

**Calm:** nothing changes, the hand is moving it. **Avoid** a cut that comes and goes by itself to show that it can be moved: the handle says enough. Avoid also a transition on `--at`: the line would lag behind the finger.

## Check

A recorded click proves nothing here. With `page.mouse`, or a real phone: a slow pull below the threshold returns; a short flick passes; the object can be caught in mid-flight; beyond the limit it gets heavier. Then do everything with the keyboard.
