# The kit

> Read before using `assets/motion.js`. Most pages need CSS only.

Three files without dependencies: [`motion.js`](../assets/motion.js), [`explore.js`](../assets/explore.js) for zoom and boards, [`ripples.js`](../assets/ripples.js) for rings on water (WebGL). Do not paste the whole kit into an ordinary page, and do not turn a plain script into a module for it. Take the function you need with what it calls: `go`, `calm`, `feels` and `springCurve` are the base of the others.

It keeps three promises. A new movement starts from what is on the screen. Once finished, nothing stays attached to the element. In calm mode, only opacity still changes.

## Which one

| You have… | Take | Notes |
| --- | --- | --- |
| a value to change once | `go(el, { translate: '0 0' }, { from, feel, duration, delay })` | `from` counts only when nothing is running. Resolves to `false` if interrupted: then do nothing more |
| something to show or hide | `show(el, { from, origin })`, `hide(el, { to, focus, remove })` | `hide` makes it unreachable at once and hides it only if nobody reopened it. `focus`: where the focus goes if it was inside. `remove: true` takes it out, and its neighbours close the gap |
| a group to show | `cascade(items, { step: 45, limit: 320 })` | Closer together when there are many |
| an element in a new place | `const was = place(el)`, change, `travel(el, was)` | One scale for both axes, surplus cut. `was` may be another element |
| a list that changes | `rearrange(list, () => { … })` | Direct children only; positions, not sizes |
| a surface that opens from a button | `unfold(el, button, { back })` | `el` already has its final size. `back: true` closes |
| a number | `tally(el, 1640, { from, format })` | Starts from the figure on screen. The accessible name is final at once |
| a held stage | `const stop = follow(section, (p) => { … }, { lag: 90, still: 1 })` | `lag: 0` for something that must stick to the page. `still`: the state shown in calm mode |
| something to drag | `grab(el, { axis, min, max, stops, handle, onMove, onRelease, onRest })` | Returns `{ at, to(n), stop() }`. `onRelease` may return another destination |
| a photo or a board | `explore(view, plane, { low, high, near, slack })` | Returns `{ to(scale, { centre }), home(), stop() }` |
| a button for Enter too | `pressable(el, .97)` | Returns the function that undoes it |
| your own spring | `springCurve({ period: .4, bounce: .1, speed })` | `speed`: whole distances per second, for a movement already launched |

For `draw(p)`: `part(p, a, b)` gives 0 to 1 between two moments, `soft` rounds its ends, `mix` and `mixBox` go from one value or rectangle to another, `clamp` limits, `stretch` resists.

## Four things to know

- **`feel`** is a name (`tick`, `settle`, `stage`, `lively`, `arrive`, `leave`) or an object `{ easing, duration }`.
- **After `await`**, check the answer: `if (await hide(panel)) video.pause()`. A `false` means that something else has taken over.
- **`hidden` is weak:** a `display: grid` or `flex` in your CSS wins over it. Write `[hidden] { display: none !important }` once.
- **A component that disappears** calls `stop()` of what it has started. In React, return it from the effect.

`node scripts/kit-test.mjs --playwright <folder>` tests every function in Chrome.
