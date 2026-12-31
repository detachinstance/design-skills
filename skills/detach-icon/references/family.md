# The family

> Read to write the sheet that every icon of the set follows, to judge weight and accents, and to draw in SVG.

## The family sheet

Colouring ordinary icons with the brand's blue does not make them the brand's icons. What does is a set of construction rules that never changes. Fill each line with a value or a short sentence. "Modern and friendly" is not a rule; "corners rounded at 2, never sharp" is.

| Line | To decide | Usual starting point |
| --- | --- | --- |
| Reference | The approved image or files | |
| Style text | Two or three sentences for the image tool, reused word for word | From [the ready styles](styles.md) |
| Frame | Size of the square, margin inside it | 24 or 48 units, drawing in the middle 80 % |
| Construction | Outline, filled, or both; width of the contour and of the inner lines; ends and corners | 2 units out of 24, round ends |
| Corners | One radius for outer corners, one for inner ones | 2 and 1 out of 24 |
| Angles | The few directions a line may take | 0, 45 and 90 degrees |
| Colours | Exact values, and the role of each | 1 to 5 |
| Accent | Where it goes, how much of it, and on how many icons | About one icon in three |
| View | Front, three-quarter, from above. One for all | Front |
| Light | None, or where it comes from. Never a shadow on the background | None |
| Detail | The smallest shape allowed, and how many parts per object | 3 or 4 parts for symbols |
| Shared parts | How a person, a document, a plus or an arrow is drawn, once for all | |
| Signature | What makes the set recognisable: a cut, a dot, a way of drawing highlights | |
| Never | What would break the family | |
| Cutting | For images: background colour, `flat` or `soft`, tolerance if it was changed | `#808080`, flat |

Give colours as hex values even in a request to an image tool. A named colour such as "soft blue" changes at each generation, and muted brand colours come back brighter than they are.

The signature is what separates a brand's set from a library in the brand's colour. Look for it in the logo, the font, the containers of the page or an existing drawing before inventing one. It must survive on every object: test it on a round one and a long one.

An image tool only approaches these values. For it, the sheet is a guide before and a list of checks after. When widths and corners must be exact, redraw the chosen icons in SVG.

## Weight and accent

Take a wallet drawn in thin lines, with a coin showing. Fill the coin in dark blue: the eye sees a blue disc, and the wallet has become its frame. The set no longer looks like line icons. Three corrections work, alone or together: make the coin smaller, paler, or duller. Stop when the wallet is seen first and the coin second. The thinner the line, the further you must go; a full, heavy shape accepts a dark accent without trouble.

Questions to settle on the sheet, before drawing:

- **What does the accent say?** Here, "money": the coin, not the clasp. If nothing deserves it, leave the icon plain.
- **Can the two tones be told apart in a grey copy?** Convert one icon to grey. If they merge, move one towards light or dark, or change its hue frankly.
- **Where does black go?** Into lines. As a main fill it makes holes in the page. A brand whose colour is black keeps it for contours and gives the shapes a mid or light tone, unless approved icons already do otherwise.
- **How many icons on one page?** Six full shapes in a menu work; forty look like stains. Choose lines for a dense page.
- **Flat or not?** A discreet gradient, or a hint of material, lightens an accent and gives it depth. Then it is on every accent, at the same angle. A flat brand does without.

## Balance

- **Same visual size, not same measurements.** A circle and a diamond must go a little beyond a square to look as large. A long object may touch two margins and leave the others.
- **Same amount of ink.** Squint at the whole set: no icon should be a dark spot or a gap. Compare line icons with line icons and solid ones with solid ones: a full shape always holds more ink. `check-icons.mjs --playwright` gives the figures.
- **Same line after enlargement.** A part placed in a group with `scale(3)` has a line three times wider, though the file still says 2. Divide its `stroke-width` by the enlargement, or redraw the part at its size.
- **Same level of detail.** If one icon has fifteen parts and its neighbour three, simplify the first. Same distance from reality too: no photo-like camera beside a stick figure.

## Drawing in SVG

- One `viewBox` for all: `0 0 24 24` or `0 0 48 48` for symbols, `0 0 800 800` for detailed objects. Margin of about a twelfth.
- For symbols, put the **edge** of a straight line on a whole pixel, not its centre: a line that starts between two pixels is drawn as two grey ones. The centre is therefore a whole pixel plus half the width.

  | Width in pixels | Centre at a whole number plus |
  | --- | --- |
  | 1 | .5 |
  | 1.5 | .75, or .25 |
  | 1.75 | .875, or .125 |
  | 2 | nothing |

  With 1.5 or 1.75 only one of the two edges can be sharp. Choose the outer one: .75 or .875 on the left and at the top, .25 or .125 on the right and at the bottom. Count in pixels at the size the icon is shown, not in units: a frame of 48 shown at 24 halves both the width and the position. A set shown at several sizes is sharp only where the rule holds, so choose the most used one. Curves and slanted lines are soft in any case, and so are details of a drawing seen large: leave them alone.
- `stroke-linecap` and `stroke-linejoin` identical everywhere.
- Repeat identical parts exactly: the same arrowhead, the same head for every person.
- Leave between two shapes at least the thickness of the line.
- `currentColor` for a single-colour set, so it follows the text. Variables or exact values for the others.
- No text, no embedded image, no filter that is not essential.

## Objects with volume

- Two line widths: a thick contour around the object, inner lines about half as thick. This alone does most of the resemblance.
- Where one part passes in front of another, repeat the thick contour around the front part.
- Build in three-quarter view from simple solids: box, cylinder, disc. A circle seen at an angle is an ellipse, and all the ellipses on one axis have the same proportions.
- Show volume with one solid dark area on the side away from the light, and one or two short highlight lines. No gradient in a flat family.
- Draw from the back to the front, and start with a silhouette that already reads by itself.

## Reduce

Remove one part at a time and ask whether the object is still recognised. Stop just before it is not. Then look at 24 px: if a detail has merged with its neighbour, it should not have been there.
