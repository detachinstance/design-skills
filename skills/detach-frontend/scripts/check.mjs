#!/usr/bin/env node
// Opens a page at several sizes and looks for what breaks. Exit codes: 0 nothing, 1 problem found, 2 could not check.
import { createRequire } from 'node:module'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { inspect } from './inspect.mjs'

const HELP = `Usage: node check.mjs <address or file.html> [options]
  --sizes 360x740,768x1024,1440x900   screens to try
  --long-text         try again with text 40% longer
  --large-text        try again with text at 200%
  --wait-for <css>    wait for this element before checking
  --pause <ms>        wait longer, for data that arrives late
  --ignore <css>      skip these elements
  --screenshots <folder>  save an image of each screen
  --allow-writes      let through requests other than GET
  --playwright <folder>   where to find Playwright
  --json              result for a program`
const stop = (m) => { console.error(m); process.exit(2) }

let o, address
try {
  const read = parseArgs({ allowPositionals: true, options: {
    sizes: { type: 'string', default: '360x740,768x1024,1440x900' }, 'long-text': { type: 'boolean' }, 'large-text': { type: 'boolean' },
    'wait-for': { type: 'string' }, pause: { type: 'string', default: '0' }, ignore: { type: 'string' }, screenshots: { type: 'string' }, 'allow-writes': { type: 'boolean' },
    playwright: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  o = read.values; address = read.positionals[0]
} catch (e) { stop(e.message + '\n\n' + HELP) }
if (o.help) { console.log(HELP); process.exit(0) }
if (!address) stop(HELP)
const url = /^(https?|file):/.test(address) ? address : existsSync(address) ? pathToFileURL(resolve(address)).href : stop(`Page not found: ${address}`)
if (!/^\d{1,5}$/.test(o.pause)) stop(`Cannot read this pause: ${o.pause}. Give a number of milliseconds.`)
const sizes = o.sizes.split(',').map((t) => {
  const m = t.trim().match(/^(\d{2,5})x(\d{2,5})$/) || stop(`Cannot read this size: ${t}. Write it like 390x844.`)
  return { width: +m[1], height: +m[2] }
})

function load() {
  if (o.playwright) { try { return createRequire(import.meta.url)(resolve(o.playwright)) } catch { stop(`Playwright not found in ${o.playwright}`) } }
  for (const base of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) {
    try { return createRequire(base)(n) } catch { /* try the next one */ }
  }
  stop('Playwright is missing. Install it in the project, or give its folder with --playwright.')
}
const pw = load()
const { chromium } = pw.default ?? pw

function lengthen() {
  for (const e of document.querySelectorAll('h1,h2,h3,h4,p,li,a,button,label,td,th,span,summary')) {
    if (e.children.length || !e.textContent.trim() || !e.checkVisibility()) continue
    const t = e.textContent.trim(), words = t.split(/[ \n]+/)
    let more = ''
    for (let i = 0; more.length < t.length * 0.4; i++) more += ' ' + words[i % words.length]
    e.textContent = t + more
  }
}

function enlarge() {
  const texts = [...document.body.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || e.matches('input,select,textarea'))
  const size = (e) => parseFloat(getComputedStyle(e).fontSize)
  const before = new Map(texts.map((e) => [e, size(e)]))
  document.documentElement.style.fontSize = size(document.documentElement) * 2 + 'px'
  const fixed = texts.filter((e) => size(e) < before.get(e) * 1.5)
  for (const e of fixed) {
    e.style.setProperty('font-size', before.get(e) * 2 + 'px', 'important')
    if (!e.parentElement.closest('[data-detach-fixed]')) e.dataset.detachFixed = ''
  }
}

const passes = [['', null]]
if (o['long-text']) passes.push(['long text', lengthen])
if (o['large-text']) passes.push(['text at 200%', enlarge])

let browser
const results = []
try {
  browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }))
  if (o.screenshots) mkdirSync(o.screenshots, { recursive: true })
  for (const viewport of sizes) for (const [pass, prepare] of passes) {
    const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' })
    const blocked = new Set()
    if (!o['allow-writes']) await ctx.route('**/*', (r) => {
      if (/^(GET|HEAD|OPTIONS)$/.test(r.request().method())) return r.fallback()
      blocked.add(r.request().method() + ' ' + r.request().url().split('?')[0])
      return r.abort()
    })
    const page = await ctx.newPage()
    const errors = new Set()
    page.on('pageerror', (e) => errors.add(e.message.split('\n')[0]))
    const answer = await page.goto(url, { waitUntil: 'load', timeout: 20000 })
    if (answer && answer.status() >= 400) throw new Error(`the page answers ${answer.status()}.`)
    if (o['wait-for']) await page.waitForSelector(o['wait-for'], { timeout: 10000 })
    await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {})
    await page.waitForTimeout(+o.pause)
    await page.evaluate(async () => { // scroll down once to load lazy images
      for (let y = 0, n = 0; y < document.documentElement.scrollHeight && n < 60; y += innerHeight, n++) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)) }
      scrollTo({ top: 0, behavior: 'instant' }); await document.fonts.ready
    })
    if (prepare) { await page.evaluate(prepare); await page.waitForTimeout(100) }
    const screen = `${viewport.width}x${viewport.height}`
    if (o.screenshots) await page.screenshot({ path: join(o.screenshots, `${screen}${prepare === lengthen ? '-long-text' : prepare ? '-large-text' : ''}.png`), fullPage: true })
    const r = await page.evaluate(inspect, { ignore: o.ignore })
    for (const m of errors) r.problems.push({ type: 'JavaScript error', element: 'page', detail: m })
    results.push({ screen, pass, ...r, blocked: [...blocked] })
    await ctx.close()
  }
} catch (e) {
  await browser?.close()
  stop(`Could not check: ${e.message.split('\n')[0]}`)
}
await browser.close()

const total = results.reduce((n, r) => n + r.problems.length, 0)
if (o.json) console.log(JSON.stringify({ url, results }, null, 2))
else {
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
  const show = (sign, x) => console.log(`  ${sign} ${x.type}: ${x.element}${x.detail ? ' (' + x.detail + ')' : ''}`)
  for (const r of results) {
    console.log(`\n${r.screen}${r.pass ? ', ' + r.pass : ''}: ${count(r.problems.length, 'problem')}, ${count(r.notes.length, 'note')}`)
    for (const x of r.problems.slice(0, 15)) show('✗', x)
    if (r.problems.length > 15) console.log(`  … and ${r.problems.length - 15} more, see --json`)
    if (r.blocked.length) console.log(`  Requests blocked, the page may be incomplete: ${r.blocked.join(', ')}`)
  }
  const notes = new Map() // a note comes back at every size: say it once
  for (const x of results.flatMap((r) => r.notes)) notes.set(x.type, (notes.get(x.type) ?? new Map()).set(x.element, x.detail))
  for (const [type, where] of notes) {
    console.log(`\nNote, ${type}: ${count(where.size, 'place')}`)
    for (const [e, d] of [...where].slice(0, 3)) console.log(`  · ${e} (${d})`)
    if (where.size > 3) console.log(`  … and ${where.size - 3} more, see --json`)
  }
  console.log(total ? '\nLook at each problem on screen before fixing it.' : '\nNothing broken among the points checked. Look at the screen all the same.')
}
process.exitCode = total ? 1 : 0
