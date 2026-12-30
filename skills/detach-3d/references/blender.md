# Blender traps

> Read when Blender stops, waits, or gives a picture that doesn't match the code. Checked with Blender 5.2.1 on a Mac.

## Before the first picture

- **Nothing happens for several minutes, the first time.** Blender prepares its programs for the graphics card, once per version. On an M5 Mac it took a few minutes, then the same picture took two seconds. Wait, don't start a second one.
- **"CPU" instead of the graphics card.** It works, much more slowly. The tool looks for Metal, OptiX, CUDA, HIP and oneAPI. If none answers, update the driver.
- **"Placing things takes … s a frame."** The time goes into `pose(t)`, not into light. Look for a calculation repeated for every point, and do it once per frame.

## What changed in Blender 5

Many examples on the web are older. In 5.2.1:

- A new material has its nodes straight away. `use_nodes` is on the way out.
- The compositor is `scene.compositing_node_group`. `scene.node_tree` no longer exists.
- `action.fcurves` no longer exists: actions have layers. The kit avoids the subject by setting the interpolation of new keys to linear, and by posing each frame itself.
- The Principled inputs are called `Subsurface Weight`, `Coat Weight`, `Sheen Weight`, `Transmission Weight` and `Specular IOR Level`. `surface()` takes them in lower case, with underscores.

To see the exact names in the user's version, print them from `build()` and read the error, or ask `[i.name for i in node.inputs]`.

## Pictures that don't match

| You see | Cause |
| --- | --- |
| An object that ignores its new place | `matrix_world` is only up to date after `bpy.context.view_layer.update()` |
| A child in the wrong place | It follows its `parent`: its own location is counted from there |
| A pattern that slides over a moving shape | The materials follow the object. If `reshape()` moves the points a long way, the pattern stays behind. Move the object instead, or use a `picture()` |
| Everything blurred | The focus aims at nothing, or the scene has another size. `camera()` counts in centimetres |
| Black spots on a shape | Two faces at exactly the same place. Move one by 0.006 |
| One white frame | A shiny part reflected a lamp straight into the camera. Raise its roughness, or move the lamp |
| Coloured dots in the dark | Too few samples, or a very small bright lamp. Enlarge it |
| A thin line of background inside an `ink()` outline | The mesh has seams that aren't joined. Merge its points by distance, as `_solid()` does in the kit |
| A warning about the shot that seems wrong | `scripts/shot.py` takes the measures, on points of the object and on 40 × 40 rays across it. Read there what counts, then declare the exception in `hero()` |
| Glass with a black heart | Too few passes: raise `scene.cycles.transmission_bounces` in `build()` |

## Time

What costs most: the number of pixels, then `SAMPLES`, then glass and deep focus blur. Our 5.6 second test film at 1080 × 1350 and 40 samples took 24 minutes (about 8.6 seconds a frame) on an M5 Mac. A knitted still at 160 samples took 14 seconds.

A computer that sleeps stops the render. Suggest leaving it plugged in.

## Open the scene by hand

`--save scene.blend`, with `still`, writes a Blender file the user can open. It shows the last moment rendered, not the whole film: the movement lives in `pose(t)`.

## Someone else's file

`model("chair.glb", size=8)` returns a handle that stands on the floor, 8 units on its longest side. The file is only read, and the tool forbids any program hidden in a `.blend`. Materials come with it. Lamps and cameras from a `.blend` are left out. Animations inside the model aren't played: move the handle.
