"""Measures the shot: is the hero in the picture, large enough, visible, and standing on something? Used by inside.py, without rendering.
It says nothing about beauty."""
import math

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

ACROSS = 40      # rays across the hero: a fault smaller than about 1/40 of it can be missed


def _family(o):
    return [x for x in [o, *o.children_recursive] if x.type in {"MESH", "CURVE", "SURFACE", "META", "FONT"} and not x.hide_render]


def _see_through(o):
    if not o.visible_camera or o.hide_render:
        return True
    m = o.material_slots[0].material if o.material_slots else None
    for n in (m.node_tree.nodes if m and m.node_tree else ()):
        if n.type in {"BSDF_TRANSPARENT", "BSDF_GLASS", "BSDF_REFRACTION"}:
            return True
        if n.type == "BSDF_PRINCIPLED" and n.inputs["Transmission Weight"].default_value > 0.5:
            return True
    return False


def _points(parts, deps):
    out = []
    for o in parts:
        e = o.evaluated_get(deps)
        d = e.to_mesh()
        if d is None:
            continue
        step = max(1, len(d.vertices) // 1500)
        out += [e.matrix_world @ v.co for v in list(d.vertices)[::step]]
        e.to_mesh_clear()
    return out


def _ray(deps, start, way, names, want_hero, limit=1e6):
    """Follows a ray. want_hero: (hero met, something opaque met first). Otherwise: the first thing that is not the hero."""
    hidden = False
    for _ in range(40):
        hit, where, _n, _i, o, _m = bpy.context.scene.ray_cast(deps, start, way, distance=limit)
        if not hit:
            return (False, hidden) if want_hero else None
        if o.name in names:
            if want_hero:
                return True, hidden
        elif not want_hero:
            if o.visible_camera or o.is_shadow_catcher:
                return where
        elif not _see_through(o):
            hidden = True
        start = where + way * 1e-4 * max(1.0, where.length)
    return (False, hidden) if want_hero else None


def measure(o, t, transparent):
    """A list of (kind, how bad, text) for one hero at the moment already posed."""
    sc = bpy.context.scene
    deps = bpy.context.evaluated_depsgraph_get()
    rule, parts = o["hero"].to_dict(), _family(o)
    pts = _points(parts, deps)
    if not pts:
        return [("empty", 1, "has no shape to measure")], None
    names, out = {p.name for p in (o, *o.children_recursive)}, []  # its own hair does not hide it
    seen = [world_to_camera_view(sc, sc.camera, p) for p in pts]
    away = sum(not (0 <= p.x <= 1 and 0 <= p.y <= 1 and p.z > 0) for p in seen) / len(seen)
    front = [p for p in seen if p.z > 0]
    middle = (sum(p.x for p in seen) / len(seen), sum(p.y for p in seen) / len(seen))
    if away == 1:
        return [("frame", 1, "is entirely outside the picture. Aim the camera at it")], middle
    if away > 0 and not rule["cropped"]:
        out.append(("frame", away, f"is cut by the edge: {max(1, round(away * 100))} % of it is outside. Step the camera back, or declare cropped=True"))

    # Rays through the part of the picture that it occupies.
    x0, x1 = max(0, min(p.x for p in front)), min(1, max(p.x for p in front))
    y0, y1 = max(0, min(p.y for p in front)), min(1, max(p.y for p in front))
    cam = sc.camera.evaluated_get(deps)
    tr, br, bl, tl = [cam.matrix_world @ v for v in cam.data.view_frame(scene=sc)]
    eye, flat = cam.matrix_world.translation.copy(), cam.data.type == "ORTHO"
    ahead = (cam.matrix_world.to_3x3() @ Vector((0, 0, -1))).normalized()
    there = clear = 0
    for i in range(ACROSS):
        for j in range(ACROSS):
            u, v = x0 + (x1 - x0) * (i + 0.5) / ACROSS, y0 + (y1 - y0) * (j + 0.5) / ACROSS
            p = bl + (br - bl) * u + (tl - bl) * v
            met, hidden = _ray(deps, p - ahead * 100 if flat else eye, ahead if flat else (p - eye).normalized(), names, True)
            there += met
            clear += met and not hidden
    share = there / ACROSS ** 2 * (x1 - x0) * (y1 - y0)
    if there:
        if share < rule["share"]:
            out.append(("size", 1 - share / rule["share"], f"covers {share * 100:.1f} % of the picture, under the {rule['share'] * 100:g} % asked for. Come closer, or change share"))
        if clear / there < rule["seen"]:
            out.append(("hidden", 1 - clear / there, f"shows only {round(100 * clear / there)} % of itself, the rest is behind something. Move the camera or what is in front, or lower seen"))

    fly = rule["flying"]
    airborne = fly is True or (not isinstance(fly, bool) and any(a <= t <= b for a, b in zip(fly[::2], fly[1::2])))
    if not airborne:
        low, high = min(p.z for p in pts), max(p.z for p in pts)
        tall = max(high - low, 1e-6)
        feet = [p for p in pts if p.z < low + 0.03 * tall]
        feet = feet[::max(1, len(feet) // 40)]
        def gaps_from(up):
            hits = [(p, _ray(deps, Vector((p.x, p.y, p.z + up * tall)), Vector((0, 0, -1)), names, False)) for p in feet]
            return [(p.z - h.z) / tall for p, h in hits if h is not None]

        near = gaps_from(rule["slack"])
        gaps = near if near and min(near) <= rule["slack"] else gaps_from(0.4)  # it rests on something: what passes above its feet isn't the ground
        if gaps:
            gap = min(gaps)
            if gap > rule["slack"]:
                out.append(("floats", gap, f"floats at {gap * 100:.0f} % of its height above what is under it. Lower it, or declare flying"))
            elif gap < -rule["slack"]:
                out.append(("sinks", -gap, f"sinks by {-gap * 100:.0f} % of its height into what is under it. Raise it, or allow it with slack"))
        elif not transparent:
            out.append(("floats", 1, "has nothing under it. Add a floor, or declare flying"))
    return out, middle


def check(place, frames, fps, total, transparent):
    """Measures the heroes at these frames, and between two of them when something moved a good deal. Gives one line per fault."""
    worst, done, last = {}, {}, {}

    def at(n):
        if n in done:
            return done[n]
        place(n)
        where = {}
        for o in [o for o in bpy.data.objects if "hero" in o]:
            faults, middle = measure(o, n / fps, transparent)
            spot = tuple(sc_cam()) + (middle or (0, 0))
            where[o.name] = spot
            for kind, bad, text in faults:
                key = (o.name, kind)
                count = worst.get(key, (0, 0, "", 0))[3] + 1
                worst[key] = max(worst.get(key, (-1, 0, "", 0))[:3], (bad, n, text)) + (count,)
        done[n] = where
        return where

    sc_cam = lambda: bpy.context.scene.camera.matrix_world.translation / 20
    frames = sorted(set(frames))
    for n in frames:
        at(n)
    for a, b in zip(frames, frames[1:]):
        if b - a > 2 and any(math.dist(done[a][k], done[b][k]) > 0.06 for k in done[a] if k in done[b]):
            for q in (1, 2):
                at(a + round((b - a) * q / 3))
    return [f"frame {n} ({n / fps:.2f} s), {name}: {text}" + (f" (and {c - 1} more of {len(done)} frames measured)" if c > 1 else "") for (name, _), (_, n, text, c) in worst.items()], len(done)
