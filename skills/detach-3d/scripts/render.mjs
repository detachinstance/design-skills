#!/usr/bin/env node
// Renders a scene folder with Blender, in the background and without opening its window.
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, delimiter, dirname, extname, join, resolve } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { pack } from './icon.mjs'
import { look } from './look.mjs'

const HELP = `Usage: node render.mjs <still|sheet|film> <scene> --out <file> [options]
  <scene> is a folder with a scene.py, or one .py file in a folder that several scenes share
  still   one picture (.png). --at 1.5 chooses the second
  sheet   small, fast pictures side by side (.jpg). --at 0,0.5,1.2 or --at 1-1.5 for every frame of a passage
  film    the whole film: .mp4, or .webp if the scene is TRANSPARENT (a .png still is written beside it).
          The first run renders one frame, says how long the rest will take, and stops.
          Add --go to render the rest. If it is interrupted, the same command continues.
  --at <seconds>       moments to render
  --web 512            width of the .webp and its .png, 512 by default
  --size 0.5           share of the full size: 0.35 for a sheet, 1 otherwise
  --samples 32         light samples: 24 for a sheet, SAMPLES of scene.py otherwise
  --save scene.blend   also write a Blender file, to look around in it. Its times are those of the last frame
  --cpu                do not use the graphics card
  --blender <file>     where Blender is, if it is not found. The BLENDER variable works too
  --force              replace the result, or start a film again after the scene has changed
Exit codes: 0 done, 1 done but something to look at, 2 could not run.`

export function findBlender(given = process.env.BLENDER) {
  if (given) { if (!existsSync(given)) throw new Error(`Blender is not at ${given}`); return given }
  const exe = process.platform === 'win32' ? 'blender.exe' : 'blender'
  const places = (process.env.PATH ?? '').split(delimiter).filter(Boolean).map((p) => join(p, exe))
  places.push('/Applications/Blender.app/Contents/MacOS/Blender', join(process.env.HOME ?? '', 'Applications/Blender.app/Contents/MacOS/Blender'))
  const win = 'C:/Program Files/Blender Foundation'
  if (existsSync(win)) places.push(...readdirSync(win).sort().reverse().map((v) => join(win, v, exe)))
  const found = places.find(existsSync)
  if (!found) throw new Error('Blender was not found. It is free: https://www.blender.org. If it is installed, give its place with --blender.')
  return found
}

// Everything in the folder that can change the picture: a frame from an older version must not end up in the film.
export function fingerprint(folder, extra = '') {
  const hash = createHash('sha256').update(extra)
  const walk = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (e.name.startsWith('.') || e.name === '__pycache__' || e.name.endsWith('.frames')) continue
    const p = join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (/\.(py|png|jpe?g|webp|exr|hdr|svg|json|glb|gltf|bin|blend|ttf|otf|woff2?)$/i.test(e.name)) hash.update(e.name).update(readFileSync(p))
  } }
  walk(folder); return hash.digest('hex').slice(0, 16)
}

export function moments(text) {
  return text.split(',').map((x) => {
    const m = /^(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?$/.exec(x.trim())
    if (!m || (m[2] && +m[2] <= +m[1])) throw new Error(`--at: "${x}" is not a second such as 1.5 or a passage such as 1-1.5`)
    return m[2] ? [+m[1], +m[2]] : +m[1]
  })
}

let child
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { child?.kill(); process.exit(130) })

function blender(program, job, onEvent) {
  return new Promise((ok, no) => {
    const script = join(dirname(fileURLToPath(import.meta.url)), 'inside.py')
    // --factory-startup: nobody's preferences are read or changed. --disable-autoexec: a borrowed .blend runs nothing.
    child = spawn(program, ['--background', '--factory-startup', '--disable-autoexec', '--python-exit-code', '3', '--python', script, '--', JSON.stringify(job)], { stdio: ['ignore', 'pipe', 'pipe'] })
    const log = []; let ended = false, why
    const read = (line) => {
      if (line.startsWith('@@')) { const e = JSON.parse(line.slice(2)); if (e.kind === 'end') ended = true; if (e.kind === 'stop') why = e.text; onEvent(e) } else { log.push(line); if (log.length > 400) log.shift() }
    }
    createInterface({ input: child.stdout }).on('line', read); createInterface({ input: child.stderr }).on('line', read)
    child.on('error', no)
    child.on('close', () => {
      if (ended) return ok()
      if (why) return no(new Error(why))
      const from = log.findLastIndex((l) => l.startsWith('Traceback'))
      no(new Error(`Blender stopped.\n${(from >= 0 ? log.slice(from) : log.filter((l) => /error|holds no shape/i.test(l)).slice(-6)).slice(0, 25).join('\n') || log.slice(-6).join('\n')}`))
    })
  })
}

function ffmpeg(args) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf8' })
  if (r.error) throw new Error('ffmpeg is missing: https://ffmpeg.org')
  if (r.status) throw new Error(`ffmpeg: ${r.stderr.trim().split('\n').slice(-3).join(' ')}`)
}
const clock = (s) => (s < 90 ? `${Math.round(s)} s` : s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`)

async function main() {
  const { values: o, positionals: [mode, given] } = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, at: { type: 'string' }, size: { type: 'string' }, samples: { type: 'string' }, web: { type: 'string', default: '512' }, save: { type: 'string' }, cpu: { type: 'boolean' }, blender: { type: 'string' }, go: { type: 'boolean' }, force: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  if (o.help) { console.log(HELP); return 0 }
  const kinds = { still: '.png', sheet: '.jpg', film: '.mp4' }
  if (!kinds[mode] || !given || !o.out) { console.log(HELP); return 2 }
  const single = given.endsWith('.py'), folder = single ? dirname(resolve(given)) : resolve(given), file = single ? basename(given) : 'scene.py', out = resolve(o.out)
  if (!existsSync(join(folder, file))) throw new Error(`There is no ${file} in ${folder}`)
  const web = mode === 'film' && /\.webp$/i.test(out)
  if (!(+o.web >= 16 && +o.web <= 2048)) throw new Error('--web goes from 16 to 2048.')
  if (!web && extname(out).toLowerCase() !== kinds[mode]) throw new Error(`For ${mode}, --out must end with ${kinds[mode]}${mode === 'film' ? ', or .webp if it is transparent' : ''}`)
  if (existsSync(out) && !o.force) throw new Error(`${out} already exists. Choose another name or add --force.`)
  const save = o.save && resolve(o.save)
  if (save && (extname(save) !== '.blend' || existsSync(save))) throw new Error('--save needs the name of a new file ending with .blend')
  const scale = +(o.size ?? (mode === 'sheet' ? 0.35 : 1)), samples = o.samples ? +o.samples : mode === 'sheet' ? 24 : undefined
  if (!(scale >= 0.1 && scale <= 2)) throw new Error('--size goes from 0.1 to 2.')
  if (samples !== undefined && !(Number.isInteger(samples) && samples >= 1 && samples <= 4096)) throw new Error('--samples goes from 1 to 4096.')
  if (mode === 'film' && o.at) throw new Error('A film is always whole. For a passage, use sheet.')
  const program = findBlender(o.blender), trouble = []
  let info, took = []
  const job = { folder, file, web, scale, samples, cpu: o.cpu, save }
  const hear = (e) => {
    if (e.kind === 'ready') { info = e; console.log(`${e.device}, ${e.width} × ${e.height}, ${e.samples} samples`) }
    if (e.kind === 'shot') console.log(e.frames ? `Shot measured on ${e.frames} frame${e.frames > 1 ? 's' : ''}: ${e.faults ? 'see below' : 'nothing to point out'}` : 'Shot not measured: name the main object with hero() in build()')
    if (e.kind === 'trouble') trouble.push(e.text)
    if (e.kind === 'frame') { took.push(e.took); if (took.length === 1 && e.posed > 2) console.log(`Placing things takes ${e.posed} s a frame before any rendering: pose(t) repeats some work.`); if (mode === 'film' && took.length > 1 && took.length % 10 === 1) console.log(`frame ${e.n + 1} of ${info.total}, ${e.took} s`) }
  }
  mkdirSync(dirname(out), { recursive: true })

  if (mode !== 'film') {
    const tmp = mkdtempSync(join(tmpdir(), 'detach-3d-'))
    try {
      const at = moments(o.at ?? '0'); if (mode === 'still' && (at.length > 1 || Array.isArray(at[0]))) throw new Error('A still shows one moment. For several, use sheet.')
      await blender(program, { ...job, frames: at, out: tmp, twice: mode === 'sheet', shot: true }, hear)
      if (mode === 'still') { rmSync(out, { force: true }); ffmpeg(['-i', join(tmp, 'f_0000.png'), '-frames:v', '1', out]) } else {
        const columns = Math.min(took.length, info.width > info.height ? 4 : 6)
        ffmpeg(['-i', join(tmp, 'f_%04d.png'), '-vf', `${info.transparent ? 'format=rgba,split[a][b];[a]drawbox=c=0xd9d9d9:t=fill:replace=1[c];[c][b]overlay,' : ''}tile=${columns}x${Math.ceil(took.length / columns)}:padding=8:color=0x202020`, '-frames:v', '1', '-q:v', '3', out])
      }
      console.log(`${out}\n${took.length} picture${took.length > 1 ? 's' : ''}, ${clock(took.reduce((a, b) => a + b, 0))}`)
    } finally { rmSync(tmp, { recursive: true, force: true }) }
  } else {
    const frames = out.replace(/\.(mp4|webp)$/i, '.frames'), note = join(frames, 'made.json')
    const mark = fingerprint(folder, JSON.stringify([file, scale, samples ?? 0, readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'inside.py'), 'utf8')]))
    if (existsSync(frames)) {
      const old = existsSync(note) ? JSON.parse(readFileSync(note, 'utf8')).mark : null
      if (!old) throw new Error(`${frames} was not made by this program. Choose another --out.`)
      if (old !== mark) {
        if (!o.force) throw new Error('The scene or the options changed since these frames were rendered. Add --force to render them all again, or choose another --out.')
        for (const f of readdirSync(frames)) if (/^f_\d+(\.part)?\.png$/.test(f)) rmSync(join(frames, f))
      }
    }
    mkdirSync(frames, { recursive: true }); writeFileSync(note, JSON.stringify({ mark }))
    const have = () => readdirSync(frames).filter((f) => /^f_\d+\.png$/.test(f)).length
    const before = have()
    if (!o.go) {
      if (before) console.log(`${before} frames already done.`)
      rmSync(join(frames, 'probe'), { recursive: true, force: true }); mkdirSync(join(frames, 'probe'))
      await blender(program, { ...job, save: undefined, frames: 'all', probe: true, twice: true, shot: true, out: join(frames, 'probe') }, hear)
      const one = readdirSync(join(frames, 'probe')).find((f) => f.endsWith('.png'))
      renameSync(join(frames, 'probe', one), join(frames, one)); rmSync(join(frames, 'probe'), { recursive: true })
      const left = info.total - have()
      console.log(`One frame: ${took[0]} s. The other ${left}: about ${clock(took[0] * left)}. Look at ${join(frames, one)}, then run the same command with --go.`)
      for (const t of trouble) console.log(`· ${t}`)
      return trouble.length ? 1 : 0
    }
    await blender(program, { ...job, frames: 'all', twice: true, out: frames }, hear)
    if (have() !== info.total) throw new Error(`${info.total} frames expected, ${have()} found in ${frames}.`)
    trouble.push(...look(join(frames, 'f_%04d.png'), info.fps, info.loop))
    if (web) pack(join(frames, 'f_%04d.png'), out, { width: +o.web, fps: info.fps, loop: info.loop }).forEach((x) => console.log(x))
    else {
    const tmp = out.replace(/\.mp4$/i, '.part.mp4')
    ffmpeg(['-framerate', String(info.fps), '-i', join(frames, 'f_%04d.png'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', tmp])
    renameSync(tmp, out); console.log(out) }
    console.log(`${info.total} frames, ${info.seconds} s${took.length ? `. This run: ${took.length} frames in ${clock(took.reduce((a, b) => a + b, 0))}` : ''}`)
  }
  for (const t of trouble) console.log(`· ${t}`)
  return trouble.length ? 1 : 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then((c) => { process.exitCode = c }, (e) => { console.error(e.message); process.exitCode = 2 })
}
