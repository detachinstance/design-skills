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

## A character without a face

Posture is enough. Upright is alert, leaning is curious, folded is ashamed. Make it look at something, wait, then react. Two that react differently say more than one that does a lot.

## Bending

Describe a line of points, from the foot to the tip, and build the shape around it. Change the angle along the line, and the length stays right. `reshape()` then moves the points. The number of points must never change.

Something that covers something else, such as a cloth, takes its height from what is under it. After every change, look for a corner that passes through: an overshoot is often the cause.

## Blur

`BLUR = 0.35` to `0.5` smooths a fast movement. It works for what `put()` moves. A shape changed by `reshape()` stays sharp in each frame, so keep its movements a little slower.
