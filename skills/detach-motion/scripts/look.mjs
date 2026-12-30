#!/usr/bin/env node
// Looks at footage before it is prepared. Exit codes: 0 fine, 1 something to look at, 2 could not.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import * as m from './media.mjs'

const HELP = `Usage:
  node look.mjs footage <video or folder> <output folder> [--key auto]
      size, rate, length, and every image examined; writes images.jpg (numbered) and report.json
      --key auto: the background is green or magenta; the subject's size and position are followed
  node look.mjs ends <video> <output folder>
      writes first.png and last.png, the images really in the file
  node look.mjs join <first shot> <next shot> [output folder]
      compares the last image of one with the first of the other`

m.main(() => {
  let r
  try { r = parseArgs({ allowPositionals: true, options: { key: { type: 'string' }, help: { type: 'boolean', short: 'h' } } }) } catch (e) { m.refuse(`${e.message}\n\n${HELP}`) }
  const [what, a, b, c] = r.positionals
  if (r.values.help) return console.log(HELP)
  if (!['footage', 'ends', 'join'].includes(what) || !a || !b) m.refuse(HELP)
  const out = what === 'join' ? c : b, work = mkdtempSync(join(tmpdir(), 'detach-look-'))
  if (out && existsSync(out) && readdirSync(out).length) m.refuse(`${out} is not empty. Choose another folder.`)
  try {
    const s = m.source(a, { work })
    const edge = (s, last) => { // the last image is found by decoding, never by the announced length
      const t = join(work, 'edge.png')
      m.run('ffmpeg', ['-v', 'error', '-y', ...(last && !s.count && s.length > 3 ? [...s.input.slice(0, -2), '-sseof', '-2', ...s.input.slice(-2)] : s.input), '-an', '-vf', m.scale(s, s.width, s.height), ...(last ? [] : ['-frames:v', '1']), '-update', '1', t])
      return m.decode({ input: ['-i', t], alpha: s.alpha }, s.width, s.height)[0]
    }
    if (what === 'ends') {
      mkdirSync(out, { recursive: true })
      for (const [name, last] of [['first', false], ['last', true]]) m.save(edge(s, last), s.width, s.height, join(out, `${name}.png`))
      return console.log(`first.png and last.png, ${s.width} × ${s.height}, in ${out}`)
    }
    if (what === 'join') {
      const next = m.source(b, { work })
      if (next.width !== s.width || next.height !== s.height) m.refuse(`Different sizes: ${s.width} × ${s.height} and ${next.width} × ${next.height}.`)
      const [x, y] = [edge(s, true), edge(next, false)], likeness = m.likeness(x, y, s.width, s.height), ok = m.joined(likeness)
      if (out) { mkdirSync(out, { recursive: true }); m.save(x, s.width, s.height, join(out, 'before.png')); m.save(y, s.width, s.height, join(out, 'after.png')) }
      console.log(`${ok ? 'The shots touch' : '· The shots do not touch'}: likeness ${likeness.ssim.toFixed(4)} (at least ${m.JOIN.ssim}), difference ${likeness.gap.toFixed(4)} (at most ${m.JOIN.gap}).`)
      process.exitCode = ok ? 0 : 1
      return
    }
    const w = Math.min(160, s.width), h = Math.max(1, Math.round(w * s.height / s.width)), images = m.decode(s, w, h), look = []
    let key
    if (r.values.key) { key = m.findKey(m.spread(images, 48), w, h); if (key.uneven > 32) look.push(`Uneven background: ${key.uneven} levels of difference, 32 at most.`); images.forEach((x) => m.cutOut(x, key)) }
    const faults = m.examine(images, w, h), count = (f) => faults.filter((x) => x.fault === f)
    for (const f of new Set(faults.map((x) => x.fault))) look.push(`${f}: ${count(f).length} (image ${count(f).slice(0, 10).map((x) => x.image).join(', ')}${count(f).length > 10 ? '…' : ''})`)
    if (s.hdr) look.push('HDR: convert it to a normal video first.')
    mkdirSync(out, { recursive: true })
    const some = m.spread([...images.keys()], 96), loop = m.gap(images[0], images.at(-1))
    m.sheet(some.map((i) => images[i]), w, h, join(out, 'images.jpg'), { labels: some })
    const facts = { file: a, width: s.width, height: s.height, fps: +s.fps.toFixed(3), images: images.length, seconds: +(images.length / s.fps).toFixed(3), sound: s.sound, transparent: s.alpha, ...(key && { background: key.colour }), endToBeginning: +loop.toFixed(4) }
    writeFileSync(join(out, 'report.json'), JSON.stringify({ ...facts, faults, look }, null, 2) + '\n')
    console.log(Object.entries(facts).map(([k, v]) => `${k}: ${v}`).join('\n'))
    for (const l of look) console.log(`· ${l}`)
    console.log(`Look at ${join(out, 'images.jpg')}: figures do not see a sixth finger.`)
    process.exitCode = look.length ? 1 : 0
  } finally { rmSync(work, { recursive: true, force: true }) }
})
