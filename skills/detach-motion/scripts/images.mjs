#!/usr/bin/env node
// Checks and composes key images. Exit codes: 0 fine, 1 the image does not suit, 2 could not.
import { existsSync } from 'node:fs'
import { parseArgs } from 'node:util'
import * as m from './media.mjs'

const HELP = `Usage:
  node images.mjs check <image> [--display 640x360] [--dpr 2] [--opaque]
      transparent corners and a visible subject (or, with --opaque, no transparency), and enough pixels
  node images.mjs back <transparent image> <output.png> [--colour #00FF00]
      places it on one flat colour for a video tool; use #FF00FF for a green subject
  node images.mjs move <transparent image> <first.png> <last.png> --size 1536x864 [options]
      the same subject at two places, for the first and last image of a shot
      --height 0.4            height of the subject, as a share of the picture
      --from 0.5,0.1 --to 0.5,0.9   place of its centre, room for its size already deducted (0 to 1)
      --rail 0.5,0.012,#B8B8B2      a vertical bar behind it: place, width, colour
      --colour #00FF00`

const read = (path) => { const s = m.source(path); return { ...s, image: m.decode(s, s.width, s.height)[0] } }
const flat = (w, h, [r, g, b]) => { const p = Buffer.alloc(w * h * 4); for (let i = 0; i < p.length; i += 4) { p[i] = r; p[i + 1] = g; p[i + 2] = b; p[i + 3] = 255 } return p }
const lay = (page, W, H, s, left, top) => { for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) { const X = left + x, Y = top + y; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const o = (Y * W + X) * 4, i = (y * s.width + x) * 4, a = s.image[i + 3] / 255; for (let c = 0; c < 3; c++) page[o + c] = s.image[i + c] * a + page[o + c] * (1 - a) } return page }
function transparent(s) {
  if (!s.alpha) return 'It has no transparency.'
  const at = [0, s.width - 1, (s.height - 1) * s.width, s.height * s.width - 1].map((i) => s.image[i * 4 + 3])
  if (Math.max(...at) > 16) return `Its corners are not empty (${at.join(', ')} out of 255): the background was painted, perhaps as a chequerboard.`
  if (!m.box(s.image, s.width, s.height, 17)) return 'It is entirely empty.'
}

m.main(() => {
  const text = { type: 'string' }
  let r
  try { r = parseArgs({ allowPositionals: true, options: { display: text, dpr: { ...text, default: '2' }, opaque: { type: 'boolean' }, colour: { ...text, default: '#00FF00' }, size: text, height: { ...text, default: '0.4' }, from: { ...text, default: '0.5,0' }, to: { ...text, default: '0.5,1' }, rail: text, help: { type: 'boolean', short: 'h' } } }) } catch (e) { m.refuse(`${e.message}\n\n${HELP}`) }
  const o = r.values, [what, input, ...outputs] = r.positionals
  if (o.help) return console.log(HELP)
  if (!['check', 'back', 'move'].includes(what) || !input || outputs.length !== { check: 0, back: 1, move: 2 }[what]) m.refuse(HELP)
  for (const f of outputs) if (existsSync(f)) m.refuse(`${f} exists already. Choose another name.`)
  const s = read(input), fault = o.opaque ? (s.alpha && s.image.some((v, i) => i % 4 === 3 && v < 250) ? 'It has transparent parts.' : undefined) : transparent(s)
  if (what === 'check') {
    const problems = fault ? [fault] : []
    if (o.display) { const [w, h] = m.pair('display', o.display).map((v) => Math.ceil(v * m.number('dpr', o.dpr, 0.1))); if (s.width < w || s.height < h) problems.push(`The display needs ${w} × ${h} pixels.`) }
    console.log(`${s.width} × ${s.height}, ratio ${(s.width / s.height).toFixed(3)}`)
    for (const p of problems) console.log(`· ${p}`)
    process.exitCode = problems.length ? 1 : 0
    return
  }
  if (fault) m.refuse(`${input}: ${fault} Make it again with a real transparent background.`)
  const back = m.colour(o.colour), write = (p, w, h, f) => m.save(p, w, h, f, ['-pix_fmt', 'rgb24'])
  if (what === 'back') { write(lay(flat(s.width, s.height, back), s.width, s.height, s, 0, 0), s.width, s.height, outputs[0]); return console.log(outputs[0]) }
  if (!o.size) m.refuse('--size is missing, for example 1536x864')
  const [W, H] = m.pair('size', o.size), b = m.box(s.image, s.width, s.height), share = (n, t) => { const v = t.split(',').map((x) => m.number(n, x, 0, 1)); return v.length === 2 ? v : m.refuse(`--${n} expects two numbers from 0 to 1, for example 0.5,0.1`) }
  let h = Math.round(H * m.number('height', o.height, 0.02, 1)), w = Math.round(b.width * h / b.height)
  if (w > W) { h = Math.round(h * W / w); w = W }
  const small = { width: w, height: h, image: m.decode({ ...s, alpha: true }, w, h, { filter: `crop=${b.width}:${b.height}:${b.left}:${b.top}` })[0] }
  const from = share('from', o.from), to = share('to', o.to)
  for (const [i, [x, y]] of [from, to].entries()) {
    const page = flat(W, H, back)
    if (o.rail) { const [at, wide, paint] = o.rail.split(','), size = Math.max(2, Math.round(W * m.number('rail', wide, 0, 1))), left = Math.round(W * m.number('rail', at, 0, 1) - size / 2); lay(page, W, H, { width: size, height: H, image: flat(size, H, m.colour(paint)) }, left, 0) }
    write(lay(page, W, H, small, Math.round((W - w) * x), Math.round((H - h) * y)), W, H, outputs[i])
  }
  console.log(`${outputs.join(' and ')}: ${W} × ${H}, subject ${w} × ${h}`)
})
