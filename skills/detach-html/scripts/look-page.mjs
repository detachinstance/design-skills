#!/usr/bin/env node
// Opens a page in a browser, measures what the eye misses and takes pictures of it.
import { existsSync, mkdirSync, mkdtempSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

const HELP = `Usage: node look-page.mjs page.html [options]
  --out <folder>          where to put wide.png, phone.png and print.pdf (default: a new temporary folder)
  --playwright <folder>   where to find Playwright
  --json                  machine-readable answer
Exit codes: 0 nothing found, 1 something to look at, 2 could not run.`
const SCREEN = 800

export function loadPlaywright(folder) {
  if (folder) return createRequire(import.meta.url)(resolve(folder))
  for (const base of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) {
    try { return createRequire(base)(n) } catch { /* try the next one */ }
  }
  throw new Error('Playwright is missing. Install it in the project, or give its folder with --playwright.')
}

// Runs in the page, with a window as tall as the page so that every text can be reached.
function measure() {
  const found = [], hues = [], root = document.documentElement
  const add = (type, detail) => { if (!found.some((f) => f.type === type && f.detail === detail)) found.push({ type, detail }) }
  const quote = (t) => `"${t.trim().replace(/\s+/g, ' ').slice(0, 50)}"`
  if (root.scrollWidth > root.clientWidth + 1) {
    const wide = [...document.body.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > root.clientWidth + 1).at(-1)
    add('wider than the screen', `${root.scrollWidth - root.clientWidth} px too wide${wide ? `, near <${wide.tagName.toLowerCase()}> ${quote(wide.textContent)}` : ''}`)
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode, e = node.parentElement
    if (!node.data.trim() || e.closest('script, style, noscript, title, desc') || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
    const scale = e instanceof SVGElement && e.getScreenCTM ? Math.abs(e.getScreenCTM()?.a ?? 1) : 1
    const size = parseFloat(getComputedStyle(e).fontSize) * scale
    if (size < 13.9) add('small text', `${Math.round(size * 10) / 10} px: ${quote(node.data)}`)
    if (e.closest('svg')) continue
    const range = document.createRange(); range.selectNodeContents(node)
    for (const r of range.getClientRects()) for (const at of [.1, .5, .9]) {
      const top = document.elementFromPoint(r.left + r.width * at, r.top + r.height / 2)
      if (top?.closest('img, svg, video, canvas') && !top.contains(e)) add('text under an image', quote(node.data))
    }
  }
  const brush = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
  for (const e of document.body.querySelectorAll('*')) {
    if (!e.checkVisibility()) continue
    for (const part of [null, '::before', '::after']) {
      const s = getComputedStyle(e, part)
      if (part && s.content === 'none') continue
      const hasText = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())
      for (const c of [hasText && s.color, s.backgroundColor, parseFloat(s.borderTopWidth) && s.borderTopColor, e instanceof SVGElement && s.fill]) {
        if (!c || c === 'none') continue
        brush.clearRect(0, 0, 1, 1); brush.fillStyle = '#000'; brush.fillStyle = c; brush.fillRect(0, 0, 1, 1)
        const [r, g, b, a] = brush.getImageData(0, 0, 1, 1).data, high = Math.max(r, g, b), spread = high - Math.min(r, g, b)
        if (a < 40 || spread < 50) continue
        const hue = 60 * (high === r ? ((g - b) / spread + 6) % 6 : high === g ? (b - r) / spread + 2 : (r - g) / spread + 4)
        if (!hues.some((h) => Math.min(Math.abs(h - hue), 360 - Math.abs(h - hue)) < 32)) hues.push(Math.round(hue))
      }
    }
  }
  return { found, hues, height: root.scrollHeight, sections: document.querySelectorAll('main > section, body > section, main > header, main > .hero').length }
}

export async function look(file, { playwright, out } = {}) {
  const url = pathToFileURL(resolve(file)).href, browser = await playwright.chromium.launch({ channel: 'chrome' }).catch(() => playwright.chromium.launch())
  try {
    const findings = [], seen = {}
    for (const [name, width] of [['wide', 1280], ['phone', 360]]) {
      const page = await browser.newPage({ viewport: { width, height: SCREEN }, reducedMotion: 'reduce' })
      await page.goto(url, { waitUntil: 'load' })
      const height = await page.evaluate(() => document.documentElement.scrollHeight)
      if (out) await page.screenshot({ path: join(out, `${name}.png`), fullPage: true })
      if (out && name === 'wide') await page.pdf({ path: join(out, 'print.pdf'), format: 'A4', preferCSSPageSize: true })
      await page.setViewportSize({ width, height: Math.min(height, 12000) })
      const m = seen[name] = await page.evaluate(measure)
      m.height = height
      for (const f of m.found) findings.push({ on: name, ...f })
      await page.close()
    }
    const { height, sections, hues } = seen.wide, screens = Math.round(height / SCREEN * 10) / 10
    if (screens > 3) findings.push({ on: 'wide', type: 'long page', detail: `${screens} screens, aim for 3 at most: cut or group before shrinking anything` })
    if (sections > 5) findings.push({ on: 'wide', type: 'many parts', detail: `${sections} parts, aim for 5 at most, the opening included` })
    if (hues.length > 3) findings.push({ on: 'wide', type: 'many colours', detail: `${hues.length} families of colour: the accent and two others are enough` })
    return { screens, sections, colours: hues.length, findings }
  } finally { await browser.close() }
}

if (process.argv[1]?.endsWith('look-page.mjs')) {
  const stop = (m) => { console.error(m); process.exit(2) }
  let o, file
  try { const r = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, playwright: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } }); o = r.values; file = r.positionals[0] } catch (e) { stop(`${e.message}\n${HELP}`) }
  if (o.help) { console.log(HELP); process.exit(0) }
  if (!file) stop(HELP)
  if (!existsSync(file)) stop(`Cannot read this file: ${file}`)
  const out = o.out ? resolve(o.out) : mkdtempSync(join(tmpdir(), 'look-page-'))
  for (const f of ['wide.png', 'phone.png', 'print.pdf']) if (existsSync(join(out, f))) stop(`${join(out, f)} already exists. Delete it or choose another folder with --out.`)
  mkdirSync(out, { recursive: true })
  try {
    const r = await look(file, { playwright: loadPlaywright(o.playwright), out })
    if (o.json) console.log(JSON.stringify({ ...r, out }, null, 2))
    else {
      console.log(`${r.screens} screens at 1280 × ${SCREEN}, parts: ${r.sections}, families of colour: ${r.colours}.`)
      for (const f of r.findings) console.log(`✗ ${f.on}, ${f.type}: ${f.detail}`)
      console.log(`Now look at the pictures: ${out}`)
    }
    process.exitCode = r.findings.length ? 1 : 0
  } catch (e) { stop(e.message) }
}
