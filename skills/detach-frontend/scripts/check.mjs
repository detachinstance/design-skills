#!/usr/bin/env node
// Opens a page at several sizes and looks for what breaks. Exit codes: 0 nothing, 1 problem found, 2 could not check.
import { existsSync, mkdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { findChromium, stop } from './browser.mjs'
import { closer } from './closer.mjs'
import { inspect } from './inspect.mjs'
import { legible } from './legible.mjs'

const HELP = `Usage: node check.mjs <address or file.html> [options]
  --sizes 320x740,768x1024,1440x900   screens to try
  --long-text         try again with text 40% longer
  --large-text        try again with text at 200%
  --spacing           try again with the text spacing a reader may set (WCAG 1.4.12)
  --access            also look at contrast, images without a description and
                      clicks that a keyboard cannot make
  --dark              try again as someone who prefers dark
  --edges             also try both sides of each width where the page's CSS
                      changes, a phone on its side and a window zoomed to 400%
  --wait-for <css>    wait for this element before checking
  --pause <ms>        wait longer, for data that arrives late
  --ignore <css>      skip these elements
  --screenshots <folder>  save an image of each screen
  --allow-writes      let through requests other than GET
  --playwright <folder>   where to find Playwright
  --json              result for a program`

let o, address
try {
  const read = parseArgs({ allowPositionals: true, options: {
    sizes: { type: 'string', default: '320x740,768x1024,1440x900' }, 'long-text': { type: 'boolean' }, 'large-text': { type: 'boolean' }, spacing: { type: 'boolean' }, access: { type: 'boolean' }, dark: { type: 'boolean' }, edges: { type: 'boolean' },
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

const chromium = findChromium(o.playwright)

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

// At least these values: a page that already gives more room keeps it. Read everything first, or children inherit the change.
function space() {
  const read = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('svg,script,style')).map((e) => {
    const s = getComputedStyle(e), f = parseFloat(s.fontSize), room = { 'letter-spacing': [s.letterSpacing, 0.12], 'word-spacing': [s.wordSpacing, 0.16], 'line-height': [s.lineHeight, 1.5] }
    if (e.tagName === 'P' && e.nextElementSibling) room['margin-bottom'] = [s.marginBottom, 2]
    return [e, Object.entries(room).map(([k, [now, least]]) => [k, Math.max(parseFloat(now) || 0, least * f)])]
  })
  for (const [e, values] of read) for (const [k, v] of values) e.style.setProperty(k, v + 'px', 'important')
}

// Widths where the layout changes, as [last width before, first width after], the most used first.
function breakpoints(queries) {
  const found = new Map(), unread = new Set()
  const px = (n, unit) => n * (unit === 'px' ? 1 : 16) // in a media query, em and rem ignore the page's own text size
  for (const q of queries.filter((t) => /(?<!device-)width/.test(t) && !/\bprint\b/.test(t))) {
    const N = '([\\d.]+)(px|em|rem)', edges = []
    const look = (re, up) => { for (const m of q.matchAll(new RegExp(re, 'g'))) { const n = px(+m[1], m[2]); edges.push(up ? Math.floor(n) : Math.ceil(n) - 1) } }
    look(`min-width: *${N}`, false); look(`max-width: *${N}`, true)
    look(`\\(width (?:>=|<) ${N}`, false); look(`\\(width (?:<=|>) ${N}`, true)
    look(`${N} (?:<=|>) width`, false); look(`${N} (?:>=|<) width`, true)
    if (!edges.length) unread.add(q)
    for (const w of edges) found.set(w, (found.get(w) ?? 0) + 1)
  }
  const all = [...found].sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(([w]) => w)
  const inside = all.filter((w) => w >= 320 && w < 2560)
  return { tested: inside.slice(0, 6), skipped: [...inside.slice(6), ...all.filter((w) => !inside.includes(w))], unread: [...unread] }
}

const passes = [['', null]]
if (o['long-text']) passes.push(['long text', lengthen])
if (o['large-text']) passes.push(['text at 200%', enlarge])
if (o.spacing) passes.push(['text spacing', space])
if (o.dark) passes.push(['dark', null])

let browser
const results = []
let edges = null
const visit = async ({ viewport, pass, prepare }, task) => {
  const ctx = await browser.newContext({ viewport, reducedMotion: 'reduce', colorScheme: pass === 'dark' ? 'dark' : 'light', serviceWorkers: 'block' })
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
  if (task) { const found = await task(ctx, page); await ctx.close(); return found }
  const screen = `${viewport.width}x${viewport.height}`
  if (o.screenshots) await page.screenshot({ path: join(o.screenshots, `${screen}${{ 'long text': '-long-text', 'text at 200%': '-large-text', 'text spacing': '-spacing', dark: '-dark' }[pass] ?? ''}.png`), fullPage: true })
  const r = await page.evaluate(inspect, { ignore: o.ignore, align: !prepare })
  if (!prepare) for (const { level, ...f } of await page.evaluate(closer, { ignore: o.ignore })) (level === 'fault' ? r.problems : r.notes).push(f)
  if (o.access) { const { faults, ...seen } = await page.evaluate(legible, { ignore: o.ignore }); r.problems.push(...faults); Object.assign(r, seen) }
  for (const m of errors) r.problems.push({ type: 'JavaScript error', element: 'page', detail: m })
  const result = { screen, pass, ...r, blocked: [...blocked] }
  await ctx.close()
  return result
}
try {
  browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }))
  if (o.screenshots) mkdirSync(o.screenshots, { recursive: true })
  const runs = sizes.flatMap((viewport) => passes.map(([pass, prepare]) => ({ viewport, pass, prepare })))
  if (o.edges) {
    // The developer tools see every style sheet, including those from another address, which a script in the page cannot read.
    edges = breakpoints(await visit({ viewport: sizes[0] }, async (ctx, page) => {
      const tools = await ctx.newCDPSession(page)
      await tools.send('DOM.enable'); await tools.send('CSS.enable')
      return (await tools.send('CSS.getMediaQueries')).medias.map((m) => m.text)
    }))
    const extra = [...edges.tested.flatMap((w) => [w, w + 1]).map((width) => ({ width, height: 800 })), { width: 812, height: 375 }, { width: 320, height: 256 }]
    for (const v of extra) if (!runs.some((r) => r.viewport.width === v.width && (v.height === 800 || r.viewport.height === v.height))) runs.push({ viewport: v, pass: '', prepare: null })
  }
  // Four pages at a time on this computer, one elsewhere: a real server may take the rush for an attack and refuse (429).
  let next = 0
  await Promise.all((/^(file:|https?:\/\/(localhost|127\.|\[::1\]))/.test(url) ? [1, 2, 3, 4] : [1]).map(async () => { while (next < runs.length) { const i = next++; results[i] = await visit(runs[i]) } }))
} catch (e) {
  await browser?.close()
  stop(`Could not check: ${e.message.split('\n')[0]}`)
}
await browser.close()

const total = results.reduce((n, r) => n + r.problems.length, 0)
if (o.json) console.log(JSON.stringify({ url, ...(edges && { edges }), results }, null, 2))
else {
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
  const show = (sign, x) => console.log(`  ${sign} ${x.type}: ${x.element}${x.detail ? ' (' + x.detail + ')' : ''}`)
  for (const r of results) {
    console.log(`\n${r.screen}${r.pass ? ', ' + r.pass : ''}: ${count(r.problems.length, 'problem')}, ${count(r.notes.length, 'note')}`)
    for (const x of r.problems.slice(0, 15)) show('✗', x)
    if (r.problems.length > 15) console.log(`  … and ${r.problems.length - 15} more, see --json`)
    if (r.unjudged) console.log(`  · ${count(r.unjudged, 'text')} on a picture or a gradient: judge the contrast by eye`)
    if (r.blocked.length) console.log(`  Requests blocked, the page may be incomplete: ${r.blocked.join(', ')}`)
  }
  if (edges) {
    const pairs = (list) => list.map((w) => `${w}/${w + 1}`).join(', ')
    console.log(`\nBreakpoints tried: ${pairs(edges.tested) || 'none found'}`)
    if (edges.skipped.length) console.log(`  Skipped, six at most between 320 and 2560 px: ${pairs(edges.skipped)}. Give them with --sizes.`)
    if (edges.unread.length) console.log(`  Could not read: ${edges.unread.join(' ; ')}`)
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
