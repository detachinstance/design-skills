# Repairs

> Read when an animation behaves badly. Find what you see, check the cause, correct it there.

| Seen | Usual cause | Repair |
| --- | --- | --- |
| It stutters | `width`, `height`, `top`, `margin` or a large blur recalculated on every image | `transform` and `opacity`; blur a smaller area, or not at all |
| It stutters at the start only | An image to decode, heavy work in the click | Prepare the image; let the first image draw before the work |
| It feels slow though it is short | Starts gently (`ease-in`, or a spring from rest) | A curve that starts fast; reduce before shortening further |
| It feels hard | Same curve in and out, or a sudden stop | `ease-out` on arrival, a shorter exit |
| It flashes when loading | Hidden by a script after the first display | Put the starting state in the CSS sent with the page |
| Text goes out and returns while scrolling | The observer hides what was already visible | Hide before the first display, or leave it alone |
| It replays when scrolling back | The observer triggers on each entry | Stop observing after the first, or calculate from the position |
| It jumps on the last image | The final state differs from the end of the animation | Same values at both ends; look for rounding and `position` changes |
| Stuck half open after quick clicks | A `setTimeout` finishes the previous action | One state variable; cancel the previous one; react to the end of the right transition |
| Vanishes instead of leaving, on some devices | A timer of the same length as the exit | `visibility 0s .14s`, `allow-discrete`, or `animation.finished` |
| The panel closes but blocks the page | It is transparent and still there | `visibility: hidden` or `inert`, then remove it |
| `transitionend` never arrives | Same value, hidden element, interrupted transition | `animation.finished`, or a state that does not depend on the event |
| Quick clicks restart from the edge | Keyframes, or `animate()` with a fixed start | A transition, or read the computed style first |
| Text squeezed or stretched | Different scales on the two axes | Animate the frame or a `clip-path`; keep the content at its size |
| Words wrap while a sidebar closes | Its real width, or a grid column, is animated | Keep the inner width, slide it under its edge, fade the names first |
| Rounded corners change shape | Scale applied to the frame | Animate `clip-path: inset(… round …)`, or correct the radius |
| White edge while growing | The background does not reach that far; a frame or an `iframe` changes its real size | Extend it, or clip instead of resizing |
| The preview opens empty | The address of the `iframe` is given after the opening | Give it on the click |
| A blank moment between two pictures | The new one waits for the old one to go | Move both together |
| Cards cross each other when filtering | Leaving cards still in the flow, or old height fixed before measuring | `position: absolute` written on the copies, measure first, `align-content: start` |
| The strip jumps at each turn | Shift of `-50%` that forgets half a gap | Put the gap inside each half, or `calc(-50% - gap / 2)` |
| The strip stays paused after "Play" | `:focus-within` pauses it and the button is inside | Leave the button outside the zone |
| The strip jumps when paused | CSS `paused` and `playbackRate` used together | Only one of them drives |
| Blurred text during movement | The browser enlarges a small image of the text | Draw at the final size and reduce it at the start |
| A fixed element moves with the page | A parent has `transform` or `filter` | Take the element out of that parent |
| Hover flickers | The element moves away from the pointer | Detect hover on a still parent, move the child |
| It continues in the background | The loop is never stopped | Stop on leaving the screen and when the tab is hidden |
| It ignores reduced motion | Written in JavaScript | Read `matchMedia('(prefers-reduced-motion: reduce)')` there too, and listen for changes |
| With reduced motion everything jumps | `* { animation-duration: 0.01ms !important }` | Remove displacements one by one, keep fades of 120 to 180 ms |
| With reduced motion a text never appears, a figure stays at 0 | `animation: none` on something whose starting state is hidden and whose end exists only in the keyframes | Write the final state in the ordinary rule, and the hidden one in `from` |
| Still counted as moving with reduced motion | `scale: 1` written to cancel `scale: .97` | `scale: none` |

A repair is finished when the original steps no longer cause the fault, and quick repeated clicks do not cause another.
