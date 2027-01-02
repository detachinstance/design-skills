# Checking on screen

> Read before saying a visible result is right. Each point comes from a check that passed on a screen that was broken.

## Four questions

1. **Is it in the right place?** Check a position or a state, not only "it moved". A light can move and still circle the wrong element.
2. **Did I use it like a person?** `.click()` reaches a button that is tiny, covered or stuck to the edge. Send a real pointer to realistic coordinates, and try the keyboard if the control allows it.
3. **Did I look?** Open the screenshot. Correct measurements can describe an element out of view or invisible text.
4. **Is this the code I just wrote?** A cached stylesheet makes you approve the old version. Reload without the cache and check a value you changed.

## Misleading measurements

- A pointer left on the element gives the hover value. Move it away, or read the CSS rule.
- A `clamp()` can stay stuck at one end. Read the computed value at a size in between.
- An unknown CSS variable gives no warning. Read the resulting value.
- When an element does not come to the front, use `document.elementFromPoint()` and go up through the stacking contexts.
- A browser without a window can draw `clip-path`, `mask`, `backdrop-filter` or blend modes badly. If in doubt, make a minimal example and look in a real window before rewriting.
- A screenshot taken too early shows the middle of an animation. Wait for a known state.

## The automatic check

`scripts/check.mjs` measures what can be measured. `--help` lists its options.

- It opens the page without signing in or clicking. A window or a hidden step needs another method.
- It blocks requests other than `GET`, so nothing is sent to the real service. A page that reads its data with `POST` will look incomplete. Only add `--allow-writes` with a test server.
- It may report an intended effect, such as a title cut by the edge. Check it, then skip it with `--ignore`.
- It looks at the page once loaded. What moves on the way there is measured by `scripts/jumps.mjs`, see [A page that jumps](jumps.md).
- Its notes on alignment, spacing, corners and font weights are measurements, not faults. [Layout](layout.md) says how to read them, and explains `--edges` and `--spacing`.
- `--access` measures the contrast of texts (WCAG 1.4.3), and finds images without a description and clicks a keyboard cannot make. A text on a picture is only counted: judge it by eye. An automatic check finds only part of accessibility faults.
- `--dark` opens the page as someone who prefers dark. It does not press a switch inside the page.
- "Nothing broken" means nothing among the points checked.

## Comparing with a reference

If there is a design, a video or an approved screenshot, compare with it after each fix, even when the calculation looks right.

If the user repeats that it "doesn't match", stop guessing. Measure the reference, or ask which difference they see.

## Choosing the cases

Use the real content, the states you changed and the sizes concerned. In general: a large screen, a phone, the longest text. Add empty, error, retry or zoom depending on the task, without crossing everything.

## Finishing cleanly

Close the browsers and servers you started, and delete their temporary profiles. Leave the user's own.

If you cannot display the result, write: "Appearance not checked on screen." Something deduced from the code is not an observation.
