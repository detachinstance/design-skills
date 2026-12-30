#!/usr/bin/env node
// Looks for what a quick glance misses in a film or a series of frames: black, blank, one-frame flashes, stillness.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const W = 24, H = 24
// Each frame becomes 24 × 24 grey squares: enough to see a flash in a corner.
export function look(input, fps, loop = false) {
  const args = ['-v', 'error', ...(fps ? ['-framerate', String(fps)] : []), '-i', input, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-']
  const r = spawnSync('ffmpeg', args, { maxBuffer: 1 << 28 })
  if (r.error) throw new Error('ffmpeg is missing: https://ffmpeg.org')
  if (r.status) throw new Error(`ffmpeg could not read ${input}: ${r.stderr.toString().trim().split('\n').pop()}`)
  const size = W * H, count = Math.floor(r.stdout.length / size), f = Array.from({ length: count }, (_, i) => r.stdout.subarray(i * size, (i + 1) * size))
  const out = [], black = [], blank = [], flash = []
  let still = 0
  for (let i = 0; i < count; i++) {
    const max = Math.max(...f[i]), min = Math.min(...f[i])
    if (max < 12) black.push(i + 1); else if (max - min < 3) blank.push(i + 1)
    if (i && i < count - 1) {
      // brighter than the frame before AND the frame after, in the same place
      const lit = f[i].filter((v, k) => v - Math.max(f[i - 1][k], f[i + 1][k]) > 28).length
      if (lit >= 6) flash.push(i + 1)
    }
    if (i) { const moved = f[i].some((v, k) => Math.abs(v - f[i - 1][k]) > 1); still = moved ? 0 : still + 1; if (still === (loop ? Math.max(24, Math.round(count * 0.6)) : 24)) out.push(`nothing moves for a while before frame ${i + 1}`) }
  }
  if (black.length) out.push(`black: frame ${black.join(', ')}`)
  if (blank.length) out.push(`one flat colour: frame ${blank.join(', ')}`)
  if (flash.length) out.push(`bright for one frame only: frame ${flash.join(', ')}. Look at it with its neighbours: often a reflection of a lamp`)
  if (loop) out.push(...seam(input, fps))
  return out
}

// A loop is good when going from the last frame to the first looks like any other step.
// ponytail: compares only the two neighbouring steps; a seam placed on a sudden impact would be reported.
export function seam(input, fps) {
  const side = 160, size = side * side * 3
  const r = spawnSync('ffmpeg', ['-v', 'error', ...(fps ? ['-framerate', String(fps)] : []), '-i', input, '-vf', `scale=${side}:${side}:flags=area,format=rgb24`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 })
  if (r.status) throw new Error(`ffmpeg could not read ${input}`)
  const count = Math.floor(r.stdout.length / size); if (count < 4) return []
  const f = (i) => r.stdout.subarray(i * size, (i + 1) * size)
  const step = (a, b) => { const x = f(a), y = f(b); let s = 0; for (let i = 0; i < size; i++) s += Math.abs(x[i] - y[i]); return s / size }
  const before = step(count - 2, count - 1), across = step(count - 1, 0), after = step(0, 1), high = Math.max(before, after), low = Math.min(before, after)
  const say = `step before ${before.toFixed(2)}, across ${across.toFixed(2)}, after ${after.toFixed(2)}`
  if (across > 1.8 * high + 0.08) return [`the loop jumps between the last frame and the first (${say})`]
  if (low > 0.12 && across < 0.4 * low) return [`the loop marks a pause at the seam, as if a frame were repeated (${say})`]
  if (high > 0.12 && low < 0.3 * high) return [`the speed changes suddenly at the seam (${say})`]
  return []
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv[2]
  if (!file || !existsSync(file)) { console.error('Usage: node look.mjs film.mp4 [--loop]'); process.exitCode = 2 } else try {
    const t = look(file, undefined, process.argv.includes('--loop')); console.log(t.length ? t.map((x) => `· ${x}`).join('\n') : 'Nothing found. Watch the film all the same.'); process.exitCode = t.length ? 1 : 0
  } catch (e) { console.error(e.message); process.exitCode = 2 }
}
