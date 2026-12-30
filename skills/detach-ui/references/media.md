# Media

> Read when a page needs photographs, drawings, textures, objects, 3D or film.

An image is where the design starts, not what fills the hole at the end. If the page could keep one image, one title and one action, which image would deserve the place?

## Does it need one?

Give each image one job: show the thing, explain a relation, or set a mood. No job, no image. What the image already says, the text does not repeat. If the idea or the composition is weak, correct that first: more images will not save it. Tools use images too, such as thumbnails, maps and plans, when they help to decide. A page of pure data does not need atmosphere.

If it could illustrate any other site, look for another.

## Picture or code?

| The subject | Make it as |
| --- | --- |
| Plant, food, person, place, material | A real picture, found or made. A thin line drawing cannot replace it |
| Plan, ticket, gauge, chart | A drawing in SVG. Solid shapes work better than a complicated scene. The best ones also inform: a state, an hour, a quantity. Give it a text equivalent |
| Product with options, cutaway, anything that changes at each click | SVG with volume, joints and surface detail, or canvas or 3D. A fixed photograph would contradict the control. Keep photographs for mood and close-ups |
| Something people turn, pile up or push | Real-time 3D, below |
| Text, buttons, forms, labels | Always code. An image of an interface cannot be selected, read aloud or corrected |

Look first at what already exists, by opening it and not by its name. If something good is there, design around it. If nothing can be found or made, use a placeholder and write a brief: subject, angle, material, light, empty area, size. An offline page can still use images made beforehand and stored with it.

## Making one

Use the image tool the user already has: in the assistant, a connected service, or their own account. **Before any generation that costs money or credits, say what you will make, how many, and the price if the tool gives it, and wait for a yes.** One agreement covers the images described, not the next ones. If no tool exists, do not ask for a key and do not install anything. Say it once and continue with the other sources.

When a tool gives an uncertain answer, look at its history before asking again, or you will pay twice. Never write over an earlier image.

### The request

Generated images usually fail by excess: detail everywhere, nothing to look at, no link with the page. A good request leaves room:

> A brass desk lamp taken apart on a workbench, photographed from above, morning light from the left, soft shadows, fine scratches on the metal. The parts occupy the right half, and the left half is bare wood, evenly lit. At least a tenth of the width stays empty between the parts and that area. No text, no logo, no hands.

What makes it work:

- **The subject comes from the product**, from what it handles or replaces: plans, ledgers, specimens, instruments.
- **The medium shows a hand or a physical trace**: photograph, painting, scientific plate, technical drawing. A strict interface likes a warm picture, a loose painting likes a strict layout. 3D rendering is for products that are objects. For software, no glass, no chrome, no glowing particles.
- **The place of the text is described**, plain and with a margin, or a narrow screen will bring text and subject together.
- **The background is chosen.** A photograph of a place keeps its real place and light. Forcing the page's colour behind it gives a catalogue cut-out. An object that floats on the page has the exact page colour or transparency, and no shadow on the ground: add that with `filter: drop-shadow()`.
- **People** are in an ordinary moment, not smiling at the camera. No excessive contrast, no studio showroom.

For an idea, or a before and after, reduce the large areas to one tone, plain volumes or blur, and keep colour and detail for the point that matters. On a brand page, a picture of your own interface in a box is not a main image. Show the product further down, or beside it.

For a technical service with nothing to photograph, look for the thing it treats, the tool it replaces or the step that matters. If you find none, let type lead. Do not go back to glass spheres, glowing brains and floating blocks.

### Judge it in the page

Not in an image viewer. Ask for the shape of its real place, large enough for a dense screen. If it does not work, change the request and note what you changed. Do not bend the layout around a bad image. Make a few that really differ, and keep the one that is easiest to compose with, not the most spectacular. Settle one before making the family, and keep the same light, colour temperature and moderate saturation in all of them. A filter added at the end does not make a family. When comparing two designs, give them the same images at the same quality, or you will be comparing images.

## Joining it to the page

Prefer subjects that can connect: an object across two sections, a line that leaves the picture, a model or map that can carry labels. A complete landscape connects with nothing.

Then look at the places where image and page touch.

- **Corners.** Measure their colour and match the ground. On a light page, `mix-blend-mode: multiply` or a soft edge hides the difference. No frame, no shadow around it. A long capture can fade out at the bottom rather than be cut.
- **Transparent edges.** On the final ground, look for a pale line or remains of a checkerboard. Look at the transparency itself, not at the file type.
- **Lines.** Where a line should continue across the page, cut it from the picture and continue it in SVG, so that it follows the layout at every width. Place labels from their position in the image. On a phone, turn them into a list below.
- **Crop.** On a small screen, crop to the subject. The end of the page can reuse a detail of the same image.

Two other ways to use pictures:

**A painting as a stage.** Imagine a booking tool shown on a loose gouache of the sea, cropped until it is nearly abstract. The painting stays still and shows all around. In front of it, the real interface, simplified and strictly black and white, changes as the page scrolls: a calendar, then a confirmed table. All the colour comes from the painting, and the looser it is, the more precise the interface looks. Each view makes one point and blurs the rest: to compare two waiting times, two bars of different lengths are enough. Use one painting for the page, or two or three places in the same technique. More would turn it into decoration.

**One treatment for many sources.** Old paintings, sculptures and photographs from everywhere come together when they are turned into strong black and white and mapped to two colours of the page, or into halftone dots. The photographic look disappears and they agree with the grid.

## A family of images

For characters, prizes, props and collections, write the style once, with one line each for technique, angle, light, material, proportions and palette, and use it in every request. Members differ by their outline, not only by colour: check at the real size.

The states of one character, such as growth, front and back, or open and closed, come from its first image as a reference, with the same baseline for the feet. On a sheet of several, leave transparent space between them, and cut along the outline, not along a regular grid. What turns or falls has two sides, a closed edge, and no painted light that contradicts the scene.

## Finding real material

Search with the subject's own names, in the language of the place, one or two words, then a medium or a period. Look at the image before choosing.

- **Museums with open collections**: The Met, Art Institute of Chicago, Cleveland, Rijksmuseum, Paris Musées, and for Japan ColBase and Japan Search.
- **Libraries**: Gallica, and the Library of Congress, which also holds old maps and the engineering drawings of HABS/HAER.
- **Science**: Wellcome Collection, NASA with its films.
- **Everything**: Wikimedia Commons.
- **Textures and models**: Poly Haven, ambientCG.

**Rights belong to each item, not to the site.** Public domain and CC0 can be published. CC BY needs the credit on the page. CC BY-SA also asks that a modified version carry the same licence. When the item's page is not clear, check before using it. When it does not allow publication, it can only inform you about a period, a composition or a material: do not have it imitated closely. Being able to download a file gives no right to publish it. Keep a `SOURCES.md` beside the images: file, title, author, address, licence, date, what you changed.

For textures, use the colour map, not the preview of a ball, and look at all four edges, since some repeat in one direction only. In three.js, colour maps are sRGB, roughness and normal maps are linear, and normals follow the OpenGL convention.

## Real-time 3D

Use it when people turn an object, when things pile up, collide or swing, or when glass and metal change with the angle. Not to look expensive, and not when one picture is enough.

Take a known engine such as three.js, with a physics library if needed. Pictures become textures and light. In a sample, keep the library and its licence in `vendor/` beside the page. In a project, use its own way of adding one. Modules need a local server: if the file must open with a double click, bundle everything into one ordinary script.

Limit pixel density to 2. Stop drawing when hidden or off screen. Without WebGL, show a still image of the same scene. With reduced motion, the result is computed and the camera stays still.

Judge the image: volume, perspective, contact shadows, distinct materials. Then use it: continuous movement, a push that is passed on. Before trusting a screenshot, check that the scene was really drawn.

## Film

Start from the end. Will the scroll or a finger drive it? Then test any position, backwards, the loading time and the memory, and do not turn a whole film into large images without measuring. Will it loop over the page? Watch the moment where the end meets the start, then the edge of the subject on the final ground.

Glass and shiny things are the hard case. A green screen leaves green in their reflections, and removing it eats their edges. Make them directly on the final page colour, then remove the background. Their reflections are painted once: do not claim that they react to what passes behind.

A story in several shots holds together when all key images are planned at once, or when each shot begins on the last image of the previous one.

## Files

Export at twice the displayed size, in WebP or JPEG, or WebP or PNG if it is transparent. Aim for a few hundred KB each. Inside the HTML, a file weighs about a third more. `node <skill>/scripts/image.mjs prepare` resizes, crops, trims and writes the `<img>` tag ([Tools](tools.md)). Describe the image, or leave `alt=""` if it is decoration.

Keep the original. For a generated image, note the request, the tool and the real cost if the tool gave them, or "not given". Never present a generated or borrowed image as a real capture, place, customer, team member or proof.
