# Illustrations

> Read when an idea has no screen, object or figure to show, or when the user asks for drawings.

## Decide

A drawing earns its place when it makes an abstract idea easy to grasp: several assistants sharing a job, a safeguard, a handover. It also works in the opening, or beside a paragraph that has nothing to show.

Leave it out next to a replica: both ask for attention and the replica teaches more. Two or three drawings are enough for a page, none is fine too.

First look for what exists: the user's own drawings, mascot, photos. Then a drawing you can build in SVG, such as a diagram. Generate an image last.

## Keep one hand

All the drawings must look made by the same person. Write these five lines once and reuse them unchanged:

| Decide | For example, a sticker look |
| --- | --- |
| Line | One dark colour, thick around the object, half as thick inside, round joins |
| Fill | One flat colour from the page accent. No gradient, no texture |
| Volume | One solid dark area on the side away from the light, two short highlights |
| Accent | A second colour on a single small part, in one drawing out of three |
| Subject | Everyday objects in three-quarter view. If there is a character, write the two features that never change |

If the brand has a style or a character, describe those instead. Colours of an outside service stay on its logo and do not spread over the scene.

## Write the request

Use one sentence for the scene, then the fixed style.

- **Scene**: who, doing what, with which object, seen from where. One picture, one moment. "The figure hands an envelope to a second figure over a counter, a clock behind them, seen slightly from above."
- **Style**: the five lines above, word for word each time.
- **Background**: ask for a single flat colour that the drawing does not contain, mid grey (#808080) for instance, with no shadow, texture or dots on it. It makes the cut-out clean.
- **Format**: square PNG, larger than its place on the page. No text in the image: write it in the page.

Give the first accepted drawing as a reference for the next ones when the tool allows it.

Use the image tool the user has. If there is none, say that the drawing is missing and offer a diagram, or a page without it. Do not turn to a paid service without agreement.

## Prepare

1. Remove the background. Asking for a transparent or flat background does not make it so: check that the file has transparent pixels.
2. Look at the edges on the page's background colour, not on black. A grey fringe means cutting closer.
3. Compare the drawings side by side: same figure, same line, same accent.
4. Reduce to twice the displayed width, then embed as base64. If the user wants to replace images later, keep them in a folder beside the page and deliver both together.

## Place

A cut-out drawing left on bare white looks lost. Give it a frame:

```html
<figure class="drawing crop right dotted"><img alt="" src="data:image/png;base64,…"></figure>
<figure class="drawing rise"><img alt="" src="data:image/png;base64,…"></figure>
```

- `crop`: the frame cuts the bottom, and also one side with `right` or `left`. The figure seems to walk in. Cut an elbow or a table, never the face or the object that explains the idea.
- `rise`: the head comes out above the frame.
- `dotted`: a small patch of printed dots, in the top left corner. One per drawing, only if that corner is empty.

The frame takes its colour from the accent. Keep the same on the whole page. Put it in a `pair` with its text, or in place of `facts` in the opening when the reader has nothing to decide.

If the drawing carries information, describe it in `alt`. If it only accompanies the text, leave `alt=""`. It never sits over text.
