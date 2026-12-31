#!/usr/bin/env node
// Records the page of a film, frame by frame, with its sound. Also makes stills and the storyboard.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { fontRemarks, openBrowser, openFilm, pageFile, run } from './common.mjs'
import { mix } from './sound.mjs'

const HELP = `Usage: node record.mjs <folder or page.html> --out film.mp4 [options]
       node record.mjs <folder or page.html> --out loop.webp [--size 540] [--fps 20]   a silent picture that loops, for a page
  --size 1080             short side in pixels: 540 for a rough version, 1080, 2160 for 4K
  --fps 30                frames per second, 10 to 60
  --from 3 --to 5         record this passage again and keep the rest of film.mp4 (whole seconds are redone)
  --sound                 mix the sound again and keep the picture
  --still 2.5,7           pictures of these moments, in the folder given by --out, and sheet.jpg with all of them
  --board                 storyboard: one picture per scene and a page that shows them, in the folder given by --out
  --seconds 8             length, only for a page with CSS animations and no window.film
  --workers 3             pages recorded at the same time
  --force                 replace an existing film or folder content
  --playwright <folder>   where to find Playwright
Beside film.mp4, the folder film.parts keeps one piece per second for later corrections. Delete it when the film is final.
Exit codes: 0 done, 1 done but something to look at, 2 could not run.`

async function shoot(page, film) {
  page.cdp ??= await page.context().newCDPSession(page)
  const { data } = await page.cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { x: 0, y: 0, width: film.info.width, height: film.info.height, scale: film.scale } })
  const png = Buffer.from(data, 'base64')
  if (png.readUInt32BE(16) !== film.width || png.readUInt32BE(20) !== film.height) throw new Error(`The browser gave a picture of ${png.readUInt32BE(16)} × ${png.readUInt32BE(20)} instead of ${film.width} × ${film.height}.`)
  return png
}

// Share of the picture that differs between two moments, ignoring the noise of edges.
async function gap(film, page, a, b) {
  const grey = async (t) => { await film.draw(page, t); return run('ffmpeg', ['-v', 'error', '-i', '-', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { input: await shoot(page, film), encoding: 'buffer' }).stdout }
  const one = await grey(a), two = await grey(b); return one.filter((v, i) => Math.abs(v - two[i]) > 24).length / one.length
}

async function loop(film, page, out, fps) {
  const total = Math.round(film.info.seconds * fps), tmp = out.replace(/\.webp$/i, '.tmp.webp')
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', '-', '-c:v', 'libwebp_anim', '-q:v', '65', '-loop', '0', '-an', tmp], { stdio: ['pipe', 'ignore', 'pipe'] })
  let log = ''; ff.stderr.on('data', (d) => { log += d }); ff.stdin.on('error', () => {})
  const done = new Promise((ok, no) => { ff.on('error', no); ff.on('close', (c) => (c ? no(new Error(`ffmpeg: ${log.trim()}`)) : ok())) }); done.catch(() => {})
  let begin, moves = false
  try { for (let i = 0; i < total; i++) { await film.draw(page, i / fps); const png = await shoot(page, film); begin ??= png; moves ||= !png.equals(begin); if (!ff.stdin.write(png)) await Promise.race([once(ff.stdin, 'drain'), done]) } } finally { ff.stdin.end() }
  await done; renameSync(tmp, out)
  const last = (total - 1) / fps, seam = await gap(film, page, last, 0), usual = await gap(film, page, last - 1 / fps, last), mb = statSync(out).size / 1e6
  if (!moves) film.trouble.push('nothing moves in this loop: every picture is the same')
  if (seam > 0.02 && seam > usual * 2) film.trouble.push('the last picture does not meet the first: the loop will jump')
  if (mb > 3) film.trouble.push('heavy for a page: try a smaller --size, fewer --fps or a shorter film')
  console.log(`${out}\n${film.width} × ${film.height}, ${film.info.seconds} s in a loop, ${fps} pictures per second, ${mb.toFixed(1)} MB. No sound.`)
}

async function piece(film, page, file, first, count, fps) {
  const tmp = file.replace(/\.mp4$/, '.tmp.mp4')
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-bf', '0', '-g', String(fps), '-video_track_timescale', String(fps * 512), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', tmp], { stdio: ['pipe', 'ignore', 'pipe'] })
  let log = ''; ff.stderr.on('data', (d) => { log += d }); ff.stdin.on('error', () => {})
  const done = new Promise((ok, no) => { ff.on('error', no); ff.on('close', (c) => (c ? no(new Error(`ffmpeg: ${log.trim()}`)) : ok())) })
  done.catch(() => {})
  try {
    for (let i = first; i < first + count; i++) { await film.draw(page, i / fps); if (!ff.stdin.write(await shoot(page, film))) await Promise.race([once(ff.stdin, 'drain'), done]) }
  } finally { ff.stdin.end() }
  await done; renameSync(tmp, file)
}

const escape = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const boardPage = (scenes, info) => `<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Storyboard</title>
<style>body{margin:0;padding:32px;font:16px/1.45 system-ui,sans-serif;background:#ececea;color:#191919}ol{list-style:none;margin:0;padding:0;display:grid;gap:36px 24px;grid-template-columns:repeat(auto-fill,minmax(${info.width > info.height ? 420 : 240}px,1fr))}img{display:block;width:100%;border-radius:6px}h2{font-size:18px;margin:12px 0 4px}h2 span{font-weight:400;color:#5c5c5c}p{margin:0 0 4px}</style>
<ol>${scenes.map((s, i) => `<li><img src="${escape(s.file)}" alt="Scene ${i + 1}"><h2>${i + 1}. ${escape(s.title)} <span>${s.from}–${s.to} s</span></h2>${s.note ? `<p>${escape(s.note)}</p>` : ''}${s.say ? `<p>“${escape(s.say)}”</p>` : ''}</li>`).join('\n')}</ol></html>`

let browser, busy
try {
  const { values: o, positionals: [given] } = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, size: { type: 'string', default: '1080' }, fps: { type: 'string', default: '30' }, from: { type: 'string' }, to: { type: 'string' }, sound: { type: 'boolean' }, still: { type: 'string' }, board: { type: 'boolean' }, seconds: { type: 'string' }, workers: { type: 'string', default: '3' }, force: { type: 'boolean' }, playwright: { type: 'string' }, help: { type: 'boolean', short: 'h' } } })
  if (o.help || !given || !o.out) { console.log(HELP); process.exit(o.help ? 0 : 2) }
  const file = pageFile(given), out = resolve(o.out), short = +o.size, fps = +o.fps, workers = +o.workers, pictures = o.still || o.board, looping = !pictures && extname(out).toLowerCase() === '.webp'
  if (!(short >= 180 && short <= 2160) || !(Number.isInteger(fps) && fps >= 10 && fps <= 60) || !(Number.isInteger(workers) && workers >= 1 && workers <= 8)) throw new Error('Check the numbers: --size 180 to 2160, --fps 10 to 60, --workers 1 to 8.')
  if (!pictures && !looping && extname(out).toLowerCase() !== '.mp4') throw new Error('--out must end with .mp4, or .webp for a loop')
  const again = o.from !== undefined || o.to !== undefined, parts = out.replace(/\.mp4$/i, '.parts'), notes = join(parts, 'film.json')
  if (looping && (again || o.sound)) throw new Error('A loop is recorded whole and has no sound: leave out --from, --to and --sound.')
  if (!pictures && !again && !o.sound && !o.force) for (const f of looping ? [out] : [out, parts]) if (existsSync(f)) throw new Error(`${f} already exists. Choose another name, redo a passage with --from and --to, or add --force.`)
  if ((again || o.sound) && !existsSync(notes)) throw new Error(`${parts} is missing: record the whole film once first.`)

  browser = await openBrowser(o.playwright)
  const film = await openFilm(browser, file, { short, seconds: o.seconds && +o.seconds }), { info, page } = film
  const fonts = fontRemarks(film.fonts); film.trouble.push(...fonts.faults)
  if (pictures) {
    let scenes
    if (o.board) {
      if (!info.scenes?.length) throw new Error('The page announces no scene. Add film.scene("Title", from, to, { note, look }).')
      scenes = info.scenes.map((s, i) => ({ ...s, at: s.look, file: `${String(i + 1).padStart(2, '0')}.png` }))
    } else scenes = o.still.split(',').map((v) => ({ at: +v, file: `at-${v.trim()}s.png` }))
    if (scenes.some((s) => !(s.at >= 0 && s.at <= info.seconds))) throw new Error(`Every moment must be between 0 and ${info.seconds}.`)
    const files = [...scenes.map((s) => s.file), ...(o.board ? ['board.html'] : scenes.length > 1 ? ['sheet.jpg'] : [])].map((f) => join(out, f))
    if (!o.force) for (const f of files) if (existsSync(f)) throw new Error(`${f} already exists. Choose another folder, or add --force.`)
    mkdirSync(out, { recursive: true })
    for (const s of scenes) { await film.draw(page, s.at); writeFileSync(join(out, s.file), await shoot(page, film)) }
    if (o.board) writeFileSync(join(out, 'board.html'), boardPage(scenes, info))
    else if (scenes.length > 1) { // read as one stream of pictures, in the order asked for
      const cols = Math.min(4, scenes.length)
      run('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-i', '-', '-vf', `scale=480:-2,tile=${cols}x${Math.ceil(scenes.length / cols)}:padding=6:color=gray`, '-frames:v', '1', '-q:v', '3', join(out, 'sheet.jpg')], { input: Buffer.concat(scenes.map((s) => readFileSync(join(out, s.file)))), encoding: 'buffer' })
    }
    console.log(files.join('\n'))
  } else if (looping) await loop(film, page, out, fps)
  else {
    const settings = { width: film.width, height: film.height, fps, seconds: info.seconds }
    if ((again || o.sound) && readFileSync(notes, 'utf8') !== JSON.stringify(settings)) throw new Error(`The size, the length or the frame rate differs from the recorded film (${readFileSync(notes, 'utf8')}). Give the same options, or record the whole film with --force.`)
    const from = +(o.from ?? 0), to = +(o.to ?? info.seconds)
    if (!(from >= 0 && to > from && to <= info.seconds)) throw new Error(`The passage must be between 0 and ${info.seconds}.`)
    // The same moment drawn twice must give the same picture. If not, a passage redone later will not match.
    const mid = info.seconds / 2, grey = async () => { await film.draw(page, mid); return run('ffmpeg', ['-v', 'error', '-i', '-', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { input: await shoot(page, film), encoding: 'buffer' }).stdout }
    const one = await grey(); await film.draw(page, 0); const two = await grey() // a few edge pixels may differ, a shape may not
    if (one.filter((v, i) => Math.abs(v - two[i]) > 24).length > one.length / 2000) film.trouble.push(`second ${mid} is not drawn twice the same way: look for Math.random, Date, a timer or a CSS transition`)
    if (!again && !o.sound) { rmSync(parts, { recursive: true, force: true }); mkdirSync(parts, { recursive: true }); writeFileSync(notes, JSON.stringify(settings)) }
    const total = Math.round(info.seconds * fps), all = Array.from({ length: Math.ceil(total / fps) }, (_, s) => ({ s, file: join(parts, `${String(s).padStart(4, '0')}.mp4`) }))
    const todo = all.filter(({ s, file: f }) => !existsSync(f) || (again && s < to && s + 1 > from)), amount = todo.length, began = Date.now(); let done = 0
    if (!o.sound || amount) {
      const queue = [...todo]
      busy = Promise.allSettled(Array.from({ length: Math.min(workers, amount) }, async (_, i) => {
        const p = i ? await film.another() : page
        for (let job; (job = queue.shift());) { await piece(film, p, job.file, job.s * fps, Math.min(fps, total - job.s * fps), fps); done++; if (process.stderr.isTTY) process.stderr.write(`\r${done} of ${amount} seconds`) }
      }))
      const bad = (await busy).find((r) => r.status === 'rejected'); if (bad) throw bad.reason
      if (process.stderr.isTTY) process.stderr.write('\n')
    }
    const list = join(parts, 'list.txt'), wav = join(parts, 'sound.wav'), ready = out.replace(/\.mp4$/i, '.tmp.mp4')
    writeFileSync(list, all.map(({ file: f }) => `file '${f.replaceAll("'", "'\\''")}'`).join('\n'))
    const level = mix(info, dirname(file), wav)
    run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, ...(level ? ['-i', wav, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k'] : []), '-c:v', 'copy', '-t', String(info.seconds), '-movflags', '+faststart', ready])
    renameSync(ready, out)
    console.log(`${out}\n${film.width} × ${film.height}, ${info.seconds} s, ${fps} frames per second, ${(statSync(out).size / 1e6).toFixed(1)} MB. ${amount} of ${all.length} seconds recorded in ${Math.round((Date.now() - began) / 1000)} s.${level ? ` Sound: ${level.loudness} LUFS.` : ' No sound.'}`)
  }
  if (fonts.notes.length) console.log(`Fonts: ${fonts.notes.join('; ')}.`)
  for (const t of new Set(film.trouble)) console.log(`· ${t}`)
  process.exitCode = film.trouble.length ? 1 : 0
} catch (e) { console.error(e.message); process.exitCode = 2 } finally { await browser?.close() }
