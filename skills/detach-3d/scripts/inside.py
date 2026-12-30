"""Runs inside Blender, started by render.mjs. Builds the scene from scene.py, then renders the frames asked for."""
import importlib.util
import json
import os
import sys
import time

import bpy

job = json.loads(sys.argv[sys.argv.index("--") + 1])
sys.dont_write_bytecode = True
sys.path.insert(0, job["folder"])
say = lambda kind, **data: print("@@" + json.dumps({"kind": kind, **data}), flush=True)



def stop(text):
    say("stop", text=text)
    raise SystemExit(3)


bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
sc = bpy.context.scene
sc.render.engine = "CYCLES"

spec = importlib.util.spec_from_file_location("scene", os.path.join(job["folder"], job["file"]))
film = importlib.util.module_from_spec(spec)
sys.modules["scene"] = film
spec.loader.exec_module(film)
get = lambda name, usual: getattr(film, name, usual)
width, height, fps, seconds = get("WIDTH", 1080), get("HEIGHT", 1350), get("FPS", 30), get("SECONDS", 0)
blur, samples = get("BLUR", 0.0), job.get("samples") or get("SAMPLES", 96)
total = max(1, round(seconds * fps))
if job["frames"] == "all":
    if not seconds:
        stop("The scene gives no SECONDS: this is a still.")
    if get("TRANSPARENT", False) != job["web"]:
        stop("A transparent film must end with .webp, the others with .mp4.")

# The graphics card is a preference of the user, never stored in a file: switch it on for each run.
device = "CPU"
if not job.get("cpu"):
    cycles = bpy.context.preferences.addons["cycles"].preferences
    # Blender lists only the makes it was compiled for: setting another one raises TypeError.
    for make in ("METAL", "OPTIX", "CUDA", "HIP", "ONEAPI"):
        try:
            cycles.compute_device_type = make
        except TypeError:
            continue
        cycles.refresh_devices()
        found = {card.id for card in cycles.devices if card.type == make}
        if found:
            for card in cycles.devices:
                card.use = card.id in found
            device = f"{next(card.name for card in cycles.devices if card.use)} ({make})"
            break
sc.cycles.device = "CPU" if device == "CPU" else "GPU"

r = sc.render
r.resolution_x, r.resolution_y, r.fps = width, height, fps
r.resolution_percentage = round(100 * job.get("scale", 1))
r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGBA" if get("TRANSPARENT", False) else "RGB"
r.film_transparent = bool(get("TRANSPARENT", False))
r.use_persistent_data = True
r.use_motion_blur, r.motion_blur_shutter = blur > 0, blur or 0.5
c = sc.cycles
c.samples, c.use_adaptive_sampling, c.adaptive_threshold = samples, True, 0.02
c.use_denoising, c.denoiser, c.denoising_input_passes = True, "OPENIMAGEDENOISE", "RGB_ALBEDO_NORMAL"
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces = 10, 4, 4, 10
c.sample_clamp_indirect, c.caustics_reflective, c.caustics_refractive = 6, False, False
sc.view_settings.view_transform = "AgX"
sc.view_settings.look = "AgX - Medium High Contrast"

film.build()  # may change any of the settings above
pose = get("pose", lambda t: None)


def place(n):
    """Frame n shows the time n / fps. For motion blur, the neighbours are posed too, and the frame itself last."""
    for k in ((n - 1, n + 1, n) if blur else (n,)):
        sc.frame_current = k + 1
        pose(k / fps)
    if sc.camera is None:
        stop("The scene made no camera: call camera(...) in build() or pose(t).")
    sc.frame_set(n + 1)


def picture_of_everything():
    out = []
    for o in sorted(bpy.data.objects, key=lambda o: o.name):
        out += [v for row in o.matrix_world for v in row]
        if o.type == "MESH":
            out += [sum(v.co[i] for v in o.data.vertices) for i in range(3)]
    return out


if seconds and job.get("twice"):
    # A moment drawn after another one must be the same, or a film finished tomorrow will jump.
    middle = total // 2
    place(middle); one = picture_of_everything()
    place(0); place(middle); two = picture_of_everything()
    same = len(one) == len(two) and all(abs(a - b) < 1e-4 for a, b in zip(one, two))
    if not same:
        say("trouble", text=f"frame {middle} is not posed twice the same way: pose(t) must depend on t alone")

frames = range(total) if job["frames"] == "all" else []
for t in () if job["frames"] == "all" else job["frames"]:  # a moment, or a passage [from, to]
    a, b = t if isinstance(t, list) else (t, t)
    frames += [min(total - 1, n) for n in range(round(a * fps), round(b * fps) + 1)]
if job["frames"] != "all" and len(frames) > 60:
    stop(f"{len(frames)} pictures: ask for 60 at most.")
if job.get("probe"):
    frames = [total // 2]
say("ready", width=width, height=height, fps=fps, seconds=seconds, total=total, loop=bool(get("LOOP", False)), transparent=r.film_transparent, device=device, samples=samples)
if any("hero" in o for o in bpy.data.objects):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import shot
    if job.get("probe"):  # before a long render: the whole length
        look_at = [round((total - 1) * i / 6) for i in range(7)]
    else:
        look_at = list(frames)
    if job.get("shot"):
        faults, count = shot.check(place, look_at, fps, total, r.film_transparent)
        for f in faults:
            say("trouble", text=f)
        say("shot", frames=count, faults=len(faults))
elif job.get("shot"):
    say("shot", frames=0)
for i, n in enumerate(frames):
    path = os.path.join(job["out"], f"f_{(n if job['frames'] == 'all' else i):04d}.png")
    if os.path.exists(path):
        continue
    start = time.time()
    place(n)
    posed = time.time() - start
    r.filepath = path[:-4] + ".part.png"
    bpy.ops.render.render(write_still=True)
    os.replace(r.filepath, path)  # a frame cut off halfway never counts as done
    say("frame", n=n, took=round(time.time() - start, 2), posed=round(posed, 2))
if job.get("save"):
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=job["save"], copy=True)
say("end")
