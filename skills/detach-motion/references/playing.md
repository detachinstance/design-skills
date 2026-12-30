# Playing it well

> Read for the pointer, touch, tilt, sound, data, steps or paged sections, for rhythm, or for a film that stutters.

## Which player?

| Function | Behaviour |
| --- | --- |
| `scrollFilm(section, options)` | The image depends on the position of the section in the window |
| `dragFilm(element, options)` | The image follows a horizontal drag, mouse or finger; the arrow keys do the same |
| `pointerFilm(element, options)` | The image follows the pointer: `from: 'angle'`, `'x'` or `'grid'` |
| `tiltFilm(element, options)` | The image follows the tilt of a phone, after `start()` |
| `valueFilm(element, options)` | `set(p)`, or `set(x, y)` for a grid: any figure or state the page knows |
| `soundLevel(sound, tell)` | Gives the loudness of a microphone or an `<audio>`, from 0 to 1 |
| `stepFilm(target, stops)` | Plays to a stop, by number or name, forwards or backwards |
| `stepGestures(element, step)` | One gesture of the wheel or finger, or one key, gives one step |
| `autoFilm(element, options)` | Plays alone while visible: `mode: 'loop'`, `'back'` or `'once'` |

Each returns an object with `stop()`, to call when the element leaves the page.

Common options: `film` (from `loadFilm('film/film.json')`), `frames` (addresses of separate images, on a `<canvas>`), `each(p)`, and `follow`, the time in seconds the image takes to catch up with the hand. 0 sticks to the hand; 0.11 softens a pointer. Do not add a second smoothing around it.

A plain film plays in a `<video>`; a green film, an atlas or separate images in a `<canvas>`. Give the canvas a size in CSS, `object-fit: contain` or `cover`, and `role="img"` with an `aria-label`, or `aria-hidden="true"` if it is decoration. Never show a green video directly.

```js
const frames = Array.from({ length: 48 }, (_, i) => `frames/${String(i + 1).padStart(4, '0')}.webp`)
scrollFilm(section, { frames })
```

## Following a hand

```js
const film = await loadFilm('film/film.json')
pointerFilm(mascot, { film })                               // image 0 looks up, then clockwise
pointerFilm(mascot, { film, from: 'grid', reach: 300, rest: [.5, .5] })
```

If image 0 looks elsewhere, give its direction in `zero`: 90 for the right. A loop always takes the shorter way round. `reach` is the distance in pixels at which the extreme image is reached. The position of the element is measured at each move, so scrolling or resizing does not shift it.

A phone has no pointer in the air. Offer `dragFilm`, or a tilt, with its button and its way out:

```js
const tilt = tiltFilm(card, { film })
button.onclick = async () => { if (!await tilt.start()) { tilt.stop(); dragFilm(card, { film }) } }
```

`start()` must be called by a click, because phones ask for permission. It answers false when tilt is refused or absent.

## Figures, states and sound

`set()` can be called as often as you like; only the last value counts. Map real values to 0–1 in one place, and write the value in text too. For separate states, change the film or go to a named stop; do not let the film pass through states that were never true.

```js
const orb = valueFilm(canvas, { film, follow: .2 })
start.onclick = async () => { level = soundLevel(await navigator.mediaDevices.getUserMedia({ audio: true }), orb.set) }
end.onclick = () => level.stop()                            // closes the microphone
```

Catch the refusal of the microphone and say it in words.

## Steps and paged sections

`stepFilm(video, [0, 1.2, 2.8])` accepts times in seconds. With `film.json`, it uses the stops and the pace measured by `prepare.mjs`: `go('open')`, `next()`, `previous()`. A new wish replaces the old one and starts from the image on screen. The promise gives the number of the stop, or `null` if it was replaced. If the film cannot be played, the promise still ends: the page never waits for it.

Name the sections of the page like the stops, `data-stop="open"`, and there is no list to keep up to date:

```js
const film = await loadFilm('film/film.json'), sections = [...document.querySelectorAll('[data-stop]')]
const player = stepFilm(stage, film)
if (sections.map((s) => s.dataset.stop).join() !== film.stops.map((s) => s.name).join()) throw new Error('Sections and stops differ')
const gestures = stepGestures(document.documentElement, (way) => {
  const next = sections[player.index + way]
  player.go(next.dataset.stop)                              // at once, without waiting for the page
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  next.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
  gestures.quiet(new Promise((r) => setTimeout(r, 600)))    // the page moves by itself: do not count it
}, { can: (way) => !!sections[player.index + way] })
```

A trackpad sends dozens of events after the fingers have left. `stepGestures` counts them as one, from 40 pixels, until 140 ms of silence. `can` gives the scroll back to the page at both ends: never trap people. If the page can also be scrolled by its bar or a link, call `go()` for the section reached. Use paged sections only if the story needs them; free scrolling surprises nobody.

## Playing alone

`autoFilm` stops when it leaves the screen or when the tab is hidden, and does not start with reduced motion. Anything longer than five seconds needs a visible pause button: connect it to `toggle()`, and write its state from `playing`. A browser may refuse to start; the poster and the button must then make sense. Loop only a film prepared with `--loop`.

## Video or images?

- **Video**: lighter for a long or photographic shot. The browser decides when an image is ready; some phones respond late.
- **Images**: immediate and identical everywhere, transparent if needed. They take memory: 60 images at 1280 × 720 use about 220 MB once open. Fewer than 80, at the displayed size.
- **Atlas**: the same, in one request. Smaller pictures.

If a phone struggles, try in this order: a smaller file for phones, fewer images, a normal short video that plays by itself, the poster alone.

## Several shots

Place the shots in one file when they follow one another without a cut: no loading in the middle. Otherwise, one section per shot, and the next one starts loading while the current one plays. The computer or phone version is chosen once, by `loadFilm`. Do not change it when the window is resized; if you must, come back to the current stop.

## Rhythm

The distance decides the speed. Begin with 100 % of the window height for each second of film, then adjust with your hand. To slow down on a moment, use `map`:

```js
// Spends half of the distance on the middle third of the film.
scrollFilm(section, { map: (p) => p < .25 ? p * 4 / 3 : p < .75 ? 1 / 3 + (p - .25) * 2 / 3 : 2 / 3 + (p - .75) * 4 / 3 })
```

`map` must increase without jumping, from 0 to 1. Captions follow the film through `each`, so they stay right when you change `map`.

## Waiting, failing, not moving

The poster is there from the start. The film is requested one window height before its section. Once something is drawn, the element receives `data-film="ready"`; if the file or the graphics fail, `data-film="failed"` and the still image stays. Use these for your styles, and never lock the page while waiting.

With reduced motion, a scrolled film shows its last image and a canvas does not even load the film. What people move themselves, a drag or a value, still answers, without smoothing.

## When it stutters

1. Was the file prepared with `--use scroll`? A normal video has to be decoded from its last complete image.
2. Is it larger than its display, twice at most?
3. Does something else work on each scroll event? The player draws once per screen refresh; your own code should do the same in `each`.
4. Is it only the development server? Some do not support partial requests, which seeking needs: the video then refuses to move. Try with the real hosting.
5. Is `follow` too long? The image then seems glued. Lower it before touching anything else.
