# Layout and screens

> Read to copy a design exactly, to adapt a page to another screen, or when touch, dialogs or keyboards are involved.

## Copy exactly

Begin with the size of the screen shown, how much of the page is visible, and what stays fixed. Pixels in the file are not pixels on the page: a double-density image is divided by two. If you cannot know, write your assumption.

Set the large relations first: column widths, alignment lines, colours, ratio between text sizes. Borders, shadows and details come after. `image.mjs measure` reads colours and proportions ([Tools](tools.md)). Do not add your own taste.

A drawing of a long page, above all a generated one, squeezes the space between sections and contains text that means nothing. Keep the proportions across the page, but give sections their real vertical space, about `clamp(88px, 9vw, 136px)` above and below. Take away the window drawn around the screen. Replace false letters with real text at the same level of importance.

After each round, look at your page beside the model. `shoot.mjs --against` shows which area differs most. Its percentages point to a place. They are not a mark, and shifted text alone gives a high value. Then complete what the image does not show: the small screen and the states.

## Which screens to check

What the product supports decides. One device named by the user: check that one. Otherwise go through the main task on the main screen, then look at the important state on the other. Do the whole journey twice only if both must complete it.

Then add **one** difficult case, the one most likely to break reading or the main action: the longest content, nothing at all, an error and its recovery, or a state this change touches. Not every language times every page times every state. Correct on the screen where the fault appeared, and check it there again. More images do not replace a correction.

Go further only for what the page really contains, and stop once it passes:

- **Fingers.** Draw, drag or swipe once. The surface is not empty, the mark follows the finger, and the page can still scroll. In an app, go two screens forward and back: right place, right state.
- **The keyboard of a phone.** Focus a field at the bottom of a dialog. Field, close button and main action remain visible, and safe areas are respected.
- **Panels and columns.** Scroll the page, then the panel: no double bar, nothing stuck. When columns stack, their order still makes sense.
- **An unusual size.** Imposed dimensions, rotation, zoom or enlarged text, only if the user or the product is concerned.

## Small screens

Redesign the order, do not only stack.

- The main action is within reach of the thumb. Targets of 44 px, never less than 24.
- Fields at 16 px or more, or iOS enlarges the page when they are touched.
- Tables scroll in their own frame, or become lists.
- A bottom bar holds five entries at most.
- Large pictures are cropped again on their subject, not reduced until nobody can read them.
- Use `dvh` for full-height screens, and `env(safe-area-inset-bottom)` for what is fixed at the bottom.
- Nothing depends on hover.

For overlaps, covered controls, longer text and text at 200 %, the `detach-frontend` skill has a fuller automatic check, if it is installed.
