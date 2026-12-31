# Animation

> Read to add, tune, repair or remove movement.

## A reason

An animation shows where something comes from, where it goes, or that an action was received. It can also carry a brand's character, in a chosen place. If none of these reasons holds, leave it out.

The more often an action is used, the less it moves. A command run from the keyboard a hundred times a day responds at once.

## Starting values

Adjust them by eye, and use the project's own if they exist.

| Movement | Duration |
| --- | --- |
| Press, colour change | 100 to 150 ms |
| Menu, tooltip | 150 to 200 ms |
| Window, panel | 200 to 300 ms |
| Large move across the screen | 300 to 500 ms |

- An entrance slows down as it arrives (`ease-out`). Starting with `ease-in` feels late.
- The exit is a little shorter than the entrance.
- A short distance is enough: 4 to 12 px for a menu.
- An element that grows starts at about 0.95, not zero, and from the point of the click with `transform-origin`.

## Staying smooth

- `transform` and `opacity` generally avoid recalculating the page at every frame. `width`, `height`, `top` and `margin` often require it.
- Name the properties in `transition`, never `all`.
- `will-change` costs memory. Add it when you have measured a fault, then remove it.
- Group size readings before writes. Alternating them in a loop forces a calculation each time.
- Stop a `requestAnimationFrame` loop when it is off screen. Calculate from elapsed time, not from the number of frames: some screens show 120 per second.

Measure in the Performance tool with the processor slowed, not by feel on a fast machine.

## Allowing interruption

People change their minds halfway. A menu closed while opening starts again from its visible position.

- A CSS `transition` can turn around midway. An `animation` with `@keyframes` restarts from the beginning.
- Do not block clicks until the end.
- `transitionend` never arrives if the element is hidden or the transition cancelled. Do not make it the only way to finish an action.

## Entering and leaving

An element removed from the page disappears at once. Keep it for the length of its exit, then really remove it.

An element at `opacity: 0` still receives clicks and focus. Make it `inert` during the exit, then use `visibility: hidden` or remove it.

To open an unknown height, `grid-template-rows` from `0fr` to `1fr` works with a child set to `overflow: hidden` and `min-height: 0`. This recalculates the page: keep it for small blocks.

## With scrolling

- Link the position to the scroll without taking over the wheel.
- Check scrolling up as much as down, very fast scrolling, and arriving in the middle from a link.
- Write the steps as a function of the position. A one-time trigger leaves the page in the wrong state on the way back.
- The content stays readable if the animation never starts.

## Removing an animation

The movement is only part of it. Remove what was built around it as well, or the page keeps waiting for something that no longer comes:

- **The hidden start.** `opacity: 0`, an offset or a `clip-path` left in the CSS keeps the content invisible for good.
- **The end events.** With `animation: none` or a transition of 0 s, `animationend` and `transitionend` never arrive. What they did (remove the element, unlock the page, open the next step) must happen directly.
- **The matching timers.** A `setTimeout` of 300 ms that followed the exit is now an empty wait, during which a click may land on the old element.
- **The delayed focus.** Move the focus as soon as the element is there.
- The rest: `will-change`, `inert`, "is closing" classes and states, unused `@keyframes`, a library loaded only for this.

Search for the class, the keyframes and the duration, then try the action once with the mouse and once with the keyboard. The same faults appear when reduced motion simply cuts the animation.

## Reduced motion

With `prefers-reduced-motion: reduce`, keep the information and remove slides, zooms, parallax and loops. A short fade is often acceptable. Check that the final state still arrives when the animation is cut.

Automatic movement longer than five seconds needs a way to stop it.

## Try

Slowed down in the inspector, ten times in a row, interrupted halfway, reduced motion, leaving the tab and coming back.
