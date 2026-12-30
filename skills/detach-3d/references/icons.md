# 3D icons, still or moving

> Read for one icon or a set, for a transparent background, or for a loop that goes on a page.

## One family

Put everything the icons share in one file, `family.py`: colours, finish, camera, lamps. Each icon is a `.py` file beside it, and starts with `from family import *`. When the lamp changes, it changes for all.

```sh
<tool> sheet icons/compass.py --at 0,0.5,1 --out look/compass.jpg
<tool> film icons/compass.py --out compass.webp --go
```

If the project has a sheet of its icons, take the proportions, corners and thicknesses from it. `detach-icon` makes one, if installed. Otherwise agree on one object first, finish it completely, then make the others.

Keep the same for all: the lens and the height of the camera, the lamps, the thickness of a wall and of a line, the space around the object. Only the angle of the object may vary, to show its best side. Compare the **weight** of the objects, not their width: a long thin one may be larger.

## A finish that belongs to the brand

Soft pastel clay is what everyone gets. Look at what the brand already draws, and ask what that would be as an object. Try two finishes on **one** object and show both before building the rest.

- `ink(o, width, colour)` keeps the outline of a drawn style in 3D. Put it on each part, so that the inside lines appear too. Leave it off the parts that already have the colour of the line.
- For an exact brand colour, use the `Standard` view and lamps that don't burn it out. Compare the still with the code of the colour.
- `emblem("logo.svg", width, material)` brings in the real logo. Attach it to a flat surface and let the perspective do the rest. Never bend it, stretch it or draw it again.

## The gesture of the object

An icon that floats up and down says nothing. Ask what a hand does with the real object, and what answers: a needle swings, a reel turns, a lever goes down and something clicks. One gesture, two to four seconds, then a rest of about a third of the time.

Build the joints as they are: an axle in a hole, a hinge with its knuckles, a slot with room around what slides in it. Leave 0.03 to 0.05 between moving parts on an object 6 wide. Render every frame of the gesture, small, and look for parts that go through each other.

## A loop

Write `LOOP = True` in the scene. The frame at `SECONDS` isn't rendered, because it's the first one again. Three ways to come back:

- **Return to rest**: `part(t, a, b) - part(t, c, d)`, with a rest at the seam.
- **Keep turning**: a whole number of turns, or of steps when the object has several identical teeth or notches.
- **Breathe**: `math.sin(2 * math.pi * t / SECONDS)`.

A pendulum or a needle needs to be calculated over several periods, until it repeats. The tool compares the step from the last frame to the first with its neighbours, and reports a jump, a change of speed or a pause.

## Transparent

Write `TRANSPARENT = True`. Look at the edges on white **and** on near-black: `proof` does it.

The shadow is a choice. **None**: the icon works on every background, the usual answer for a set. **`shadow()`** in `build()`: an invisible floor keeps the shadow under the object. It gives weight on a light page and disappears on a dark one.

## Small sizes

```sh
node <skill folder>/scripts/icon.mjs proof compass.png cassette.png --out look/proof.png
```

It places the icons side by side at 256, 96 and 48 pixels, on light and dark. At 48, can you still name the object? Remove details before making them thicker. On a dark page, a dark outline melts away: the shape inside must be enough.

## On a page

The `film` command writes an animated `.webp` and a `.png` still beside it, and gives their weight. `icon.mjs pack film.frames --out small.webp --web 256` makes another size without rendering again. Choose twice the size at which it's displayed.

```html
<picture>
  <source srcset="compass.png" media="(prefers-reduced-motion: reduce)">
  <img src="compass.webp" alt="" width="256" height="256">
</picture>
```

People who ask for less movement then get the still. Put a text in `alt` if the icon says something that the words beside it don't.

Animated WebP keeps its transparency in all current browsers, [according to MDN](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types#webp_image). WebM video is often lighter, but [Safari doesn't show its transparency](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Video_codecs#vp9): the icon would stand in a rectangle. A WebP can't be paused by the page. If the icon must answer the mouse, swap the still for the animation.

Several moving icons at once compete with the text. Let one move, or start them on hover.
