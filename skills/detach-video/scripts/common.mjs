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
  const width = Math.round(info.width * scale), height = Math.round(info.height * scale)
  if (width % 2 || height % 2) throw new Error(`${width} × ${height}: a film needs even numbers on both sides. Choose another --size.`)
  return { page, info, trouble, width, height, scale, another: () => open({ width: info.width, height: info.height }), draw: (p, t) => p.evaluate((at) => window.film.draw(at), t) }
}

export function run(tool, args, options = {}) {
  const r = spawnSync(tool, args, { encoding: 'utf8', maxBuffer: 1 << 30, ...options })
  if (r.error?.code === 'ENOENT') throw new Error(`${tool} is missing: https://ffmpeg.org`)
  if (r.error) throw r.error
  if (r.status) throw new Error(`${tool}: ${String(r.stderr).trim().split('\n').slice(-3).join(' ')}`)
  return r
}
