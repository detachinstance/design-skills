#!/usr/bin/env node
// Records an HTML page with CSS animations as a GIF, frame by frame, plus a still image.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { openBrowser } from './browser.mjs'

const HELP = `Usage: node make-gif.mjs page.html --out title.gif [options]
  --width 1200 --height 420   size of the picture
  --seconds 5 --fps 20        length, and frames per second (GIF timing works best with 10, 20 or 25)
  --still <second>            moment of the still image (default: middle of the film)
  --force                     replace existing files
  --playwright <folder>       where to find Playwright`
let browser, tmp
try {
  const { values: o, positionals: [file] } = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, width: { type: 'string', default: '1200' }, height: { type: 'string', default: '420' }, seconds: { type: 'string', default: '5' }, fps: { type: 'string', default: '20' }, still: { type: 'string' }, force: { type: 'boolean' }, playwright: { type: 'string' }, help: { type: 'boolean', short: 'h' } } })
  if (o.help || !file || !o.out) { console.log(HELP); process.exit(o.help ? 0 : 2) }
  const [width, height, seconds, fps] = [o.width, o.height, o.seconds, o.fps].map(Number), stillAt = Number(o.still ?? seconds / 2)
  if (![width, height, seconds, fps].every((n) => n > 0) || !(stillAt >= 0 && stillAt <= seconds) || seconds > 30 || fps > 50) throw new Error('Check the numbers: 30 seconds and 50 frames per second at most, and the still image within the film.')
  if (!/\.gif$/i.test(o.out)) throw new Error('--out must end with .gif')
  if (!existsSync(file)) throw new Error(`File not found: ${file}`)
  const png = o.out.replace(/\.gif$/i, '.png')
  if (!o.force) for (const f of [o.out, png]) if (existsSync(f)) throw new Error(`${f} already exists. Choose another name, or add --force.`)
  if (spawnSync('ffmpeg', ['-version']).error) throw new Error('ffmpeg is missing: https://ffmpeg.org')
  browser = await openBrowser(o.playwright)
  const page = await browser.newPage({ viewport: { width, height } })
  await page.goto(pathToFileURL(resolve(file)).href); await page.evaluate(() => document.fonts.ready)
  const at = (t) => page.evaluate((ms) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = ms } }, t * 1000)
  if (!(await page.evaluate(() => document.getAnimations().length))) throw new Error('No CSS animation found in the page.')
  mkdirSync(dirname(resolve(o.out)), { recursive: true }); tmp = mkdtempSync(join(tmpdir(), 'detach-gif-'))
  const count = Math.round(seconds * fps)
  for (let i = 0; i < count; i++) { await at(i / fps); await page.screenshot({ path: join(tmp, `${String(i).padStart(5, '0')}.png`) }) }
  await at(stillAt); await page.screenshot({ path: png })
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', join(tmp, '%05d.png'), '-filter_complex', 'split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', '-loop', '0', o.out], { encoding: 'utf8' })
  if (r.status) throw new Error(r.stderr)
  const mb = statSync(o.out).size / 1024 / 1024
  console.log(`${o.out}: ${count} frames, ${seconds} s, ${mb.toFixed(2)} MB${mb > 3 ? '. Heavy: fewer frames, smaller, or flatter colours' : ''}\n${png}: still image`)
} catch (e) { console.error(e.message); process.exitCode = 2 } finally { await browser?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }) }
