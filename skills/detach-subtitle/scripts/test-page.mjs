// Uses the correction page like a person would. Usage: node test-page.mjs [Playwright folder] [folder for pictures]
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join as path, resolve } from 'node:path'
import { limitsFor, parse } from './cues.mjs'
import { serve } from './preview.mjs'

function loadPlaywright(folder) {
  if (folder) return createRequire(import.meta.url)(resolve(folder))
  for (const base of [path(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) { try { return createRequire(base)(n) } catch { /* try the next one */ } }
  console.error('Playwright is missing. Give its folder: node test-page.mjs <folder>'); process.exit(2)
}
const { chromium } = loadPlaywright(process.argv[2]), pictures = process.argv[3]
const folder = mkdtempSync(path(tmpdir(), 'subtitle-page-')), out = path(folder, 'out.srt'), media = path(folder, 'a.mp4')
let failed = 0, session
const ok = (yes, name, detail = '') => { if (!yes) failed++; console.log(`${yes ? 'OK  ' : 'FAIL'} ${name}${yes ? '' : `: ${JSON.stringify(detail)}`}`) }
const made = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-f', 'lavfi', '-i', 'testsrc2=s=360x640:r=10:d=12', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', media])
if (made.status !== 0) writeFileSync(media, 'x')
const cues = [{ start: 0, end: 2, text: 'Bonjour à tous.' }, { start: 2.1, end: 5, text: 'Voici superbase. Et Superbase encore.' }, { start: 5.1, end: 8, text: 'Une dernière ligne.' }, ...Array.from({ length: 1200 }, (_, i) => ({ start: 10 + i * 3, end: 12.9 + i * 3, text: `Ligne ${i}` }))]
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch())
try {
  session = await serve({ media, cues, language: 'fr', limits: limitsFor('fr'), out })
  const page = await (await browser.newContext({ locale: 'fr-FR', viewport: { width: 1280, height: 800 } })).newPage(), errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const text = (i) => page.locator('textarea').nth(i), press = (name) => page.getByRole('button', { name, exact: true }).click(), count = () => page.locator('li').count()
  await page.goto(session.url); await page.waitForSelector('li')
  ok(await count() === 1203, '1,203 subtitles listed')
  await page.fill('#what', 'superbase'); ok(await page.textContent('#count') === '2 résultats', 'search')
  await page.fill('#with', 'Supabase'); await press('Tout remplacer'); ok((await text(1).inputValue()) === 'Voici Supabase. Et Supabase encore.', 'replace')
  await text(0).fill('Bonjour ! Ça va ?'); await text(1).click(); ok((await text(0).inputValue()) === 'Bonjour\u00a0! Ça va\u00a0?', 'French spaces put in for the person')
  await text(1).evaluate((t) => t.setSelectionRange(15, 15)); await press('Couper au curseur'); ok(await count() === 1204 && (await text(2).inputValue()) === 'Et Supabase encore.', 'split', await text(2).inputValue())
  await press('Annuler'); ok(await count() === 1203, 'undo')
  await text(1).click(); await press('Joindre à la suivante'); ok(await count() === 1202 && (await text(1).inputValue()).split('\n').length === 2, 'join')
  await press('Annuler'); await text(2).fill(' '); await press('Enregistrer'); ok((await page.textContent('#state')).startsWith('Corrigez'), 'an empty line is not saved')
  await press('Annuler'); await text(0).focus(); await page.locator('li.now input').nth(1).fill('1.8'); await press('Enregistrer')
  await page.waitForFunction(() => document.getElementById('state').textContent === 'Enregistré'); ok(parse(readFileSync(out, 'utf8'))[0].end === 1.8, 'time changed and saved')
  if (made.status === 0) { await page.evaluate(() => { document.querySelector('video').currentTime = 3 }); await page.waitForFunction(() => document.getElementById('shown').textContent.startsWith('Voici')); ok(true, 'subtitle shown over the picture') }
  if (pictures) await page.screenshot({ path: path(pictures, 'wide.png') })
  await page.setViewportSize({ width: 360, height: 740 }); ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits a phone')
  if (pictures) await page.screenshot({ path: path(pictures, 'phone.png') })
  await press('Terminer'); await page.waitForSelector('#end:not([hidden])'); ok((await session.finished).why === 'finished' && parse(readFileSync(out, 'utf8')).length === 1203, 'finish saves everything and stops the server')
  ok(!errors.length, 'no error in the page', errors)
} catch (e) { ok(false, 'whole journey', e.message) } finally { await browser.close(); session?.close('stopped'); rmSync(folder, { recursive: true, force: true }) }
console.log(failed ? `\n${failed} failed` : '\nAll good'); process.exitCode = failed ? 1 : 0
