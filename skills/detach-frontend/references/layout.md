# Layout

> Read when something overflows, overlaps, gets cut or resizes badly.

## Find what sticks out

A horizontal scrollbar at the bottom of a page often comes from a single element. Look for it in the console:

```js
const width = document.documentElement.clientWidth
;[...document.querySelectorAll('body *')].filter((e) => {
  const r = e.getBoundingClientRect()
  return r.width > 0 && (r.right > width + 1 || r.left < -1)
})
```

The list also contains elements placed off screen on purpose. Fix the first parent that is wrong, not every child.

## Common causes

- **A `flex` or `grid` child refuses to shrink.** Its minimum width is that of its content. Give it `min-width: 0`, or write the column as `minmax(0, 1fr)`.
- **A very long word**: a web address, an email, a reference. Use `overflow-wrap: anywhere` on that text.
- **`100vw`** includes the scrollbar on some systems. `100%` is almost always enough.
- **`100vh`** is too tall on phones while the browser bar is visible. See `100dvh` or `100svh`.
- **A fixed height** around text. Prefer `min-height` and padding.
- **An image with no limit.** Check the project's reset too: a rule like `max-width: 100%` on `canvas` can squash a drawing that was meant to be larger.

## Follow the content

Choose where the layout changes by narrowing the window until it looks wrong. A device name is not a reason.

A component used in a page and in a narrow column depends on the space it is given. Container queries (`@container`) describe that case better than the screen width.

Plan for the two-word title and the fifteen-word one, a card with no image, a list of one item.

## Layers

A `z-index` is compared inside one stacking context. `transform`, `filter`, `opacity` below 1 or `isolation: isolate` create a new one. An element at 9999 can therefore stay under a neighbour at 2.

Go up through the parents to find that context before raising a number. A parent with `transform` also changes what a `position: fixed` child is placed against.

A bar stuck to the top must not cover the target of an internal link: set `scroll-margin-top`.

## Stay consistent

Reuse the project's variables and components before writing a value. If a value is missing, take it from the design, not at random.

When a spacing fix needs yet another exception, find where the space comes from: a parent's margin and a child's margin often add up.

## Try

320 px wide, a common phone size, a large screen, text at 200%, the longest content. The check covers these when you ask:

```sh
node <skill folder>/scripts/check.mjs http://localhost:3000/page --edges --spacing --large-text --long-text
```

**320 px** is a 1280 px window zoomed to 400%, not only a small phone. Text must fit there without sliding sideways ([WCAG 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)). Tables, maps and diagrams may scroll in their own box.

**`--edges`** reads the `min-width` and `max-width` of the page's media queries and opens the last width before each change and the first one after. Faults hide there: two rules that both apply, or neither. It tries six changes, the most used first, and names those it skipped: give them with `--sizes`. It does not read container queries.

It adds a phone on its side (812 × 375) and a short zoomed window (320 × 256). Look at those screenshots: a fixed header and a fixed bar can leave two lines to read, and the check does not measure that.

**`--spacing`** gives text the spacing some people set in order to read: lines at 1.5 times the text size, 2 after a paragraph, 0.12 between letters, 0.16 between words. The page does not have to look like this, but nothing may be cut or covered ([WCAG 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)). The usual cause is a fixed height or a line that cannot wrap.

## Read the alignment notes

The check measures these and never counts them as problems, because each can be a choice. Look at the screenshot, then correct or leave.

| Note | What it measured | Leave it when |
| --- | --- | --- |
| Almost aligned | Two left edges, one above the other, 1 to 4 px apart | A drawing was shifted to look right |
| Uneven gaps | One gap a little different among like items. A much larger one is taken for a new group | The items differ on purpose |
| Nested corners | A corner that does not follow the one around it. Inner radius = outer radius − distance between the edges | The inner shape has its own character |
| Groups too close | Less space between two groups than inside them, so the eye joins the wrong things | A line or colour already separates them |
| Weight missing from the font | A weight that no `@font-face` declares. From 600, the browser thickens a lighter one | Never for long: load the weight, or ask for one you have |

It compares neighbours, not opposite ends of the page. For weights it trusts the declaration: a file that does not contain what its `@font-face` announces goes unseen.
