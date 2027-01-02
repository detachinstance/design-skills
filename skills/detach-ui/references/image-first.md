# Image first

> Read when the interface is drawn as an image before being coded, or when such an image has to become a page.

An image helps to settle composition, proportions, space and colour. It does not prove that the product works: judge the look and the function separately. If the image is already approved, go straight to "From image to page".

## Ask once

See whether the user's environment can make images. If it cannot, build in code, without complaint and without asking for a key.

If it can, and the user said nothing about it, add one question to the message that shows the direction: do they want the interface drawn first, and should the page follow? Drawing then building is worth recommending when the look matters most. Building directly is faster. A drawing alone is enough for a discussion. Give the number of images and the cost, or say that you do not know it. Their answer gives permission for that number. If they want the page too, go on to the end without a second stop.

## Prepare

**The reference.** To change part of an existing screen, give the tool a real capture, and name what is fixed and what may change. To borrow a style, give the image and say which relations interest you. If the image was not really given to the tool, say "inspired by a description". To copy exactly, the image serves to measure and compare, and only a missing picture is generated. No reference at all is fine: start from the direction.

**The split.** Layout, text, controls, ordinary icons and living charts will be code. Photographs, illustrations and special brand visuals will be separate files. Reuse good originals. Never redraw a logo.

**The order of attention.** Follow how people look and act. In a workspace, what they must judge comes first, and analysis, secondary figures and history have different weights. On a brand page, think of how image and type meet from section to section. In a game, the world enters by drawings and colours while values stay readable. Sidebar, figures, curve and table is not an answer by itself, nor is it forbidden. Unusual scale, overlap and cropping are welcome if you can say how they will be coded and what they become on a phone.

**The size.** Do not confuse the screen, the height of the page and the pixels of the image. A phone screen of 390 × 844 may come out as an image 1024 px wide. Its layout is still 390 px.

## Drawing one screen

For a workspace, a component or a quick sketch, about 45 to 65 words. For example:

> Desktop screen for a bicycle repair workshop, French interface, 1536x1024. Fine small-scale layout with wide margins. Cool white ground, narrow icon rail, today's repairs as one open list, the selected bicycle on a pale blue area to its right with a simple exploded drawing. One orange mark for the late repair. Plain line icons, no logos.

Look at what it does. The bicycle is the **one centre**: the ground and the quiet structure take most of the surface, the centre is the only large coloured area, and the late repair is a single mark. On a dark tool, the centre can be a deep card. An existing product keeps its own colours: name them.

The **data is drawn**, here as an exploded view. Elsewhere it can be capsule bars with only the highest coloured, a dial, a route between steps, or aligned rows with quiet statuses. Two or three such elements are enough.

"Small-scale" and "wide margins" set the **scale**. Words like "huge" or "thick" enlarge everything, the menu included. Exact titles and figures do the same, because the model enlarges the text to draw every letter. They come with the code.

To change one part of an existing screen, begin with what stays, the menu, the scale and the palette, then name the area to replace and what goes there.

Describe the experience rather than piling up style names. If "magazine" brings irrelevant paper and slogans, remove the word instead of adding others. Describe a typeface by shape, weight, width and spacing. Other states go in the note, not in the same image.

## Drawing a long page

A landing page is a computer page seen from top to bottom. It is neither a phone screen nor a poster. Choose the first screen from [First screens](first-screen.md), then about four sections. Each takes its form from the product, two neighbours never share a composition, and the end keeps the same language instead of falling back on a standard form and footer.

**For a real page, draw one wide image per section** (1536 × 1024). The first section fixes the logo, type, corners, colours and margins: correct it until it is right. Then draw every other section with **that same first image** as its reference, not the previous section. Small differences would add up, and letters and colours would drift. Each time, say what the section contains, whether it has a menu or footer, and that the menu is not repeated.

**For a cheap overall sketch, draw one tall image** (1024 × 1536). State that it is a computer page from menu to footer and not a phone, with small text, expressive titles and open space.

Open each result at the size of the real screen. Check the content, the idea, the order of importance, the reading, and that it can be coded. For a new attempt, name one main problem, what must stay, and the one thing you change. Grain and glows do not repair a design.

## Picture or code

Before building a drawing with several pictures, let the user decide what each part becomes. It prevents two bad surprises: a painting imitated with shapes in code, and a picture that contains text nobody can translate.

Suggest for each part: **code** for text, controls, charts, flat shapes and anything that changes; **picture** for light, texture, people, objects and painted matter; **existing** for a logo or photo they already have; **drop** for what the drawing invented. A frame and the view inside it are two parts if one of them moves or changes. Then:

```sh
node <skill>/scripts/parts.mjs parts.json
```

`--help` shows the file to write. The page numbers the parts on the drawing, puts the open questions first and gives a sentence to copy back. Each new picture says what it costs. Their answers also approve that number of pictures, not more. For a second round, mark what they accepted as `agreed` and keep their remarks apart from your new proposals.

Skip this page when the drawing has one picture or none: one sentence is enough.

If the lettering matters and its typeface is unknown, `typeface.mjs` finds a near one: [Tools](tools.md#typefacemjs).

## From image to page

The image guides style, colours and proportions. It is not a plan to trace. Never put the whole image behind the page, and do not fix everything with absolute positions to reproduce its squeezed gaps and false letters.

### A clean background

Do not crop a blurred area out of an image full of text, and do not describe the background again from memory: subject, light and scale would change. Give the approved image back to the tool. Ask it to keep subject, size, angle, light and colours, to remove every text, menu, button and chart, and to complete what was behind them. This costs one more image: count it in the first agreement. Everything removed is rebuilt in code.

If leaves or mist passed in front of the interface, also make a transparent foreground image, and stack background, interface and foreground, the last with `pointer-events: none`.

### Measure, then let it breathe

```sh
node <skill>/scripts/image.mjs measure design.png --css-width 1440 --colour ground=16,16,80,30 --box stage=420,110,900,700
```

Take colours and horizontal proportions from the image, not the vertical gaps. `--cut` extracts an isolated object if it is large and clean enough.

The drawing is squeezed: a tool fits a whole page into one frame, and the first thing lost is the empty space. Set the height from the reading, not from the image. On a **landing page**, the first screen fills most of the window and lets the next section show. A visitor should then see about one section at a time: if two complete sections fit in the window, the space between them is too small. The gap between sections is at least twice the gap between a title and its content. A long page of five sections often ends up four or five windows tall. In a **workspace**, remove the window drawn around the interface, let it fill the screen, and size rows by the finger or the pointer that must hit them. One spacing step separates areas, the same step or a smaller one separates what is inside. An existing project keeps its routes, components and variables: a complicated image is no reason to rebuild the library.

False letters, wrong characters and invented slogans become real text in the product's language, with the same importance and rhythm. A real brand that slipped into the image is removed, or replaced by an example marked as such.

### Compare

```sh
node <skill>/scripts/shoot.mjs page.html --sizes 1536x1024 --against design.png --out shots
```

Use the size the image represents, and look at both. If you were only asked what differs, answer with a list and change nothing: what is missing, what moved and by how much, what has another colour or size. A spelling mistake in an approved design is not copied: write the right word and tell the user. Name the parts that must survive with `--zones`, to learn which one is missing or moved rather than how many pixels differ: [Parts of a drawing](tools.md#parts-of-a-drawing). Keep the approved image untouched: compare with that file, never with a version edited since. What is usually lost:

- **The light.** A veil laid over a bright sky turns it grey. Make the menu readable with dark letters or a solid button. Light text needs a local, gentle darkening behind it, and a measured contrast.
- **The edges.** A subject that left by the bottom now floats in the middle like a sticker, or `object-fit: cover` cuts it. Prepare the background in the ratio of its container.
- **The size.** Measure what share of the first screen the picture takes in the drawing, and keep that share in the page. It easily shrinks to a strip.
- **The calm.** A footer without a line has gained one.

Then check the phone and use the page.
