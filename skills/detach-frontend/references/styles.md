# Styles

> Read to turn a design into code, change colours, sizes or text, or understand a CSS rule that does not apply.

## Read before writing

Find how the project handles styles: CSS variables, utility classes, modules, a library. Follow it, even if you prefer another way. Note the values that already have a name: colours, spacing, radii, sizes, durations.

A value written by hand is not always a mistake. It becomes one when a name already exists, or when it appears for the second time.

## Naming

Name by use: `--text-quiet`, `--surface-alert`. A name like `--grey-3` makes people guess, and becomes wrong in a dark theme.

Two levels are often enough: raw values, then the roles that use them. A component only knows the roles.

## A rule that has no effect

Open the inspector and see what wins, in this order:

1. is the rule loaded, and does the selector match the element?
2. does the property mean anything here? `width` does nothing on an `inline` element, and `align-items` nothing outside `flex` or `grid`;
3. does another `@layer` come first? A rule outside any layer beats every layered one;
4. a more specific selector, or an inline style;
5. at equal specificity, the order of the rules.

An unknown variable makes the declaration invalid with no message. `color: var(--titel)` then falls back to the inherited colour. Read the computed value.

Fix the conflict instead of going one step higher. `:where()` lets you write a base that is easy to override.

## Following a design

- Note the details before coding: font, weight, line height, spacing, alignment, states shown.
- Look for what it does not show: long text, error, empty, phone, focus. Propose the logical extension and mention that choice.
- A size set by the design tool is not an instruction. A button measured at 143 px probably has padding and text, not a width.
- Compare at the same size, with the same content, one over the other if you can.

When the design and the project's system disagree, ask which to follow if the difference is visible.

## Text

- Give `line-height` a number without a unit: it follows each child's own size.
- Tighten the line height of large titles, not of paragraphs.
- Limit line length to roughly 60 to 75 characters.
- Balance a title with `text-wrap: balance`. Check the result when its line breaks change.
- Shorten with `text-overflow: ellipsis` only if the full text stays reachable, and if the beginnings are enough to tell rows apart.
- Ask for a weight the font contains. Otherwise the browser imitates it and the text looks smudged.
- Use `font-variant-numeric: tabular-nums` for numbers in columns or numbers that change.

## Colours

- Contrast of at least 4.5 to 1 for body text, 3 to 1 for a large title or the edge of a field.
- Measure it on the real background, including on hover and over an image.
- Do not rely on colour alone: add a word, an icon or a line.
- In a dark theme, review shadows, images and borders. Set `color-scheme` so fields and scrollbars follow.

## Nothing should jump

A control keeps its size from one state to the next:

- reserve the border from the start, transparent if needed;
- avoid turning text bold on hover or selection: the width changes;
- keep the button's width when "Send" becomes "Sending…".

## Spacing

Prefer `gap` on the parent. Margins that add up or collapse make spacing hard to predict.

Keep related things close: the space between a title and its text stays smaller than the space separating it from the previous section.
