# Materials

> Read when you choose what the subject is made of, or when a surface looks like plastic.

## Think like the person who made it

A shape with a colour looks like a computer drawing. An object somebody made has a story in its surface. Before building, answer five questions, for the materials below or for any other: sand, wax, embroidery, soap, chalk.

1. **What is it really?** Name an object you could hold: "a matchbox", not "cardboard".
2. **What does the hand leave behind?** A fingerprint, a crooked cut, two inks that don't quite meet. Keep one or two, not all.
3. **What repeats?** One stitch, one brick, one fold, made hundreds of times. Write one function for it.
4. **How does it move?** Paper folds, wool stretches, metal rings and stops.
5. **What gives away the size?** The thickness of an edge, the grain, a familiar object nearby.

Detail lives at three distances. The outline reads from across the room, the parts read at arm's length, the surface up close. If one is missing, the object looks cheap.

## In the kit

Each function returns a material, tried on the same pebble with the same lamps. Sizes are in units of the scene, so a subject ten times larger needs them ten times larger.

| Function | What makes it believable | Take care with |
| --- | --- | --- |
| `clay` | Three sizes of bumps, matte, a little light passing through the edge | Shine. Clay under a sharp lamp turns into plastic |
| `paper` | Very matte, a fine tooth | Its thickness: give every sheet at least 0.05 and a rounded edge |
| `wool` | A pale veil on the edges, almost no reflection | On a smooth ball it is felt. For knitting, make the stitches |
| `cloth` | A fine grain, a fold, a hem | A flat sheet. Give it `SOLIDIFY` and something underneath |
| `wood` | A grain stretched along one side | The direction: the grain follows the length of the piece |
| `metal` | What it reflects | An empty room. Metal shows the lamps and the walls, so place them for it |
| `glass` | A closed shape, colour that deepens with thickness | Too much colour: at a density of 1.6, a two-centimetre ball was almost black. 0.5 looks like tinted glass |
| `picture` | A printed image, on a real sheet | Too clean. Shift one ink by a few pixels and leave some holes in it |

`surface()` makes all the others: colour, variation, bumps, and any input of Blender's Principled material.

## Clay

Start from a rounded shape, then spoil it a little: `wobble` moves the outline, the largest bumps look like a thumb. Where two pieces meet, let them sink into each other by 0.1 or 0.2. Clay has no gap.

It squashes and keeps its volume: when the height becomes `h`, the width becomes `h ** -0.5`. For the jerky look of a puppet film, round the time before using it, `t = math.floor(t * 12) / 12`, and set `BLUR = 0`. Leave the camera smooth.

## Paper and card

Everything is a flat sheet with a thickness, folded along straight lines. Animate the angle of the fold, not the size of the sheet: a sheet that grows is no longer paper. Cut edges are paler than the printed face. Light from the side, low, or the thickness disappears.

## Wool

One closed loop, shaped like a V that opens upwards and overlaps the row above, is enough for knitting. Place it by row and column on the body, so that the stitches follow the shape. 38 rows of 48 stitches on a body 5 units tall read clearly at 1080 pixels.

Then put a darker filled shape inside, or light will show between the loops. Add short loose fibres, thinner than a tenth of the yarn. At 0.055 long they looked like grass, at 0.034 like wool. A lamp from behind makes them visible.

## Wood

Cut a square stick, not a cylinder, and round its edges by 0.02. Real pieces are all slightly different: change the tint or the length with `chance(i)`.

## Glass

It shows what is behind it, so choose the background first. Give it a real inside and an outside. Bright strips of light along the edges draw its shape. It takes more samples than anything else: try one final frame early.

## Metal

Two metals next to each other are easier to believe than one. Vary the roughness between them more than the colour. Place one large lamp where the surface reflects it into the camera, and move it or the object slowly: the reflection that slides is the effect.

## A small world

The size comes from the camera and from the edges, not from the models. Blur the near and the far, show the side of the ground as if a slice had been cut out, and leave something ordinary nearby, such as a cup or a pencil. Repeat small things with differences: no two trees with the same height or angle.
