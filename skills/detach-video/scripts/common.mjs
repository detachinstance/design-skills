// Shared by record.mjs, sound.mjs and review.mjs: the browser, the page of the film, ffmpeg.
import { spawnSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function openBrowser(folder) {
  let pw
  if (folder) pw = createRequire(import.meta.url)(resolve(folder))
  else for (const base of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) {
    if (!pw) try { pw = createRequire(base)(n) } catch { /* try the next one */ }
  }
  if (!pw) throw new Error('Playwright is missing. Install it in the project, or give its folder with --playwright.')
  return pw.chromium.launch().catch(() => pw.chromium.launch({ channel: 'chrome' }))
}

export function pageFile(given) {
  if (!given || !existsSync(given)) throw new Error(`Page not found: ${given ?? '(none given)'}`)
  const file = resolve(statSync(given).isDirectory() ? join(given, 'index.html') : given)
  if (!existsSync(file)) throw new Error(`There is no index.html in ${given}`)
  return file
}

// Runs in the page. For each text, follows its list of families as the browser does, down to the first one that exists.
// Returns those that no font file of the page provides: "missing" ones, and "local" ones, which this computer has and another may not.
function usedFonts() {
  const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|math|emoji|system-ui|ui-.*|-apple-system|BlinkMacSystemFont)$/i, pen = document.createElement('canvas').getContext('2d')
  const bare = document.createElement('div'); bare.style.all = 'initial'; document.body.append(bare); const usual = getComputedStyle(bare).fontFamily; bare.remove()
  const own = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/^["']|["']$/g, '').toLowerCase())), known = new Map(), missing = new Map(), local = new Set()
  const width = (family) => { pen.font = `60px ${family}`; return pen.measureText('mmmMMMiiWWlli0123&@').width }
  // An unknown family leaves the three substitutes as they are.
  const here = (name) => { if (!known.has(name)) known.set(name, ['serif', 'sans-serif', 'monospace'].some((g) => Math.abs(width(`${JSON.stringify(name)}, ${g}`) - width(g)) > 0.01)); return known.get(name) }
  for (const e of document.body.querySelectorAll('*')) {
    if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(e.tagName) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue
    const list = getComputedStyle(e).fontFamily; if (list === usual) continue
    const names = list.match(/"[^"]*"|'[^']*'|[^,]+/g).map((n) => n.trim().replace(/^["']|["']$/g, '')).filter(Boolean), lost = []
    let shown; for (const n of names) { if (GENERIC.test(n)) break; if (own.has(n.toLowerCase())) { shown = n; break } if (here(n)) { shown = n; local.add(n); break } lost.push(n) }
    for (const n of lost) missing.set(n, shown ?? missing.get(n) ?? null)
  }
  return { missing: [...missing], local: [...local] }
}
// What to say about them: a family with nothing chosen after it is a fault, one followed by another is a choice.
export const fontRemarks = ({ missing, local }) => ({
  faults: missing.filter(([, other]) => !other).map(([name]) => `the font “${name}” is neither beside the page nor on this computer: a default one replaces it. Check its spelling, or give its file with @font-face`),
  notes: [...missing.filter(([, other]) => other).map(([name, other]) => `“${name}” is missing, “${other}” is used`), ...(local.length ? [`from this computer only: ${local.join(', ')}`] : [])],
})

// Opens the film at its own size. "seconds" is only needed for a page that has CSS animations and no window.film.
export async function openFilm(browser, file, { short, seconds } = {}) {
  const trouble = [], address = pathToFileURL(file).href + '#record'
  const open = async (viewport) => {
    const page = await browser.newPage({ viewport })
    page.on('pageerror', (e) => trouble.push(e.message))
    // Chrome drops and restarts the reading of a clip when it changes moment: that is not a missing file.
    page.on('requestfailed', (r) => { if (r.failure()?.errorText !== 'net::ERR_ABORTED') trouble.push(`did not load: ${r.url()}`) })
    await page.goto(address, { waitUntil: 'load' })
    if (seconds) await page.evaluate((s) => {
      const list = document.getAnimations(); if (window.film || !list.length) return
      window.film = { seconds: s, draw(t) { for (const a of list) { a.pause(); a.currentTime = t * 1000 } } }
    }, seconds)
    await page.waitForFunction(() => window.film?.draw, null, { timeout: 15000 }).catch(() => { throw new Error(trouble[0] ?? 'The page never gave window.film = { seconds, draw(t) }. With film.js, end the script with film.start().') })
    return page
  }
  let page = await open({ width: 1920, height: 1080 })
  const info = await page.evaluate(() => { const { draw, ...rest } = window.film; return JSON.parse(JSON.stringify(rest)) })
  info.width ??= 1920; info.height ??= 1080
  if (!(info.seconds > 0 && info.seconds <= 180)) throw new Error('The film must last between 0 and 180 seconds.')
  const scale = short ? short / Math.min(info.width, info.height) : 1
  await page.close(); page = await open({ width: info.width, height: info.height })
  const fonts = await page.evaluate(usedFonts)
  const width = Math.round(info.width * scale), height = Math.round(info.height * scale)
  if (width % 2 || height % 2) throw new Error(`${width} × ${height}: a film needs even numbers on both sides. Choose another --size.`)
  return { page, info, trouble, fonts, width, height, scale, another: () => open({ width: info.width, height: info.height }), draw: (p, t) => p.evaluate((at) => window.film.draw(at), t) }
}

export function run(tool, args, options = {}) {
  const r = spawnSync(tool, args, { encoding: 'utf8', maxBuffer: 1 << 30, ...options })
  if (r.error?.code === 'ENOENT') throw new Error(`${tool} is missing: https://ffmpeg.org`)
  if (r.error) throw r.error
  if (r.status) throw new Error(`${tool}: ${String(r.stderr).trim().split('\n').slice(-3).join(' ')}`)
  return r
}
