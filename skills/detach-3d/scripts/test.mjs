#!/usr/bin/env node
// node test.mjs            the parts that need only Node.js and ffmpeg
// node test.mjs --blender  everything, with very small pictures
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { look } from './look.mjs'
import { findBlender, fingerprint, moments } from './render.mjs'

const here = dirname(fileURLToPath(import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'detach-3d-test-'))
const test = (name, fn) => { fn(); console.log(`OK   ${name}`) }
const clip = (name, filter) => { const f = join(dir, name); const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', filter, '-pix_fmt', 'yuv420p', f]); assert.equal(r.status, 0, String(r.stderr)); return f }
const render = (...a) => { const r = spawnSync(process.execPath, [join(here, 'render.mjs'), ...a], { encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr } }

try {
  test('moments and passages', () => {
    assert.deepEqual(moments('0,1.5, 2-2.5'), [0, 1.5, [2, 2.5]])
    for (const bad of ['', 'x', '2-1', '-1', '1,']) assert.throws(() => moments(bad))
  })
  test('a wrong place for Blender is refused', () => assert.throws(() => findBlender('/nowhere/blender'), /not at/))
  test('the fingerprint follows the scene, not the results', () => {
    const f = join(dir, 'scene'); mkdirSync(f); writeFileSync(join(f, 'scene.py'), 'a'); const one = fingerprint(f)
    mkdirSync(join(f, 'film.frames')); writeFileSync(join(f, 'film.frames', 'f_0001.png'), 'x'); writeFileSync(join(f, 'ROUNDS.md'), 'x'); assert.equal(fingerprint(f), one)
    writeFileSync(join(f, 'label.png'), 'x'); assert.notEqual(fingerprint(f), one)
  })
  test('a healthy clip passes', () => assert.deepEqual(look(clip('ok.mp4', 'testsrc=s=320x240:r=30:d=1')), []))
  test('black frames are found', () => assert.match(look(clip('black.mp4', "testsrc=s=320x240:r=30:d=1,drawbox=color=black:t=fill:enable='between(n,10,11)'")).join(), /black: frame 11, 12/))
  test('a flash in a corner is found', () => assert.match(look(clip('flash.mp4', "color=0x304050:s=320x240:r=30:d=1,drawbox=x=0:y=0:w=80:h=80:color=white:t=fill:enable='eq(n,14)'")).join(), /one frame only: frame 15/))
  test('a frozen clip is found', () => assert.match(look(clip('still.mp4', 'smptebars=s=320x240:r=30:d=1.5')).join(), /nothing moves/))
  test('a loop that joins passes, a jump at the seam is found', () => {
    const turn = (name, steps) => clip(name, `nullsrc=s=240x240:r=30:d=1,format=gray,geq=lum='200*exp(-(pow(X-120-50*cos(2*PI*N/${steps}),2)+pow(Y-120-50*sin(2*PI*N/${steps}),2))/2500)'`)
    assert.deepEqual(look(turn('round.mp4', 30), undefined, true), []); assert.match(look(turn('jump.mp4', 40), undefined, true).join(), /loop|seam|first/i)
  })
  test('frames become a transparent WebP and a still, then a proof', () => {
    const f = join(dir, 'icon.frames'); mkdirSync(f)
    const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', "color=red:s=128x128:r=10:d=0.5,format=rgba,geq=r=255:g=0:b=0:a='255*lt(hypot(X-64-4*N,Y-64),30)'", '-start_number', '0', join(f, 'f_%04d.png')]); assert.equal(r.status, 0, String(r.stderr))
    const pack = spawnSync(process.execPath, [join(here, 'icon.mjs'), 'pack', f, '--out', join(dir, 'icon.webp'), '--web', '64', '--fps', '10'], { encoding: 'utf8' }); assert.equal(pack.status, 0, pack.stderr)
    const b = readFileSync(join(dir, 'icon.webp')); assert.equal(b.toString('latin1', 12, 16), 'VP8X'); assert(b[20] & 2, 'animated'); assert(b[20] & 16, 'transparent')
    assert.equal(b.toString('latin1').split('ANMF').length - 1, 5); assert.match(pack.stdout, /KB/)
    const proof = spawnSync(process.execPath, [join(here, 'icon.mjs'), 'proof', join(dir, 'icon.png'), '--out', join(dir, 'proof.png')], { encoding: 'utf8' }); assert.equal(proof.status, 0, proof.stderr); assert(existsSync(join(dir, 'proof.png')))
  })
  test('refusals', () => {
    assert.equal(render().code, 2)
    assert.match(render('still', dir, '--out', join(dir, 'a.png')).text, /no scene\.py/)
    const s = join(here, '../assets/starter')
    assert.match(render('film', s, '--out', join(dir, 'a.png')).text, /must end with \.mp4/)
    assert.match(render('still', s, '--out', join(dir, 'a.png'), '--size', '9').text, /0\.1 to 2/)
    assert.match(render('film', s, '--out', join(dir, 'ok.mp4')).text, /already exists/)
  })

  if (process.argv.includes('--blender')) {
    const s = join(dir, 'small'); mkdirSync(s); copyFileSync(join(here, '../assets/starter/kit.py'), join(s, 'kit.py'))
    const scene = (extra = '', pose = '') => writeFileSync(join(s, 'scene.py'), `from kit import *
WIDTH, HEIGHT, FPS, SECONDS, SAMPLES, BLUR = 320, 240, 10, 0.6, 4, 0.4
it = {}
def build():
    air("#ffffff", 0.5); sweep(paper("p", "#cc8866")); it["b"] = ball("b", 1, (0, 0, 1), clay("c", "#3366cc")); lamp("k", (-5, -5, 8), (0, 0, 0), 4, 900)
    ${extra}
def pose(t):
    put(it["b"], "location", (4 * t - 1, 0, 1)); camera((0, -14, 4), (0, 0, 1), 50)
    ${pose}
`)
    scene()
    test('a still', () => { const r = render('still', s, '--out', join(dir, 'still.png')); assert.equal(r.code, 0, r.text); assert.equal(readFileSync(join(dir, 'still.png')).readUInt32BE(16), 320) })
    test('a sheet with a passage', () => { const r = render('sheet', s, '--at', '0,0.2-0.5', '--out', join(dir, 'sheet.jpg')); assert.equal(r.code, 0, r.text); assert.match(r.text, /5 pictures/) })
    const film = join(dir, 'film.mp4'), frames = join(dir, 'film.frames')
    test('a film stops after one frame and gives an estimate', () => { const r = render('film', s, '--out', film); assert.equal(r.code, 0, r.text); assert.match(r.text, /The other 5: about/); assert(!existsSync(film)) })
    test('an interrupted film continues', () => {
      const first = readdirSync(frames).find((f) => f.endsWith('.png')), when = statSync(join(frames, first)).mtimeMs
      const r = render('film', s, '--out', film, '--go'); assert.equal(r.code, 0, r.text); assert.match(r.text, /6 frames, 0\.6 s\. This run: 5 frames/); assert.equal(statSync(join(frames, first)).mtimeMs, when)
    })
    test('frames of an older version are refused', () => {
      rmSync(film); scene('# changed'); const r = render('film', s, '--out', film, '--go'); assert.equal(r.code, 2); assert.match(r.text, /changed since/)
      const again = render('film', s, '--out', film, '--go', '--force'); assert.equal(again.code, 0, again.text); assert.match(again.text, /This run: 6 frames/)
    })
    test('a pose that remembers is reported', () => { scene('it["n"] = 0', 'it["n"] += 1; put(it["b"], "scale", (1 + it["n"] / 9,) * 3)'); const r = render('sheet', s, '--out', join(dir, 'b.jpg')); assert.equal(r.code, 1, r.text); assert.match(r.text, /t alone/) })
    test('an error in the scene is shown', () => { scene('ball()'); const r = render('still', s, '--out', join(dir, 'c.png')); assert.equal(r.code, 2); assert.match(r.text, /TypeError/) })
    test('a scene without a camera is explained', () => { writeFileSync(join(s, 'scene.py'), 'def build(): pass\n'); assert.match(render('still', s, '--out', join(dir, 'c.png')).text, /made no camera/) })
    test('a .glb and a .blend come in, and stay as they were', () => {
      const make = join(dir, 'make.py')
      writeFileSync(make, `import bpy, sys\nbpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1] + "/m.blend")\nbpy.ops.export_scene.gltf(filepath=sys.argv[-1] + "/m.glb")\n`)
      assert.equal(spawnSync(findBlender(), ['-b', '--factory-startup', '--python-exit-code', '3', '-P', make, '--', s]).status, 0)
      for (const f of ['m.glb', 'm.blend']) {
        const before = readFileSync(join(s, f))
        scene(`h = model("${f}", 3); h.location.x = 2; bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in h.children_recursive if o.type == "MESH" for c in o.bound_box]
    size = [max(p[i] for p in pts) - min(p[i] for p in pts) for i in range(3)]
    assert abs(max(size) - 3) < 1e-3 and abs(min(p.z for p in pts)) < 1e-3, (size, pts)`)
        const r = render('still', s, '--out', join(dir, f + '.png')); assert.equal(r.code, 0, r.text); assert(before.equals(readFileSync(join(s, f))))
      }
    })
    test('--save writes a Blender file', () => { scene(); const f = join(dir, 'x.blend'), r = render('still', s, '--out', join(dir, 'd.png'), '--save', f); assert.equal(r.code, 0, r.text); assert(existsSync(f)) })
    // The shot: a ball of radius 1 on the ground, seen from 14 away.
    const shot = (name, find, { place = '(0, 0, 1)', rule = '', cam = '(0, -14, 4), (0, 0, 1), 50', extra = '', head = '' } = {}) => test(`shot: ${name}`, () => {
      writeFileSync(join(s, 'scene.py'), `from kit import *
WIDTH, HEIGHT, FPS, SECONDS, SAMPLES = 320, 240, 10, 0.6, 2
${head}
it = {}
def build():
    air("#ffffff", 0.5); it["b"] = ball("b", 1, (0, 0, 1), clay("c", "#3366cc")); hero(it["b"]${rule})
    ${extra || 'sweep(paper("p", "#cc8866"))'}
def pose(t):
    put(it["b"], "location", ${place}); camera(${cam})
`)
      const r = render('sheet', s, '--at', '0,0.5', '--out', join(dir, 'shot.jpg'), '--force')
      if (find) { assert.equal(r.code, 1, r.text); assert.match(r.text, find); assert.equal((r.text.match(/frame \d+ \(/g) ?? []).length, 1, r.text) } else { assert.equal(r.code, 0, r.text); assert.match(r.text, /nothing to point out/) }
    })
    const wall = 'sweep(paper("p", "#cc8866")); w = plate("wall", [block(3, 3)], 0.2, paper("w", "#eeeeee")); w.location, w.rotation_euler = (WALL, -3, 1.6), (math.pi / 2, 0, 0)'
    shot('a good one')
    shot('cut by the edge', /cut by the edge/, { place: '(4.4, 0, 1)' })
    shot('cut, and declared', null, { place: '(4.4, 0, 1)', rule: ', cropped=True, share=0.02' })
    shot('outside', /entirely outside/, { place: '(30, 0, 1)' })
    shot('it leaves only at the end', /frame 5 .*cut by|frame 5 .*outside/, { place: '(9 * t, 0, 1)' })
    shot('too small', /covers .* under the 3 %/, { cam: '(0, -45, 12), (0, 0, 1), 50' })
    shot('hidden', /shows only/, { extra: wall.replace('WALL', '0.9') })
    shot('hardly hidden', null, { extra: wall.replace('WALL', '2.2') })
    shot('floating', /floats at/, { place: '(0, 0, 1.4)' })
    shot('floating, and declared', null, { place: '(0, 0, 1.4)', rule: ', flying=(0, 0.6)' })
    shot('sunk', /sinks by/, { place: '(0, 0, 0.7)' })
    shot('resting, with a shelf above its foot', null, { extra: 'sweep(paper("p", "#cc8866")); plate("shelf", [disc(1.3)], 0.1, paper("w", "#eeeeee"), 0.02, (0, 0, 0.45))' })
    shot('covered by its own hair', null, { extra: 'sweep(paper("p", "#cc8866")); ball("fur", 1.05, (0, 0, 0), clay("f", "#ffffff"), parent=it["b"]); c = bpy.data.objects.new("hair", bpy.data.hair_curves.new("hair")); bpy.context.scene.collection.objects.link(c); c.parent = it["b"]' })
    shot('nothing under it', /nothing under it/, { extra: 'pass' })
    shot('transparent, so without ground', null, { extra: 'pass', head: 'TRANSPARENT = True' })
    test('a transparent loop becomes a WebP', () => {
      writeFileSync(join(s, 'one.py'), `from kit import *
WIDTH, HEIGHT, FPS, SECONDS, SAMPLES, TRANSPARENT, LOOP = 160, 160, 10, 1, 2, True, True
it = {}
def build():
    air("#ffffff", 0.8); it["b"] = plate("b", [block(2, 1, 0.2), disc(0.2)], 0.4, clay("c", "#3366cc")); ink(it["b"], 0.06)
def pose(t):
    put(it["b"], "rotation_euler", (0, 0, 2 * math.pi * t / SECONDS)); camera((0, -1, 9), (0, 0, 0), 50)
`)
      const r = render('film', join(s, 'one.py'), '--out', join(dir, 'one.webp'), '--go'); assert.equal(r.code, 0, r.text)
      const b = readFileSync(join(dir, 'one.webp')); assert(b[20] & 16, 'transparent'); assert.equal(b.toString('latin1').split('ANMF').length - 1, 10)
      assert.match(render('film', join(s, 'one.py'), '--out', join(dir, 'one.mp4'), '--go').text, /must end with \.webp/)
    })
    test('the starter works', () => { const r = render('sheet', join(here, '../assets/starter'), '--at', '0,2', '--size', '0.1', '--samples', '4', '--out', join(dir, 'st.jpg')); assert.equal(r.code, 0, r.text) })
  } else console.log('Add --blender to test the rendering too.')
  console.log('All good')
} finally { rmSync(dir, { recursive: true, force: true }) }
