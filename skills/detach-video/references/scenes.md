# Changes of scene, chain reactions, living characters

> Read when two scenes need more than a cut, when one event sets off the next, or when a character stays in the picture. The functions are explained in [Movement](movement.md). Take the technique you need; the shapes and the objects come from your own subject.

## Contents

[One story first](#one-story-first) · [Change the scene](#change-the-scene) · [One thing sets off another](#one-thing-sets-off-another) · [A character that lives](#a-character-that-lives)

## One story first

These recipes are parts, not a film. Taken one by one, they give a curtain, then a chain, then an animal that breathes, and nobody knows why. Before choosing any, write the film in one sentence with "because": *the lamp goes out because the bird pulls the cord, because it wants the crumb.*

- **Someone or something wants a thing.** It is seen in the first two seconds, and it leads the eye from scene to scene.
- **Each change has a cause in the picture.** The set leaves because it is pushed, pulled or crossed, not because the scene is over.
- **The message is the last consequence**, not a card after the story. The word lights up because the chain has reached it.
- **What was started comes back at the end**: the first object, the first gesture, changed by what has happened.

If a recipe has no place in that sentence, leave it out.

## Change the scene

Try these in order:

1. **An object or a character goes from one scene to the next**, and the set changes around it.
2. **The set itself moves.** It is a thing with a weight: it slides, falls, splits, turns.
3. **A cut on a movement.**
4. **A cover** closes and opens: once in a film, for a real change of chapter.

### The set moves

Stack the sets from the start, the next one behind. When the front one goes, the next is already there, still, lit, and nothing has to appear.

```html
<div id="world"><div class="set" id="yard"></div><div class="set" id="workshop"></div><div id="hero"></div></div>   <!-- the hero is outside the sets, in front -->
```
```js
const leap = 4.2
film.move('#workshop', { at: leap + 0.05, for: 0.6, ease: 'in', to: { y: 1300 } })                 // falls while the hero is in the air
film.move('#gate-left', { at: 2, for: 0.7, ease: 'both', to: { x: -1100 } }); film.move('#gate-right', { at: 2, for: 0.7, ease: 'both', to: { x: 1100 } })    // the front splits in two
```

- What falls or is pulled away speeds up (`in`). What is slid by hand starts and stops (`both`).
- Something sets it off on that very image: a push, a leap, a rope let go.
- The ground is at the same height in both sets where the character stands. Its place, size and speed do not change during the passage.
- Hide a set that has gone, with `show` or `visibility`: it would still be drawn.
- A curtain that has risen may stay as a frame around the last scene. A cover that leaves without a trace is only a transition.

### A cut on a movement

The eye forgives a change of picture when the movement goes through it. Three things must agree on both sides of the cut:

- **The direction.** What left to the right comes in going to the right. A camera that was coming closer still comes closer. To change direction, let the picture rest first, or cut on something that turns.
- **The speed.** An object that rushes out and one that drifts in are two films. Compare the pixels per second just before and just after, not the lengths.
- **The entrances of the new scene.** If the cut travels to the left and the title comes in to the right, they cancel each other. Let what enters follow the same way, or already be there.

`in` and `out` do not have the same slope at the cut, so equal distances and equal times do not give equal speeds. `in` finishes at 3 × distance ÷ time, and `out` begins at 4 × distance ÷ time: the entrance would start a third faster than the exit ended. Give the entrance a third more time, or a quarter less distance:

```js
const cut = 4, long = 0.6, far = 900
film.move('#before', { at: cut - long, for: long, ease: 'in', to: { x: -far } })
film.move('#after', { at: cut, for: long * 4 / 3, ease: 'out', from: { x: far } })       // same distance, same speed at the cut
```

With `linear` on both sides, distance ÷ time is enough. `both` stands still at its two ends: a cut there is a cut on a rest, whatever the length.

For a zoom, compare proportions and not pixels: from 1 to 1.2 in a second is as fast as from 2 to 2.4. Then look at five pictures around the cut, as in [Checking](checking.md#the-joins-between-scenes).

### Covers

A cover has three moments: it closes, the scene changes behind it, it opens. During the middle one, at least two pictures of the film are completely covered. Closing is a little slower than opening. It takes its shape and its colour from the subject: a shutter for a shop, a curtain for a show.

Put the cover in `#film`, after `#world`, so that the camera does not move it. `scene` with `show` changes what is behind.

```html
<div id="shutter" class="cover"><i></i><i></i><i></i><i></i><i></i><i></i></div>
```
```css
.cover { position: absolute; inset: 0; pointer-events: none; }
#shutter { display: grid; } #shutter i { background: #1d3b2f; margin-bottom: -1px; transform-origin: 50% 0; }
```

**Shutter.** Slats that close from top to bottom, then open by the other side. One helper does it for any group of pieces:

```js
// The pieces of `target` cover the picture at `at`, stay `hold`, then leave. Returns the moment when the scene may change.
const cover = (target, { at, close = 0.5, hold = 0.1, open = 0.4, gap = 0.04, axis = 'Y' }) => {
  const parts = [...document.querySelectorAll(target)], full = at + close + gap * (parts.length - 1), leave = full + hold
  film.each((t) => parts.forEach((p, i) => {
    const shut = film.part(t, at + i * gap, at + i * gap + close, 'both'), gone = film.part(t, leave + i * gap, leave + i * gap + open, 'both')
    p.style.transformOrigin = axis === 'Y' ? `50% ${gone ? 100 : 0}%` : `${gone ? 100 : 0}% 50%`
    p.style.transform = `scale${axis}(${gone ? 1 - gone : shut})`
  }))
  return full + hold / 2
}
const change = cover('#shutter i', { at: 2 })
film.scene('The shop is closed', 0, change, { show: '#closed' })
film.scene('The shop opens', change, 6, { show: '#open' })
```

**Curtain.** Two cloths, one from each side. The top runs on its rail, and the bottom follows late: `skewX` of about 4 degrees while it runs, then less than 1 the other way once it has stopped. The same function gives the position and the lateness, so they never separate.

```js
const curtain = (el, side, { at, until }) => film.each((t) => {      // side: -1 left, 1 right; each cloth is 60 % wide, 8 of them outside the picture
  const away = 1 - film.part(t, at, at + 0.8) + film.part(t, until, until + 0.7), swing = (from) => { const s = t - from; return s <= 0 || s > 1.6 ? 0 : Math.sin(s * 5) * Math.exp(-2.4 * s) * 7 }
  el.style.transform = `translateX(${side * away * 104}%) skewX(${side * (swing(at) - swing(until))}deg)`
})
```

Place the cloths at `left: -8%` and `right: -8%`, so that no light passes at the sides. Give them `transform-origin: 50% 0`, some folds with a repeated gradient, and 8 % more height than the picture: the bottom moves.

**Paint.** One very wide stroke crosses the picture in a zigzag and becomes the ground of the next scene. Nothing has to leave.

```html
<svg class="cover" viewBox="0 0 1920 1080"><path id="paint" d="M-200 120 2120 60 -200 420 2120 380 -200 760 2120 700 -200 1080 2120 1020" fill="none" stroke="#e9b44c" stroke-width="380" stroke-linejoin="round"/></svg>
```
```js
film.move('#paint', { at: 5, for: 1.1, ease: 'both', from: { draw: 0 } })     // the next scene has the background #e9b44c, and shows at 6.1 without the svg
```

**Scroll.** A sheet unrolls downwards. Its lower edge is a roll, which gets thinner as it gives its paper: from 90 px to 40. Cut the sheet with `clip-path: inset(0 0 calc(100% - var(--down)) 0)`, and place the roll at `var(--down)`.

Whatever the shape, look at the film picture by picture around the change. No corner of the former scene may show at the covered moment, and nothing may flash.

## One thing sets off another

Calculate the contact instead of guessing a delay: each moment comes from the one before. Then the chain stays right when you change a size. Keep all the moments in one object, `T`, and let the picture, the camera, the eyes of the character and the sound read them from it.

```js
// Standing pieces in #world, from left to right, each as tall as the one before or taller. Each falls until it touches the next, then leans on it and pushes it.
// room: the distance between the last piece and the thing that it will hit, if there is one.
const topple = (target, { at, for: long = 0.55, room }) => {
  const parts = [...document.querySelectorAll(target)], box = parts.map((p) => film.place(p)), rad = Math.PI / 180, last = parts.length - 1       // measured standing
  const against = (i, next) => {                                                // the angle at which piece i touches the one after it, which leans by `next`
    const w = box[i + 1].w, gap = box[i + 1].x - box[i].x - box[i].w
    return next + Math.asin(((gap + w) * Math.cos(next * rad) - w) / box[i].h) / rad
  }
  const fall = box.map((b) => long * Math.sqrt(b.h / box[0].h)), start = [at]    // what is taller falls more slowly
  for (let i = 0; i < last; i++) {
    if (box[i + 1].h < box[i].h - 1 || !(against(i, 0) > 0)) throw new Error(`topple: piece ${i + 2} is shorter, too far or too close`)
    start.push(start[i] + fall[i] * Math.cbrt(against(i, 0) / 90))               // 'in' is p³: the time of the contact comes from it
  }
  film.each((t) => {
    let next = null
    for (let i = last; i >= 0; i--) {                                           // from the last to the first: each depends on the one after it
      const end = start[i] + fall[i], s = t - end, bounce = s > 0 ? Math.abs(Math.sin(s * 14)) * Math.exp(-9 * s) * 6 : 0
      const free = 90 * film.part(t, start[i], end, 'in') - bounce
      next = next === null ? free : Math.min(free, against(i, next))
      parts[i].style.transformOrigin = '100% 100%'; parts[i].style.transform = `rotate(${next}deg)`
    }
  })
  const hit = room === undefined ? 90 : Math.asin(room / box[last].h) / rad
  if (!(hit > 0)) throw new Error('topple: the last piece is too short to reach what follows')
  return [...start.slice(1), start[last] + fall[last] * Math.cbrt(hit / 90)]     // the moments of the contacts, for the sound and the next link
}
const T = { push: 1 }; T.contacts = topple('.domino', { at: T.push }); T.lamp = T.contacts.at(-1)
T.contacts.forEach((t) => film.sound('tick', t))
```

The pieces are HTML elements. For SVG shapes, add `transform-box: fill-box`, or they turn around the corner of the drawing.

A chain is better with links of different kinds. The usual ones, with `p` from 0 to 1:

| Link | What gives the moment and the place |
| --- | --- |
| Ball on a slope of length `L` | It speeds up: distance `a·s²/2` after `s` seconds, end at `√(2L/a)`. It turns by `distance / radius`, in radians. Good start: `a` = 1000 px/s² |
| Falling weight | The same law, straight down, `a` = 2500. It is flattened by a tenth at the contact |
| Lever, scales, seesaw | One angle for both ends: one goes down by `arm × sin(angle)`, the other up by its own arm |
| Rope over a pulley | One value for both objects: what the weight goes down, the curtain goes up. Never two animations of the same length |
| Something held by a prop | Still until the prop has gone, then it falls: its start is the moment of the contact, plus 0.05 |

```js
const L = 420, a = 1000; T.hit = T.push + Math.sqrt(2 * L / a)
film.each((t) => { const s = Math.min(L, a * Math.max(0, t - T.push) ** 2 / 2); ball.style.transform = `rotate(12deg) translateX(${s}px) rotate(${s / 30}rad)` })     // 30: its radius. The slope leans by 12 degrees
```

- **Three to six links.** The first is understood, the next ones are enjoyed, the last does something useful: it presses the button, lights the sign, brings the title.
- **Each link gives a little more** than it received: larger, louder, or faster. Otherwise the chain dies out.
- **The camera arrives before the last contact**, not with it. If the last link travels, leave 0.3 s before it does, or follow it with a function: a camera that starts late loses it.
- The sounds come from the same moments as the picture. Never place them by ear beside it. Print them once, `console.table(T)`: a moment that is `NaN`, or earlier than the one before, shows at once.

## A character that lives

### It wants something

Breathing makes it alive; wanting makes it somebody. In each scene it notices, decides, acts, then reacts to what it has done. Keep a short stop between noticing and acting: that is where one sees it think. A look at the viewer just before a mischief is worth more than ten blinks.

Draw it once, as a function of a pose. A pose is a list of points: hips, shoulders, head, feet. Name five or six (`rest`, `watch`, `crouch`, `leap`, `land`, `surprise`), and go from one to the other in 0.15 to 0.4 s. The film becomes a list that can be read and corrected:

```js
const POSES = { rest: { head: [80, -40], hip: [-50, -46] }, watch: { head: [104, -150], hip: [-66, -96] } }                                          // the same names in each
const list = [[0, 'rest'], [1.2, 'watch', 0.3]]                                                                                                       // moment of arrival, pose, time to get there
const pose = (t) => list.slice(1).reduce((was, [at, name, long]) => { const p = film.part(t, at - long, at); return Object.fromEntries(Object.entries(was).map(([k, v]) => [k, v.map((n, i) => n + (POSES[name][k][i] - n) * p)])) }, POSES[list[0][1]])
```

The points are measured from the ground under the character, so the same pose serves everywhere: `x` moves the whole. To walk, keep the pose for the body and replace only its feet by [`foot`](#a-limb-that-reaches-feet-that-do-not-slide).

### What it holds

Most corrections in a film with a character are here.

- The object has one owner at a time: the shelf, the paw, the ground. It changes at one exact moment, written in `T`, when both are at the same place. Calculate its position from its owner, never beside it.
- The hand is where the object is held, not at its centre: a hammer by the end of its handle. Its angle follows the forearm.
- The arm goes behind the head or beside it, never across the eyes or the mouth. Look at the middle of each gesture, not only at its ends.
- Fingers pass in front of the object, the palm behind: two pieces, one on each side of it.

### Small clocks

Someone who does not move at all looks like a picture, and someone who moves all the time like a toy. Between the two, several small clocks that never meet:

| Part | Movement | When |
| --- | --- | --- |
| Chest | Grows by 1.5 % in height from the ground, and narrows by as much | Without a stop, one breath in about 3 s |
| Head | Follows the chest with a delay of 0.15 s, 2 px | The same clock, late |
| Eyes | Close in 0.06 s, open in 0.1 | At irregular moments, 2 to 5 s apart |
| Ears | Two quick turns of 8 degrees | Once or twice in the film, when something is heard |
| Tail | Turns on its root; the tip follows later than the base | In short runs, with rests |

```js
const breath = (t, late = 0) => Math.sin((t - late) * 2 * Math.PI / 3.1)
const pulse = (t, times, long) => times.reduce((v, a) => Math.max(v, t > a && t < a + long ? Math.sin((t - a) / long * Math.PI) : 0), 0)
film.each((t) => {
  body.style.transform = `scale(${1 - 0.015 * breath(t)}, ${1 + 0.015 * breath(t)})`                       // origin: the ground
  head.style.transform = `translateY(${-2 * breath(t, 0.15)}px)`
  for (const e of eyes) e.style.transform = `scaleY(${1 - 0.92 * pulse(t, [1.3, 3.9, 4.2, 7.6], 0.16)})`    // 3.9 and 4.2: people often blink twice
  ear.style.transform = `rotate(${8 * pulse(t, [2.6, 2.85], 0.2)}deg)`                                     // origin: its root
  tail.forEach((s, i) => { s.style.transform = `rotate(${9 * pulse(t, [5, 5.5, 6], 0.5) * Math.sin((t - i * 0.09) * 9)}deg)` })   // each segment inside the one before
})
```

- **The eyes go first.** They look at the thing 0.2 s before the head turns, and the head before the body. The viewer looks where the character looks: use it to show the subject.
- **Before a jump or a step**, it lowers by 6 to 8 % for 0.15 s. On landing, it gets lower and wider, then returns.
- **Turning its head** without a second drawing: everything on the face slides towards that side, and the nearer to the viewer, the further. For a feature at angle `f` on a head of radius `r`, turned by `a`: `x = r × sin(f + a)`, and its width is multiplied by `cos(f + a)`. Up to 35 degrees; the far ear goes behind the head.
- **For a loop**, the length must hold a whole number of breaths, and no blink across the join.
- Draw each part in its own `<g>`, continued under its neighbour: a joint must not open when it turns.

### A limb that reaches, feet that do not slide

Two segments, a shoulder and a target are enough to place an elbow, for a hand that follows an object or a leg that stays on the ground:

```js
// Returns the elbow and the hand. from: shoulder; to: target; a, b: lengths; bend: 1 or -1, the side of the elbow.
const limb = (from, to, a, b, bend = 1) => {
  const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.min(a + b - 0.1, Math.max(Math.abs(a - b) + 0.1, Math.hypot(dx, dy))), way = Math.atan2(dy, dx)
  const up = way - bend * Math.acos((a * a + d * d - b * b) / (2 * a * d))
  return [[from[0] + a * Math.cos(up), from[1] + a * Math.sin(up)], [from[0] + d * Math.cos(way), from[1] + d * Math.sin(way)]]
}
// Place of a foot under a body that has gone `x` px to the right. While it is down, it goes back exactly as fast as the body advances.
const foot = (x, off, stride = 160, lift = 30, down = 0.6) => {
  const f = (((x / stride + off) % 1) + 1) % 1, u = (f - down) / (1 - down), e = film.part(u, 0, 1)
  return f < down ? [stride * (down / 2 - f), 0] : [stride * down * (e - 0.5), -lift * Math.sin(Math.PI * u)]
}
```

Two legs: `off` 0 and 0.5. Four: 0, 0.5, 0.25, 0.75. The step comes from the distance `x`, never from the time: when the body slows down, the feet do too.

## What goes wrong

| You see | Cause and remedy |
| --- | --- |
| A thin line of the former scene between two slats | They touch at a fraction of a pixel. Make each one 1 px longer |
| The scene changes in plain sight | The change is at the start of the cover, not in its middle: use the moment returned by `cover` |
| A piece moves before it is touched, or passes through the next one | The delay or the angle was typed by hand. Calculate both from the gap, the width and the height |
| The character looks like a machine | Two clocks have the same length. Change one, and make the blinks irregular |
| A thick line is cut flat on one side | An SVG filter covers only a little more than the shape without its line. Give it a wider region: `<filter x="-30%" y="-30%" width="160%" height="160%">`. For a straight line, whose box has no height, use `filterUnits="userSpaceOnUse"` |
| A character drawn in SVG passes behind a text it should cover | HTML after the `<svg>` is in front of all of it. Put a second `<svg>` after the text, for what passes before |
| Good pieces, but no film | The recipes were chosen before the story. Go back to [the sentence with "because"](#one-story-first) |
