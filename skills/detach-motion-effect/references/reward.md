# Rewards: moments that deserve more than an answer

> Read for affection, sending, collecting, finishing, habits and prizes. Not for tabs, menus, payments, health, administration or errors.

## Contents

[Before choosing one](#before-choosing-one) · [Something travels](#something-travels) · [Something fills](#something-fills) · [Something changes nature](#something-changes-nature) · [Something has been earned](#something-has-been-earned)

## Before choosing one

One or two per page, at the peak of an action. The state changes on the click; the show is a separate layer that nothing waits for. All is over in 1.2 seconds (2 for the rarest), then complete rest: no loop. The tenth time must still be bearable, so make it rarer or shorter.

Three instants make matter believable. Draw them before writing code:

1. **It gathers itself:** a small movement the other way, or a held breath.
2. **It hits:** one precise image, in one precise place.
3. **The rest reacts:** ripples, drops, a new figure, never before the hit.

What gets wider gets lower: volume is kept.

```js
export function show(host, build) {                   // host: position: relative
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  host.querySelector(':scope > .show')?.remove()
  const layer = Object.assign(document.createElement('div'), { className: 'show', ariaHidden: 'true' })
  host.append(layer); build(layer)
  Promise.allSettled(layer.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => layer.remove())
}
```

`.show { position: absolute; inset: 0; pointer-events: none; }`. In calm mode the show does not exist: the final state and a sentence say everything. `calm` in the examples comes from the [kit](kit.md). On repeated clicks the state follows each one, and the show restarts only when something is turned **on**.

## Something travels

### Into the basket

A copy of the picture is tossed: one curve, for which CSS has `offset-path`, so a single element is enough. Use `transform` for its size: the `scale` property would shrink the path too. It becomes a small round thing during the first half and gets there with speed. The basket hangs from its handle: it swings away from the blow, once.

```js
import { calm } from './motion.js'
function toss(source, basket) {
  const a = source.getBoundingClientRect(), b = basket.getBoundingClientRect()
  if (calm() || b.bottom < 0 || b.top > innerHeight) return                 // basket out of sight: no flight
  const x = a.x + a.width / 2, y = a.y + a.height / 2, dx = b.x + b.width / 2 - x, dy = b.y + b.height / 2 - y, side = Math.sign(dx) || 1
  const copy = document.body.appendChild(source.cloneNode()); copy.removeAttribute('id'); copy.alt = ''
  copy.style.cssText = `position:fixed;z-index:9;pointer-events:none;margin:0;object-fit:cover;left:${x}px;top:${y}px;width:${a.height}px;height:${a.height}px;offset-path:path('M0 0Q${dx * .45} ${Math.min(0, dy) - 130} ${dx} ${dy}');offset-rotate:0deg`
  copy.animate([{ offsetDistance: '0%', transform: 'scale(.9)', borderRadius: '20%' }, { transform: 'scale(.55)', borderRadius: '50%', offset: .4 }, { offsetDistance: '100%', transform: 'scale(.2)', borderRadius: '50%' }], { duration: 660, easing: 'cubic-bezier(.4, .2, .8, .8)' }).finished.then(() => {
    copy.remove(); basket.style.transformOrigin = '50% 0'
    basket.animate({ rotate: ['0deg', `${-11 * side}deg`, `${5 * side}deg`, '0deg'], offset: [0, .28, .64, 1] }, { duration: 460, easing: 'ease-out' })
  }, () => {})
}
```

The contents, the figure and the word "Added" change with the click; the flight only shows where. **Interrupted:** five additions, five flights, one true total. **Avoid** a straight line at constant speed, and a copy that lands where nothing reacts.

### Off it goes: a message sent

A paper plane does not start by going up. Its nose dips, it gains speed, then it climbs out of the button on a curve. The next one glides in level from the left, so the button is empty for an instant only.

```js
import { calm } from './motion.js'
const takeOff = (icon) => calm() || icon.animate([                          // the button: overflow: clip
  { translate: '0 0', rotate: '0deg', opacity: 1, easing: 'ease-out' }, { translate: '-1px 3px', rotate: '16deg', opacity: 1, offset: .19, easing: 'cubic-bezier(.6, 0, .9, .7)' },
  { translate: '15px 1px', rotate: '-6deg', opacity: 1, offset: .36, easing: 'linear' }, { translate: '46px -30px', rotate: '-38deg', opacity: 1, offset: .5, easing: 'steps(1)' },
  { translate: '-44px 4px', rotate: '4deg', opacity: 1, offset: .52, easing: 'cubic-bezier(.15, .7, .3, 1)' }, { translate: '0 0', rotate: '0deg', opacity: 1 }], 780)
```

It leaves when the interface has accepted the message. If sending fails, the message says it; no plane comes back. **Avoid** a plane that slides in a straight line without turning.

### Something soft lands

The message itself, a pin on a map, a card put in a column. The room opens, the thing comes up a little askew, one corner touches first, then it lies flat. It turns by 3 degrees and never changes its proportions, because it carries text.

```js
import { rearrange, calm } from './motion.js'
function land(chat, message) {                         // the corner that touches: the sender's side
  rearrange(chat, () => chat.append(message), { feel: 'arrive' })
  message.style.transformOrigin = '100% 100%'
  if (!calm()) message.animate([{ translate: '0 24px', rotate: '3deg', easing: 'cubic-bezier(.25, .75, .3, 1)' }, { translate: '0 0', rotate: '3deg', offset: .4, easing: 'cubic-bezier(.5, 0, .9, .8)' }, { translate: '0 0', rotate: '0deg' }], 370)
}
```

## Something fills

### Up to the brim

Heart, glass, daily goal. The level rises in 700 ms and slows down near the edge, while two waves pass sideways at constant speed. Then the vessel is heavier: it sinks by 5 px and comes back up. It does not swell, a full glass does not grow.

```css
.vessel { clip-path: url(#heart-shape); }                                    /* objectBoundingBox units, or a border-radius */
.wave { translate: 0 90%; transition: translate .7s cubic-bezier(.25, .3, .4, 1); }  /* an SVG path twice as wide as its box and longer below, wavy on top */
.wave path { transition: translate .7s linear; }
.full .wave { translate: 0 -14%; } .full .wave path { translate: -50% 0; }
.vessel.full { animation: heavy .5s .6s ease-in-out; }
@keyframes heavy { 38% { translate: 0 5px } }
@media (prefers-reduced-motion: reduce) { .wave, .wave path { transition: none; } .vessel.full { animation: none; } }
```

A real percentage stops the level there, and only 100 % has weight. **Interrupted:** goes down from where it is. **Avoid** a rectangle with a flat top.

### Two halves of a heart: a like on a picture

For a double tap. A like is something two people do, one who made the picture and one who loves it. So the heart opens under the finger like two wings, closes from its lower point with a small knock, stays long enough to be seen, then goes to its place in the bar. The small heart there takes its colour on arrival: people learn where their like is, and where to take it back.

```js
const HALVES = ['M50 88C14 62 4 44 4 28 4 14 15 5 27 5 37 5 46 11 50 20Z', 'M50 88C86 62 96 44 96 28 96 14 85 5 73 5 63 5 54 11 50 20Z']
function joined(post, small, { clientX, clientY }) {   // post: holds the picture and the bar; small: the <svg> of the bar
  const h = post.getBoundingClientRect(), s = small.getBoundingClientRect(), x = clientX - h.x, y = clientY - h.y
  show(post, (layer) => {
    layer.innerHTML = `<svg viewBox="0 0 100 92" style="position:absolute;left:${x - 44}px;top:${y - 40}px;width:88px;overflow:visible">${HALVES.map((d) => `<path d="${d}" fill="#c4372c" stroke="#c4372c" style="transform-origin:50px 88px"/>`).join('')}</svg>`
    const heart = layer.firstChild, go = { translate: `${s.x + s.width / 2 - h.x - x}px ${s.y + s.height / 2 - h.y - y}px`, scale: s.width / 88 }
    for (const [i, half] of [...heart.children].entries()) half.animate([{ rotate: `${i ? 75 : -75}deg`, scale: .5, opacity: 0, easing: 'ease-out' }, { rotate: `${i ? 38 : -38}deg`, scale: 1, opacity: 1, offset: .52, easing: 'cubic-bezier(.7, 0, 1, .6)' }, { rotate: '0deg', scale: 1, opacity: 1 }], 310)
    heart.animate({ scale: ['.92 1.05', '1.02 .99', '1'] }, { duration: 210, delay: 310, easing: 'ease-out' })
    heart.animate([{ translate: '0 0', scale: 1 }, go], { duration: 350, delay: 610, easing: 'cubic-bezier(.6, 0, .7, .9)', fill: 'forwards' })
    small.animate({ fill: ['none', 'none'] }, 950)                          // liked since the click, coloured on arrival
    small.animate({ translate: ['0 0', '0 3px', '0 0'] }, { duration: 230, delay: 950, easing: 'ease-out' })
  })
}
```

**Interrupted:** a second double tap restarts the show where the finger is; the like is already saved. **Calm:** the small heart is full, nothing crosses the picture. **Avoid** drops and sparks around it: the picture is the subject.

### Rings on water

A photo of water, a pin, a large picture. The sign touches the surface at 250 ms and the photo is refracted by two rings, the second weaker, 150 ms later; calm in under two seconds. [`assets/ripples.js`](../assets/ripples.js) draws them:

```js
import { ripples } from './ripples.js'
const pond = await ripples(canvas, 'pond.webp', { tilt: .4 })      // the canvas lies over the <img>, which stays for screen readers and without WebGL
picture.ondblclick = (e) => { setTimeout(() => pond?.touch(e.offsetX, e.offsetY), 250); setTimeout(() => pond?.touch(e.offsetX, e.offsetY), 400) }
```

As a living background, much less: one ring per scroll gesture, then 400 ms of silence; for a pointer, 420 ms and 90 px since the last; alone, a drop every 4 to 7 s at random. Flat rings (`tilt: .4`) for a pond seen from its edge. A ring every 100 ms looks like a broken screen.

## Something changes nature

**Sun to moon.** The rays go back into the disc in 200 ms while turning. The disc grows a little, and a black circle in an SVG `<mask>` bites it into a crescent. One star lights up last, once.

```html
<svg viewBox="0 0 24 24" width="28" fill="currentColor" aria-hidden="true"><mask id="bitten"><path fill="#fff" d="M0 0h24v24H0z"/><circle class="bite" cx="12" cy="12" r="5"/></mask><circle class="disc" cx="12" cy="12" r="5" mask="url(#bitten)"/><path class="rays" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 2v1.5M12 20.5V22M2 12h1.5M20.5 12H22M4.9 4.9 6 6M18 18l1.1 1.1M4.9 19.1 6 18M18 6l1.1-1.1"/><path class="star" d="m19 3 .8 2.2L22 6l-2.2.8L19 9l-.8-2.2L16 6l2.2-.8z"/></svg>
```
```css
.bite { translate: 12px -9px; transition: translate .28s var(--arrive); } .night .bite { translate: 3.2px -2.4px; }
.disc, .rays, .star { transform-origin: center; transition: scale .28s var(--arrive), rotate .28s, opacity .2s; } .night .disc { scale: 1.6; }
.night .rays { scale: .5; rotate: -30deg; opacity: 0; } .star { opacity: 0; } .night .star { opacity: 1; transition-delay: .24s; }
[data-change=circle]::view-transition-old(root), [data-change=circle]::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
@media (prefers-reduced-motion: reduce) { .bite, .disc, .rays { transition: none; } }
```

The new theme may open as a circle from the button:

```js
import { calm } from './motion.js'
async function circle(button, flip) {
  const root = document.documentElement, b = button.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2
  if (!document.startViewTransition || calm()) return flip()
  root.dataset.change = 'circle'
  if (!await document.startViewTransition(flip).ready.then(() => true, () => false)) return      // cut by the next click
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 460, easing: 'cubic-bezier(.4, .1, .3, 1)', pseudoElement: '::view-transition-new(root)' })
}
```

**Avoid** sun and moon half transparent, one over the other.

**A switch with weight.** For the one important switch of a page. The thumb travels as a CSS transition; it gets longer as it leaves and round again as it arrives, separately, so both can be interrupted. Nothing that contains text stretches.

```js
const stretch = () => calm() || thumb.animate({ scale: ['1', '1.2 .87', '1'], offset: [0, .36, 1] }, { duration: 250, easing: 'ease-out', id: 'stretch' })
```

## Something has been earned

What was earned is recorded first, by the server; reloading during the show changes nothing. An ordinary gain is a figure that moves in place; only a rare one stops anybody. From small to large:

**A file sent, all checks passed: three marks of a pen.** The ring closes in 360 ms, the tick is drawn from 300 to 500. Then three short strokes appear at its upper right, as one adds by hand beside something well done. Each is drawn outwards, and goes the same way.

```js
const marks = (icon) => show(icon, (layer) => { for (const [i, turn] of [12, 45, 78].entries()) {
  const p = layer.appendChild(document.createElement('i')), far = icon.offsetWidth / 2 + 14
  p.style.cssText = `position:absolute;left:calc(50% - 1px);top:50%;width:2.5px;height:9px;border-radius:2px;background:currentColor;transform-origin:50% 0;transform:rotate(${turn}deg) translateY(${-far}px)`
  p.animate({ clipPath: ['inset(100% 0 0)', 'inset(0)', 'inset(0)', 'inset(0 0 100%)'], offset: [0, .3, .6, 1] }, { duration: 540, delay: 500 + 55 * i, fill: 'both', easing: 'ease-in-out' })
} })
```

**A right obtained, a card certified: one pass of light,** 680 ms, once. If it uncovers contents, they fade in behind it.

```css
.shine { position: relative; overflow: clip; }
.shine::after { pointer-events: none; position: absolute; content: ''; inset: -25%; translate: -115% 0; background: linear-gradient(105deg, transparent 38%, rgb(255 255 255 / .5) 49%, transparent 60%); }
.shine.go::after { translate: 115% 0; transition: translate .68s cubic-bezier(.3, .1, .3, 1); }
@media (prefers-reduced-motion: reduce) { .shine::after { display: none; } }
```

**One more day.** The flame turns from grey to warm in 200 ms and catches: from its foot it shrinks, stands up taller and narrower, and settles; the number of days slides; today gets its tick. A second click finds the day already done. A flame that dances all day in a list is no longer a reward.

```js
import { calm } from './motion.js'
let asked
async function mark() {
  if (asked) return
  asked = true
  const { days } = await save().catch((e) => { asked = false; throw e })     // the server says how many, not the page
  card.dataset.done = ''; slideDigit(figure, days); say(`${days} days in a row`)
  flame.style.transformOrigin = '50% 100%'
  if (!calm()) flame.animate({ scale: ['1', '1.06 .72', '.88 1.3', '1'], offset: [0, .22, .55, 1] }, { duration: 440, easing: 'ease-out' })
}
```

**A stage reached.** The bar advances, and a stage lights up when the front touches it. Its delay is not guessed, it is read from the moving bar:

```js
import { calm } from './motion.js'
function advance(goal) {                               // .fill { transform-origin: left; scale: 0 1 }, stages with data-at=".5"
  const start = parseFloat(getComputedStyle(fill).scale) || 0; fill.getAnimations().forEach((a) => a.cancel()); fill.style.scale = `${goal} 1`
  const run = fill.animate({ scale: [`${start} 1`, `${goal} 1`] }, { duration: calm() ? 0 : 450, easing: 'cubic-bezier(.2,.8,.2,1)' })
  const watch = () => {
    const front = parseFloat(getComputedStyle(fill).scale)
    for (const s of stages) if (!s.matches('.lit') && front >= s.dataset.at - .001) { s.classList.add('lit'); if (!calm()) s.animate({ scale: [1, 1.2, 1] }, { duration: 380 }) }
    if (run.playState === 'running') requestAnimationFrame(watch)
  }
  watch(); run.finished.then(watch, () => {})
}
```
```css
.fill { transform-origin: left; scale: 0 1; }
```

A last stage that is green when the bar leaves gives the end away.

**A badge.** The grey one (55 %, no colour) turns until it is on its edge, receives its colours there, where nobody can see the change, passes the front by 10 degrees and stops. One pass of light; its name 80 ms later.

```js
import { calm } from './motion.js'
function win(medal) {                                  // class="medal shine"; .won gives the colours
  if (medal.matches('.won') || medal.getAnimations().length) return
  if (calm()) return medal.classList.add('won')
  medal.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg)', easing: 'ease-in' }], 160).finished.then(() => {
    medal.classList.add('won', 'go')                   // .go: the pass of light, above
    medal.animate({ transform: ['rotateY(-90deg) scale(.94)', 'rotateY(10deg) scale(1.05)', 'none'], offset: [0, .65, 1] }, { duration: 420, easing: 'ease-out' })
  }, () => {})
}
```

The parent has `perspective: 700px`. Calm: the colours fade in. No growth from zero with two whole turns.

**The great day:** a course completed, a first publication. 10 to 14 pieces of paper in the colours of the page leave from behind the mark, slow down in the air, and fall turning, in 900 to 1300 ms.

```js
import { calm } from './motion.js'
function paper(host, colours) {                        // host: position: relative
  if (calm()) return
  for (let i = 0; i < 12; i++) {
    const p = host.appendChild(document.createElement('i')), side = (i / 11 - .5) * 150, up = 40 + Math.random() * 35, turn = (Math.random() - .5) * 500
    p.style.cssText = `position:absolute;left:50%;top:45%;width:7px;height:4px;pointer-events:none;background:${colours[i % colours.length]}`
    p.animate([{ transform: 'none', easing: 'cubic-bezier(.1,.7,.4,1)' }, { transform: `translate(${side * .7}px, ${-up}px) rotate(${turn / 2}deg)`, offset: .35, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${side}px, ${up + 30}px) rotate(${turn}deg)`, opacity: 0 }], 950 + Math.random() * 300).finished.finally(() => p.remove())
  }
}
```

"Next" works at once. The sentence matters more than the paper, since it reaches everybody.

**A draw.** The result is decided and recorded before the wheel starts. A short push, a long slowing down: 2.5 to 4 s for a rare draw, less than one for a repeated one, with "Skip" from the first image, on Escape too. The hand pulls, the wheel resists, the pointer clicks on each peg: remove the colours, and the sheet of images still tells it. When no try is left, the button stops inviting.

## Check

`film.mjs page.html --click "#like" --timeline 1400@"#card"`: find the image of the hit; nothing reacts before it. Click ten times. Scroll during the show. Two seconds later, complete rest.
