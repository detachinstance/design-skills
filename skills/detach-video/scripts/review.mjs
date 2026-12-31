#!/usr/bin/env node
// Watches a finished film: contact sheet, phone-size sheet, still or black passages, flashes, sound. Reads the text in the page if it is given.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { openBrowser, openFilm, pageFile, run } from './common.mjs'
import { measure } from './sound.mjs'

const HELP = `Usage: node review.mjs film.mp4 [options]
  --page <folder or page.html>   the page of the film: measures its text (size on a phone, time to read)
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

// Runs in the page at one moment: which texts can be read now, and how large they are on screen.
function readTexts() {
  const { width, height } = window.film, seen = []
  for (const el of document.querySelectorAll('[data-read]')) {
    const range = document.createRange(); range.selectNodeContents(el)
    const b = range.getBoundingClientRect(), e0 = el.getBoundingClientRect(); let o = 1
    if (!b.width || getComputedStyle(el).visibility === 'hidden') { seen.push(null); continue }
    for (let e = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity
    const last = [...el.querySelectorAll('.film-part')].at(-1), l = last?.getBoundingClientRect(), w = last?.parentElement.getBoundingClientRect(), s = last && getComputedStyle(last)
    const whole = !last || (s.visibility !== 'hidden' && +s.opacity > 0.8 && l.top < w.bottom - w.height * 0.3)
    const inside = b.left >= -1 && b.top >= -1 && b.right <= width + 1 && b.bottom <= height + 1
    seen.push(o > 0.8 && whole && inside ? parseFloat(getComputedStyle(el).fontSize) * (e0.width / ((el.getBBox ? el.getBBox().width : el.offsetWidth) || e0.width)) : null)
  }
  return seen
}

async function texts(file, playwright) {
  const browser = await openBrowser(playwright)
  try {
    const film = await openFilm(browser, file), { info, page } = film, step = 0.1
    const list = await page.evaluate(() => [...document.querySelectorAll('[data-read]')].map((e) => (e.innerText ?? e.textContent).trim().replace(/\s+/g, ' ')))
    const best = list.map((text) => ({ text, words: text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length, size: 0, run: 0, longest: 0, at: 0 }))
    for (let t = 0; t <= info.seconds; t += step) {
      await film.draw(page, t)
      ;(await page.evaluate(readTexts)).forEach((size, i) => {
        const b = best[i]; if (!size) { b.run = 0; return }
        if (!b.run) b.start = t
        b.run += step; if (b.run > b.longest) { b.longest = b.run; b.at = b.start } b.size = Math.max(b.size, size * PHONE / info.width)
      })
    }
    return best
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

  let sound = null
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
    const list = await texts(page, playwright)
    if (!list.length) add('·', 'text not measured', 'mark the words the viewer must read with data-read')
    for (const t of list) {
      const q = `“${t.text.slice(0, 60)}”`, need = readingTime(t.words)
      if (!t.longest) { add('✗', 'never readable', `${q} is never whole inside the picture`); continue }
      if (t.size < SMALLEST) add('✗', 'small on a phone', `${q}: ${t.size.toFixed(1)} px on an upright phone, ${SMALLEST} at least`)
      if (t.longest + 0.05 < need) add('✗', 'too short to read', `${q}: ${sec(t.longest)} from ${sec(t.at)}, ${sec(need)} needed`)
    }
  }
  if (out) {
    mkdirSync(out, { recursive: true })
    const count = Math.min(20, Math.max(6, Math.ceil(seconds))), cols = wide ? 4 : 5, every = seconds / count
    const sheet = (name, w, c, k) => run('ffmpeg', ['-v', 'error', '-y', '-i', film, '-vf', `fps=1/${seconds / k}:round=down:start_time=0,scale=${w}:-2,tile=${c}x${Math.ceil(k / c)}:padding=10:margin=10:color=white`, '-frames:v', '1', '-q:v', '3', join(out, name)])
    sheet('sheet.jpg', wide ? 480 : 300, cols, count); sheet('phone.jpg', PHONE, 3, Math.min(6, count))
    if (a) run('ffmpeg', ['-v', 'error', '-y', '-i', film, '-filter_complex', '[0:a:0]aformat=channel_layouts=mono,showwavespic=s=1600x240:colors=0x2244cc', '-frames:v', '1', join(out, 'sound.png')])
    return { width, height, fps, seconds, sound, found, sheet: `${cols} per line, one picture every ${sec(every)}`, out }
  }
  return { width, height, fps, seconds, sound, found }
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
      console.log(`Now look at sheet.jpg (${r.sheet}) and phone.jpg (real size on a phone): ${out}`)
    }
    process.exitCode = r.found.length ? 1 : 0
  } catch (e) { console.error(e.message); process.exitCode = 2 }
}
