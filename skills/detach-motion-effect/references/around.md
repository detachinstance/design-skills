# Around the content: pointer and atmosphere

> Read for effects that nobody asked for: a button that leans, a light, a tilting card, a living background. All are optional, and the page is complete without them.

## Does the page deserve one?

Yes for the first screen of a brand, an event, music, a yearly report. No under text to read, in tables, forms, settings, an editor. One per screen. Two of them side by side cancel each other.

## Effects that notice the pointer

They exist only for a mouse and never in calm mode. Test both in one line, and read the pointer on a **parent that does not move**: measured on the moving object itself, hover flickers.

```js
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches)
  for (const zone of document.querySelectorAll('[data-near]')) {
    zone.addEventListener('pointermove', (e) => {
      const r = zone.getBoundingClientRect()
      zone.style.setProperty('--x', ((e.clientX - r.x) / r.width * 2 - 1).toFixed(3))      // -1 left, 0 centre, 1 right
      zone.style.setProperty('--y', ((e.clientY - r.y) / r.height * 2 - 1).toFixed(3))
    })
    zone.addEventListener('pointerleave', () => { zone.style.removeProperty('--x'); zone.style.removeProperty('--y') })
  }
```

One script gives `--x` and `--y`; the rest is CSS.

```css
/* The main button leans by 3 or 4 px, its label by 1 px more. */
.magnet { translate: calc(var(--x, 0) * 4px) calc(var(--y, 0) * 3px); transition: translate .16s var(--arrive); }
.magnet > span { display: inline-block; translate: calc(var(--x, 0) * 1px) 0; }
/* A card tilts by 3.5 degrees at most, and its sheen goes the other way. */
.tilt { transform: perspective(800px) rotateX(calc(var(--y, 0) * -3.5deg)) rotateY(calc(var(--x, 0) * 3.5deg)); transition: transform .4s var(--settle); position: relative; overflow: clip; }
[data-near]:hover .tilt { transition: transform .16s var(--arrive); }
/* A soft light, white at 10 to 14 %. */
.lit { position: relative; overflow: clip; }
.lit::after { opacity: 0; pointer-events: none; position: absolute; inset: 0; content: ''; transition: opacity .18s; background: radial-gradient(11rem at calc(50% - var(--x, 0) * 45%) calc(50% - var(--y, 0) * 45%), rgb(255 255 255 / .13), transparent); }
[data-near]:hover .lit::after { opacity: 1; }
```

For a light that follows the pointer instead of a reflection, replace the two minus signs by plus. Leaving goes back from the visible angle, since all are transitions.

- **Button:** only the single main action. At 20 px it runs after the person; beside "Delete", nothing leans.
- **Tilt:** one object on show, without small text or fields in it. At 15 degrees letters blur; six tilting cards in a row are seasickness.
- **Light:** dark or glossy surfaces. A large ball that follows the pointer over the whole page hides the text.
- **A finger or calm mode:** a brighter border, a deeper shadow, flat.

### A dock

Five to eight tools under a canvas. Icons swell with closeness, up to 1.24 and -5 px, along a bell 50 px wide. Their places do not change, so the target does not run away. The focused icon swells for the keyboard.

```js
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  const centres = () => [...dock.children].map((b) => { const r = b.getBoundingClientRect(); return r.left + r.width / 2 })
  let c; dock.onpointerenter = () => { c = centres() }
  dock.onpointermove = (e) => [...dock.children].forEach((b, i) => b.style.setProperty('--near', Math.exp(-(((e.clientX - c[i]) / 50) ** 2)).toFixed(2)))
  dock.onpointerleave = () => { for (const b of dock.children) b.style.removeProperty('--near') }
}
```
```css
.dock button { --n: var(--near, 0); transform-origin: bottom; scale: calc(1 + .24 * var(--n)); translate: 0 calc(-5px * var(--n)); transition: scale .15s var(--arrive), translate .15s var(--arrive); }
@media (prefers-reduced-motion: no-preference) { .dock button:focus-visible { --near: 1; } }
```

### A picture beside a link

In an index of works, one frame serves the whole list. It appears in 200 ms from 8 px and .96, follows sideways by 20 px at most, and changes its picture between rows without closing. Use `show()` and `hide()`, load the picture on the first approach, keep it inside the window, give the same on `:focus-visible`. With `pointer-events: none`, or it comes under the pointer, steals the hover, goes, and starts again. Calm: fades in a fixed place.

### A phone that leans

Foreground and background shift by up to 8 px, 3.5 degrees at most, for ±20 degrees of the hand. iPhones and recent versions of Chrome ask for permission, and only inside a tap, on an `https` page:

```js
import { clamp } from './motion.js'
allow.onclick = async () => {
  const ask = window.DeviceOrientationEvent?.requestPermission
  if (ask && await ask.call(DeviceOrientationEvent).catch(() => 'denied') !== 'granted') return allow.remove()
  let rest
  addEventListener('deviceorientation', ({ gamma, beta }) => {
    if (gamma === null) return
    rest ??= [gamma, beta]                             // the way the phone is held now counts as straight
    zone.style.setProperty('--x', clamp((gamma - rest[0]) / 20, -1, 1)); zone.style.setProperty('--y', clamp((beta - rest[1]) / 20, -1, 1))
  })
}
```

Without permission or sensor: the pointer, or nothing. Do not ask in calm mode. Stop listening when the card is off screen.

## Effects that live alone

They cost battery without being asked, so the rules come first:

- `transform` and `opacity` of layers already painted. A blur radius or an SVG noise recalculated at each image heats the computer.
- Stopped off screen and in a hidden tab.
- Still on weak machines (`navigator.hardwareConcurrency <= 4`, or images that take more than 24 ms) and in calm mode. The still image must be beautiful, since many people see only that.
- Enough contrast at every moment of the loop, not only on the first image.
- A way to stop it, beyond five seconds.

```css
.sky { position: absolute; inset: 0; overflow: clip; z-index: -1; background: #1c2430; }
.sky i { position: absolute; inset: -20%; background: radial-gradient(closest-side at 35% 40%, rgb(120 150 170 / .35), transparent); animation: wander 17s ease-in-out infinite alternate; }
.sky i + i { background: radial-gradient(closest-side at 65% 60%, rgb(190 150 110 / .28), transparent); animation-duration: 23s; animation-direction: alternate-reverse; }
@keyframes wander { from { transform: translate(-4%, 3%) } to { transform: translate(5%, -4%) scale(1.06) } }
.sky.still i { animation-play-state: paused; }      /* its parent: position: relative; isolation: isolate, or the sky passes behind the page */
@media (prefers-reduced-motion: reduce) { .sky i { animation: none; } }
```

```js
const weak = (navigator.hardwareConcurrency ?? 8) <= 4; let near = false
const rest = () => sky.classList.toggle('still', weak || !near || document.hidden)
new IntersectionObserver(([e]) => { near = e.isIntersecting; rest() }).observe(sky); document.addEventListener('visibilitychange', rest)
```

- **Slow colours:** two pale spots, 14 to 25 s, less than 12 % of the surface. Gradients are soft already: no `filter`. Five neon balls that collide every two seconds are a different trade.
- **A band of light:** one flat ellipse at -12 degrees above the title, which stretches once by about 28 px on arrival or when the chapter changes. Then it rests. Never across a paragraph.
- **Grain:** against the stripes of dark gradients. A small tile of noise as a background image, 4 to 7 % opacity, `pointer-events: none`, still. At 25 %, it is a broken television. If it must breathe, move the ready-made tile with `steps(2)`.
- **Water:** rings under a pointer or a scroll gesture, rules in [Rewards](reward.md).

Full-screen shaders that run for ever (liquid metal, starfields, rain of characters), distorted photos on hover and letters that fall are left out on purpose: they take the graphics card, the contrast and the reading.

## Check

`film.mjs page.html --timeline 4000@".sky"`: slow, readable at each image. Then scroll it away: `document.getAnimations()` shows it paused.
