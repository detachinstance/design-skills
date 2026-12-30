# Generated images

> Read when the icons come from an image tool: image or sheet, cutting, background, tracing, repairs. The text to send is in [The request](request.md), the choice of tool in [Image tools](tools.md).

## One image or a sheet?

- **One image per icon, with references** stays closest to an existing family: same outline, same colours. Prefer it to add to a set. Provide two or three approved images, and choose varied ones: a single reference makes every object resemble it.
- **A sheet** of 16 or 9 icons costs less and suits a new set with no reference, because the icons are drawn together. Described in words only, the style drifts: in our trials the lines became thinner and extra shades appeared. Check for these two first.
- **Several sheets**: cut the first, have it approved, then give its best icons as references for the next. If the tool takes no reference, ask for one or two approved objects again on the new sheet: they show at once how far the style has moved.

## Cut a sheet

```sh
uv run <skill folder>/scripts/cut-sheet.py raw/sheet.png icons/ --grid 4 --names compass,camera,stamp
```

It needs Python 3.10 or later and Pillow; `uv run` fetches Pillow without installing it in the project. Use `--grid 1` to remove the background of a single image. `--help` lists every option.

What it does: it finds the objects on the whole sheet, gives each loose part to the closest icon, removes the background, including inside holes, and puts all icons in equal frames at the same scale. It writes nothing if a file of the same name exists.

Start in the default mode, `flat`. It removes every pixel close to the background colour, so it is exact on clean edges and blind to everything else. Try it even on doubtful sheets: it takes a second, and a remark tells you when an area became half transparent.

Then change to `--mode soft` if the overview shows a dirty edge, a shadow, or a pale object being eaten. There, a model recognises the object in each cell. Go there directly for `balloon` and `catalogue`.

Soft mode needs one more tool, fetched for the occasion, and a model of about 180 MB downloaded once. Tell the user before the first run.

```sh
uv run --python 3.12 --with "rembg[cpu]" --with "numpy<2.4" <skill folder>/scripts/cut-sheet.py raw/sheet.png icons/ --grid 4 --mode soft
```

If only the download times out, a browser or `curl` often gets through. Ask the user, then fetch the model from its own project to the path shown in the message:

```sh
curl -fL --create-dirs -o ~/.rembg/models/u2net/u2net.onnx https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net.onnx
```

Soft mode can fill a hole: in our trials it kept the grey between the two sides of a pair of headphones. The script warns when it sees this. Take that icon from the default mode if its edges are clean, or erase the hole. It can also drop a thin part. If the user's image tool removes backgrounds, that is a third way: give the script the transparent result, it only cuts.

## Read its remarks, then look

The script reports what it can measure. Open `overview.png` too, on its strong pink: grey edges, missing parts and pieces of a neighbour show up there.

| Remark or sight | Do |
| --- | --- |
| An area became half transparent | Its colour is near the background, or it is a shadow. `--mode soft`, a lower `--tolerance`, or generate on another colour |
| Grey rim around the icons | A higher `--tolerance`, 26 to 34, or `--mode soft` |
| Holes where there should be colour | The object contains the background colour. Generate again on another one, and give it with `--background "#ff00ff"` |
| Background colour left inside | A hole was filled, in soft mode. Take this icon from a `flat` cut. If the object is really grey, ignore it |
| Background not flat | Ask again for an even tone; meanwhile `--mode soft` |
| A loose part was left out | A neighbour's piece: fine. A spark or a dot of this icon: `--gap 0.15` |
| Two icons may touch, or an icon touches the edge | Generate again with smaller icons and more space, or 9 per sheet |
| Far from the middle, or a cell that should be empty | The tool did not follow the layout. Use the positions in [The request](request.md) |
| Much smaller than the others | A real difference in size: keep it if it is meant. By mistake on several icons: `--fill` |

With an icon that reaches the edge of a single image, give `--background`: the script reads the colour at the edge otherwise.

## From PNG to SVG

Trace only flat styles: a few colours, clear edges. A photo or a soft shadow becomes thousands of shapes.

1. Work from the largest image available.
2. Bring each area back to the exact colours of the sheet, before tracing.
3. Trace each colour, from the back to the front, with a slight overlap so no light line shows between two shapes.
4. Bring widths, corners and angles back to the values of the sheet. Tracing copies the small differences of the image; this step removes them.
5. Compare the result with the image, at full size and at real size. Look at thin lines, points and small holes.
6. Give all files the same frame, then run `check-icons.mjs`.

## When it goes wrong

| Seen | Try |
| --- | --- |
| The style drifts from one image to the next | The same references and style text each time; return to the approved three |
| Colours brighter or different | Hex values with their roles, and "nothing brighter" |
| Too much detail | Name the parts allowed: "body, lid, needle, ring" |
| One icon much richer than the others | Give every object of the list the same number of words |
| The object is odd or impossible | Describe how it is built, or provide a photo for its shape only |
| Strange letters or marks | Ask for a plain surface, then add the logo from its file |
| A shadow comes back in spite of the request | Common with contours and volume: accept it and cut with `--mode soft` |
| One bad icon on a good sheet | Redo that one alone, with its neighbours as references |
| Three attempts, still wrong | Change the object. Some ideas do not suit the style |
