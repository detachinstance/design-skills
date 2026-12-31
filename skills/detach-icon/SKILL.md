---
name: detach-icon
description: "Create a set of icons or stickers that clearly belong together, in a ready style or matched to a brand, and deliver them as clean SVG or transparent PNG files. It can also make finished icons move: one short gesture on hover, focus or click, ending on the original drawing. Use for: a custom icon set, section or feature icons with character, line, solid, cartoon, isometric, 3D, sticker, photo or animal badge icons, animated icons, adding to an existing family, cutting an icon sheet or removing its background, checking a set. Not for one ordinary interface symbol, a logo, scroll effects or page transitions. — FR : Créer une série d’icônes ou d’autocollants de la même famille, dans un style prêt à l’emploi ou accordée à une marque, en SVG ou en PNG transparent ; compléter, découper ou vérifier une série ; animer des icônes déjà dessinées, au survol ou au clic. Pas pour les effets de défilement ni les transitions de page."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.4.0"
---

# Detach-icon

One good icon is a drawing. A good set is a rule that several drawings follow. Find the rule first.

You decide the style, the colours, the objects and the signature. Tools only draw and cut.

## 1. Is it the right job?

| Need | Best path |
| --- | --- |
| Small working symbols, 16 to 24 px: search, close, settings | An icon library the project already uses, or one coherent library |
| A small set with a brand's character, simple shapes | Draw in SVG |
| Stickers and objects in flat colours with an outline | Draw in SVG first, even if the originals were traced: it is free, exact and easy to correct. Generate if three attempts do not reach the reference |
| Texture, soft light, photographic volume | Generate images, then clean them |
| More icons for an existing family | Read the family first, and do not repeat an object it already has |
| A sheet that already exists | Go to step 6: cut it, then check it |
| Finished icons that should move | [Icons that move](references/animate.md). The drawings must be approved first |

Generated images suit the places where an icon is seen large: cards, empty screens, a welcome page, a promotion. Below about 32 px, use vector.

Image generation may cost the user money. Show the list and the number of images first, and wait for agreement. Never ask for an access key in the conversation.

## 2. Choose the style

Open the real material before proposing anything: existing icons, stickers, logo, mascot, colours in the code, two or three screens where the icons will sit, and the true names of the sections or features. Measure what can be measured, and look at the images themselves, not only at their names.

Then take the first line that applies:

1. **Approved icons exist.** They are the reference: the words of the sheet describe them, they do not replace them.
2. **A brand exists, without icons.** Draw the style out of it: [Matching a brand](references/brand.md). A finish such as "3D" or "isometric" comes last, once the brand's shapes and subject are known.
3. **The user names a look, or has no brand.** Start from one of the nine [ready styles](references/styles.md) and adjust it:
   - **Seen small, or many on a page**: `pen` (one line, interrupted once). For a few marks only, such as a menu: `stencil` (full shapes, one ink).
   - **Seen large, in a flat and lively page**: `cutouts` (coloured papers), `comic` (ink and slanted shade), `vinyl` (labels with a margin, for messages and communities).
   - **Must show how something works or is organised**: `village` (wooden models in isometric view).
   - **Must reward or welcome**: `balloon` (inflated 3D).
   - **Must show the real thing**: `catalogue` (photographs from above).
   - **Stands for a person or a team**: `crest` (animals on round patches).

   `balloon` and `catalogue` need an image tool. The others can be drawn in SVG when the objects are simple.

If two styles would suit, show both on the same three objects instead of describing them.

Write the result as a family sheet, following [The family](references/family.md), and save it in the user's project, not in this skill. Every later icon starts from that file, unchanged.

## 3. List before drawing

One line per icon: `file-name: the object to draw, in a few concrete words (where it will be used)`.

```text
refund: a banknote with an arrow curving back over it (payments page)
waiting-list: three numbered tickets on a hook (closed sessions)
```

Show this list to the user.

- Choose an object people recognise in a second, and linked to this product. The third lightbulb for "idea" says nothing. If a competitor could use the drawing unchanged, look for a closer object: the product's own tools, places and gestures.
- One idea per icon. An object plus a small sign is the most a drawing can carry.
- Each icon must be told apart from the others by its outline alone.
- If two ideas call for the same object, change one of them.
- The same thing is always drawn the same way: one person, one document, one plus sign for the whole set.
- Avoid symbols that depend on a culture, a religion or a flag unless that is the subject.

## 4. Prove the style on three

Make three very different icons: one round, one long, one detailed. Place them next to the reference, at real size. Correct the sheet until all four look like the work of one hand. Get the user's approval here: it is the cheapest moment to change direction.

If the only tool draws whole sheets, the first sheet plays this part: agree on it before ordering the next.

## 5. Make the set

**Drawn in SVG**: follow the drawing rules in [The family](references/family.md).

**Generated**: read these three pages in this order.

1. [Image tools](references/tools.md): which tool to use, what it costs, where its key lives.
2. [The request](references/request.md): the text to send, for one icon, a full sheet of 16 or an incomplete one.
3. [Generated images](references/generated.md): image or sheet, cutting, background, tracing, repairs.

With approved icons as references, one image per icon keeps the family best. Without references, order the set on shared sheets of 16 (4 × 4), or 9 (3 × 3) when the objects are wide or detailed. A sheet helps the icons agree; it does not guarantee it.

Add a logo or a word afterwards, from its original file. Generated letters and logos come out wrong. Place it on a flat part of the object, along its perspective, and check it at full size.

## 6. Cut, for images

```sh
uv run <skill folder>/scripts/cut-sheet.py raw/sheet.png icons/ --grid 4 --names refund,waiting-list,…
```

This default mode suits clean edges. For a shadow, a pale object or a photo, `--mode soft` is explained in [Generated images](references/generated.md). Exit code 1 means the files are written but a remark needs your eyes. Always open `overview.png`, remark or not.

## 7. Check the set

For SVG files:

```sh
node <skill folder>/scripts/check-icons.mjs icons/ --playwright <folder>
```

It compares frames, colours and stroke widths, and finds text, embedded images and empty files. With Playwright, it measures the icons as they are drawn: the width of a line after every enlargement, the share of ink, the margins. Without it, leave out the option: widths are read as they are written, a part enlarged in its group passes unseen, and the script says what it did not measure. Correct or explain each ✗. A · about ink or margins only tells you where to look: an arrow is rightly lighter than a house.

It cannot see a bad drawing. So also look at three views, in a browser or converted to PNG with the tools at hand (`qlmanage -t` on macOS, `rsvg-convert` elsewhere):

1. **All together**, same size, next to the reference. Which one stands out? That one is wrong.
2. **At real size**, on the real backgrounds, light and dark. A dark outline disappears on a dark background: plan a light border or a second version. State the smallest size at which the set still reads.
3. **As plain outlines**, filled with one colour. Can you still tell them apart?

Use the family sheet as you look. The first view shows differences of width, corners, viewpoint and light, and an icon with more parts than its neighbours. The second shows an accent that shouts louder than the drawing. The third shows a shared part that was drawn in two ways. For images, add a fourth look at `overview.png`: grey left at an edge or in a hole, a neighbour's piece, something cut off.

Redo the odd one out rather than adjusting the others to it. If one still fails, say which and why.

## 8. Make them move, only if asked

[Icons that move](references/animate.md) explains when it is worth it, how to split a drawing without changing it, and how to start and end the gesture. Animate one icon and have it approved before the others. Then:

```sh
node <skill folder>/scripts/check-animated.mjs animated.svg original.svg --out film.png --playwright <folder>
```

It compares the rest and the end with the original, and finds jumps, clipping and movement that ignores the person's settings. It needs Playwright; the page says what to do without it.

## Deliver

- One file per icon, named by its content in lowercase: `compass.svg`, not `icon-07-final.svg`. Transparent PNG at 512 px or more for images.
- The family sheet, so the next icon can be made in six months, and the approved originals it refers to.
- In the page: `alt=""` when a label sits beside the icon, a description when it stands alone.
- State the origin: drawn, generated with which tool, or taken from which library and licence.
- If images only show a direction, say it: a strict system with exact widths is redrawn in SVG.
