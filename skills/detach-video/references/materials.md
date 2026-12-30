# A handmade look

> Read when the film should look made by hand, when flat shapes look poor, or when the user names a material: thread, paper, paint, chalk, ink.

A handmade look isn't a filter laid over flat shapes. It comes from drawing the way the material is worked: one stitch, one stroke, one sheet at a time.

## Five answers before any code

1. **Which material, exactly?** "Cotton thread on indigo linen" can be drawn. "Textile style" can't.
2. **What is the one mark?** A stitch, a brushstroke, a torn strip. Everything in the picture is made of it, in different sizes and colours.
3. **What does the hand get wrong?** Uneven lengths, joins that don't line up, a colour that varies from one bobbin to the next. Look at a real piece, or a photograph of one.
4. **How does the material move?** Thread goes tight, paper bends and springs back, chalk leaves dust. The movements of the film come from there.
5. **What can only happen in this material?** That's the story. An embroidered fish that swims away leaves needle holes, and cloth that never faded.

If the last answer is empty, the look is decoration. Try another material.

## Build it

Draw on a `<canvas>` inside `#world`, in `film.each`. Give it twice the pixels of its size on the page, so that it stays sharp when the camera is close.

```js
const g = canvas.getContext('2d')
film.each((t) => {
  g.setTransform(2, 0, 0, 2, 0, 0)          // 2160 pixels for 1080 units
  g.drawImage(cloth, 0, 0)                  // the background, drawn once at the start
  for (const s of stitches) if (s.born < t) thread(s, t)
})
```

- **One function for the mark**, with its own light: a dark edge, the colour, a detail of the material, a thin highlight. Light comes from the same side for all of them.
- **A list of marks**, made once. Each one has its place, its colour and the second at which it appears. Hundreds or thousands are fine.
- **Places in the object's own coordinates**: how far along the body, how far across. A second function turns them into the picture at second `t`. The object can then bend without coming apart.
- **Chance that never changes**: calculate it from the index of the mark. New chance at each moment makes the whole picture tremble.
- **Follow the shape.** Marks start and end on the outline. If they stop on a grid, the edge becomes a staircase.
- **A shadow under everything.** Close and dark when it touches, wide and soft when it lifts.

`assets/stitches.html` is a finished example: a koi made of 786 stitches. Read it for the method, then draw another subject.

## What gives it away

| You see | Remedy |
| --- | --- |
| Every mark is identical | Vary length, tone and join a little. Keep the direction |
| It looks like plastic | Less highlight, more of the material's own detail |
| The subject disappears in the texture | A calm background, a clear outline, one colour kept for the subject |
| It is beautiful close, and muddy on a phone | Fewer, larger marks. Judge on `phone.jpg` |
| The picture trembles | Some chance is calculated again at each moment |
| Smooth, floating movement | Return to answer 4: weight, stiffness, resistance |

Real volume, soft shadows, glass or clay need a 3D program: use `detach-3d` if it is installed. Say so rather than imitating it badly.
