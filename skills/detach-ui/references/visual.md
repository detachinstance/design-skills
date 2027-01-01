# Visual decisions

> Read when a choice hesitates, or when the result looks ordinary, crowded or hard to read.

For each change, be able to say what is wrong, why, and what will improve. Use the variables and components that exist. If there are none, define only what this page needs, not a complete system.

## Reflexes to question

None is forbidden. Each needs a reason that comes from this product.

- A large centred title, a sentence, two buttons, three cards.
- A purple to blue gradient, a glow, frosted glass, floating particles.
- Everything in a rounded card, and cards inside cards.
- A small label in capitals above each title, or one word of the title in coloured italics.
- An icon in a coloured square or circle in front of every paragraph.
- A dot and a coloured pill for every status, even the ordinary one.
- The same soft shadow and the same corner everywhere.
- Cream paper, a serif in italics and a rust accent, or brown, black and gold, to look refined.
- Black background, one neon colour and a monospaced font, to look technical.
- Every section appearing from below.
- Numbers in large type that prove nothing.

If you removed a reflex only to take the opposite one, you have not chosen yet.

## "I don't know where to look"

Three levels are enough: what I see first, what I read next, what I find when I look for it. Create them with size, weight, space and position before adding colour. One main action per screen area. If everything is large, make one thing larger and the others smaller. If everything is grey, darken what matters. If more than a third of the running text is bold, nothing stands out: text at 400, lists at 400 to 500, and not every large number in bold.

On a page that convinces, titles are 3.5 to 5 times the size of the text. A dense tool needs much less.

## "It feels crowded", or "it feels scattered"

A title sits nearer to its own text than to the text above it. The space around a group is larger than the space inside it, and the same relation always has the same spacing. The parent sets the distance between components, and each component only its inside: a gap added in two places cannot be adjusted.

Separate with space, then with a slightly different surface, and only then with a line. Thin lines suit dense tables and a strict grid that wants them. A strong image does not need a box. Before using cards, ask whether the content is a set of comparable objects. A page that lives by large images and continuous text is not cut into cards.

Align on few lines. An element that leaves the grid does so clearly, not by six pixels, and a deliberate asymmetry is not an error to correct. A tool does not lose useful information to look airy. A brand page does not have to be full.

## "It is hard to read"

Judge at real size, in the real font, on the intended screen. A reduced image is only good for composition.

| Text | Starting point |
| --- | --- |
| Reading page | 16 to 18 px |
| Interface and buttons | 14 to 16 px, at least 16 in phone fields |
| Dense tool used all day | 13 to 14 px |
| Line height | 1.5 to 1.75 for text, 1.1 to 1.3 for titles |
| Line length | 45 to 75 characters |

Notes of 9 to 12 px in pale grey do not look refined, they look hidden. If there is too much, remove, reorder or move things before shrinking them.

Contrast: 4.5 to 1 for reading text, 3 to 1 for large titles, icons and field edges. Measure on the real background, photo included.

Line breaks are part of the design. `text-wrap: balance` for titles and `pretty` for text reduce single words at the end, but do not remove them all. Keep together with a non-breaking space a number and its unit (`11 h`, `45 €`), and in French what comes before `:`, `;`, `?`, `!` and inside « ». In a short opening text, break by meaning. French often takes more room than English: test the longer language.

Do not fix the height of a title or pull the next block up with a negative margin. Accents on capitals, « À » or « É », must not touch the line above. If an important name must be shortened, the full text stays reachable, and two similar names remain different.

## "It looks like a template"

Often the words are guilty, not the drawing. Write the content first, then adjust the layout.

- Real data is uneven: 1,238 people, +1.83 %, "yesterday at 16:12", a very short name and a very long one. Round numbers, "Customer 1" and "2 hours ago" everywhere betray a sample.
- A button says what will happen: "Save the draft", "Send on Tuesday". Not "Learn more" five times.
- Say what the product is really used for, once, in one sentence if one is enough. No slogan, no invented endorsement, no English words as decoration on a French page.
- When a page shows many examples, set them all in one invented place: same company, same people, same files, figures that agree.

## Choosing type

Two families at most, often one with contrasting weights. A monospaced one only for code or aligned figures. Fix a few roles, title, text, note, label and data, and keep to them.

Choose the title font in the real words, with their accents, at the real size, and check its fallback. Large titles want tighter lines and slightly tighter letters, small text the opposite. A narrow, condensed font is for titles and short labels only. Figures that are compared or that change use `font-variant-numeric: tabular-nums`. A single large amount may keep the shapes that look best.

Check the licence. If no font can be added, choose a system stack, look at its fallbacks, and say that titles will change from one device to another. For one short title or a name, letters drawn as SVG paths are an exact alternative: keep the real text in the page for screen readers, and draw only what is really displayed.

## Choosing colour

Begin with proportions: about how much of the screen for each. The same palette in other proportions is another design. Then give each colour a job: text, ground, action, selection, status. Status never depends on colour alone, and does not borrow the brand accent. For the palette itself, see "Colour" in [Finding a direction](find-direction.md).

- **Quiet product, no brand colour**: start from white, a cool grey or black, and leave the colour to photographs or to one accent. Tint greys slightly, or leave them neutral on purpose. One ink on one ground also works, with notes, separators and disabled states in the same ink, more transparent.
- **Game, fashion, food**: be much bolder.
- **Daily tool in light colours**: one brightness throughout, no single black block in the middle.
- **Brand page**: one or two large colour areas, or a dark chapter. Sections can switch directly between dark and light, with a clean edge, to mark a pause.
- **Dark theme**: not an inversion. Surfaces get lighter as they come forward, and bright colours calm down.

Choose one finish. Fine tolerances and paper grain rarely live together.

## Controls and icons

Buttons, fields, labels, switches and empty states speak one language: corners, surfaces, weight, movement when pressed, way of showing the selected item. A component library gives structure and access. Its sizes, spaces and density still have to be designed. Changing its main colour is not a design.

Try each control: does it look pressable, and only if it is? Are default, focused, pressed, selected, disabled and working all different? Does it stay in place and keep its size when it changes? A border or a bold that appears on hover pushes the neighbours: reserve the room with a transparent border, or change the colour instead. Can a finger and a keyboard reach what appears on hover? Does a button inside a clickable card leave the card alone?

Use the project's icon set first. For a new one, choose it as you choose a typeface, by its line. Fine lines (Phosphor Light, Iconoir, 1 to 1.5 px) go with thin type and editorial pages. Square, strict ones (Carbon, Radix Icons for compact screens, Material Symbols Sharp) suit technical tools. Round or solid ones (Phosphor Fill, MingCute) are friendly and stand beside heavy type. Remix Icon and IconPark cover many business notions, Pixelarticons suits games, and Simple Icons holds brand logos. No icon at all is also a choice: an editorial page can use → or §. The usual outlined 24 px set is not wrong, only everywhere.

One set per product, on one canvas, with one thickness, aligned with the text by eye. An unfamiliar icon has a visible word, and an icon alone has an accessible name. No emoji as navigation. ↗ means another site or a new tab, not "Send". Check the licence: Apple's SF Symbols are only for Apple platforms.

## Consistency

Same role, same look: a button that does the same thing does not change shape from one page to another. When a value appears a third time, name it. Before adding a variant, see whether an existing one is enough.
