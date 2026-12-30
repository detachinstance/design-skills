# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow>=10"]
# ///
"""Cuts a sheet of icons into transparent PNG files, plus an overview to look at.

Objects are found on the whole sheet first. Each loose part then joins the icon it is closest to, so an object
that crosses its cell stays whole and a neighbour's part does not come along.

  uv run cut-sheet.py sheet.png output/ --grid 4 --names wallet,ticket,map
  uv run --python 3.12 --with "rembg[cpu]" --with "numpy<2.4" cut-sheet.py sheet.png output/ --mode soft
  uv run cut-sheet.py --test

A sheet that is already transparent keeps its own transparency, whatever the mode.
Exit codes: 0 fine, 1 files written but something to look at, 2 could not run.
"""
import argparse
import contextlib
import io
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageChops, ImageColor, ImageDraw, ImageFilter

RAMP = 42  # from "background" to "solid", in colour distance: gives smooth edges
MIDDLE = 0.34  # an icon has its centre within this share of the cell, on each side of the middle


def edge_colours(img):
    w, h = img.size
    edge = [img.getpixel((x, y)) for x in range(0, w, max(1, w // 60)) for y in (1, h - 2)]
    return edge + [img.getpixel((x, y)) for y in range(0, h, max(1, h // 60)) for x in (1, w - 2)]


def background_of(img):
    edge = edge_colours(img)
    return tuple(sorted(c[i] for c in edge)[len(edge) // 2] for i in range(3))


def is_uneven(img, bg, tolerance):
    far = sorted(max(abs(a - b) for a, b in zip(c, bg)) for c in edge_colours(img))
    return far[int(len(far) * 0.85)] > tolerance / 2


def flat_alpha(img, bg, tolerance):
    r, g, b = ImageChops.difference(img, Image.new("RGB", img.size, bg)).split()
    far = ImageChops.lighter(ImageChops.lighter(r, g), b)
    return far.point(lambda d: 0 if d <= tolerance else 255 if d >= tolerance + RAMP else round((d - tolerance) * 255 / RAMP))


def soft_alpha(img, grid, remove):
    """One cell at a time: the model works on a small image, a whole sheet would lose its detail."""
    w, h = img.size
    alpha, extra = Image.new("L", img.size), round(min(w, h) / grid * 0.06)
    for row in range(grid):
        for col in range(grid):
            box = (max(0, col * w // grid - extra), max(0, row * h // grid - extra),
                   min(w, (col + 1) * w // grid + extra), min(h, (row + 1) * h // grid + extra))
            found = remove(img.crop(box))
            alpha.paste(ImageChops.lighter(alpha.crop(box), found), box[:2])
    return alpha


def model_remover():
    from rembg import new_session, remove
    session = new_session("u2net")
    return lambda cell: remove(cell, session=session).getchannel("A")


def pieces(mask):
    """Connected areas of a small black and white image: list of (pixels)."""
    w, h = mask.size
    left, found = {i for i, v in enumerate(mask.tobytes()) if v}, []
    while left:
        start = left.pop()
        stack, area = [start], [start]
        while stack:
            i = stack.pop()
            x = i % w
            for j in (i - w, i + w, i - 1 if x else -1, i + 1 if x < w - 1 else -1):
                if j in left:
                    left.remove(j); stack.append(j); area.append(j)
        found.append(area)
    return found


def share_out(areas, grid, w, h, gap):
    """Gives each piece to a cell: {(row, col): pixels}, and what was unusual."""
    cw, ch, notes, parts, icons = w / grid, h / grid, [], [], {}
    for area in areas:
        xs, ys = [i % w for i in area], [i // w for i in area]
        x, y = sum(xs) / len(area), sum(ys) / len(area)
        cell = min(grid - 1, int(y / ch)), min(grid - 1, int(x / cw))
        central = abs(x / cw - cell[1] - 0.5) < MIDDLE and abs(y / ch - cell[0] - 0.5) < MIDDLE
        parts.append({"area": area, "box": (min(xs), min(ys), max(xs), max(ys)), "cell": cell, "central": central, "at": (x / w, y / h)})
    parts.sort(key=lambda p: -len(p["area"]))
    loose = []
    for p in parts:  # the largest central piece of each cell is its icon
        if p["central"] and p["cell"] not in icons:
            icons[p["cell"]] = p
        else:
            loose.append(p)

    def distance(p, q):
        a, b = p["box"], q["box"]
        return max(b[0] - a[2], a[0] - b[2], b[1] - a[3], a[1] - b[3], 0)

    limit = gap * min(cw, ch)
    while loose:
        # Always the closest pair first: an icon grows, and reaches the next part of a chain.
        d, k, cell = min(((distance(p, q), k, c) for k, p in enumerate(loose) for c, q in icons.items()), default=(None, 0, None))
        p = loose.pop(k)
        if d is not None and d <= limit:
            q = icons[cell]
            q["area"] = q["area"] + p["area"]
            q["box"] = tuple(f(m, n) for f, m, n in zip((min, min, max, max), q["box"], p["box"]))
        elif p["cell"] not in icons and len(p["area"]) > cw * ch / 100:
            icons[p["cell"]] = p
            notes.append(f"cell {p['cell'][0] * grid + p['cell'][1] + 1}: the icon is far from the middle, check that it is not a neighbour's part")
        else:
            notes.append(f"a loose part at {p['at'][0]:.0%} from the left, {p['at'][1]:.0%} from the top was left out (--gap keeps parts that are further away)")
    sides = sorted(max(q["box"][2] - q["box"][0], q["box"][3] - q["box"][1]) for q in icons.values())
    for (row, col), q in sorted(icons.items()):
        n, (x0, y0, x1, y1) = row * grid + col + 1, q["box"]
        if grid > 1 and (x1 - x0 > cw * 1.2 or y1 - y0 > ch * 1.2):
            notes.append(f"cell {n}: wider than its cell, two icons may touch")
        if x0 == 0 or y0 == 0 or x1 == w - 1 or y1 == h - 1:
            notes.append(f"cell {n}: touches the edge of the sheet, a part may be missing")
        if max(x1 - x0, y1 - y0) < sides[len(sides) // 2] * 0.45:
            notes.append(f"cell {n}: much smaller than the others")
    return {c: q["area"] for c, q in icons.items()}, notes


def without_background(img, alpha, bg):
    """Takes the background colour out of half-transparent edges."""
    clean = []
    for band, back in zip(img.split(), bg):
        # Darker and lighter than the background are handled apart: ImageChops has no negative numbers.
        up = ImageChops.subtract(band, Image.new("L", img.size, back))
        down = ImageChops.subtract(Image.new("L", img.size, back), band)
        clean.append(Image.frombytes("L", img.size, bytes(min(255, max(0, back + ((u - d) * 255 // a if a else 0))) for u, d, a in zip(up.tobytes(), down.tobytes(), alpha.tobytes()))))
    return Image.merge("RGB", clean)


def cut(img, grid, bg=None, tolerance=18, gap=0.08, remove=None):
    """Returns grid × grid transparent images, None for an empty cell, and a list of remarks."""
    notes, own = [], img.convert("RGBA").getchannel("A")
    img = img.convert("RGB")
    if own.getextrema()[0] < 128:  # the background is already gone
        alpha, colour = own, img
    else:
        bg = bg or background_of(img)
        if is_uneven(img, bg, tolerance):
            notes.append("the background is not flat (gradient, shadow or icon at the edge): look for grey left around the icons")
        alpha = soft_alpha(img, grid, remove) if remove else flat_alpha(img, bg, tolerance)
        colour = without_background(img, alpha, bg)
        if remove:  # the model often fills a hole: solid there, although it has the background colour
            hole = ImageChops.multiply(alpha.point(lambda v: 255 if v > 200 else 0), ImageChops.invert(flat_alpha(img, bg, tolerance)).point(lambda v: 255 if v > 128 else 0))
            hole = hole.filter(ImageFilter.MinFilter(max(5, max(img.size) // 100 | 1)))
            w, _ = hole.reduce(4).size
            where = sorted({(i // w * 4 * grid // img.height) * grid + (i % w) * 4 * grid // img.width + 1 for i, v in enumerate(hole.reduce(4).tobytes()) if v > 127})
            if where:
                notes.append(f"cell {', '.join(map(str, where))}: background colour left inside, so a filled hole, unless the object has this colour")
        else:
            half = alpha.point(lambda v: 255 if 0 < v < 255 else 0).filter(ImageFilter.MinFilter(max(5, max(img.size) // 200 | 1)))
            if half.getbbox():
                x, y = half.getbbox()[:2]
                notes.append(f"an area at {x / img.width:.0%} from the left, {y / img.height:.0%} from the top became half transparent: its colour is close to the background, or it is a shadow. Use --mode soft or another background")
    k = max(1, max(img.size) // 500)
    small = alpha.reduce(k).point(lambda v: 255 if v > 40 else 0)
    w, h = small.size
    cells, remarks = share_out([a for a in pieces(small) if len(a) >= w * h / 60000], grid, w, h, gap)  # below: dust
    result = []
    for row in range(grid):
        for col in range(grid):
            area = cells.get((row, col))
            if not area:
                result.append(None); continue
            keep = bytearray(w * h)
            for i in area:
                keep[i] = 255
            mask = Image.frombytes("L", (w, h), bytes(keep)).filter(ImageFilter.MaxFilter(3))
            mask = mask.resize((w * k, h * k), Image.NEAREST).crop((0, 0, *img.size))
            icon = colour.copy(); icon.putalpha(ImageChops.multiply(alpha, mask.point(lambda v: 255 if v else 0)))
            result.append(icon.crop(icon.getchannel("A").getbbox()))
    return result, notes + remarks


def framed(icons, size, fill=False, margin=0.08):
    """Same scale for the whole set, so relative sizes are kept. With fill, each icon takes the whole frame."""
    largest = max(max(i.size) for i in icons if i)
    out = []
    for i in icons:
        if not i:
            out.append(None); continue
        scale = size * (1 - 2 * margin) / (max(i.size) if fill else largest)
        i = i.resize((max(1, round(i.width * scale)), max(1, round(i.height * scale))), Image.LANCZOS)
        frame = Image.new("RGBA", (size, size))
        frame.paste(i, ((size - i.width) // 2, (size - i.height) // 2))
        out.append(frame)
    return out


def fail(message):
    print(message, file=sys.stderr)
    sys.exit(2)


def main(argv=None, remover=model_remover):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("sheet"); p.add_argument("output")
    p.add_argument("--grid", type=int, default=4, help="cells per side: 4 (default), 3, or 1 for a single image")
    p.add_argument("--names", default="", help="file names, row by row, separated by commas")
    p.add_argument("--count", type=int, help="number of icons asked for; the cells after them must be empty (default: number of names, or all cells)")
    p.add_argument("--mode", choices=["flat", "soft"], default="flat", help="flat: clear edges, removes the background colour. soft: a model finds the object")
    p.add_argument("--background", help='background colour, such as "#808080" (default: read at the edge of the sheet)')
    p.add_argument("--tolerance", type=int, default=18, help="how far a colour may be from the background and still be removed, 1 to 120 (default 18)")
    p.add_argument("--gap", type=float, default=0.08, help="how far a loose part may be from its icon, as a share of the cell (default 0.08)")
    p.add_argument("--size", type=int, default=512, help="side of each PNG, in pixels")
    p.add_argument("--fill", action="store_true", help="enlarge each icon to the frame, when sizes on the sheet are uneven by mistake")
    a = p.parse_args(argv)
    if not (1 <= a.grid <= 8 and 16 <= a.size <= 4096 and 1 <= a.tolerance <= 120 and 0 <= a.gap <= 1):
        fail("Choose a grid from 1 to 8, a size from 16 to 4096, a tolerance from 1 to 120 and a gap from 0 to 1.")
    names = [n.strip() for n in a.names.split(",") if n.strip()]
    count = a.count or len(names) or a.grid ** 2
    if not 1 <= count <= a.grid ** 2 or len(names) > count:
        fail(f"This grid has {a.grid ** 2} cells: {count} icons and {len(names)} names do not fit.")
    if any("/" in n or "\\" in n or n.startswith(".") for n in names):
        fail("Names cannot contain a path.")
    names += [f"icon-{n + 1:02}" for n in range(len(names), count)]
    if len({n.lower() for n in names} | {"overview"}) != count + 1:
        fail('Each name must be different, and "overview" is taken.')
    out = Path(a.output)
    for n in [*names, "overview"]:  # before the work, so nothing is half written
        if (out / f"{n}.png").exists():
            fail(f"{out / n}.png already exists. Choose another folder.")
    try:
        img = Image.open(a.sheet); img.load()
        bg = ImageColor.getrgb(a.background)[:3] if a.background else None
    except (OSError, ValueError) as e:
        fail(f"Cannot read this: {e}")
    try:
        remove = remover() if a.mode == "soft" else None
    except Exception as e:  # rembg missing, broken by a newer numpy, or its model not downloaded
        fail(f'Soft mode could not start ({type(e).__name__}: {e}). Run it with: uv run --python 3.12 --with "rembg[cpu]" --with "numpy<2.4" cut-sheet.py … The first run downloads a model of about 180 MB. If only the download fails, see references/generated.md.')
    icons, notes = cut(img, a.grid, bg, a.tolerance, a.gap, remove)
    for n, icon in enumerate(icons):
        if n < count and not icon:
            notes.append(f"cell {n + 1} ({names[n]}): empty")
        if n >= count and icon:
            notes.append(f"cell {n + 1}: should be empty but holds something; not saved")
    icons = icons[:count]
    if not any(icons):
        fail("No icon found: is the background flat?")
    icons = framed(icons, a.size, a.fill)
    out.mkdir(parents=True, exist_ok=True)
    cell = 220
    overview = Image.new("RGB", (cell * a.grid, cell * a.grid), "#ff2fd0")
    for n, icon in enumerate(icons):
        if not icon:
            continue
        icon.save(out / f"{names[n]}.png"); print(out / f"{names[n]}.png")
        small = icon.resize((cell - 20, cell - 20), Image.LANCZOS)
        overview.paste(small, (n % a.grid * cell + 10, n // a.grid * cell + 10), small)
    overview.save(out / "overview.png")
    for note in notes:
        print(f"✗ {note}")
    print(f"Now look at {out / 'overview.png'}")
    return 1 if notes else 0


def test():
    s = Image.new("RGB", (900, 900), "#808080"); d = ImageDraw.Draw(s)
    d.ellipse((60, 60, 240, 240), fill="#b2ff00"); d.ellipse((120, 120, 180, 180), fill="#808080")  # a hole
    d.rectangle((380, 90, 640, 210), fill="#00290e")  # crosses the line at 600
    d.rectangle((400, 700, 500, 800), fill="#ff4f00"); d.point((850, 850), fill="white")  # dust
    icons, notes = cut(s, 3)
    assert [i is not None for i in icons] == [True, True, False, False, False, False, False, True, False]
    assert not notes, notes
    assert icons[0].getpixel((90, 90))[3] == 0 and icons[0].getpixel((10, 90)) == (178, 255, 0, 255)
    assert icons[1].size == (261, 121) and icons[1].getpixel((255, 60))[3] == 255
    f = framed(icons, 256)
    width = lambda i: i.getbbox()[2] - i.getbbox()[0]
    assert f[0].size == (256, 256) and width(f[7]) < width(f[1])
    assert width(framed(icons, 256, fill=True)[7]) == width(f[1])

    # A spark of the first icon sits in the second cell; three dots form a chain; a far part is left out and reported.
    s = Image.new("RGB", (800, 800), "#808080"); d = ImageDraw.Draw(s)
    d.rectangle((40, 100, 380, 300), fill="#ff4f00"); d.rectangle((402, 100, 418, 116), fill="#b2ff00")
    d.rectangle((530, 150, 680, 260), fill="#00290e")
    for x in (70, 170, 270):
        d.ellipse((x, 560, x + 80, 640), fill="#ffffff")
    d.rectangle((540, 540, 680, 680), fill="#ff4f00"); d.rectangle((740, 740, 760, 760), fill="#ffffff")
    icons, notes = cut(s, 2)
    assert icons[0].width == 379 and icons[1].width == 151 and icons[2].width == 281 and icons[3].width == 141
    assert len(notes) == 1 and "loose part" in notes[0], notes

    # Mistakes that must be reported.
    def seen(draw, word, back="#808080", grid=2):
        s = Image.new("RGB", (800, 800), back); draw(ImageDraw.Draw(s)); notes = cut(s, grid)[1]
        assert any(word in n for n in notes), (word, notes)
    seen(lambda d: d.rectangle((100, 100, 300, 300), fill="#a0a0a0"), "half transparent")
    seen(lambda d: d.rectangle((60, 150, 700, 250), fill="#ff4f00"), "two icons may touch")
    seen(lambda d: d.rectangle((0, 100, 300, 300), fill="#ff4f00"), "edge of the sheet")
    seen(lambda d: [d.line((0, y, 800, y), fill=(90 + y // 10,) * 3) for y in range(800)], "not flat")
    seen(lambda d: [d.rectangle((x, 100, x + s, 100 + s), fill="#ff4f00") for x, s in ((100, 200), (580, 40))] + [d.rectangle((100, 500, 300, 700), fill="#ff4f00")], "much smaller")

    # Soft mode with a pretend model, and a sheet that is already transparent.
    half = lambda cell: flat_alpha(cell, (128, 128, 128), 18).point(lambda v: v // 2)
    icons, _ = cut(s, 2, remove=half)
    assert icons[3].getpixel((40, 40))[3] == 127
    ring = Image.new("RGB", (400, 400), (128, 128, 128)); ImageDraw.Draw(ring).ellipse((100, 100, 300, 300), outline="#ff4f00", width=30)
    disc = Image.new("L", (400, 400)); ImageDraw.Draw(disc).ellipse((100, 100, 300, 300), fill=255)
    assert any("filled hole" in n for n in cut(ring, 1, remove=lambda cell: disc.resize(cell.size))[1])
    clear = Image.new("RGBA", (400, 400)); ImageDraw.Draw(clear).rectangle((100, 100, 300, 300), fill=(128, 128, 128, 200))
    icons, notes = cut(clear, 1)
    assert icons[0].getpixel((50, 50)) == (128, 128, 128, 200) and not notes

    # The command itself.
    with tempfile.TemporaryDirectory() as t:
        def run(*args, **kw):
            try:
                with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
                    return main([*map(str, args)], **kw)
            except SystemExit as e:
                return e.code
        s.save(f"{t}/s.png")
        assert run(f"{t}/s.png", f"{t}/a", "--grid", 2, "--names", "one,two,three,four", "--gap", 0.5) == 0
        assert sorted(p.name for p in Path(f"{t}/a").iterdir()) == ["four.png", "one.png", "overview.png", "three.png", "two.png"]
        assert run(f"{t}/s.png", f"{t}/a", "--grid", 2) == 2, "overview.png must not be replaced"
        assert run(f"{t}/s.png", f"{t}/b", "--grid", 2, "--count", 3, "--gap", 0.5) == 1 and not Path(f"{t}/b/icon-04.png").exists()
        assert run(f"{t}/s.png", f"{t}/c", "--grid", 2, "--names", "a,A") == 2 and run(f"{t}/s.png", f"{t}/c", "--names", "../x") == 2
        assert run(f"{t}/none.png", f"{t}/c") == 2 and run(f"{t}/s.png", f"{t}/c", "--grid", 2, "--count", 9) == 2

        def absent():
            raise ImportError
        assert run(f"{t}/s.png", f"{t}/c", "--mode", "soft", remover=absent) == 2 and not Path(f"{t}/c").exists()
    print("All good")


if __name__ == "__main__":
    test() if sys.argv[1:] == ["--test"] else sys.exit(main())
