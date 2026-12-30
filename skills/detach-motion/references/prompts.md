# Writing the prompts

> Read when images or video are generated, before the first paid try.

## Money, keys and rights first

1. List the tools the user already has: a connected image or video service, a command on their computer, or a site where they paste the prompt themselves. If there is none, write the prompts and the list of images, and let them choose. With a key for Magnific, Higgsfield, Gemini or OpenAI, `generate.mjs` places the orders: see [Ordering images and shots](generating.md). Do not subscribe for them.
2. Before each paid step, say: what will be made, how many tries, the price or credits if known, and what the images will be sent to. Wait for the answer. Start small: one image, then one short shot, then the rest.
3. A key belongs in the system's keychain, in the tool's own login page or in an environment variable the user sets. Never ask them to paste it in the conversation. Never write it in a command, a file, a report or a prompt, and hide it if an error message repeats it. Test that it exists, do not display it. If no safe place is available, stop there.
4. If the tool refuses a setting, report its answer. Do not drop the last image or change model quietly: the user agreed to something else.
5. Keep beside each result its prompt, the model, the settings and the seed, without links that open the account. `generate.mjs` writes this sheet itself.

## Key images

Describe a photograph that exists, not an animation: subject with its identity sheet, position, size in the frame, light, view, background. With several reference images, say what each is for: "Image 1 is the real product: keep shape, colours and marks. Image 2 gives only the angle." Without a reference, a real product cannot be exact.

- **Background in the page**: ask for a truly transparent background. A painted chequerboard is not transparency. `images.mjs check` tells the difference. Then look at the edges on light and on dark.
- **Background in the film**: describe the place, the direction of the light, the shadow under the subject and the depth. They must stay the same in all images.
- **Size**: at least the display times the density, in the contract's ratio. For 960 × 540 at density 2, 1920 × 1080. Many tools accept only certain sizes: take the nearest larger one, read the real size of the result.
- **Several images**: make each from the accepted first one, not from the text alone. Put them side by side before going on.

When the same subject must travel in a straight line, such as down a rope, do not ask for two images. Make one transparent subject and place it twice with `images.mjs move`: both ends are then truly identical, and the video only has to find the gestures between them.

For a video tool, transparent images get a flat colour with `images.mjs back`: green, or magenta (`#FF00FF`) if the subject has green in it. Keep the transparent original.

## A video prompt in five sentences

Give the first and last images if the tool accepts them. The prompt then tells only the journey. Write in English for most tools, in this order:

1. **Which images rule.** "Start on image one and finish on image two, exactly."
2. **What moves, around what, how far.** "The lid rises 100 degrees on its rear hinge."
3. **How fast.** "The speed stays even; it begins at once and arrives only at the very end."
4. **What does not move.** "Base, engraving, light and lens stay as they are in image one."
5. **What must not appear.** One or two risks that this shot really has.

An example for a green film:

```text
Start on image one and finish on image two, exactly. The brass lid rises 100
degrees on its rear hinge until it is vertical. The speed stays even, begins at
once and arrives only at the very end. The base, the engraving, the light and
the lens stay as they are in image one. Behind the compass there is only one
flat green, #00FF00, up to all four borders: no ground, no cast shadow, no
green light on the brass.
```

For a film with its background, the last sentence describes the place instead, in the same words for every shot: "The oak table, the window light from the left and the shadow under the base never change."

## Three families of shots

Sentence 2 changes with the shot. The family tells you what the tool will get wrong.

### Somebody reacts: the body must not walk away

The tool likes to add life: a blink, a sway, a step. Say what stays planted, then the only thing that moves.

- One pose to another: "She goes from standing to raising the card and holds it for a few images." One way only; the player goes back through the same images.
- Looking from side to side: "The head turns level from far left to far right, once, and stays there."
- Looking all around: "The eyes lead and the chin follows, in one slow round: up, to the right of the picture, down, to the left, up again. We never lose sight of the nose. The shoulders could be made of stone." Give the same image for both ends. For `pointerFilm`, begin with the look upwards.
- Looking anywhere, near or far: do not ask for a film. Make separate pictures from one reference, "same subject, same frame, looking at the upper right corner of the screen", three across and three down at least.

### An object is shown: nothing may be invented

What the images do not show, the tool imagines. So the text stays short and the images do the work.

- Taking apart: number of parts, directions and distances are decided in the last image. "Each part leaves along the axis on which it was fitted, all together, and keeps its form, size and orientation." Labels are added in the page.
- Turning on itself: one checked image for each quarter, one shot between two neighbours. "The shoe turns clockwise by a quarter of a turn on its vertical axis, seen by a distant fixed lens. The sole stays at the same height." One image for both ends and a whole turn at once is a gamble: accept it only for an object nobody knows.

### The viewer travels: the world must not slip

Here the lens moves, so remove the sentence that fixes it and give a route with a pace. "The lens goes straight ahead, past the counter, under the arch, up to the clock on the wall, at walking pace, without turning." Add a key image at each landmark if the way is long.

To pass from one world to another, describe the thing that does *not* change, and describe it first: "The keyhole remains in the middle…", "The rim of the cup does not move by a pixel…", "The lens keeps its pace…". Then say what happens to the rest: it grows past the borders, only its inside is replaced, a dark coat crosses close to the lens and covers everything in the last image. The types of passage are in [Planning the shots](planning.md).

## If the film follows the hand

Every image may become a still. Ask for progress that is spread out: "By one third, the lid is halfway; by two thirds, the needle is visible; then the light reaches the dial." Without it, tools often do everything in the first second and then wait. Do not rely on image numbers. Check the real rhythm on the sheet, and cut or slow down in the page with `map`.

## Settings

Ask for 3 to 6 seconds, as a duration or as a number of images, not both. Expect a little more than you asked, often almost still at the end: `--loop` or `--until` removes it.

The first and last images usually exclude general "reference" images. When they do, the identity must already be in the two images. A seed helps to repeat a try; it does not keep a face.

Judge the movement in a low resolution if it is cheaper, but do not deliver it, and measure what the tool really returns. Do not ask in the prompt for a transparent video, an atlas or a higher rate: that is the work of `prepare.mjs`. It also removes the sound, even one that nobody asked for.

## When it fails

Change one thing per try. Say what was right and must stay, then the single fault: "Keep everything from the last version. Only the second hinge is wrong: there is one hinge." Two faults are two tries.

A list of everything forbidden weakens the prompt. Style words borrowed from other prompts do the same harm: they fill the calm areas with details nobody asked for. Name a real lens, a real light and a real material instead.

After three failures, change the shot: a smaller movement, a cut, a fixed camera. Then tell the user what it cost so far.
