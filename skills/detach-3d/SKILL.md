---
name: detach-3d
description: "Make a 3D picture, a short 3D film (3 to 15 seconds) or animated 3D icons with Blender, entirely in code and without opening its window: product on a set, little scene, seamless loop, transparent background, object in clay, paper, wool, wood, glass or metal. Also use to light, film or animate the user's own .glb or .blend model. Use when the request mentions 3D, Blender, a render or a miniature world. Flat icons go to Detach-icon; text, music, a voice or editing to Detach-video; an image sequence that follows scrolling to Detach-motion. Not for 3D that visitors turn in a web page, printing or technical drawing. — FR : Créer avec Blender, entièrement par le code, une image 3D, un petit film ou des icônes 3D animées : objet mis en scène, monde miniature, boucle, fond transparent, ou animation d’un modèle .glb ou .blend. Pas pour la 3D manipulable dans une page web, ni pour l’impression 3D."
license: Detach Instance Licence, see LICENSE
metadata:
  version: "0.3.0"
---

# Detach-3d

You build a small set, light it, film it, then look at your own pictures and repair what is weak. The first version always looks like a computer made it. The rounds of looking are what change that.

Talk to the user in their language. You need Blender 5, Node.js 20 and `ffmpeg`. Blender is free: https://www.blender.org. Don't install anything without agreement.

`<tool>` below means `node <skill folder>/scripts/render.mjs`. It starts its own Blender in the background, with factory settings. Never work in a Blender window the user has open. Exit code 1 means "done, but look at this".

For one icon or a set, a transparent background, or a loop for a web page, read [3D icons](references/icons.md) as well.

## 1. Agree on the picture

Settle five things, in one message. If the user asked you to decide, choose and say what you chose.

- **The subject**: one object or character that everything else serves.
- **What happens**, for a film: a beginning, a surprise, and something more after it. One sentence each.
- **The material**: what the subject would be made of if somebody built it on a table. Read [Materials](references/materials.md).
- **The format**: 1080 × 1350 unless told otherwise, 30 pictures a second, 4 to 6 seconds for a first film.
- **The wait**: a few seconds of film can take minutes or hours to render. Ask how long is acceptable.

If the user has a model, ask for the `.glb` or `.blend` file. `model()` in the kit brings in its shapes and never writes to it. Check that they may use it.

## 2. Write down what happens

In `STORY.md`, one line per moment, with its second:

1. The first picture is already worth looking at, and something already moves.
2. The main action, with one clear change.
3. A short rest, just before the strongest moment.
4. The strongest moment.
5. A consequence. Someone reacts, something falls, a light goes out. Without it the film is over too soon.
6. A last picture that can be looked at for half a second.

For a still, one line is enough: what we notice first, then second.

## 3. Build

```sh
cp -r <skill folder>/assets/starter my-scene
<tool> sheet my-scene --at 0,0.7,1,1.4,2.9 --out look/1.jpg
```

`scene.py` is yours. `kit.py` holds shapes, materials, lamps and the camera: read it, use it, change it. Replace the pebbles completely.

- `build()` makes things, once. `pose(t)` places them at second `t`.
- `pose(t)` depends on `t` alone: no counter, no `random`, nothing remembered from the previous frame. `chance()` and `drift()` give variety that is always the same. The tool checks one moment twice and tells you.
- The seconds are written once, at the top of the file. Everything else refers to them.
- Move objects, lamps and the camera with `put()`. A shape that bends goes through `reshape()`.
- `hero(o)` in `build()` names the main object. The tool then measures the shot, see step 4.
- `LOOP = True` declares a film that repeats. `TRANSPARENT = True` removes the background, and the film becomes a `.webp`.
- One unit is one centimetre of a small object. Lamps and focus in the kit are set for that size.

[Movement](references/movement.md) covers weight, timing, reactions, and taking an object apart to show what is inside. [Light and camera](references/light.md) covers the rest of the picture. Something behaves strangely? [Blender traps](references/blender.md).

## 4. Look, and repair three things

At least three rounds. More if the picture still improves.

1. Make a contact sheet of the moments in `STORY.md`. It takes seconds.
2. **Open it.** Then open one or two stills at `--size 0.8`.
3. Write the three weakest points in `ROUNDS.md`, in plain and unkind words: "the drawer hides the heads", "the flame looks like a bulb".
4. Repair those three. If the same thing fails twice, make it another way instead of adjusting numbers.

Each `sheet`, and each `film` before it starts, also **measures** the objects named with `hero()`, through the camera of that moment. It reports the frame, the value and what to try when one is:

- cut by the edge or outside the picture;
- smaller than 3 % of the picture;
- more than 40 % hidden by something else;
- floating above what is under it, or sunk into it. A transparent scene without a floor skips this one.

When it's intended, say so in the scene: `hero(o, cropped=True)`, `flying=True` or `flying=(0.8, 1.35)` for the seconds of a jump, `share=0.01`, `seen=0.3`, `slack=0.1`. The tool measures, it doesn't judge: a dull picture passes. It looks at the moments of the sheet, so a fault between two of them can escape it. Glass doesn't count as hiding. Cushions and blankets mislead it: something lying under a cover is reported as hidden and sunk, so declare it.

Ask each time: is the subject the first thing I see? Can I tell what it is made of? Is anything floating, cut, or passing through something else? Is there an empty half? Would someone who knows nothing understand the story?

Then look at the movement, which a sheet of chosen moments hides:

```sh
<tool> sheet my-scene --at 1.7-2.5 --size 0.2 --samples 12 --out look/fast.jpg
```

Do it for every fast passage. Look for something that arrives in two frames, jumps, trembles or crosses a wall.

## 5. Announce the time, then render

```sh
<tool> still my-scene --at 0 --out picture.png    # a still
<tool> film my-scene --out film.mp4               # one final frame, and an estimate
<tool> film my-scene --out film.mp4 --go          # everything
```

The first `film` command stops after one frame. Tell the user how long the rest will take **before** adding `--go`. Too long? Lower `SAMPLES` first and compare the same frame, then the size, then the length.

Frames wait in `film.frames`. If the computer sleeps or the command is cut off, run it again: finished frames are kept. If the scene changed in between, it refuses to mix the two versions, and `--force` starts again from zero.

## 6. Check the film

At the end, the tool reports missing, black or blank frames, a flash that lasts one frame, long stillness, and a loop that jumps, pauses or changes speed where it joins. A fast object can look like a flash: open the frame and judge.

Then take pictures out of the finished `film.mp4` and look at them, the first and the last included. You see frames, not a film. Say so, and ask the user to watch it at full speed.

## Hand over

Give the picture or the film first, then the scene folder. Say how many rounds you did, how long the render took, what is still weak and what nobody has checked. Mention the author and licence of any borrowed model. Delete `film.frames` only when the film is accepted.

The film has no sound. For music, a voice or a title, put the clip in a page made with `detach-video`: `<video src="film.mp4" muted data-at="0">`.
