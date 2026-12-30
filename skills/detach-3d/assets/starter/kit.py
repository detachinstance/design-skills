"""Detach-3d: what most scenes need. Copied beside scene.py, so change it freely.
Units: treat 1 as 1 cm of a small object, z is up. Colours are written "#rrggbb"."""
import math
import os

import bmesh
import bpy
from mathutils import Matrix, Vector, noise

# --- time -----------------------------------------------------------------------------------------
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
mix = lambda a, b, k: a + (b - a) * k


def part(t, start, end):
    """0 before start, 1 after end, gentle at both ends."""
    k = clamp((t - start) / (end - start))
    return k * k * k * (k * (6 * k - 15) + 10)


def spring(t, start, beats=1.6, calm=6.0):
    """0 before start, leaves gently, goes past 1, comes back and settles. beats: swings per second. More calm, fewer swings."""
    u, w = t - start, 2 * math.pi * beats
    return 0.0 if u <= 0 else 1 - math.exp(-calm * u) * (math.cos(w * u) + calm / w * math.sin(w * u))


def bump(t, middle, half):
    """A rise and a fall around a moment: a squash, a breath, a blink."""
    k = clamp(1 - abs(t - middle) / half)
    return k * k * (3 - 2 * k)


def chance(*seed):
    """A number from 0 to 1 that is always the same for the same seed."""
    x = math.sin(sum(s * f for s, f in zip(seed, (12.9898, 78.233, 37.719)))) * 43758.5453
    return x - math.floor(x)


def drift(t, seed=0.0, speed=1.0):
    """A smooth wander between about -1 and 1."""
    return noise.noise(Vector((t * speed, seed * 7.3, 1.7))) * 1.6


def put(target, path, value):
    """Set a property at the frame being posed, and remember it so that motion blur knows the way."""
    setattr(target, path, value)
    target.keyframe_insert(path)


# --- materials ------------------------------------------------------------------------------------
def colour(text):
    c = [int(text[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1)


def surface(name, base, *, vary=0.0, bumps=(), grain=None, **values):
    """A Principled material. vary: how much the colour wanders. bumps: (size, height) pairs, in units of the scene.
    grain: stretch of the pattern along x, y, z. Other values are input names: roughness=.5, coat_weight=1."""
    m = bpy.data.materials.new(name)
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    for key, v in values.items():
        b.inputs[next(i.name for i in b.inputs if i.name.lower().replace(" ", "_") == key)].default_value = colour(v) if isinstance(v, str) else v
    place = t.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    if grain:
        s = t.nodes.new("ShaderNodeMapping")
        s.inputs["Scale"].default_value = grain
        t.links.new(place, s.inputs["Vector"])
        place = s.outputs["Vector"]

    def pattern(size, detail=3.0):
        n = t.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value, n.inputs["Detail"].default_value = 1 / size, detail
        t.links.new(place, n.inputs["Vector"])
        return n.outputs[0]

    b.inputs["Base Color"].default_value = colour(base)
    if vary:
        hsv = t.nodes.new("ShaderNodeHueSaturation")
        hsv.inputs["Color"].default_value = colour(base)
        span = t.nodes.new("ShaderNodeMapRange")
        span.inputs["From Min"].default_value, span.inputs["From Max"].default_value = 0.3, 0.7
        span.inputs["To Min"].default_value, span.inputs["To Max"].default_value = 1 - vary, 1 + vary
        t.links.new(pattern(max([s for s, _ in bumps], default=0.5) * 1.7), span.inputs["Value"])
        t.links.new(span.outputs[0], hsv.inputs["Value"])
        t.links.new(hsv.outputs[0], b.inputs["Base Color"])
    last = None
    for size, height in bumps:
        n = t.nodes.new("ShaderNodeBump")
        n.inputs["Distance"].default_value = height
        t.links.new(pattern(size), n.inputs["Height"])
        if last:
            t.links.new(last, n.inputs["Normal"])
        last = n.outputs[0]
    if last:
        t.links.new(last, b.inputs["Normal"])
    return m


def clay(name, base):
    return surface(name, base, vary=0.10, bumps=((0.9, 0.10), (0.16, 0.022), (0.03, 0.004)), roughness=0.62,
                   subsurface_weight=0.12, subsurface_scale=0.12, specular_ior_level=0.35)


def paper(name, base):
    return surface(name, base, vary=0.05, bumps=((0.5, 0.02), (0.035, 0.006)), roughness=0.88, specular_ior_level=0.2)


def wool(name, base):
    return surface(name, base, vary=0.16, bumps=((0.05, 0.02),), roughness=0.95, sheen_weight=0.45,
                   sheen_roughness=0.45, sheen_tint=base, specular_ior_level=0.1)


def cloth(name, base):
    return surface(name, base, vary=0.08, bumps=((0.04, 0.008),), roughness=0.9, sheen_weight=0.2, specular_ior_level=0.15)


def wood(name, base):
    return surface(name, base, vary=0.20, bumps=((0.10, 0.012), (0.025, 0.003)), grain=(0.09, 1, 1), roughness=0.6)


def metal(name, base, rough=0.28):
    return surface(name, base, vary=0.04, bumps=((0.25, 0.004),), metallic=1.0, roughness=rough)


def glass(name, base, rough=0.02):
    """Give it a closed shape with a real thickness: colour deepens where the glass is thick."""
    m = surface(name, "#ffffff", transmission_weight=1.0, roughness=rough, ior=1.5)
    t = m.node_tree
    v = t.nodes.new("ShaderNodeVolumeAbsorption")
    v.inputs["Color"].default_value, v.inputs["Density"].default_value = colour(base), 0.5
    out = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL")
    t.links.new(v.outputs[0], out.inputs["Volume"])
    return m


def picture(name, file, rough=0.85):
    """A printed picture. The mesh needs UVs: quad() and box() give them."""
    m = surface(name, "#ffffff", bumps=((0.035, 0.004),), roughness=rough, specular_ior_level=0.2)
    n = m.node_tree.nodes.new("ShaderNodeTexImage")
    n.image = bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), file))
    b = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    m.node_tree.links.new(n.outputs["Color"], b.inputs["Base Color"])
    return m


# --- shapes ---------------------------------------------------------------------------------------
def mesh(name, points, faces, material=None, smooth=True, parent=None):
    d = bpy.data.meshes.new(name)
    d.from_pydata([tuple(p) for p in points], [], faces)
    d.validate()
    d.polygons.foreach_set("use_smooth", [smooth] * len(d.polygons))
    o = bpy.data.objects.new(name, d)
    if material:
        d.materials.append(material)
    o.parent = parent
    bpy.context.scene.collection.objects.link(o)
    return o


def reshape(o, points):
    """New positions for the same points: cloth, clay, something that bends. Motion blur does not see it."""
    o.data.vertices.foreach_set("co", [x for p in points for x in p])
    o.data.update()


def soften(o, width=0.04, steps=3):
    """Round the edges: they catch the light, and nothing real is sharper than a knife."""
    m = o.modifiers.new("edges", "BEVEL")
    m.width, m.segments, m.limit_method, m.harden_normals = width, steps, "ANGLE", False
    return o


def round_off(o, levels=2):
    m = o.modifiers.new("round", "SUBSURF")
    m.levels = m.render_levels = levels
    return o


def box(name, size, at=(0, 0, 0), material=None, edge=0.04, parent=None):
    """at is the centre. Every face carries the whole picture of a printed material."""
    x, y, z = (s / 2 for s in size)
    p = [(a, b, c) for a in (-x, x) for b in (-y, y) for c in (-z, z)]
    o = mesh(name, p, [(0, 4, 5, 1), (4, 6, 7, 5), (6, 2, 3, 7), (2, 0, 1, 3), (1, 5, 7, 3), (2, 6, 4, 0)], material, False, parent)
    uv = o.data.uv_layers.new()
    uv.data.foreach_set("uv", [0, 0, 1, 0, 1, 1, 0, 1] * 6)
    o.location = at
    return soften(o, edge) if edge else o


def grid(rows, columns, at, closed=False):
    """Points and faces of a sheet. at(u, v) gives a position, u along the rows and v along the columns, 0 to 1."""
    turn = columns if closed else columns - 1
    points = [at(i / (rows - 1), j / turn) for i in range(rows) for j in range(columns)]
    faces = [(i * columns + j, i * columns + (j + 1) % columns, (i + 1) * columns + (j + 1) % columns, (i + 1) * columns + j)
             for i in range(rows - 1) for j in range(turn)]
    return points, faces


def lathe(name, profile, material=None, around=64, wobble=0.0, parent=None):
    """Turns a list of (radius, height), from bottom to top. wobble: how far the hand slipped."""
    def at(u, v):
        r, z = profile[round(u * (len(profile) - 1))]
        a = 2 * math.pi * v
        r *= 1 + wobble * noise.noise(Vector((math.cos(a), math.sin(a), z * 0.6)))
        return r * math.cos(a), r * math.sin(a), z
    return mesh(name, *grid(len(profile), around, at, True), material, True, parent)


def ball(name, radius, at=(0, 0, 0), material=None, parent=None, wobble=0.0):
    n = 32
    o = lathe(name, [(radius * max(1e-4, math.sin(math.pi * i / n)), -radius * math.cos(math.pi * i / n)) for i in range(n + 1)], material, 48, wobble, parent)
    o.location = at
    return o


def thread(name, points, radius, material=None, closed=False, parent=None):
    """A round string through points. radius: one number, or a list."""
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = "3D", 1.0, 3, True
    s = c.splines.new("POLY")
    s.points.add(len(points) - 1)
    for i, p in enumerate(points):
        s.points[i].co = (*p, 1)
        s.points[i].radius = radius if isinstance(radius, (int, float)) else radius[i]
    s.use_cyclic_u, s.use_smooth = closed, True
    o = bpy.data.objects.new(name, c)
    if material:
        c.materials.append(material)
    o.parent = parent
    bpy.context.scene.collection.objects.link(o)
    return o


def handle(name, at=(0, 0, 0), parent=None):
    """An invisible point to move, turn or scale several objects together."""
    o = bpy.data.objects.new(name, None)
    o.location, o.parent = at, parent
    bpy.context.scene.collection.objects.link(o)
    return o


def hero(o, share=0.03, seen=0.6, cropped=False, flying=False, slack=0.04):
    """Names a main object, with everything attached to it, so that the tool measures the shot.
    share: smallest part of the picture it may cover. seen: smallest part of it that must be visible. cropped: the edge may cut it.
    flying: True, or the seconds when it leaves the ground, (0.8, 1.35). slack: gap or sinking allowed, as a share of its height."""
    o["hero"] = {"share": share, "seen": seen, "cropped": cropped, "flying": flying if isinstance(flying, bool) else [float(x) for x in flying], "slack": slack}
    return o


def model(file, size=None, name="model"):
    """Brings in a .glb, .gltf or .blend without touching the file. size: its longest side. Returns a handle standing on z = 0."""
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), file)
    before = set(bpy.data.objects)
    if path.lower().endswith(".blend"):
        with bpy.data.libraries.load(path) as (source, wanted):
            wanted.objects = source.objects
        for o in wanted.objects:
            if o and o.type not in {"CAMERA", "LIGHT"}:
                bpy.context.scene.collection.objects.link(o)
    else:
        bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before and o.name in bpy.context.scene.objects]
    bpy.context.view_layer.update()
    seen = [o.matrix_world @ Vector(c) for o in new if o.type in {"MESH", "CURVE"} for c in o.bound_box]
    if not seen:
        raise SystemExit(f"{file} holds no shape.")
    low, high = (Vector([f(p[i] for p in seen) for i in range(3)]) for f in (min, max))
    h = handle(name)
    k = size / max(high - low) if size else 1
    move = Matrix.Scale(k, 4) @ Matrix.Translation(-Vector(((low.x + high.x) / 2, (low.y + high.y) / 2, low.z)))
    for o in new:
        if o.parent not in new:
            o.matrix_world = move @ o.matrix_world
            o.parent = h
    return h


# --- light and camera -----------------------------------------------------------------------------
def facing(at, aim, roll=0.0):
    return ((Vector(aim) - Vector(at)).to_track_quat("-Z", "Y").to_matrix() @ Matrix.Rotation(roll, 3, "Z")).to_euler()


def lamp(name, at, aim, size, watts, base="#ffffff"):
    """A soft rectangle of light. Bigger or closer means softer shadows. Hidden from the camera."""
    d = bpy.data.lights.new(name, "AREA")
    d.shape, d.size, d.size_y = "RECTANGLE", *(size if isinstance(size, tuple) else (size, size))
    d.energy, d.color = watts, colour(base)[:3]
    o = bpy.data.objects.new(name, d)
    o.location, o.rotation_euler = at, facing(at, aim)
    o.visible_camera = False
    bpy.context.scene.collection.objects.link(o)
    return o


def point(name, at, radius, watts, base="#ffffff", parent=None):
    d = bpy.data.lights.new(name, "POINT")
    d.shadow_soft_size, d.energy, d.color = radius, watts, colour(base)[:3]
    o = bpy.data.objects.new(name, d)
    o.location, o.parent, o.visible_camera = at, parent, False
    bpy.context.scene.collection.objects.link(o)
    return o


def air(base, strength):
    """The light that comes from everywhere: it decides how dark the shadows are."""
    w = bpy.data.worlds.new("air")
    bpy.context.scene.world = w
    b = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    b.inputs[0].default_value, b.inputs[1].default_value = colour(base), strength


def sweep(material, depth=30, width=80, height=40):
    """A floor that curves up into a wall, like a sheet of paper in a photo studio. The floor is z = 0."""
    bend = 12
    path = [(-40, 0)] + [(depth + bend * math.sin(a), bend - bend * math.cos(a)) for a in [math.pi / 2 * i / 16 for i in range(17)]] + [(depth + bend, height)]
    pts = [(x, y, z) for y, z in path for x in (-width / 2, width / 2)]
    return mesh("sweep", pts, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(path) - 1)], material)


def camera(at, aim, lens=70, blur=None, focus=None, roll=0.0):
    """Call it in build() for a still, or in pose(t) to move. blur is the f-number: smaller means a thinner sharp zone.
    Distances count as centimetres, so 2.8 looks like a photo of a small object. focus: the point that is sharp."""
    sc = bpy.context.scene
    if sc.camera is None:
        sc.camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
        sc.collection.objects.link(sc.camera)
    o, d = sc.camera, sc.camera.data
    put(o, "location", at)
    put(o, "rotation_euler", facing(at, aim, roll))
    put(d, "lens", lens)
    d.dof.use_dof = blur is not None
    if blur is not None:
        way = Vector(aim) - Vector(at)
        put(d.dof, "focus_distance", (Vector(focus or aim) - Vector(at)).dot(way.normalized()))
        d.dof.aperture_fstop = blur / 100  # Blender counts in metres, this kit in centimetres


def shadow(size=30):
    """For a transparent picture that must stand on something: an invisible floor that keeps only the shadow. It is dark, so it vanishes on a dark page."""
    o = mesh("shadow", [(-size, -size, 0), (size, -size, 0), (size, size, 0), (-size, size, 0)], [(0, 1, 2, 3)])
    o.is_shadow_catcher = True
    return o


# --- cut shapes, for objects and icons --------------------------------------------------------------
def disc(radius, at=(0, 0), n=64):
    return [(at[0] + radius * math.cos(2 * math.pi * i / n), at[1] + radius * math.sin(2 * math.pi * i / n)) for i in range(n)]


def rounded(points, radius, n=8):
    """Rounds the corners of an outline. radius: one number, or one for each corner."""
    out, count = [], len(points)
    for i, p in enumerate(points):
        p, a, b = Vector(p).to_2d(), Vector(points[i - 1]).to_2d(), Vector(points[(i + 1) % count]).to_2d()
        r = radius if isinstance(radius, (int, float)) else radius[i]
        u, v = (a - p).normalized(), (b - p).normalized()
        half = math.acos(clamp(u.dot(v), -1, 1)) / 2
        reach = min(r / math.tan(half), (a - p).length * 0.49, (b - p).length * 0.49)
        for k in range(n + 1):
            q = k / n
            out.append(tuple((p + u * reach) * (1 - q) ** 2 + p * 2 * q * (1 - q) + (p + v * reach) * q ** 2))
    return out


def block(w, h, radius=0.0, at=(0, 0)):
    x, y = at
    p = [(x - w / 2, y - h / 2), (x + w / 2, y - h / 2), (x + w / 2, y + h / 2), (x - w / 2, y + h / 2)]
    return rounded(p, radius) if radius else p


def _solid(o, name, material, parent, at):
    """A curve becomes a mesh, so that it can be bevelled, inked and measured."""
    d = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    b = bmesh.new()  # the faces and the walls come out separate: join them, or the ink splits open at the edges
    b.from_mesh(d)
    bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4)
    b.to_mesh(d)
    b.free()
    d.materials.clear()
    if material:
        d.materials.append(material)
    d.polygons.foreach_set("use_smooth", [True] * len(d.polygons))
    d.set_sharp_from_angle(angle=math.radians(38))  # resets the flag below, so it comes first
    d.polygons.foreach_set("use_smooth", [abs(p.normal.z) < 0.999 for p in d.polygons])  # round edges, flat faces: no false sheen
    new = bpy.data.objects.new(name, d)
    new.location, new.parent = at, parent
    bpy.context.scene.collection.objects.link(new)
    return new


def plate(name, outlines, thick, material=None, edge=0.05, at=(0, 0, 0), parent=None):
    """Cuts a flat piece in the x, y plane, from z = 0 to z = thick. The first outline is the outside, the others are holes."""
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.fill_mode = "2D", "BOTH"
    c.extrude, c.bevel_depth, c.bevel_resolution, c.offset = thick / 2 - edge, edge, 3, -edge
    for line in outlines:
        s = c.splines.new("POLY")
        s.points.add(len(line) - 1)
        for p, q in zip(s.points, line):
            p.co = (q[0], q[1], 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(o)
    o = _solid(o, name, material, parent, at)
    o.data.transform(Matrix.Translation((0, 0, thick / 2)))
    return o


def emblem(file, width, material, thick=0.02, at=(0, 0, 0), parent=None):
    """An exact logo from an .svg file, flat in the x, y plane and centred. Only its size changes, the same in both directions."""
    before = set(bpy.data.objects)
    bpy.ops.import_curve.svg(filepath=os.path.join(os.path.dirname(os.path.abspath(__file__)), file))
    parts = [o for o in bpy.data.objects if o not in before and o.type == "CURVE"]
    if not parts:
        raise SystemExit(f"{file} holds no shape that Blender can read. Turn strokes and text into outlines.")
    bpy.context.view_layer.update()
    seen = [o.matrix_world @ Vector(c) for o in parts for c in o.bound_box]
    low, high = [Vector([f(p[i] for p in seen) for i in range(3)]) for f in (min, max)]
    k = width / (high.x - low.x)
    group = handle("emblem", at, parent)
    for o in parts:
        o.data.resolution_u, m = 24, o.matrix_world.copy()
        new = _solid(o, "emblem part", material, group, (0, 0, 0))
        new.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation(-(low + high) / 2) @ m)
        new.data.polygons.foreach_set("use_smooth", [False] * len(new.data.polygons))  # a printed logo has no volume
        s = new.modifiers.new("thick", "SOLIDIFY")
        s.thickness, s.offset = thick, 1
    return group


def ink(o, width=0.06, base="#101010"):
    """Draws the outline of a mesh with a dark skin, seen only from the camera. It changes neither the light nor the shadows."""
    m = bpy.data.materials.get("ink " + base)
    if m is None:
        m = bpy.data.materials.new("ink " + base)
        t = m.node_tree
        t.nodes.clear()
        flat, clear, blend, out, side, ray, both = [t.nodes.new(k) for k in ("ShaderNodeEmission", "ShaderNodeBsdfTransparent", "ShaderNodeMixShader", "ShaderNodeOutputMaterial", "ShaderNodeNewGeometry", "ShaderNodeLightPath", "ShaderNodeMath")]
        flat.inputs[0].default_value = colour(base)
        both.operation = "SUBTRACT"
        both.use_clamp = True
        t.links.new(ray.outputs["Is Camera Ray"], both.inputs[0])
        t.links.new(side.outputs["Backfacing"], both.inputs[1])
        for a, b in ((both.outputs[0], blend.inputs[0]), (clear.outputs[0], blend.inputs[1]), (flat.outputs[0], blend.inputs[2]), (blend.outputs[0], out.inputs[0])):
            t.links.new(a, b)
    while len(o.data.materials) < 1:
        o.data.materials.append(None)
    o.data.materials.append(m)
    s = o.modifiers.new("ink", "SOLIDIFY")
    s.thickness, s.offset, s.use_flip_normals, s.use_rim = width, 1, True, False
    s.material_offset = len(o.data.materials) - 1
    return o
