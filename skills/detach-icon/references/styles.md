# Ready styles

> Read when no approved icon exists, to pick a starting point. Read the first section and the style you chose, not the nine.

Each style is a small invented world with one material and one habit. Copy its lines into the family sheet, then replace the colours and the habit with the project's. The **text** goes word for word into an image request; a set drawn in SVG only needs the other lines. Measures are for a frame of 24 units.

What a style does not say follows [The family](family.md): margins, angles, shared parts. Backgrounds are `#808080` for cutting. The colours below stay clear of it; when you change one, keep at least one of its red, green or blue values 60 or more away from 128, or take another background.

## Drawn in SVG

### pen

**Text**: Drawn with one technical pen on an open sheet. The line keeps one width, 1.75 units out of 24, with round tips. Each outline is interrupted once, as if the pen had been lifted. Nothing is coloured in.

- Ink `#16324f`. The interruption is 2.5 units long, always at the lower right: this is the habit of the set
- At 24 px, centre the straight lines at .875 on the left and at the top, .125 on the right and at the bottom (3.875 and 20.125, for example): the outer edge falls on a pixel and stays sharp. [The family](family.md#drawing-in-svg) explains why
- Corners 3, so the drawing stays supple. Four strokes are enough; a fifth must replace another
- Fails when two lines run closer than 2.5 units: they merge at 20 px

### stencil

**Text**: Sprayed through a metal stencil: whole shapes in one ink, cut into two or three islands by narrow straight gaps. Square ends, crisp edges, even ink.

- Ink `#b3261e`. Gaps 1.25 wide, all vertical, each starting on a whole unit so that one of its edges is sharp at 24 px
- Corners 1. No part smaller than 3 units, and no hole other than the gaps when it can be avoided
- Fails when a gap separates something that must stay joined, like a handle from its cup. Also tiring by the dozen: keep it for a menu or a few marks

### cutouts

**Text**: Coloured papers cut with scissors and laid on each other. Edges are straight but never quite parallel. Two papers per object, a third for one small piece. No contour, no thickness, no shade.

- `#17406d` below, `#ff8552` above, `#ffe066` for the small piece; `#0b8457` may replace the blue when the subject is alive
- Each paper leans by 3 to 6 degrees, always clockwise
- Fails when the tool invents a fourth paper. Repeat the values and the number of papers

## Drawn in SVG, or generated if it needs more life

### comic

**Text**: A panel from a printed comic. Black-violet ink, heavier under the objects than above them. Flat colours, and shade made only of three parallel slanted strokes. Rounded, slightly squashed proportions. The object stands in emptiness.

- Ink `#241436`, 2 units above and 3 below; colours `#ff5c39`, `#ffd23f`, `#2ec4f1`, paper `#fff6e0`
- The three slanted strokes are the habit: same slope, same place, lower right
- No faces, unless every icon has one
- In our trial the tool also hatched the ground beside the objects. If you want none, add "no strokes outside the object"
- Fails when the tool replaces the strokes with a blurred shade. Ask again once, then cut in soft mode

### vinyl

**Text**: Labels peeled from a sheet, seen flat from the front. A cream margin of constant width runs around each subject, and its lower left corner is slightly lifted. Colours are dense, with one straight band of light crossing the surface.

- Margin `#fff8e7`, 1.75 units; colours `#e4003a`, `#ff9f1c`, `#00798c`, `#3a0ca3`
- The lifted corner and the band of light keep the same angle everywhere
- The margin is part of the label: cutting must keep it. On a cream or white page it disappears, so test it there
- Flat mode without the band and the corner, soft mode with them

### crest

**Text**: Animals as club emblems, embroidered in two threads on a round felt patch. The head only, in profile, turned to the right, built from a few large pieces. A stitched ring closes the patch.

- Felt `#f3e9d2` or `#0b3c49`, threads `#e76f51` and `#fefae0`; two colours of felt for the whole set at most
- Patch 22 units wide, ring 1 unit, muzzle or beak always at the same height
- What tells animals apart is ear, horn, beak: check them as black shapes first
- Cut around the patch, never around the animal. In our trial the felt came out closer to leather, with a real relief: say "flat embroidery" twice if that matters

## Generated

### village

**Text**: Pieces of a painted wooden model village. Each object is a simple block construction standing on its own thin square base, seen from above one corner. Every face has one plain tone: light on top, middle on the left, dark on the right. No light spots, and nothing around the base.

- Walls `#fff1d6`, roofs and lids `#d1495b`, details `#edae49`, base `#00798c`
- Isometric view: edges drop one unit for two across. Bases have the same size and face the same way, which lines the set up without effort
- Five blocks at most on a base. If the object needs only that, build it in SVG
- Plain faces cut well in flat mode. Fails when one base is turned: redo that icon

### balloon

**Text**: Party balloons made in the shape of objects, filled to the same pressure. Satin film, a fine welded seam around the edge, small folds near the seam. A large pale window reflects once on each. They hang in the air, and nothing touches or darkens the background.

- `#f72585`, `#ffba08`, `#3a86ff`, `#ffffff`; one colour per balloon, two if the object has a clear second part
- The seam is the habit. Camera at the height of the object, turned a quarter to the left
- Remove thin parts from the subject: a balloon cannot hold a needle or a string
- Soft mode always, above all for the white one

### catalogue

**Text**: Real objects laid on a table and photographed from directly above, in the pale even light of an overcast day. True materials with slight signs of use. Each one complete, alone, at a scale comparable with the others.

- The objects bring the colours. Give only one shared element, such as a small brass tag or a green cord
- Seen from above, some objects say nothing: a cup becomes a circle. Choose another object, or lay it on its side
- Check how things work: number of keys on a lock, sense of a thread, closing of a lid. Never show an invented object as a product for sale
- Grey metal on a grey table cannot be cut by colour: the wrench and the camera came out full of holes in our trial. Soft mode gave them back whole. Use it, or the background removal of the user's image tool
- Shadows appear even when they are refused. Keep them with soft mode, or cut closer
