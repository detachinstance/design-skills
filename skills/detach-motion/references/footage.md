# Obtaining the footage

> Read when the shot has to be filmed, rendered or photographed, or when existing footage has a fault.

## Which source?

| Source | Suits | Watch out for |
| --- | --- | --- |
| Filming | A real object, a hand, a place | Fixed tripod, fixed light, fixed exposure and focus |
| 3D render | A product with a file, exact rotation | Time to render; ask for an even speed |
| Series of photos | A turn on a plate | The same angle between photos |
| Generated video | A scene that does not exist, an exploration | Objects that change along the way, invented details, cost |

Do not show a generated image of a real product as if it were a photograph: its details may be false. Get agreement before using the face or the voice of a person. For generation, read [Writing the prompts](prompts.md).

## Film or render for the web

- An even movement. The rhythm is decided in the page, not by the camera.
- Begin and end with a few still images: they make joins possible.
- Keep a margin around the subject, for the phone crop.
- 24 or 30 images per second are enough. Three to six seconds cover a long scroll.
- Avoid motion blur if people may stop on any image.
- For a transparent subject, a 3D render with a real transparent background is best. Export a folder of PNG images and give the folder to `prepare.mjs`.
- On a green cloth: light it evenly and separately, keep the subject far from it, remove shiny or green clothes. Hair, glass, smoke and strong blur are hard. Try ten seconds before filming everything, or film with the final background.

## Look before preparing

```sh
node <skill folder>/scripts/look.mjs footage shot.mp4 look/ --key auto
```

It measures the file, puts up to 96 numbered images on one sheet and points out empty images, flashes, pauses and jumps of size or position. `--key auto` is only for a green or magenta background. Look at the sheet as well: figures do not see a sixth finger, a changed mark or a hand that goes through a table.

## Repair, or do it again?

| Fault | Possible |
| --- | --- |
| Beginning or end useless | Trim with `--start` and `--end` |
| A still tail after the action | `--loop`, or `--until` with the intended last image |
| Slight drift of a fixed, transparent subject | `--steady` |
| Too few images | `--smooth` for a simple movement; look for double outlines |
| Flicker in the light | Even out the exposure, or film again |
| A loop that jumps | Choose two similar images as the ends, or play it there and back |
| A plain background that does not match the page | Correct its colour, or fade its edges |
| Uneven green, green light on the subject | Do it again, or keep the background |
| The subject changes shape or identity | Nothing. Do it again |
