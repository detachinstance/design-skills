# Movement

> Read when something has to move, or when a movement looks weightless, mechanical or too fast.

## The functions

| In the kit | Use |
| --- | --- |
| `part(t, a, b)` | From 0 to 1 between two seconds, gentle at both ends. A drawer, a camera |
| `spring(t, a, beats, calm)` | Goes past 1, comes back, settles. Something that springs up or lands |
| `bump(t, middle, half)` | Up and down again. A breath, a squash, a glance |
| `drift(t, seed, speed)` | A slow wander. A flame, a leaf, a hand |
| `mix(a, b, k)`, `clamp` | Between two values |

Add them together: `1.36 * spring(...) - 0.12 * bump(...)` is a rise with a small crouch before it.

## What gives weight

- **Before**: a small movement the other way, 0.1 to 0.3 seconds. It tells the eye where to look.
- **During**: something thrown travels steadily sideways and falls faster and faster. `4 * h * k * (1 - k)` is the curve of a jump of height `h`.
- **On arrival**: what receives the weight gives way too. A pile that doesn't move under a falling stone makes the stone hollow.
- **After**: heavy things settle in one swing. Light ones take three.

What is attached arrives late. Give a tail, a ribbon or a leaf the angle of its support a tenth of a second earlier: `angle(t - 0.1)`.

## How fast

Count the frames. Below about 6 frames, 0.2 seconds, people see a jump and not a movement. In our test film, a match that sat up in 3 frames looked like a mistake; in 8 it looked awake. The faster it is, the more it needs a crouch before and a rest after.

Several things never leave together: `part(t, a + 0.03 * i, b + 0.03 * i)`.

## Taking an object apart

Pieces that fly off in all directions show an explosion. Pieces that leave as hands would remove them show how the thing is made.

- **The order of a real dismantling.** What holds leaves first, then what it held: screws, shells, lid, board, battery. If a piece would have to cross another to get out, the order is wrong. Unsure how it is made? Ask, or say that the inside is invented.
- **One main axis**, the one along which the object was assembled. The inner pieces spread along it in their real order, the first out goes the furthest, and the gaps between them are alike. The eye then puts them back together by itself.
- **The shells leave sideways**, across that axis, and stop beside the core, still facing it. On the same axis they would hide what they have just uncovered.
- **The next leaves while the last still moves**, at about half of its journey. One after the other with a stop each time feels like a list; all together, nobody can follow.
- **The camera backs away with the distance**, calculated from the same number as the pieces. Moved on its own seconds, it is late and an edge gets cut, or early and the object shrinks before anything happens.
- One piece stays in place, usually the core: without a fixed point, the camera seems to move and not the pieces.

```python
# turn, way out, distance. Two shells that open together share a turn. NEXT is shorter than EACH, so the journeys overlap.
OUT = {"left": (0, (-1, 0, 0), 1.6), "right": (0, (1, 0, 0), 1.6), "lid": (1, (0, 0, 1), 2.4), "board": (2, (0, 0, 1), 1.2)}
START, EACH, NEXT = 0.4, 0.9, 0.45
home = {}    # last line of build(): home.update({n: it[n].location.copy() for n in OUT})


def pose(t):
    gone = {n: far * part(t, START + NEXT * turn, START + NEXT * turn + EACH) for n, (turn, _, far) in OUT.items()}
    for n, (_, way, _) in OUT.items():
        put(it[n], "location", home[n] + Vector(way) * gone[n])
    wide, tall = gone["left"] + gone["right"], gone["lid"]
    aim = Vector((0, 0, 1.1 + tall / 2))    # the middle of what is spread out
    camera(aim + Vector((0.35, -1, 0.3)).normalized() * (11 + 1.6 * max(wide, tall)), aim, 70)
```

Adjust 11 and 1.6 on the first and the last picture. Hold the open object for a second or more, with a slight drift, because this is the picture people came for. To close it, run the same journey backwards, a little faster, the last piece out going in first: multiply each journey by `1 - part(t, a, b)`, with its own `a` and `b`.

Then check with a passage of the whole opening. No piece passes through another, the core is visible from the moment the shells leave, and every piece can be told from its neighbour in the open picture. Declare the pieces that hang in the air: `hero(o, flying=True)`. In a model brought in with `model()`, pieces can only leave if they are separate objects; a shape in one block must be cut first, which is work to announce.

## A character without a face

Posture is enough. Upright is alert, leaning is curious, folded is ashamed. Make it look at something, wait, then react. Two that react differently say more than one that does a lot.

## Bending

Describe a line of points, from the foot to the tip, and build the shape around it. Change the angle along the line, and the length stays right. `reshape()` then moves the points. The number of points must never change.

Something that covers something else, such as a cloth, takes its height from what is under it. After every change, look for a corner that passes through: an overshoot is often the cause.

## Blur

`BLUR = 0.35` to `0.5` smooths a fast movement. It works for what `put()` moves. A shape changed by `reshape()` stays sharp in each frame, so keep its movements a little slower.
