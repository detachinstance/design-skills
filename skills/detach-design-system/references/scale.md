# The scale

> Read when you explain a line of the score, or when a figure looks wrong.

## The lines

| Theme | Line | Points | Counted by | One item is |
| --- | --- | --- | --- | --- |
| Values | `colours` | 10 | script | a colour written in a rule, by name or by hand |
| | `text` | 6 | script | a text size or a font |
| | `spacing` | 6 | script | a margin, a padding or a gap |
| | `shapes` | 3 | script | a corner or a shadow |
| | `names` | 5 | script | a declared name, or a name used and never declared |
| Components | `components` | 15 | agent | a component |
| Accessibility | `contrast` | 7 | script | a text and its background, in one appearance |
| | `focus` | 3 | script | a rule that draws or removes the focus outline |
| | `behaviour` | 10 | agent | a component people act on |
| Documentation | `described` | 6 | script | a component file |
| | `pages` | 5 | agent | a page or an entry of the documentation |
| Modes and brands | `modes` | 6 | script | a colour, in one other appearance |
| | `purpose` | 4 | agent | a group of names |
| Coding agents | `guide` | 4 | script | one of three facts an agent must find |
| | `lookup` | 4 | agent | a small task given to an agent |
| Checks | `pull` | 6 | script | a check exists; it runs on pull requests |

The weights are a choice, not a law. Values and accessibility weigh most because everybody meets their faults on every screen. If the user's priorities differ, change the order of the repairs, not the scale: a score with a private scale cannot be compared with the previous one.

## The arithmetic

What a line loses is its points multiplied by the share of faulty items. Four pale pairs out of ten cost four tenths of 7 points, so 2.8.

A line with nothing to examine leaves the calculation, and the rest is brought back to 100. With 50 points examined and 10 lost, the score is 80, and the report says "on the 50 points examined". A site with one appearance loses nothing for having no dark mode, and gains nothing either.

Several remarks on one component count as one faulty component.

The same files always give the same score for the script's part. The agent's part may move from one review to the next. To compare two dates, compare the lines, with the same exclusions.

## What counts as a fault

- **Same value as a name**: `#1d4ed8` while `--action` holds it.
- **Almost the same**: at most 0.02 apart in OKLab, the just noticeable difference used by [CSS Color 4](https://www.w3.org/TR/css-color-4/). For a size, 1 px or less, from 8 px up.
- **Repeated without a name**: three times or more.
- **Unreadable**: under 4.5, or 3 for large text (24 px, or 18.66 px in bold), following [WCAG 2.2, 1.4.3](https://www.w3.org/TR/WCAG22/#contrast-minimum). Disabled elements are exempt.
- **Focus removed** and nothing drawn instead ([2.4.7](https://www.w3.org/TR/WCAG22/#focus-visible)).
- **Forgotten in an appearance**: a name for a text, a background or a border that keeps its value while others change.
- **Undefined or unused name**: `var(--x)` with no fallback and no declaration anywhere, or a name nothing uses. If the package is published, an unused name is only worth a look.
- **Broken token**: a reference to a token nobody declares, or a value that contradicts the CSS variable of the same name. Files follow the [Design Tokens format](https://www.designtokens.org/tr/2025.10/format/) (`$value`, `$type`, `{group.name}`). Older files with `value` are read too.

A value used once or twice is not a fault. Neither are white and black without a name, or sizes of 1 or 2 px. Doubtful cases are listed under "Worth a look" and cost nothing.

## What the script cannot read

- Values computed by a program: `color-mix()`, `calc()`, Sass functions, maps and loops, `cx()` and other class builders.
- Tailwind names declared in `tailwind.config`. Those of `@theme` are read, and values in brackets such as `p-[13px]`.
- Less, native mobile code, and pages produced by a server, apart from the names of variables they mention.
- Colours in drawings and in e-mails: left out on purpose.
- Pairs of text and background set by two different rules, which is the most common case. Good marks on `contrast` cover only the declared pairs. The others need a look at the real page.

When a line rests on fewer than about ten items, say so: one fault more or less moves it a lot. With five components, an option that does nothing costs 3 points, more than a dialog that no keyboard can close. The order of the repairs corrects this, not the scale.

## Leaving a line out

If the user decides that a line does not concern the project, for instance named spaces on a three-page site, use `--skip spacing`. The line becomes "not examined, left out on request". Say it next to the score.
