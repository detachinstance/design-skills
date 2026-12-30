# Light and camera

> Read when the picture is flat, dark, confusing or looks like a computer drawing.

## Four lamps, in this order

Build the light one lamp at a time, with a still after each.

1. **Everywhere**: `air()` decides how dark the shadows are. 0.3 to 0.4 for a day scene, the same with a deep blue for a night.
2. **The main one**: a large `lamp()` from the side, a little above. Never next to the camera, which erases every shape.
3. **The edge**: a narrow one from behind, of the opposite temperature. It separates the subject from the background.
4. **The background**: a lamp of its own. Without it, a coloured wall turns brown.

A larger lamp gives softer shadows. A lamp twice as far needs four times the power.

One lamp warm, the other cool. When a light belongs to the story, such as a flame or a window, let it win: keep everything else at a third of its effect.

**A night** isn't a dark picture. People must see everything before the lamp comes on. Colour the window blue, keep the white parts readable, then let the warm light change the picture.

**Something that shines**: a bright surface alone burns out to white and lights little. Give the flame a modest strength, about 2 to 3, so that its colours stay, and put a `point()` lamp inside it that does the lighting.

## The subject in the frame

- It fills about half of the height. Its outline must be clear at the size of a stamp.
- For a tall picture, look down on a long object placed diagonally, or stand it up.
- Leave some room on the side towards which it moves.
- Check the first and the last picture: nothing important touches the edge.

## The camera

`camera(at, aim, lens, blur, focus)`, in `pose(t)` if it moves.

- `lens` 60 to 85 for objects. Under 35, near things swell.
- `blur` is the f-number of a photographer: 5.6 shows a very thin sharp zone, 11 keeps a small object readable, 16 almost everything. If a word matters, check that it is sharp.
- `focus` is the point that must be sharp. Follow the subject with it.
- One slow movement, with gentle ends, is enough. Never let it stop completely before the last frame.
- When the camera moves, look again at everything near its path.

## The colours

Three to five, one of them kept for the subject. Pick a background that is neither white nor grey.

The tool uses AgX, which calms very bright colours as film does. Saturated reds and oranges come out softer than their code. If a colour must match a brand, set `bpy.context.scene.view_settings.view_transform = "Standard"` in `build()`, lower the lamps, and compare a still with the reference.
