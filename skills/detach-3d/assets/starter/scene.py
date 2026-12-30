"""Three clay pebbles. The last one takes a run-up and climbs on top.
1 = 1 cm. build() makes things once. pose(t) places them at second t, and depends on t alone."""
from kit import *

WIDTH, HEIGHT, FPS, SECONDS = 1080, 1350, 30, 3
SAMPLES = 64   # light samples of the final picture
BLUR = 0.4     # share of a frame during which the shutter is open. 0: every frame is sharp

# --- when things happen, all in one place ---
CROUCH, JUMP, LAND = 0.35, 0.80, 1.35

it = {}


def pebble(name, wide, tall, material):
    n = 40
    side = [(wide * math.sin(math.pi * k / n) ** 0.7 + 0.001, tall / 2 - tall / 2 * math.cos(math.pi * k / n)) for k in range(n + 1)]
    return lathe(name, side, material, 72, wobble=0.07)


def build():
    air("#cfdcff", 0.30)
    sweep(paper("ground", "#f0b8a0"))
    it["low"] = pebble("low", 2.1, 1.5, clay("ink", "#2f4858"))
    it["mid"] = pebble("mid", 1.55, 1.3, clay("sand", "#f2dfb4"))
    it["top"] = pebble("top", 0.95, 1.15, clay("coral", "#e4572e"))
    hero(it["top"], share=0.02, slack=0.12, flying=(JUMP, LAND))    # what the tool measures. Clay sinks a little into clay
    lamp("key", (-7, -6, 11), (0, 0, 1), 5, 1500, "#fff0da")       # large and warm: the sun through a curtain
    lamp("rim", (8, 7, 7), (0, 0, 2), (3, 6), 900, "#bcd4ff")       # cool, from behind: it draws the edge
    lamp("wall", (0, 14, 20), (0, 36, 6), 14, 5000, "#ffd9c4")      # keeps the background alive


def pose(t):
    hit = spring(t, LAND, 2.6, 7) - (1 if t > LAND else 0)          # the pile gives way, then recovers: 0 at rest
    dip = -hit * 0.22
    put(it["low"], "scale", (1 + dip * 0.35, 1 + dip * 0.35, 1 - dip * 0.6))
    low = 1.5 * (1 - dip * 0.6) - 0.16
    put(it["mid"], "location", (0.15, 0, low))
    put(it["mid"], "scale", (1 + dip * 0.7, 1 + dip * 0.7, 1 - dip * 1.2))
    goal = low + 1.3 * (1 - dip * 1.2) - 0.10

    # In the air: steady sideways, and up and down as gravity does it.
    k = clamp((t - JUMP) / (LAND - JUMP))
    height = goal * k + 4 * 2.1 * k * (1 - k)
    put(it["top"], "location", (mix(3.7, 0.05, k), mix(-1.4, 0, k), height))
    squash = 0.34 * part(t, CROUCH, JUMP - 0.08) * (1 - part(t, JUMP - 0.08, JUMP + 0.04))
    stretch = 0.22 * bump(t, JUMP + 0.10, 0.16) + 0.14 * bump(t, LAND - 0.05, 0.12)
    tall = 1 - squash + stretch + (hit * 0.42 if t > LAND else 0)
    put(it["top"], "scale", (tall ** -0.5, tall ** -0.5, tall))      # squeezed clay goes sideways: the volume stays
    put(it["top"], "rotation_euler", (0, -0.55 * math.sin(math.pi * k), 0.5 * k))

    way = part(t, 0.3, 1.9)
    camera(Vector((1.8, -19, 6.6)).lerp((-0.8, -17.6, 5.4), way + 0.03 * t), Vector((1.4, 0, 2.2)).lerp((0, 0, 2.2), way), 66, 6.5)
