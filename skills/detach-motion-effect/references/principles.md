# Before a gesture, a scroll effect or a change of page

> Read when several things move together, or when a movement follows an input. Four questions, in this order. A single button does not need this page.

## 1. What is already true?

Write the feature with no movement at all. A click changes the state: selected, open, saved. Going back works, the keyboard works. Only then add the picture of that change. If the picture is removed, late or cut in the middle, nothing is lost. That is the whole difference between a show that accompanies and a show that blocks.

Some results have no picture, because nothing visible has changed: copied, saved, sent. Those need words, and the words name the thing: "Address copied". They come when the state changes, not on each click.

The same goes for what must be ready: decode the next picture (`await img.decode()`, with a time limit) and keep the views that alternate all day in the page, hidden. An animation that arrives on an empty frame has failed, however smooth it was.

## 2. Who holds the clock?

| Clock | The picture | Used for | It breaks when |
| --- | --- | --- | --- |
| **The hand** | Is calculated from the position, at every instant | Drag, pinch, stage tied to the scroll | A transition is left on the same property |
| **A decision** | Goes to the chosen state at its own pace | Click, tab, one scene per gesture | Former movements wait in a queue |
| **Nobody** | Repeats | A real wait, a listening microphone, one decoration | It continues off screen, or the join shows |

One element obeys one clock. Two clocks on one property is the usual cause of trembling.

For the first clock, look at what the hand really gives. Scrolling gives **one number**: something grows, straightens, advances. A pointer or a leaning phone gives **two**, from a centre: strongest far away, nothing at the middle. A drag adds a **speed**, and the end depends on it. A sound gives a **level**, which is not progress. Do not write "fade in on scroll" before having answered this.

For the second clock, a gesture is one wish even if it arrives as sixty events: move by one, ignore the rest until 150 ms of silence, obey a contrary gesture at once, answer at both ends with 10 to 15 px, and stop listening while the page scrolls by itself.

## 3. What remains the same thing?

An object that people recognise is one element before, during and after. Move it, or move its frame and put the new content in at once. Two copies that fade into each other give a ghost. With view transitions, that means hiding the former copy when only the size changes:

```css
::view-transition-old(card) { display: none; }
::view-transition-new(card) { animation: none; }
```

These pseudo-elements accept almost no selector after them: a `:not()` cancels the whole rule. Put a `data-` attribute on `<html>` and select from there. An SVG group already placed by its `transform` attribute loses its place under a CSS `transform`: animate a group around it.

Pictures that start scattered and gather keep their identity too, one element each. If they gather by themselves, decide at which moment the scroll takes over. On a phone, use fewer, or an ordinary list.

## 4. Can it stop anywhere, and turn back?

Freeze it in the middle: is this an acceptable picture? If it needs speed to look right, it is wrong. Then reverse: scroll up, let go of the drag, press Back at once. It returns from where it is, by the same way.

Something tilted ends straight, something enlarged can shrink into its place, something that turns stops when it has been chosen. People do not read or aim at a moving thing.

## In the code of a loop

- An event writes a number. One `requestAnimationFrame` reads all the measurements, then writes all the styles.
- When the value has arrived, the loop ends. A loop at rest is a battery cost.
- A measurement is true for an instant: fonts arrive, a fold opens above, the window changes. Measure at the start of each gesture, or with `ResizeObserver`.
- `IntersectionObserver` and `visibilitychange` stop what nobody sees, and it continues from the current state.

If the look of something changes with real use (wear, shine, rank), the same use always gives the same look, and never one that seems disabled.

## When the page tells a story

Choose where: a public page, one section, two at most. Hold the stage for 1 to 2 screens (80 to 120 % on a phone) and make the main thing change by at least 15 % in size or place, otherwise people wonder why the page is stuck. Titles may take part; text, buttons and fields stay at scale 1. The end leads to the next section by itself. Recipes: [With the page](scroll.md) and [One continuous shot](one-shot.md).
