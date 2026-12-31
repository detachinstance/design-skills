# Repairing

> Read before changing a file for a repair the user chose.

## Three kinds of repair

Keep them in separate steps, and in separate commits if the user wants commits.

1. **Nothing moves on screen.** A value replaced by the name that holds it, an unused name removed, a description added. Easy to review, even by hundreds of lines.
2. **Something moves slightly.** 17 px that becomes 16, two blues that become one. List them. The user says yes to the list.
3. **People or other code will notice.** A text colour made darker, an option renamed, a dialog rebuilt. One at a time, shown before and after.

## Naming a repeated value

- Start from the use, not from the number: what is the text of 15 px *for*? If three uses have three reasons, they are three names, or none.
- Do not turn each repeated value into a name. Nineteen spaces with nineteen names are the same disorder with longer words. Choose a scale the product already half follows, usually five to eight steps, and list the values that would move to the next step: that is the second kind of repair.
- Follow the way the project already writes its names. Add no second convention.
- When the name exists for another role, make a new name that points to it: `--card-border: var(--line)`.

## Replacing safely

Work by value and by property, never by a blind replacement in all files: 16 px of padding and 16 px of text do not become the same name. Skip drawings, e-mails, and generated or installed files. If the CSS is produced from token files, correct the tokens and run the project's own command.

After the first kind, prove that nothing moved. With a browser available, compare a picture of each main page before and after, at one phone width and one desktop width, in each appearance. Without one, compare the values after replacing each name by what it holds, and say that the screens were not seen.

## Merging two names

The same value today does not make two names one. A merge that forgets an exception removes it without a word, and nobody sees it before opening that screen. Compare them first:

- **in every appearance**, including the brands, and both places where dark is declared;
- **in every block that gives one of them a value of its own**, such as `.dashboard { --panel: … }` or a rule inside `@media`. Search for the name followed by a colon in all the files, then for scripts that set it with `setProperty`: the checker does not follow those;
- **for transparency**: one may be transparent in one appearance and let the page through, while the other is opaque;
- **for a surface that stays dark on purpose**, such as a tooltip. It meets the value of another name in dark only.

If they differ anywhere, keep both. If the role differs, keep both too, and make one point to the other. Only when value and role agree everywhere do you merge. If the values are close but not equal, show both and let the user choose which one survives: something moves on screen, so this is the second kind of repair.

## Contrast

Look for the cause before the pair. If the background has no dark value, giving it one repairs all the texts above it. If the text name is too pale everywhere, correct the name. Correct a single rule only when it is the exception.

The script suggests a colour that passes. It is a starting point: keep the hue of the brand, and check the new value on every background where the name is used.

## A missing appearance

Give a value to each name that carries a role. Do not invert the light values by calculation: in dark, surfaces close to the reader are usually lighter, and strong colours need less strength. Show a screen with text, a field, a border, a message and a button before going through the rest.

A surface may also keep its value on purpose, like a dark tooltip on a light page. When a text and its background both stay, and can be read together, the script lists them under "Worth a look" without taking points. Look at the screen, and ask if you hesitate: a forgotten card gives the same trace.

If dark is declared both for the system setting and for a switch on the page, the two lists must hold the same values. Better: one list, and a script or `light-dark()` that uses it.

## Renaming an option or a token that others use

Find its users first, in this project and, if the user says there are any, in others. Keep the old word working for one version, with a warning in development, and write the change in the changelog. If nobody outside uses it, rename everything at once.

## Instructions for agents

A short `AGENTS.md`, or the file the project already has. Five things: the file of the values, the folder of the components, the place of their documentation, the rule ("take a name from there, never write a value by hand; look for a component before creating one"), and the command that checks. Do not copy the list of values into it: it would soon be wrong.
