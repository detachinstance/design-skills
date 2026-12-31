# Movement

> Read when you build or correct the page: the functions of `film.js`, choosing a movement, and what goes wrong.

For a change of scene, a chain reaction or a living character, see [Scenes](scenes.md).

## The rule behind everything

`window.film` gives the recorder a length and `draw(t)`. Drawing second 7 must give the same picture whether or not second 6 was drawn before. So everything is a function of `t`:

- no `Math.random()`, `Date`, `setTimeout` or `requestAnimationFrame`. For varied positions, calculate them from the index of the element;
- no CSS `transition`, which depends on what came before. CSS `@keyframes` are fine: they're set to `t`;
- no counter that grows from one drawing to the next.

`record.mjs` draws one moment twice and tells you if the two differ.

## The page

```html
<div id="film"><div id="world">…</div></div>
```

`#film` is the frame. `#world` is what the camera moves over; give it a size in CSS, as large as you like. What must not move with the camera, such as a caption, goes in `#film` outside `#world`.

Place everything where it must be **at rest**, then describe where it comes from. You can then see the final layout with no animation at all.

## The functions

Times are in seconds. A target is a selector, an element or a list of elements. `at` is the start, except for the cursor.

| Function | What it does |
| --- | --- |
| `move(target, { at, for, ease, gap, from, to })` | Animates `x`, `y`, `scale`, `rotate`, `opacity`, `blur`, `draw` (a line being drawn, 0 to 1) or any numeric `--variable`. What you leave out of `to` returns to rest. `gap` separates the elements: a number, or a function of the index |
| `text(target, { at, how, by, gap, until })` | `rise`, `fade` or `type`. By word, or by `letter`. `until` makes it leave. Returns the moment it's complete |
| `count(target, { at, for, from, to, text })` | A number that changes. `text` writes it: `(v) => v.toFixed(1) + ' km'` |
| `captions(target, source)` | Subtitles in the picture: the text of an `.srt` or `.vtt`, or `[{ at, until, text }]` |
| `look(target, { at, for, fill, shift, drift, lift })` | The camera. `fill` is the share of the picture taken by the target. `drift: 0.01` keeps it alive during a hold. `lift` steps back during a long journey |
| `cursor(steps, { touch, size, hideAt })` | `at` is the moment it **arrives**, and clicks if `click: true`. `down` and `up` hold the button for a drag. `touch: true` draws a finger |
| `each((t) => …)` | Your own drawing at each moment, for what the others can't do |
| `part(t, from, to, ease)` | 0 before, 1 after, and the way between. The brick for `each` |
| `keys(t, [[at, value], [at, value, ease]])` | The value at `t` between several stops: numbers, or lists such as `[x, y]`. It pauses at each stop, except with `linear` |
| `place(element)` | Its box `{ x, y, w, h }` in the units of the world, at this moment |
| `scene(title, from, to, { show, look, note, say })` | Names a part for the storyboard. `show` displays elements during that part only |
| `sound`, `music`, `voice` | See [Sound](sound.md) |
| `start()` | Always last |

The camera also accepts a box `{ x, y, w, h }` in the units of the world, or a function of `t` that returns one, to follow something:

```js
film.look((t) => { const c = tip(t); return { x: c.x - 800, y: c.y - 450, w: 1600, h: 900 } }, { at: 1.5, for: 1, fill: 1 })
```

The cursor accepts a function too, so that it stays on a handle while the handle moves: `to: () => film.place(document.querySelector('#knob'))`.

A real clip or screen recording: `<video src="demo.mp4" muted data-at="3">` starts at second 3 of the film.

## In turn, together, staggered

`move`, `text`, `count` and `look` return the second when they end. Chain them on it instead of writing every time by hand: if one part becomes longer, everything after it follows.

```js
let t = film.move('#box', { at: 0.4, from: { y: 300 } })                         // first
t = film.text('#name', { at: t - 0.2 })                                          // in turn, a little early
t = Math.max(film.move('#left', { at: t, from: { x: -200 } }), film.move('#right', { at: t, from: { x: 200 } }))   // together
film.move('.card', { at: t + 0.5, gap: 0.08, from: { y: 80, opacity: 0 } })      // after a rest, staggered
```

When a voice leads, write its moments first (`const say = { box: 0.4, price: 3.1 }`) and start each movement from one of them.

## Subtitles in the picture

Put an empty element in `#film`, outside `#world`, and give it the text of the file:

```html
<p id="sub"></p>
<script type="text/plain" id="srt">1
00:00:00,400 --> 00:00:02,100
Il reste une table au soleil.</script>
```

```js
film.captions('#sub', document.querySelector('#srt').textContent)
```

Two lines at most, in the lower third but above the buttons of the social network. Cut a line between two ideas, never between an article and its noun. The times come from the recorded voice; `detach-subtitle`, if installed, makes the `.srt` from it. When every word lights up as it is said, the eye follows the light and not the picture: keep that for a film where someone is speaking.

## A journey on a map

Make the map a still picture larger than the frame, in `#world`, and draw the route over it as an SVG path: `move('#route', { draw… })` for the line, `look` with a function for a camera that follows its tip.

- Take a map you are allowed to use. [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) is in the public domain and suits countries. For streets, [OpenStreetMap](https://www.openstreetmap.org/copyright) asks for a visible credit. Do not photograph the screen of a map service without reading its conditions.
- Take real coordinates and say where they come from. A route drawn by eye is an illustration: call it one.
- Remove what the story does not need. Three names are read, twenty are not.
- Start wide enough to recognise the country, then come closer. One change of scale per journey.

## Choose the speed

| Ease | For |
| --- | --- |
| `out` | What arrives. The usual one |
| `in` | What leaves |
| `both` | The camera, a cursor, something that goes from one place to another |
| `over`, `spring` | A light object that lands. Rarely for text |
| `linear` | Time passing, a sun, a gauge |

Good starting points: 0.5 to 0.8 s for an arrival, 0.3 s for a departure. The camera takes 0.8 to 1.5 s. Between neighbours, leave 0.05 to 0.15 s. A heavy object takes longer and doesn't bounce. Then watch, and trust what you see over these figures.

- Leaving is quicker than arriving.
- Let the next thing start before the previous one has stopped. A film where everything waits its turn feels like slides.
- A number and the picture it counts must agree at every moment: calculate both from the same value.
- After a click, the screen responds within a tenth of a second.

## What goes wrong

| You see | Cause and remedy |
| --- | --- |
| An SVG shape turns or grows around the wrong point | Put its place on a parent `<g transform="…">` and animate the child, with `transform-box: fill-box; transform-origin: center` in CSS |
| The camera aims beside its target | The target is still moving when the camera arrives: it's measured at that moment. Give a box, or a function |
| The first picture is empty | Everything enters from outside. Start the first movement at 0, with a large part already there |
| Bits of letters show before the text | The `line-height` is very tight. Raise it slightly |
| Two sentences overlap for an instant | The second starts before the first has left. Leave 0.3 s |
| A text is behind something | Text outside `#world` and after it in the page is always in front |
| The font differs on another computer | The font isn't installed there. Put its file beside the page and declare it with `@font-face` |
| An element animated by two calls jumps | Two overlapping `move` calls change the same property. Start the second when the first ends |

A page that doesn't use `film.js` can be recorded too, if it offers `window.film = { width, height, seconds, draw(t) }`. If it has only CSS animations, add `--seconds 8`.
