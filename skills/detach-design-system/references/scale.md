# The scale

> Read when you explain a line of the score, or when a figure looks wrong.

## The lines

| Theme | Line | Points | Counted by | One item is |
| --- | --- | --- | --- | --- |
| Values | `colours` | 8 | script | a colour written in a rule, by name or by hand |
| | `text` | 5 | script | a text size or a font |
| | `spacing` | 5 | script | a margin, a padding or a gap |
| | `shapes` | 3 | script | a corner or a shadow |
| | `names` | 5 | script | a declared name, or a name used and never declared |
| Components | `components` | 12 | agent | a component |
| Accessibility | `contrast` | 7 | script | a text and its background, in one appearance |
| | `focus` | 3 | script | a rule that draws or removes the focus outline |
| | `behaviour` | 10 | agent | a component people act on |
| Documentation | `described` | 6 | script | a component file |
| | `pages` | 5 | agent | a page or an entry of the documentation |
| Modes and brands | `modes` | 6 | script | a colour, in one other appearance |
| | `purpose` | 4 | agent | a group of names |
| Coding agents | `guide` | 3 | script | one of three facts an agent must find |
| | `options` | 3 | script | an option of a component |
| | `usage` | 3 | script | an option written in an example or a page, or a component imported |
| | `lookup` | 6 | agent | one of the eight questions |
| Checks | `pull` | 6 | script | a check exists; it runs on pull requests |

The weights are a choice, not a law. Values and accessibility weigh most because everybody meets their faults on every screen. If the user's priorities differ, change the order of the repairs, not the scale: a score with a private scale cannot be compared with the previous one.

## The arithmetic

What a line loses is its points multiplied by the share of faulty items. Four pale pairs out of ten cost four tenths of 7 points, so 2.8.

A line with nothing to examine leaves the calculation, and the rest is brought back to 100. With 50 points examined and 10 lost, the score is 80, and the report says "on the 50 points examined". A site with one appearance loses nothing for having no dark mode, and gains nothing either.

Several remarks on one component count as one faulty component.

The same files always give the same score for the script's part. The agent's part may move from one review to the next. To compare two dates, compare the lines, with the same exclusions and the same version of this skill. Version 0.2 gave more points to coding agents, version 0.3 reads more languages, and version 0.4 no longer takes points for a surface that stays dark with its text, so scores from two versions do not compare: to have both, run the present version on the old commit.

## What counts as a fault

- **Same value as a name**: `#1d4ed8` while `--action` holds it.
- **Almost the same**: at most 0.02 apart in OKLab, the just noticeable difference used by [CSS Color 4](https://www.w3.org/TR/css-color-4/). For a size, 1 px or less, from 8 px up.
- **Repeated without a name**: three times or more.
- **Unreadable**: under 4.5, or 3 for large text (24 px, or 18.66 px in bold), following [WCAG 2.2, 1.4.3](https://www.w3.org/TR/WCAG22/#contrast-minimum). Disabled elements are exempt.
- **Focus removed** and nothing drawn instead ([2.4.7](https://www.w3.org/TR/WCAG22/#focus-visible)).
- **Forgotten in an appearance**: a name for a text, a background or a border that keeps its value while others change. If a text and its background are declared together, both stay, and can be read together, they are only worth a look.
- **Undefined or unused name**: `var(--x)` with no fallback and no declaration anywhere, or a name nothing uses. If the package is published, an unused name is only worth a look.
- **Silent option**: an option with neither a `/** comment */` above it, nor its name in the documentation of its component. Those everybody knows, such as `children`, `className` or `onClick`, are left out.
- **Unknown option, value or component**: an example or a page uses what the component does not declare. A component that accepts more than it lists is not judged, and neither is an example presented as a mistake.
- **Broken token**: a reference to a token nobody declares, or a value that contradicts the CSS variable of the same name. Files follow the [Design Tokens format](https://www.designtokens.org/tr/2025.10/format/) (`$value`, `$type`, `{group.name}`). Older files with `value` are read too.

A value used once or twice is not a fault. Neither are white and black without a name, or sizes of 1 or 2 px. Doubtful cases are listed under "Worth a look" and cost nothing.

## What the script reads

| Files | Names and values | Components and options |
| --- | --- | --- |
| CSS, Sass (`.scss`), Less, tokens in JSON | yes | |
| HTML, and PHP, Blade, ERB, Twig, Liquid, Nunjucks, Handlebars, EJS, Jinja, Razor, JSP, HEEx templates | uses only, without the code of the template | |
| React in TypeScript | uses, and Tailwind classes | yes, with the check of each use |
| Vue, Svelte, Astro | styles and uses | yes, with the check of each use |
| Angular, Lit | styles and uses | yes, without the check of uses |
| `tailwind.config`, and `@theme` | colours and sizes written in the file | |
| React Native | the theme object and the styles | as React |
| Swift and SwiftUI, with Xcode colours | yes, with light and dark | yes, without the check of uses |
| Kotlin and Compose, with Android resources | yes, with light and dark | yes, without the check of uses |
| Flutter | yes, with light and dark | yes, without the check of uses |

The points are the same everywhere. When a project holds several platforms, a value is compared only with the names of its own platform. A name that exists on two platforms with two values is listed under "Worth a look".

## What the script cannot read

- Values computed by a program: `color-mix()`, `calc()`, Sass and Less functions, maps and loops, `cx()` and other class builders.
- What a Tailwind configuration imports or computes.
- Options whose type is imported, generic or calculated. A note gives the names of these components: `options` and `usage` do not speak about them.
- `.sass` with indentation, Stylus and XAML: a note says how many files were left out. Java, storyboards and `.xib` files are searched only for the names they mention.
- On mobile, contrast is measured on the pairs of the colour schemes, not on the screens, and `focus` has nothing to examine.
- Colours in drawings and in e-mails: left out on purpose.
- Pairs of text and background set by two different rules, which is the most common case. Good marks on `contrast` cover only the declared pairs. The others need a look at the real page.

When a line rests on fewer than about ten items, say so: one fault more or less moves it a lot. With five components, an option that does nothing costs 2.4 points, more than a dialog that no keyboard can close. The order of the repairs corrects this, not the scale.

## Leaving a line out

If the user decides that a line does not concern the project, for instance named spaces on a three-page site, use `--skip spacing`. The line becomes "not examined, left out on request". Say it next to the score.
