#!/usr/bin/env node
// From transparent frames to files for a page, and the sheet that shows whether an icon survives at small sizes.
import { spawnSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const HELP = `Usage:
  node icon.mjs pack <film.frames> --out icon.webp [--web 512] [--fps 30] [--quality 80] [--once]
      an animated .webp and a still .png beside it. No new render
  node icon.mjs proof <a.png> [b.png ...] --out proof.png
      every icon at 256, 96 and 48 pixels, side by side, on white and on near-black
  --force replaces the files. Exit codes: 0 done, 2 could not run.`

function ffmpeg(args) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf8' })
  if (r.error) throw new Error('ffmpeg is missing: https://ffmpeg.org')
  if (r.status) throw new Error(`ffmpeg: ${r.stderr.trim().split('\n').slice(-3).join(' ')}`)
}
// Colours are weighted by their transparency before the size changes. Otherwise the edges pick up the black of the empty pixels.
const resize = (w) => `format=gbrap,premultiply=inplace=1,scale=${w}:-2:flags=lanczos,unpremultiply=inplace=1`
const weigh = (f) => `${f}: ${(statSync(f).size / 1024).toFixed(0)} KB`

export function pack(frames, out, { width = 512, fps = 30, quality = 80, loop = true } = {}) {
  const still = out.replace(/\.webp$/i, '.png')
  ffmpeg(['-framerate', String(fps), '-i', frames, '-vf', `${resize(width)},format=yuva420p`, '-c:v', 'libwebp_anim', '-quality', String(quality), '-compression_level', '6', '-loop', loop ? '0' : '1', out])
  ffmpeg(['-i', frames, '-vf', `${resize(width)},format=rgba`, '-frames:v', '1', still])
  return [weigh(out), weigh(still)]
}

export function proof(files, out) {
  const sizes = [256, 96, 48], cell = 288, w = cell * files.length, h = 256 + 96 + 48 + 4 * 16
  const args = [...files.flatMap((f) => ['-i', resolve(f)]), '-f', 'lavfi', '-i', `color=white:s=${w * 2}x${h}`]
  let g = `[${files.length}]drawbox=x=${w}:w=${w}:h=${h}:color=0x101412:t=fill[p0];`, n = 0
  files.forEach((_, i) => { g += `[${i}]split=6${Array.from({ length: 6 }, (_, k) => `[i${i}_${k}]`).join('')};` })
  files.forEach((_, i) => { for (const side of [0, 1]) sizes.forEach((s, k) => {
    const id = `i${i}_${side * 3 + k}`, y = 16 + sizes.slice(0, k).reduce((a, b) => a + b + 16, 0)
    g += `[${id}]${resize(s)}[r${id}];[p${n}][r${id}]overlay=x=${side * w + i * cell + (cell - s) / 2}:y=${y}[p${++n}];`
  }) })
  ffmpeg([...args, '-filter_complex', g.slice(0, -1), '-map', `[p${n}]`, '-frames:v', '1', out])
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) try {
  const { values: o, positionals: [mode, ...files] } = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, web: { type: 'string', default: '512' }, fps: { type: 'string', default: '30' }, quality: { type: 'string', default: '80' }, once: { type: 'boolean' }, force: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  if (o.help || !['pack', 'proof'].includes(mode) || !files.length || !o.out) { console.log(HELP); process.exitCode = o.help ? 0 : 2 } else {
    for (const f of files) if (!existsSync(f)) throw new Error(`${f} was not found.`)
    const out = resolve(o.out)
    if (!out.endsWith(mode === 'pack' ? '.webp' : '.png')) throw new Error(`For ${mode}, --out must end with ${mode === 'pack' ? '.webp' : '.png'}`)
    for (const f of mode === 'pack' ? [out, out.replace(/\.webp$/, '.png')] : [out]) if (existsSync(f) && !o.force) throw new Error(`${f} already exists. Choose another name or add --force.`)
    if (mode === 'proof') { proof(files, out); console.log(out) } else {
      if (!(+o.web >= 16 && +o.web <= 2048 && +o.fps >= 1 && +o.fps <= 60 && +o.quality >= 0 && +o.quality <= 100)) throw new Error('--web 16 to 2048, --fps 1 to 60, --quality 0 to 100.')
      if (!existsSync(join(files[0], 'f_0000.png'))) throw new Error(`${files[0]} holds no frames made by render.mjs.`)
      console.log(pack(join(files[0], 'f_%04d.png'), out, { width: +o.web, fps: +o.fps, quality: +o.quality, loop: !o.once }).join('\n'))
    }
  }
} catch (e) { console.error(e.message); process.exitCode = 2 }
