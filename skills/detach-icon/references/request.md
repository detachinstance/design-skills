# The request

> Read when writing the text for an image tool: one icon, a full sheet, or a sheet with empty cells.

Save the text in a file, for example `raw/sheet-1.txt`. It is the only way to repeat it or to change one thing at a time. Between two orders, only the objects change; the rest is copied from the family sheet.

## A sheet

Say what to draw and where, then how, then what must stay empty. Example with the `village` style:

```text
Sixteen small pictures on one square image, four per row, four rows. Row by row from the top left:
1. a ticket booth with its shutter open
2. a wallet standing upright, one coin beside it
… up to 16

How they look: {text of the style, word for word}
Same for all sixteen: {view, corners, number of parts, signature, repeated things}
Paint only with: walls #fff1d6, roofs #d1495b, details #edae49, bases #00798c. These exact values, nothing brighter.

Each picture stays in the middle of its quarter of the row and leaves a third of that space free around it. None reaches its neighbour.
Everything behind the pictures is #808080, one flat tone up to the four corners, untouched by light, grain or shade.
The image contains no writing, no numbers, no lines or boxes around the pictures.
```

Why it is written so:

- **Objects described physically**: "a folding compass, lid open at 100 degrees, needle pointing up". Give them all about the same number of words, or one becomes much richer than the others.
- **Free space around each picture** decides whether cutting works. If the result is crowded, ask for half instead of a third.
- **Grey behind** does not tint soft edges. If the icons contain mid-grey, choose a colour far from all of theirs.
- **Colours with their role**, except for `catalogue`, where the materials decide.

Sixteen is the usual number. Take nine, three per row, for wide or detailed objects or after a sheet that was hard to cut. The number in the request, the rows and `--grid` must agree.

## Fewer objects than cells

Asked for "five icons", a tool lines them up across the whole image and cutting fails. Keep the sixteen places, and put the position into each line, in percent from the left and from the top:

```text
A square image with room for sixteen small pictures, four per row. Draw only these five, each no wider than a fifth of the image, centred exactly here:
1. a paper ticket, at 12.5 / 12.5
2. a folded map, at 37.5 / 12.5
3. a whistle, at 62.5 / 12.5
4. a locker, at 87.5 / 12.5
5. a stopwatch, at 12.5 / 37.5
The other eleven places are bare background. Do not use them to enlarge or spread the five pictures, and leave no trace there.
```

Then come the look, the colours and the background, as above. The four steps are 12.5, 37.5, 62.5 and 87.5; with three per row they are 16.7, 50 and 83.3. When cutting, give the names or `--count 5`: the script reports anything drawn in a place that should be bare.

## One icon, with references

```text
The attached icons are the family. Take from them the width of the contour, the colours, the amount of detail and the view. Do not draw their objects again.
New object: {object}.
{text of the style, word for word}
It is whole and centred, with an eighth of the image free on each side, on flat #808080 with nothing cast on it. No writing, no frame, nothing else.
```

Say what the references are for. Without it, a tool may return the referenced object.
