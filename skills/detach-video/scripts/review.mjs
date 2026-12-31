#!/usr/bin/env node
// Watches a finished film: contact sheet, phone-size sheet, still or black passages, flashes, sound. Reads the text in the page if it is given.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { fontRemarks, openBrowser, openFilm, pageFile, run } from './common.mjs'
import { measure } from './sound.mjs'

const HELP = `Usage: node review.mjs film.mp4 [options]
  --page <folder or page.html>   the page of the film: measures its text (size on a phone, time to read, contrast, what covers it) and lists its numbers
  --out <folder>                 where to put sheet.jpg, phone.jpg and sound.png (default: film-review beside the film)
  --force                        replace an earlier review
  --json                         machine-readable answer
  --playwright <folder>          where to find Playwright, with --page
✗ to correct, · to look at. Exit codes: 0 nothing found, 1 something to look at, 2 could not run.`
export const PHONE = 390, SMALLEST = 9 // width of an upright phone, and the smallest text still read on it, in CSS pixels
export const readingTime = (words) => Math.max(1, 0.4 + words * 0.33)
const sec = (n) => `${Math.round(n * 10) / 10} s`

// A flash is a change of brightness and its return. More than three in one second, over a visible part of the picture, can cause a seizure.
// "frames" holds 32 × 18 grey points per picture. They are averaged over 12 zones: a shape that crosses the picture is not a flash.
// ponytail: a faint flash smaller than a zone is missed. A broadcast test (Harding, PEAT) goes further.
export function flashes(frames, fps) {
  const light = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4), count = Math.floor(frames.length / 576), seconds = new Set()
  for (let zone = 0; zone < 12; zone++) {
    const hits = []; let edge, way = 0
    for (let f = 0; f < count; f++) {
      let v = 0; for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) v += light(frames[f * 576 + (Math.floor(zone / 4) * 6 + y) * 32 + (zone % 4) * 8 + x]) / 48
      edge ??= v
      if (way && Math.sign(v - edge) === way) edge = v
      else if (Math.abs(v - edge) >= 0.1 && Math.min(v, edge) < 0.8) { way = Math.sign(v - edge); edge = v; hits.push(f / fps) }
    }
    for (let i = 6; i < hits.length; i++) if (hits[i] - hits[i - 6] <= 1) seconds.add(Math.floor(hits[i - 6]))
  }
  return [...seconds].sort((a, b) => a - b)
}

// A picture that does not belong: it differs from the one before and the one after, while those two resemble each other.
// "frames" holds 64 × 36 colour points per picture. Also finds two wrong pictures in a row.
// ponytail: an accident smaller than a thirtieth of the picture is missed; a finer grid would also catch every spark.
export function strangers(frames) {
  const size = 64 * 36 * 3, count = Math.floor(frames.length / size), found = []
  const far = (a, b) => { let n = 0; for (let k = 0; k < size; k += 3) { const x = a * size + k, y = b * size + k; if (Math.max(Math.abs(frames[x] - frames[y]), Math.abs(frames[x + 1] - frames[y + 1]), Math.abs(frames[x + 2] - frames[y + 2])) > 24) n++ } return n / 2304 }
  for (let i = 1; i < count - 1; i++) {
    const before = far(i - 1, i); if (before < 0.033) continue
    for (const long of [1, 2]) {
      const next = i + long; if (next >= count) break
      const around = far(i - 1, next), after = far(next - 1, next)
      if (after >= 0.033 && around < Math.min(before, after) / 4) { found.push({ frame: i, long }); i = next - 1; break }
    }
  }
  return found
}

// Contrast between the darkest and the lightest points of a text as filmed, blur and grain included. The extremes are left out: a stray point is not a letter.
export function contrast(rgb) {
  const part = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4), light = new Float64Array(Math.floor(rgb.length / 3)).map((_, i) => 0.2126 * part(rgb[i * 3]) + 0.7152 * part(rgb[i * 3 + 1]) + 0.0722 * part(rgb[i * 3 + 2])).sort()
  return (light[Math.floor((light.length - 1) * 0.98)] + 0.05) / (light[Math.floor((light.length - 1) * 0.02)] + 0.05)
}

// Runs in the page at one moment: which texts can be read now, how large they are on screen, and which numbers are shown.
function readTexts() {
  const { width, height } = window.film, seen = [], numbers = []
  for (const el of document.querySelectorAll('[data-read]')) {
    const range = document.createRange(); range.selectNodeContents(el)
    const b = range.getBoundingClientRect(), e0 = el.getBoundingClientRect(); let o = 1
    if (!b.width || getComputedStyle(el).visibility === 'hidden') { seen.push(null); continue }
    for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity
    const last = [...el.querySelectorAll('.film-part')].at(-1), l = last?.getBoundingClientRect(), w = last?.parentElement.getBoundingClientRect(), s = last && getComputedStyle(last)
    const whole = !last || (s.visibility !== 'hidden' && +s.opacity > 0.8 && l.top < w.bottom - w.height * 0.3)
    const inside = b.left >= -1 && b.top >= -1 && b.right <= width + 1 && b.bottom <= height + 1
    seen.push(o > 0.8 && whole && inside ? { size: parseFloat(getComputedStyle(el).fontSize) * (e0.width / ((el.getBBox ? el.getBBox().width : el.offsetWidth) || e0.width)), box: [b.left, b.top, b.width, b.height] } : null)
  }
  const ids = window.reviewIds ??= new Map(), holders = new Set(), walk = document.createTreeWalker(document.querySelector('#film') ?? document.body, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) if (/\d/.test(walk.currentNode.data)) { const e = walk.currentNode.parentElement; if (!/^(SCRIPT|STYLE|TEXTAREA)$/.test(e.tagName)) holders.add(e.closest('.film-word')?.parentElement ?? e) }
  for (const e of holders) {
    const b = e.getBoundingClientRect(); if (!b.width || b.right < 0 || b.bottom < 0 || b.left > width || b.top > height || !e.checkVisibility({ visibilityProperty: true })) continue
    let o = 1; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity
    if (o > 0.5) { if (!ids.has(e)) ids.set(e, ids.size); const say = (n) => n.textContent.trim().replace(/\s+/g, ' '), alone = say(e), around = say(e.parentElement); numbers.push([ids.get(e), (/\p{L}/u.test(alone) || around.length > 40 ? alone : around).slice(0, 80)]) } // a figure alone in its tag is told with the words around it
  }
  return { seen, numbers }
}

// Share of a text that really shows: the same moment is photographed with and without it. Each line is cut in up to four pieces.
async function uncovered(film, index, box) {
  const { page, info } = film, x = Math.max(0, Math.floor(box[0])), y = Math.max(0, Math.floor(box[1])), clip = { x, y, width: Math.max(2, Math.min(info.width - x, Math.ceil(box[2]))), height: Math.max(2, Math.min(info.height - y, Math.ceil(box[3]))) }
  const shoot = async () => run('ffmpeg', ['-nostdin', '-v', 'error', '-i', '-', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { input: await page.screenshot({ clip, scale: 'css' }), encoding: 'buffer' }).stdout
  const pieces = await page.evaluate(({ i, x, y }) => {
    const el = document.querySelectorAll('[data-read]')[i], range = document.createRange(); range.selectNodeContents(el); const lines = []
    for (const r of range.getClientRects()) { const l = lines.find((q) => Math.abs(q.top - r.top) < r.height / 2); if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); l.bottom = Math.max(l.bottom, r.bottom) } else if (r.width > 1) lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom }) }
    return lines.flatMap((l) => { const n = Math.max(1, Math.min(4, Math.floor((l.right - l.left) / (l.bottom - l.top) / 1.5))), w = (l.right - l.left) / n; return Array.from({ length: n }, (_, k) => [l.left + k * w - x, l.top - y, w, l.bottom - l.top].map(Math.round)) })
  }, { i: index, x, y })
  const paint = (value) => page.evaluate(({ i, value }) => { const el = document.querySelectorAll('[data-read]')[i]; if (value) { el.dataset.was = el.style.opacity; el.style.opacity = 0 } else { el.style.opacity = el.dataset.was; delete el.dataset.was } }, { i: index, value })
  const one = await shoot(); await paint(true); const two = await shoot(); await paint(false)
  const shows = pieces.filter(([px, py, pw, ph]) => {
    let changed = 0, all = 0
    for (let v = Math.max(0, py); v < Math.min(clip.height, py + ph); v++) for (let u = Math.max(0, px); u < Math.min(clip.width, px + pw); u++) { const k = (v * clip.width + u) * 3; all++; if (Math.abs(one[k] - two[k]) + Math.abs(one[k + 1] - two[k + 1]) + Math.abs(one[k + 2] - two[k + 2]) > 30) changed++ }
    return changed > all * 0.005
  }).length
  return pieces.length ? shows / pieces.length : 1
}

async function texts(file, playwright) {
  const browser = await openBrowser(playwright)
  try {
    const film = await openFilm(browser, file), { info, page } = film, step = 0.1
    const list = await page.evaluate(() => [...document.querySelectorAll('[data-read]')].map((e) => ({ text: ((e.dataset.read === 'double' ? '' : e.innerText) || e.textContent).trim().replace(/\s+/g, ' '), double: e.dataset.read === 'double' })))
    const best = list.map((q) => ({ ...q, words: q.text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length, size: 0, run: 0, longest: 0, at: 0 })), shown = new Map(), numbers = new Map()
    for (let t = 0; t <= info.seconds; t += step) {
      await film.draw(page, t); const now = await page.evaluate(readTexts)
      now.seen.forEach((q, i) => {
        const b = best[i]; if (!q) { b.run = 0; return }
        if (!b.run) { b.start = t; b.boxes = [] }
        b.boxes.push([t, q.box]); b.run += step; if (b.run > b.longest) { b.longest = b.run; b.at = b.start; b.kept = b.boxes } b.size = Math.max(b.size, q.size * PHONE / info.width)
      })
      // A counter passes through many values: only those that stay are facts.
      for (const [id, text] of now.numbers) { const was = shown.get(id); if (was?.text !== text || t - was.last > step * 1.5) shown.set(id, { text, from: t, last: t }); else { was.last = t; if (t - was.from >= 0.35 && !numbers.has(text)) numbers.set(text, was.from) } }
    }
    for (const [i, b] of best.entries()) {
      if (!b.longest) continue
      b.middle = b.kept[Math.floor(b.kept.length / 2)]; if (b.double) continue
      const tries = [0.15, 0.5, 0.85].map((k) => b.kept[Math.floor((b.kept.length - 1) * k)]), parts = []
      for (const [t, box] of tries) { await film.draw(page, t); parts.push(await uncovered(film, i, box)) }
      b.parts = parts; b.tries = tries.map(([t]) => t)
    }
    return { best, numbers: [...numbers].map(([text, at]) => ({ text, at: Math.round(at * 10) / 10 })), width: info.width, fonts: fontRemarks(film.fonts) }
  } finally { await browser.close() }
}

export async function review(film, { page, out, playwright } = {}) {
  const found = [], add = (level, type, detail) => found.push({ level, type, detail })
  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', film]).stdout), v = probe.streams.find((s) => s.codec_type === 'video'), a = probe.streams.find((s) => s.codec_type === 'audio')
  if (!v) throw new Error('This file has no picture.')
  const [n, d] = v.avg_frame_rate.split('/').map(Number), fps = n / d, seconds = +probe.format.duration, { width, height } = v, wide = width > height
  if (!(seconds > 0 && fps > 0)) throw new Error('This film has no readable length.')
  if (v.codec_name !== 'h264' || v.pix_fmt !== 'yuv420p') add('·', 'format', `${v.codec_name} ${v.pix_fmt}: H.264 in yuv420p opens everywhere`)
  if (Math.min(width, height) < 1080) add('·', 'size', `${width} × ${height}: a rough version, not a film to publish`)

  const log = run('ffmpeg', ['-hide_banner', '-nostats', '-i', film, '-map', '0:v:0', '-vf', 'blackdetect=d=0.3:pix_th=0.06,freezedetect=n=-60dB:d=2.5', '-f', 'null', '-']).stderr
  for (const m of log.matchAll(/black_start:(\S+) black_end:(\S+)/g)) add('·', 'black', `from ${sec(+m[1])} to ${sec(+m[2])}`)
  const starts = [...log.matchAll(/freeze_start: (\S+)/g)], ends = [...log.matchAll(/freeze_end: (\S+)/g)]
  starts.forEach((m, i) => add('·', 'nothing moves', `from ${sec(+m[1])} to ${sec(+(ends[i]?.[1] ?? seconds))}`))
  const raw = spawnSync('ffmpeg', ['-v', 'error', '-i', film, '-map', '0:v:0', '-vf', 'scale=32:18:flags=area,format=gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 }).stdout
  for (const at of flashes(raw, fps)) add('✗', 'flashes', `more than three in the second that starts at ${at} s: slow them down or remove them`)

  const small = spawnSync('ffmpeg', ['-v', 'error', '-i', film, '-map', '0:v:0', '-vf', 'scale=64:36:flags=area,format=rgb24', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 }).stdout, odd = strangers(small)
  for (const { frame, long } of odd.slice(0, 5)) add('✗', 'wrong picture', `${long > 1 ? 'two pictures' : 'one picture'} at ${(frame / fps).toFixed(2)} s (number ${frame}) ${long > 1 ? 'have' : 'has'} nothing to do with those before and after`)
  if (odd.length > 5) add('✗', 'wrong picture', `and ${odd.length - 5} more`)

  let sound = null, numbers = [], measured = []
  if (!a) add('·', 'no sound', 'fine if it was chosen')
  else {
    sound = measure(film)
    if (sound.loudness === -Infinity || sound.loudness < -50) add('✗', 'silent sound track', 'the film has a sound track with nothing in it')
    else {
      if (sound.loudness < -19) add('·', 'quiet', `${sound.loudness} LUFS: online films are around -14`)
      if (sound.loudness > -11) add('·', 'loud', `${sound.loudness} LUFS: online films are around -14, players will lower it`)
      if (sound.peak > -0.3) add('✗', 'clipped sound', `peaks reach ${sound.peak} dBFS: keep them under -1`)
      const quiet = run('ffmpeg', ['-hide_banner', '-nostats', '-i', film, '-map', '0:a:0', '-af', 'silencedetect=n=-50dB:d=2', '-f', 'null', '-']).stderr, on = [...quiet.matchAll(/silence_start: (\S+)/g)], off = [...quiet.matchAll(/silence_end: (\S+)/g)]
      on.forEach((m, i) => add('·', 'silence', `from ${sec(Math.max(0, +m[1]))} to ${sec(+(off[i]?.[1] ?? seconds))}`))
    }
  }
  if (page) {
    const { best: list, numbers: found, width: drawn, fonts } = await texts(page, playwright); numbers = found
    for (const f of fonts.faults) add('✗', 'font', f)
    if (!list.length) add('·', 'text not measured', 'mark the words the viewer must read with data-read')
    for (const t of list) {
      const q = `“${t.text.slice(0, 60)}”`, need = readingTime(t.words)
      if (!t.longest) { add('✗', 'never readable', `${q} is never whole inside the picture`); continue }
      const gone = t.parts?.map((p, i) => [p, t.tries[i]]).filter(([p]) => p < 1) ?? []
      if (gone.length) { const [p, at] = gone.sort((a, b) => a[0] - b[0])[0]; add(p === 0 ? '✗' : '·', p === 0 ? 'covered' : 'partly covered', `${q} ${p === 0 ? 'cannot be seen' : 'does not show entirely'} at ${sec(at)}: something is in front of it, or it has the colour of its background`) }
      if (!gone.length) { // as filmed, in the middle of the time it can be read
        const [at, box] = t.middle, k = width / drawn, x = Math.max(0, Math.floor(box[0] * k)), y = Math.max(0, Math.floor(box[1] * k)), w = Math.min(width - x, Math.ceil(box[2] * k)), h = Math.min(height - y, Math.ceil(box[3] * k))
        if (w > 2 && h > 2 && at < seconds) { const c = contrast(run('ffmpeg', ['-nostdin', '-v', 'error', '-ss', String(Math.max(0, at)), '-i', film, '-frames:v', '1', '-vf', `format=rgb24,crop=${w}:${h}:${x}:${y}:exact=1`, '-f', 'rawvideo', '-'], { encoding: 'buffer' }).stdout); t.contrast = Math.round(c * 10) / 10; if (c < 4.5) add('·', 'weak contrast', `${q}: ${c.toFixed(1)} to 1 in the film at ${sec(at)}, 4.5 at least`) }
      }
      if (t.size < SMALLEST) add('✗', 'small on a phone', `${q}: ${t.size.toFixed(1)} px on an upright phone, ${SMALLEST} at least`)
      measured.push({ text: t.text, phone: Math.round(t.size * 10) / 10, from: Math.round(t.at * 10) / 10, seconds: Math.round(t.longest * 10) / 10, needed: Math.round(need * 10) / 10, contrast: t.contrast })
      if (t.longest + 0.05 < need) add('✗', 'too short to read', `${q}: ${sec(t.longest)} from ${sec(t.at)}, ${sec(need)} needed`)
    }
  }
  if (out) {
    mkdirSync(out, { recursive: true })
    const count = Math.min(20, Math.max(6, Math.ceil(seconds))), cols = wide ? 4 : 5, every = seconds / count
    const sheet = (name, w, c, k) => run('ffmpeg', ['-v', 'error', '-y', '-i', film, '-vf', `fps=1/${seconds / k}:round=down:start_time=0,scale=${w}:-2,tile=${c}x${Math.ceil(k / c)}:padding=10:margin=10:color=white`, '-frames:v', '1', '-q:v', '3', join(out, name)])
    sheet('sheet.jpg', wide ? 480 : 300, cols, count); sheet('phone.jpg', PHONE, 3, Math.min(6, count))
    if (a) run('ffmpeg', ['-v', 'error', '-y', '-i', film, '-filter_complex', '[0:a:0]aformat=channel_layouts=mono,showwavespic=s=1600x240:colors=0x2244cc', '-frames:v', '1', join(out, 'sound.png')])
    return { width, height, fps, seconds, sound, found, numbers, texts: measured, sheet: `${cols} per line, one picture every ${sec(every)}`, out }
  }
  return { width, height, fps, seconds, sound, found, numbers, texts: measured }
}

if (process.argv[1]?.endsWith('review.mjs')) {
  try {
    const { values: o, positionals: [film] } = parseArgs({ allowPositionals: true, options: { page: { type: 'string' }, out: { type: 'string' }, force: { type: 'boolean' }, json: { type: 'boolean' }, playwright: { type: 'string' }, help: { type: 'boolean', short: 'h' } } })
    if (o.help || !film) { console.log(HELP); process.exit(o.help ? 0 : 2) }
    if (!existsSync(film)) throw new Error(`Film not found: ${film}`)
    const out = resolve(o.out ?? join(dirname(film), `${basename(film).replace(/\.[^.]+$/, '')}-review`))
    if (!o.force) for (const f of ['sheet.jpg', 'phone.jpg', 'sound.png', 'review.json']) if (existsSync(join(out, f))) throw new Error(`${join(out, f)} already exists. Choose another folder with --out, or add --force.`)
    const r = await review(film, { page: o.page && pageFile(o.page), out, playwright: o.playwright })
    writeFileSync(join(out, 'review.json'), JSON.stringify(r, null, 2))
    if (o.json) console.log(JSON.stringify(r, null, 2))
    else {
      console.log(`${r.width} × ${r.height}, ${sec(r.seconds)}, ${Math.round(r.fps * 100) / 100} frames per second${r.sound ? `, ${r.sound.loudness} LUFS, peak ${r.sound.peak} dBFS` : ''}`)
      for (const f of r.found) console.log(`${f.level} ${f.type}: ${f.detail}`)
      if (r.numbers.length) console.log(`Numbers written in the page, to compare with the agreed facts:\n${r.numbers.map((n) => `  ${sec(n.at)}  ${n.text}`).join('\n')}`)
      console.log(`Now look at sheet.jpg (${r.sheet}) and phone.jpg (real size on a phone): ${out}`)
    }
    process.exitCode = r.found.length ? 1 : 0
  } catch (e) { console.error(e.message); process.exitCode = 2 }
}
