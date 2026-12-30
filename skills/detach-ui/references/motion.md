# Motion

> Read when an interface needs feedback, a transition or a first appearance, or when a movement feels wrong.

For the code of precise transitions, the `detach-motion-effect` skill goes further, if installed.

## The minimum

An interface where nothing moves looks like a picture of itself. A new interface, or a journey you change, has at least three movements. When somebody **arrives**, the lead appears, then the rest in reading order, once and not at each redraw. When they **act**, the main control answers under the finger and then gives a result: a tick is drawn, a number reaches its new value. When something **changes place or state**, they see where it comes from and where it goes.

Beyond that, a movement must answer, guide, connect or carry the brand. Fades on scroll, objects following the pointer and endless loops are the first to disturb.

Take the simplest means that does the job. CSS transitions handle press, focus and opening. View Transitions or a shared element handle a change of view. Dragging and groups of elements deserve the motion library already in the project. Film, 3D and shaders are for special pictures ([Media](media.md)), never for a control or for live data. When progress follows the scroll, see [Scroll stories](scroll-story.md).

## Time and feel, by size

Two rules replace a long list of settings. **The larger the thing, the longer and the calmer.** **The more often it is seen, the shorter.** Start here, then correct by eye:

| What moves | Time | Bounce | It should feel like |
| --- | --- | --- | --- |
| A tick, a badge, a counter | about 220 ms | .4 to .5 | a stamp on paper |
| A button, a switch | press 90 ms, release 200 ms | .2 | a light switch |
| A menu, a bubble | about 200 ms, opening from what called it | .1 | a lid |
| A panel, a drawer | 280 ms, plus 40 ms for each extra 200 px | 0 to .05 | a heavy drawer on good runners |
| A page, the main image | about 450 ms | 0 | a curtain |

Bounce goes from 0, no overshoot, to 1, never stops. Motion libraries that accept a duration and a bounce take these two figures as they are. For the others, with a mass of 1 and the time `T` in seconds: stiffness = (2π / T)², damping = 4π × (1 − bounce) / T.

A pressed button shrinks by one or two pixels on each side, whatever its size: a fixed scale is invisible on a small button and heavy on a wide one. Things that arrive together leave a small gap between them, and the whole group is there in under two thirds of a second. Games follow [Playful pages](play.md) instead.

Then let the material of the direction speak. Metal clicks, stone drops, cloth lags behind, smoke has no edge. Something seen forty times a day loses its character and keeps its speed. A direction made of noise and collage may cut without any transition at all. What is wrong is the default curve nobody chose.

In CSS, a spring can be written with `linear()`: compute the position over time, keep enough points for a smooth line, and stop when the rest can no longer be seen. The script of `detach-motion-effect` does it, if installed. Give a `cubic-bezier` before it for older browsers. On hover, a flat surface changes tint, it does not suddenly get a shadow. A raised one lifts by 2 to 4 px. Twenty is too much.

## One gesture, followed to the end

Take "remove from the list", and ask what each piece does:

- **The hand.** The movement leaves from what was pressed: the row folds towards its bin. An added product flies to the basket, whose number jumps.
- **The followers.** The next rows close the gap 40 to 80 ms later, less far, in the same direction. Everything at once reads as a flash.
- **The three fates.** What leaves fades out, what arrives fades in, what stays slides. One fade for the whole list makes it flicker. Leaving takes 60 to 70 % of the time of arriving, and accelerates. Arriving slows down.
- **The way back.** Undo is the same path in reverse. Closing is opening in reverse. If next comes from the right, previous comes from the left, and a side panel uses its own side. On the last item, a push of 10 to 15 px and back says "no further".
- **The trace.** Copying, saving in the background and sending leave nothing on screen, so a short message gives the result itself: "Copied: 12 rue des Tanneurs", not "Success". A small jump may confirm the first time, not every repetition.

The same questions apply to opening an item. It grows into the next view and shrinks back on return, to the same scroll position. If its place is off screen, bring it into view first. Load the destination before starting, or the movement ends on a white rectangle, and keep views that alternate in the page.

Shapes can be handed on: the button becomes the panel, the magnifier becomes the search field. A selection is one marker that slides and changes width, placed without movement at first display, on resize and when fonts arrive. If only the shape of something changes, deform its frame and show the new content at once, since a crossfade between two scales gives a double image.

A clever movement tells something about this product: which of its things does something no other would do, because of which gesture? If you find none, do the basic ones very well. Two on a page at most.

## From page to page

The safest way is a colour or shape that crosses the screen while the pages are swapped behind it. It suits most sites. Letting old and new overlap is more fluid, but both pages live at the same time and their layers must be managed. Sharing one object between the pages is the most beautiful and the most fragile: a double click, a return or a resize can break it, so plan a way out that shows the final state.

A loading screen may tell something once, on a heavy first visit. Moving inside the site never makes people wait for the show.

## Without disturbing

Somebody who asked for less movement (`prefers-reduced-motion`) finds everything in place at once, with nothing missing. For everybody, information never waits for a film, a sound or the end of an animation, and the data changes before the picture does.

People act faster than animations. A movement must therefore continue from where it is when it is interrupted. CSS transitions do that. Keyframes restart, so keep them for single appearances.

Machines are slower than yours. Stop what is off screen or finished, do not alternate reading and writing the layout in a loop, and animate `transform` and `opacity`, named one by one and never with `all`. A tiny marker may change its width.

If the project already has a rhythm, keep it.

## Check it

At normal speed: do it, undo it, press several times quickly. No double image, no jump, nothing from an odd place, nothing stuck halfway. Then with reduced motion. `shoot.mjs --frames 8` shows the stages ([Tools](tools.md)). Only your own hand shows the feel. Speak of frames per second only if you measured them.

Three traps on the web:

- An SVG node placed with a `transform` attribute loses its position when CSS animates `transform`. Animate a group around it, or use `translate` and `scale`.
- In a View Transition, each `view-transition-name` is unique at any moment, and what is not loaded is captured white.
- Its pseudo-elements accept few pseudo-classes, and an invalid one cancels the whole rule. Set an attribute on the root element to change the rules by situation.
