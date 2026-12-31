# Icons and loaders with weight

> Read when an icon should act out what it means, or when a wait deserves better than a ring. Words and curves are explained in [Recipes](recipes.md).

## Contents

[Give it a weight](#give-it-a-weight) · [Icons that act](#icons-that-act) · [Loaders](#loaders) · [One of your own](#one-of-your-own)

## Give it a weight

A drawing seems alive when its movement has a cause. Answer four questions before writing a value:

1. **What holds it?** A ribbon hangs from its top, a domino turns on its lower corner. That point is the `transform-origin`, and it does not move.
2. **What pushes it?** What falls speeds up (`ease-in`). What is thrown starts fast and slows down.
3. **What does it hit?** At that image, something else reacts: the tray sinks, the pile gives way. Without an answer, the object floats.
4. **How does it stop?** What hangs swings, each time less far. What is heavy sinks a little and stays. Two or three returns at most.

An icon keeps its size and its place in the line: it acts inside its box. Its meaning must be readable on the still image too.

## Icons that act

They play once, when the thing happens. Never on a loop, nor on hover for a whole row of icons.

### Saved: a bookmark that hangs

The ink comes down from the top in 260 ms. Since something has just pulled it, the ribbon swings from its top edge: 11 degrees, 7 the other way, 3, rest. Removing takes 140 ms, without swinging.

```html
<button class="save" aria-pressed="false" aria-label="Save this article"><svg viewBox="0 0 24 24" width="28" aria-hidden="true"><clipPath id="ribbon"><path d="M6 3h12v18l-6-4.5L6 21z"/></clipPath><g clip-path="url(#ribbon)"><path class="ink" d="M0 0h24v24H0z"/></g><path class="rim" d="M6 3h12v18l-6-4.5L6 21z"/></svg></button>
```
```css
.save svg { overflow: visible; transform-origin: 50% 12.5%; }
.save .rim { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; }
.save .ink { fill: currentColor; translate: 0 -100%; transition: translate .14s var(--leave); }
.save[aria-pressed=true] .ink { translate: 0 0; transition: translate .26s var(--arrive); }
@media (prefers-reduced-motion: reduce) { .save .ink { transition: none; } }
```
```js
let swing
save.onclick = () => {
  const on = save.ariaPressed !== 'true'; save.ariaPressed = String(on); swing?.cancel()
  if (on && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    swing = save.querySelector('svg').animate({ rotate: ['0deg', '11deg', '-7deg', '3deg', '0deg'], offset: [0, .22, .5, .77, 1] }, { duration: 620, easing: 'ease-in-out' })
}
```

**Interrupted:** the state belongs to the click; a new swing replaces the former one. **Calm:** full or empty, at once. **Avoid** turning around the centre: the ribbon is no longer held by anything.

### Downloaded: an arrow that lands

The arrow falls out of its box, comes back from above and lands. The tray sinks by 1.5 units on that image, not before.

```html
<button class="get"><svg viewBox="0 0 24 24" width="28" aria-hidden="true"><clipPath id="well"><path d="M0 0h24v17H0z"/></clipPath><g clip-path="url(#well)"><path class="arrow" d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5"/></g><path class="tray" d="M4.5 16.5v3h15v-3"/></svg>Download</button>
```
```css
.get svg { overflow: visible; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.get.go .arrow { animation: land .56s; } .get.go .tray { animation: sink .56s; }
@keyframes land { 0% { translate: 0 0; animation-timing-function: ease-in } 34% { translate: 0 18px; animation-timing-function: step-end } 35% { translate: 0 -18px; animation-timing-function: ease-in } 72%, 100% { translate: 0 0 } }
@keyframes sink { 0%, 71% { translate: 0 0 } 78% { translate: 0 1.5px } 100% { translate: 0 0 } }
@media (prefers-reduced-motion: reduce) { .get.go * { animation: none; } }
```
```js
get.addEventListener('click', () => { get.classList.remove('go'); void get.offsetWidth; get.classList.add('go') })
```

It says "I have heard you", not "it is finished". If the file takes time, follow with the progress you measured, or a sentence. **Interrupted:** starts again. **Calm:** the arrow does not move; the sentence remains. **Avoid** an arrow that keeps falling after the end.

### Chosen: bars that grow

For the icon of a tab that has just been opened: three bars grow from their base, 60 ms apart, from .35 to 1 in 280 ms. The origin is the ground.

```html
<svg class="bars" viewBox="0 0 24 24" width="24" fill="currentColor" aria-hidden="true"><path d="M4 12h4v8H4z"/><path d="M10 8h4v12h-4z"/><path d="M16 4h4v16h-4z"/></svg>
```
```css
.bars path { transform-origin: 50% 83.4%; }
[aria-selected=true] .bars path { animation: grow .28s var(--arrive) backwards; }
[aria-selected=true] .bars path:nth-child(2) { animation-delay: 60ms; } [aria-selected=true] .bars path:nth-child(3) { animation-delay: 120ms; }
@keyframes grow { from { scale: 1 .35 } }
@media (prefers-reduced-motion: reduce) { .bars path { animation: none !important; } }
```

**Calm:** the bars are there. **Avoid** moving the icons of the tabs that were not chosen.

## Loaders

First ask whether one is needed. Under 150 ms, show nothing. If the shape of the result is known, use a [placeholder](arrive.md). If the progress is known, show it. A loader is for a wait of one to ten seconds whose end nobody knows.

- One on the page, with a sentence beside it that says what is being done, in an element with `role="status"`. The drawing is `aria-hidden`.
- It appears after 400 ms, and leaves in 140 when the result arrives. A small ring in a button may come at 150: it only changes a label. A drawing takes the eye, and one that shows for an instant is a flash.
- Then `display: none`, or out of the page. Merely transparent, it would go on.
- Reserve the height of the answer, and check that it is on the screen: a button at the bottom of the window answers below it.
- Each turn has a rest. Movement without a pause makes the wait longer.
- `transform` and `opacity` only, so that it goes on while the page works.
- After ten seconds, a new sentence and a way to cancel.

### A block that rolls

A square tips over its lower corner. The ground passes under it, so it stays in place. After a quarter turn, a square looks the same: the join cannot be seen.

```html
<p class="wait"><span class="roll" aria-hidden="true"><i></i></span><span role="status">Preparing your album…</span></p>
```
```css
.roll { --side: 18px; position: relative; display: inline-block; inline-size: calc(var(--side) * 4); block-size: calc(var(--side) * 1.5); overflow: clip; }
.roll i { position: absolute; inset: auto auto 2px calc(var(--side) * 1.5); inline-size: var(--side); block-size: var(--side); border-radius: 3px; background: currentColor; transform-origin: 100% 100%; animation: tip .9s infinite; }
.roll::after { content: ''; position: absolute; inset: auto calc(var(--side) * -1) 0 0; block-size: 2px; background: repeating-linear-gradient(to right, currentColor 0 calc(var(--side) - 5px), transparent 0 var(--side)); animation: ground .9s infinite; }
@keyframes tip { 0% { transform: none; animation-timing-function: cubic-bezier(.6, 0, .7, 1) } 72%, 100% { transform: translateX(calc(var(--side) * -1)) rotate(90deg) } }
@keyframes ground { 0% { transform: none; animation-timing-function: cubic-bezier(.6, 0, .7, 1) } 72%, 100% { transform: translateX(calc(var(--side) * -1)) } }
@media (prefers-reduced-motion: reduce) { .roll i, .roll::after { animation: none; } }
```

**Calm:** the block rests on its ground, and the sentence does the work. **Avoid** two different curves for the block and the ground: it would slip.

### Dominoes

Each one starts when the one before touches it, then the two go on together: the pusher cannot fall faster than what it pushes. Only the last falls freely, lies flat and bounces by 5 degrees. They stand up in the same order.

```css
.dominoes { display: inline-flex; gap: 9px; align-items: end; block-size: 28px; padding-inline-end: 26px; }          /* four <i> */
.dominoes i { inline-size: 6px; block-size: 26px; border-radius: 2px; background: currentColor; transform-origin: 100% 100%; animation: push 2.4s linear infinite; animation-delay: calc(var(--n) * 170ms); }
.dominoes i:nth-child(1) { --n: 0; --lean: 69deg } .dominoes i:nth-child(2) { --n: 1; --lean: 71deg } .dominoes i:nth-child(3) { --n: 2; --lean: 76deg } .dominoes i:nth-child(4) { --n: 3; animation-name: flat }
@keyframes push { 0% { rotate: 0deg; animation-timing-function: ease-in } 7.1% { rotate: 20deg } 14.2% { rotate: 38deg } 21.3% { rotate: 51deg } 28.4% { rotate: 59deg } 38%, 60% { rotate: var(--lean); animation-timing-function: cubic-bezier(.3, 0, .2, 1) } 80%, 100% { rotate: 0deg } }
@keyframes flat { 0% { rotate: 0deg; animation-timing-function: ease-in } 13% { rotate: 90deg } 15.5% { rotate: 85deg } 18%, 60% { rotate: 90deg; animation-timing-function: cubic-bezier(.3, 0, .2, 1) } 80%, 100% { rotate: 0deg } }
@media (prefers-reduced-motion: reduce) { .dominoes i { animation: none; } }
```

These angles belong to this gap, this width and this height. The first contact is `asin(gap / height)`, 20 degrees, 170 ms after the start: that is the delay. A piece that leans on one tilted by `a` is at `a + asin(((gap + width) × cos a - width) / height)`. Change a size, and calculate again. **Avoid** the same fall for all of them, a little later each time: they pass through one another.

### Blocks that pile up

Three blocks fall one after another. Each is flattened by a tenth as it lands, wider and lower, then takes its shape again. The pile leaves as one.

```css
.pile { display: inline-grid; grid-auto-rows: 9px; gap: 1px; inline-size: 22px; padding-block-start: 14px; }           /* three <i>; the last one is the ground floor */
.pile i { border-radius: 2px; background: currentColor; transform-origin: 50% 100%; animation: pile 2s infinite backwards; }
.pile i:nth-child(2) { animation-delay: .22s; } .pile i:nth-child(1) { animation-delay: .44s; }
@keyframes pile { 0% { transform: translateY(-26px); opacity: 0; animation-timing-function: ease-in } 5% { opacity: 1 } 14% { transform: none } 18% { transform: scale(1.1, .82) } 25%, 66% { transform: none; opacity: 1 } 74%, 100% { transform: none; opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .pile i { animation: none; } }
```

**Avoid** a block that shrinks in both directions: what is flattened gets wider.

### The whole wait

Silence, drawing, "longer than usual", then the answer, a failure or a cancelled request. `box` holds the drawing, the sentence `line` and a hidden `cancel` button; CSS reads `data-state`.

```js
let busy
async function wait(work) {                           // work: (signal) => fetch(…, { signal })…, resolves to the sentence to show
  if (busy) return
  busy = true; button.ariaBusy = 'true'                // CSS: [aria-busy=true] { opacity: .6 }, the answer to the click during the silence
  const stop = new AbortController(); let since, state = 'done', text = ''
  const soon = setTimeout(() => { since = Date.now(); box.dataset.state = 'wait'; line.textContent = 'Working out the price…' }, 400)
  const late = setTimeout(() => { box.dataset.state = 'wait'; line.textContent = 'This is taking longer than usual.'; cancel.hidden = false }, 10000)
  cancel.onclick = () => stop.abort()
  try { text = await work(stop.signal) } catch { [state, text] = stop.signal.aborted ? ['', ''] : ['failed', 'The price did not arrive. Ask again.'] }
  clearTimeout(soon); clearTimeout(late)
  if (since && state === 'done') await new Promise((r) => setTimeout(r, 400 - (Date.now() - since)))     // once shown, no flash
  if (document.activeElement === cancel) button.focus()
  cancel.hidden = true; box.dataset.state = state; line.textContent = text; button.ariaBusy = 'false'; busy = false
}
```

In CSS, the loop runs only under `[data-state=wait]`; the drawing is hidden when the state is empty, and still when it is `done` or `failed`. If the box is below the window, call `box.scrollIntoView({ block: 'nearest' })` when it appears, once: when the answer comes, the person may be reading something else.

## One of your own

The three above suit any page, so they belong to none. When the wait is seen often, or the page has a subject of its own, draw it with what the page is about.

1. **Take one object the page already shows**, in its drawing style and its colours. Not a mascot added for the occasion.
2. **Find the part that is not settled yet**: a loose leg, a lid ajar, a page about to turn. Waiting is that part being worked on. The [four questions](#give-it-a-weight) give its movement.
3. **Choose what acts on it**: a tool, or a force of its own, as steam lifts a lid. Let the two meet on one image. Tool and object share one keyframe percentage for the contact, or one is late.
4. **Return to the start by a gesture**, not a jump: the tool is lifted again, the part springs back a little. Then rest for a third of the turn.
5. **End on the finished object.** When the answer arrives, the loose part settles, and stays beside the sentence as a still picture. On a failure, it stays loose.

The loop and the finished object are not the same picture. Change the state through this function, both when the answer arrives and when somebody asks again: each part leaves from where it is seen, and nothing stays attached to it. Give the loop `animation-delay: .2s; animation-fill-mode: backwards`: it waits on its first image while the parts come to it.

```js
const pose = (p) => { const { rotate, translate, scale } = getComputedStyle(p); return { rotate, translate, scale } }
const settle = (parts, state) => {                    // in wait(): settle(parts, state) instead of box.dataset.state = state
  const all = [...parts], seen = all.map(pose)
  box.dataset.state = state
  const next = all.map(pose)                           // the first image of the loop, or the finished object
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) all.forEach((p, i) => p.animate([seen[i], next[i]], { duration: 200, easing: 'ease-out' }))
}
```

**Calm:** the object with its loose part, still, then the finished object. **Avoid** a scene that needs explaining: if somebody asks what it is, take a simpler object.

## Check

Film one icon with `--click ".save" --crop ".save"`: on the image of the contact, two things must move. For a loader, `--frames 16` without an action: compare the first and last images of a turn, then look for a slip between an object and its ground. To hold a loop on its contact, type this in the console with the time in milliseconds: `document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 650 })`. Then turn on reduced motion: the meaning is still there.
