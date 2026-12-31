# The person touches a control

> Read when something is pressed, switched, ticked, liked, sent, refused or confirmed. Names of curves and the words "calm" and "interrupted" are explained in [Recipes](recipes.md).

## Contents

[The answer is known at once](#the-answer-is-known-at-once) · [The answer comes later](#the-answer-comes-later) · [The person must mean it](#the-person-must-mean-it)

One question decides the movement: **when does the interface know the answer?** At once, after a wait, or only when it is sure that the person means it.

## The answer is known at once

The state changes on the click and the picture follows. Everything here is a CSS transition, so ten quick clicks draw one path and end on the right side. Keyframes would start again from the edge.

### Any button

.97 on press in 90 ms, then `tick` on release. A large card moves less (.985), a small icon more (.94). This is the first thing to add to a page that feels dead. Hover may change the colour or lift by 2 px, but it is no answer to a press: a finger never hovers.

```css
.press { transition: scale .23s var(--tick), background-color .15s; }
.press:active:not(:disabled) { scale: .97; transition-duration: .09s, .09s; transition-timing-function: var(--arrive); }
@media (prefers-reduced-motion: reduce) { .press:active { scale: none !important; filter: brightness(.92); } }
```

**Interrupted:** a light tap ends before .97 is reached, which is why the two directions need two times. With one 300 ms transition, a tap shows nothing. For Enter on a focused button, use `pressable()` from the [kit](kit.md): browsers do not apply `:active` to it. A shortcut typed all day stays without movement. **Calm:** a darker tone. Write `scale: none`: going from `none` to `1` is still counted as a movement by Chrome. **Avoid** anything under .9: the button seems to cave in.

### A switch

The thumb crosses in 230 ms, the track changes colour in 180. While held, the thumb may stretch by 8 % towards the other side.

```html
<button class="toggle" role="switch" aria-checked="false" aria-label="Email alerts"><i></i></button>
```
```css
.toggle { --go: 0px; inline-size: 46px; block-size: 26px; padding: 3px; border: 0; border-radius: 13px; background: #a9a39a; transition: background-color .18s; }
.toggle i { display: block; inline-size: 20px; block-size: 20px; border-radius: 10px; background: #fff; translate: var(--go) 0; transition: translate .23s var(--tick), clip-path .12s; }
.toggle[aria-checked=true] { --go: 20px; background: #2c6e49; }
@media (prefers-reduced-motion: reduce) { .toggle i { transition: none; } }
```
```js
document.addEventListener('click', (e) => {
  const t = e.target.closest('[role=switch]')
  if (t) t.ariaChecked = String(t.ariaChecked !== 'true')
})
```

**Interrupted:** turns around half-way. **Calm:** the thumb changes side, the colour fades. **Avoid** waiting for the server: move, then come back with a message if saving failed.

### An icon with two meanings

Menu and cross, play and pause, sound and silence. If the two share strokes, move the strokes: the bars meet, then turn by 45 degrees. If they share nothing, one leaves at .85 while the other arrives from .85. 160 to 230 ms.

```css
.burger { position: relative; inline-size: 44px; block-size: 44px; }      /* <button class="burger" aria-expanded="false" aria-label="Menu"> with three <i> */
.burger i { position: absolute; inset: 50% 25% auto; block-size: 2px; background: currentColor; transition: translate .23s var(--tick), rotate .23s var(--tick), opacity .1s; }
.burger i:nth-child(1) { translate: 0 -6px; } .burger i:nth-child(3) { translate: 0 6px; }
.burger[aria-expanded=true] > i:nth-child(1) { translate: 0; rotate: 45deg; }
.burger[aria-expanded=true] > i:nth-child(2) { opacity: 0; }
.burger[aria-expanded=true] > i:nth-child(3) { translate: 0; rotate: -45deg; }
@media (prefers-reduced-motion: reduce) { .burger i { transition: none; } }
```

**Interrupted:** reverses. **Calm:** swaps. **Avoid** full turns, and a long moment where both are half there.

### Light and dark

The whole page in 180 ms, as one picture. Asking each element to change its own colour makes tables stutter, lets zones change one after another, and slows down every hover for ever.

```js
const flip = () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; localStorage.theme = root.dataset.theme }
button.onclick = () => {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return flip()
  document.startViewTransition(flip).ready.catch(() => {})       // cut by the next click: not an error
}
```
```css
::view-transition-group(root), ::view-transition-old(root), ::view-transition-new(root) { animation-duration: .18s; }
```

**Interrupted:** a new view transition finishes the previous one. **Calm:** `flip()` alone. `root` is `document.documentElement`. The saved theme is applied by a short script in `<head>`, otherwise the wrong one flashes on loading. Opening the new theme as a circle is a [reward](reward.md), not a default.

### A tick

Order matters: fill first (140 ms), then the stroke, 40 ms later, in the direction of a hand (180 ms). In the other order there is a white tick on a white box. Taking it away is a 110 ms fade; nobody wants to watch the drawing backwards.

```html
<label class="task"><input type="checkbox"><svg viewBox="0 0 20 20" aria-hidden="true"><path pathLength="1" d="m5 10.5 3.4 3.4L15.2 6.6"/></svg>Send the invoice</label>
```
```css
.task { display: flex; gap: .6em; align-items: center; }
.task input { position: absolute; opacity: 0; }
.task svg { inline-size: 20px; border-radius: 5px; box-shadow: inset 0 0 0 1.5px #777; fill: none; stroke: #fff; stroke-width: 2.2; transition: background-color .14s, scale .23s var(--tick); }
.task path { stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; transition: opacity .11s, stroke-dashoffset 0s .11s; }
.task:active svg { scale: .92; }
.task :checked + svg { background: #2c6e49; box-shadow: none; }
.task :checked + svg path { opacity: 1; stroke-dashoffset: 0; transition: opacity 0s, stroke-dashoffset .18s .04s var(--arrive); }
.task :focus-visible + svg { outline: 2px solid; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .task * { transition: none !important; scale: none !important; } }
```

`pathLength="1"` avoids measuring the path. **Calm:** the tick is there. **Avoid** a tick that jumps out of nothing.

### A heart, a star

The one small thing that is allowed to bounce, because it is affection. It is held at .86, then goes back to 1 with `lively` while it fills, and the count slides by one line. Removing takes 140 ms with no bounce: the joy is for giving.

```css
.like svg { scale: 1; fill: none; transition: scale .14s var(--leave), fill .14s; }
.like:active svg { scale: .86; }
.like[aria-pressed=true] svg { fill: #c4372c; transition: scale .38s var(--lively), fill .1s; }
@media (prefers-reduced-motion: reduce) { .like svg { scale: none !important; } }
```

**Interrupted:** state and count belong to the click, the shape catches up. **Calm:** it is full, the number is new. **Avoid** 1.5 times the size: the text beside it is pushed. When this is the emotional centre of the page, see [Rewards](reward.md).

### A slider

It thins out under the finger, so that the value beneath can be seen: the bar of 6 px becomes 3, in 120 ms. The filled part follows with no transition.

```html
<label>Volume <input class="level" type="range" min="0" max="100" value="40" style="--part: 40%"></label>
```
```css
.level { appearance: none; vertical-align: middle; inline-size: 240px; block-size: 44px; margin: 0; background: linear-gradient(to right, #2c6e49 var(--part), #d3cdc3 0) center / 100% 10px no-repeat; }
.level::-webkit-slider-thumb { appearance: none; inline-size: 14px; block-size: 34px; border: solid #fff; border-width: 0 4px; border-radius: 4px; background: #2c6e49; transition: border-width .12s var(--arrive); }
.level::-moz-range-thumb { box-sizing: border-box; inline-size: 14px; block-size: 34px; border: solid #fff; border-width: 0 4px; border-radius: 4px; background: #2c6e49; transition: border-width .12s var(--arrive); }
.level:active::-webkit-slider-thumb { border-width: 0 5.5px; } .level:active::-moz-range-thumb { border-width: 0 5.5px; }
.level:focus-visible { outline: 2px solid; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .level::-webkit-slider-thumb { transition: none; } .level::-moz-range-thumb { transition: none; } }
```
```js
level.oninput = () => level.style.setProperty('--part', `${7 + level.value / 100 * (level.clientWidth - 14)}px`)
level.oninput()
```

The white edges of the thumb take the colour of the page. Write the two thumbs as two rules: a browser throws away the whole rule when it does not know one of the names. **Calm:** the bar keeps its size. **Avoid** a bubble under the finger, which hides it.

### Buttons that share a line

Two to four buttons in one group. The one that is pressed takes a little room from its neighbours, which give it back on release. The line keeps its width.

```css
.share { display: flex; gap: 4px; inline-size: 320px; } .share button { flex: 1 1 0; min-inline-size: 0; white-space: nowrap; transition: flex-grow .23s var(--tick); }
.share button:active { flex-grow: 1.18; transition: flex-grow .09s var(--arrive); }
@media (prefers-reduced-motion: reduce) { .share button { transition: none; } .share button:active { flex-grow: 1; filter: brightness(.92); } }
```

This recalculates the layout of the line, which is harmless for four short labels in a line of fixed width, and nowhere else. **Avoid** it on tabs: what moves there is the marker.

## The answer comes later

The control keeps its size through all its states: the labels share one grid cell. It says nothing that it does not know yet.

### Something invisible has happened: copied

```html
<button class="swap" data-now="0"><span>Copy link</span><span>Link copied</span></button><span role="status" class="visually-hidden"></span>
```
```css
.swap { display: inline-grid; place-items: center; }
.swap > * { grid-area: 1/1; opacity: 0; visibility: hidden; scale: .9; transition: opacity .12s, scale .12s, visibility 0s .12s; }    /* hidden, or all labels are read */
.swap[data-now="0"] > :nth-child(1), .swap[data-now="1"] > :nth-child(2), .swap[data-now="2"] > :nth-child(3) { opacity: 1; visibility: visible; scale: 1; transition: opacity .2s var(--arrive), scale .23s var(--tick); }
@media (prefers-reduced-motion: reduce) { .swap > * { scale: none !important; } }
```
```js
let later
button.onclick = async () => {
  try { await navigator.clipboard.writeText(location.href) } catch { return status.textContent = 'Copying failed. Select the link and copy it.' }
  button.dataset.now = 1; status.textContent = 'Link copied'
  clearTimeout(later); later = setTimeout(() => { button.dataset.now = 0; status.textContent = '' }, 1500)
}
```

The old label goes in 120 ms, the new one takes 200, and 1.5 s later the button is itself again. **Interrupted:** a second click copies again and extends the message, without replaying the change. **Calm:** a fade in place. **Avoid** a button that changes width, a banner at the top for so little, and "Copied" shown before the browser has agreed.

### Something is on its way: sending

Same cell, third label. All labels travel in one direction: out by the top (6 px), in from below. The ring turns once in 700 ms, and only exists during the wait.

```js
form.onsubmit = async (e) => {
  e.preventDefault()
  if (button.ariaBusy === 'true') return            // stays focusable, unlike disabled
  button.ariaBusy = 'true'
  let since; const soon = setTimeout(() => { button.dataset.now = 1; since = Date.now() }, 150)
  const good = await send(new FormData(form)).then(() => true, () => false)
  clearTimeout(soon)
  if (since) await new Promise((r) => setTimeout(r, 400 - (Date.now() - since)))
  button.dataset.now = good ? 2 : 0; button.ariaBusy = 'false'
  if (!good) showError('Not sent. Your text is still here, try again.')
}
```

Two limits keep it from flashing: nothing before 150 ms, and at least 400 ms once shown. For a drawing beside the button, 400 before it too: [The whole wait](weight.md#the-whole-wait). The promise decides, never a timer or `transitionend`. **Interrupted:** a second click does nothing, a failure gives the button back at once with the text intact. **Calm:** labels fade; three still dots replace the ring. **Avoid** a ring that has been turning in the dark since the page opened.

### The answer is yes: the button becomes the receipt

For a booking or a payment, one surface goes through three shapes: the wide button closes into a 42 px disc (300 ms), the tick is drawn, a pause of about 350 ms, then the disc opens into the receipt, whose lines fade in from 6 px. The person never loses sight of what they pressed.

```js
import { unfold, place, go, calm } from './motion.js'
async function receipt(button, card) {                 // the hidden card, larger, covers the button's place
  const wide = place(button), r = wide.height / 2, disc = { ...wide, x: wide.x + wide.width / 2 - r, width: 2 * r }
  card.hidden = false; card.dataset.look = 'tick'      // CSS shows the tick in the middle, or the lines
  const c = place(card), cut = (s) => `inset(${s.y - c.y}px ${c.x + c.width - s.x - s.width}px ${c.y + c.height - s.y - s.height}px ${s.x - c.x}px round ${r}px)`
  button.style.visibility = 'hidden'
  if (!calm()) { await go(card, { clipPath: cut(disc) }, { from: { clipPath: cut(wide) }, duration: 300 }); await new Promise((end) => setTimeout(end, 350)) }
  card.dataset.look = 'receipt'                        // [data-look=tick] .lines, [data-look=receipt] svg { visibility: hidden }
  go(card.querySelector('.lines'), { opacity: '1', translate: '0 0' }, { from: { opacity: '0', translate: '0 6px' }, delay: 60 })
  await unfold(card, disc); card.querySelector('h2').focus()   // <h2 tabindex="-1">
}
```

`clip-path` keeps the disc round. **Interrupted:** leaving the page loses nothing, the order was recorded before the first image. **Calm:** straight to the receipt. **Avoid** `scaleX` on a pill: its ends become blades. Also avoid a receipt that turns up elsewhere on the screen.

### The answer is no: a refused field

The field shakes, not the form: -6, 5, -3, 0 px, 260 ms in all. The message fades in 40 ms later in a space that was already reserved, so that nothing slips under the person's finger.

```js
const refuse = (field) => {
  field.ariaInvalid = 'true'; message.textContent = 'Add the part after the @'; field.focus()
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    field.animate({ translate: ['0', '-6px', '5px', '-3px', '0'] }, { duration: 260, easing: 'ease-out' })
}
field.oninput = () => { field.ariaInvalid = null; message.textContent = '' }
```

Ask after the person has finished the field, not at each letter; remove the red at the first correction. **Interrupted:** cancel the former shake. **Calm:** border and message. **Avoid** 15 px for half a second.

## The person must mean it

### Hold

For something expensive that cannot be undone. If undo is possible, offer undo instead. A tint crosses the button in exactly the time required, 450 to 800 ms, `linear` because it is a measure. Let go too early and it runs back in 140 ms, which says "cancelled".

```css
.hold { position: relative; overflow: clip; touch-action: manipulation; user-select: none; }
.hold::before { content: ''; position: absolute; inset: 0; background: currentColor; opacity: .18; transform-origin: left; scale: 0 1; transition: scale .14s var(--leave); }
.hold[data-held]::before { scale: 1; transition: scale .6s linear; }
@media (prefers-reduced-motion: reduce) { .hold::before { scale: 1; opacity: 0; transition: none; } .hold[data-held]::before { opacity: .18; } }
```
```js
let clock
const press = () => { if (clock) return; hold.dataset.held = ''; clock = setTimeout(() => { let_go(); confirmed() }, 600) }
const let_go = () => { clearTimeout(clock); clock = 0; delete hold.dataset.held }
hold.onpointerdown = (e) => { if (!e.button) press() }
hold.onkeydown = (e) => { if (/^( |Enter)$/.test(e.key)) { e.preventDefault(); if (!e.repeat) press() } }          // a key kept down confirms once
for (const n of ['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup']) hold.addEventListener(n, let_go)
```

**Interrupted:** every way of losing the press cancels, including a pointer that slides off. The timer decides and not the end of the transition, which does not exist in calm mode. **Calm:** the button darkens while held. **Avoid** a fill that finishes by itself after a tap. Write what to do: "Hold to delete".

### Ask before the browser asks

Camera, position, notifications: a system question that arrives without warning is refused. The button "Try it in my room" opens in place into a small card (`unfold`, 400 ms, contents 50 ms later) which says why and what happens to the data. "Continue" calls the system; "Not now" folds the card back into the button. After a refusal, show the way without the permission.

**Interrupted:** closes from the visible shape. **Calm:** button and card fade into each other. **Avoid** asking on arrival, or a window in the centre with no link to the button.

## Check

`film.mjs page.html --click ".press"`: the image just after the press already differs from the one before. Then `--rapid ".toggle"`.
