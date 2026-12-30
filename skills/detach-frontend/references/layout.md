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

320 px wide, a common phone size, a large screen, text at 200%, the longest content.
