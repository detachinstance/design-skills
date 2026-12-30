#!/usr/bin/env node
// Opens a page on a slow network and measures what moves by itself. Exit codes: 0 nothing, 1 something moved, 2 could not measure.
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { basename, dirname, extname, join, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'

const HELP = `Usage: node jumps.mjs <address or file.html> [options]
  --do "click <css>"  then do this and measure again. Repeat it for several actions, in order; "hover <css>" works too
  --sizes phone,desktop   screens to try (390x844 with touch, 1440x900)
  --network 1000,300  speed in kbit/s and delay in ms
  --pause <ms>        how long to watch after each step (2000)
  --images <folder>   save a before and after image of the biggest jumps
  --playwright <folder>   where to find Playwright
  --json              result for a program
It scrolls once through the page. It never submits a form, and blocks requests other than GET.`
const SCREENS = { phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, desktop: { viewport: { width: 1440, height: 900 } } }
const stop = (m) => { console.error(m); process.exit(2) }

let o, address
try {
  const read = parseArgs({ allowPositionals: true, options: {
    do: { type: 'string', multiple: true, default: [] }, sizes: { type: 'string', default: 'phone,desktop' }, network: { type: 'string', default: '1000,300' },
    pause: { type: 'string', default: '2000' }, images: { type: 'string' }, playwright: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  o = read.values; address = read.positionals[0]
} catch (e) { stop(e.message + '\n\n' + HELP) }
if (o.help) { console.log(HELP); process.exit(0) }
if (!address) stop(HELP)
if (!/^\d{1,5}$/.test(o.pause)) stop(`Cannot read this pause: ${o.pause}. Give a number of milliseconds.`)
const [, speed, delay] = o.network.match(/^([1-9]\d{0,6}),(\d{1,5})$/) ?? stop(`Cannot read this network: ${o.network}. Write it like 1000,300.`)
const sizes = o.sizes.split(',').map((s) => s.trim())
for (const s of sizes) if (!Object.hasOwn(SCREENS, s)) stop(`Unknown screen: ${s}. Choose phone, desktop or both.`)
const actions = o.do.map((t) => { const m = t.match(/^(click|hover) +(\S.*)$/) ?? stop(`Cannot read this action: ${t}. Write it like "click #menu".`); return { text: t, verb: m[1], css: m[2] } })
const web = /^https?:/.test(address)
if (!web && !(existsSync(address) && statSync(address).isFile())) stop(`Page not found: ${address}`)

function load() {
  if (o.playwright) { try { return createRequire(import.meta.url)(resolve(o.playwright)) } catch { stop(`Playwright not found in ${o.playwright}`) } }
  for (const base of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) {
    try { return createRequire(base)(n) } catch { /* try the next one */ }
  }
  stop('Playwright is missing. Install it in the project, or give its folder with --playwright.')
}
const pw = load()
const { chromium } = pw.default ?? pw

// A file opened directly skips the network, so nothing would be slow: serve its folder to this computer only.
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff' }
let server
async function serve(file) {
  const root = realpathSync(dirname(resolve(file)))
  server = createServer((q, a) => {
    try {
      const path = realpathSync(join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)))
      if (!path.startsWith(root + sep) || path.slice(root.length).includes(sep + '.')) throw 0
      const body = readFileSync(path)
      a.writeHead(200, { 'content-type': TYPES[extname(path).toLowerCase()] ?? 'application/octet-stream' }).end(body)
    } catch { a.writeHead(404).end() }
  })
  await new Promise((done, fail) => server.once('error', fail).listen(0, '127.0.0.1', done))
  return `http://127.0.0.1:${server.address().port}/${encodeURIComponent(basename(file))}`
}

// Runs in the page before its own scripts.
function watch() {
  if (window !== top) return
  const shifts = [], events = [], arriving = new WeakSet()
  const name = (n) => {
    const e = n?.nodeType === 3 ? n.parentElement : n
    if (!e?.tagName) return 'an element since removed'
    const cl = typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''
    const t = (e.innerText || e.getAttribute('alt') || '').trim().replace(/\s+/g, ' ')
    return e.tagName.toLowerCase() + (e.id ? '#' + e.id : cl) + (t ? ` "${t.length > 30 ? t.slice(0, 29) + '…' : t}"` : '')
  }
  const box = (r) => ({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) })
  const note = (text, rank) => { events.push({ t: performance.now(), text, rank }); if (events.length > 500) events.shift() }
  addEventListener('submit', (e) => e.preventDefault(), true)
  document.addEventListener('load', (e) => { // files only: the window never hears about them
    const m = e.target
    if (m?.matches?.('img,iframe')) note(`${m.tagName === 'IMG' ? 'image' : 'frame'} loaded${m.hasAttribute('width') && m.hasAttribute('height') ? '' : ', no width and height'}: ${(m.currentSrc || m.src).split(/[?#]/)[0].split('/').pop().slice(0, 60) || name(m)}`, 0)
    if (m?.matches?.('link[rel~=stylesheet]')) note(`stylesheet loaded: ${m.href.split(/[?#]/)[0].split('/').pop()}`, 0)
  }, true)
  document.fonts.addEventListener('loadingdone', (e) => { for (const f of e.fontfaces) note(`font loaded: ${f.family} ${f.weight}`, 0) })
  new MutationObserver((list) => {
    if (document.readyState === 'loading') return // the page is still being read: everything is new
    for (const m of list) {
      if (m.type === 'attributes') note(`${m.attributeName} changed: ${name(m.target)}`, 3)
      else if (m.type === 'characterData' || [...m.addedNodes].some((n) => n.nodeType === 3 && n.data.trim())) note(`text changed: ${name(m.target)}`, 2)
      else for (const n of m.addedNodes) if (n.nodeType === 1 && !n.matches('script,style,link,meta')) note(`added: ${name(n)}`, 1)
      if (m.type === 'childList' && !m.addedNodes.length) note(`removed from: ${name(m.target)}`, 1)
    }
  }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open'] })
  const read = (entries) => {
    for (const e of entries) {
      for (const i of document.images) if (i.naturalWidth && !i.complete && !i.hasAttribute('width') && !arriving.has(i)) { // the size is known before the end of the file
        arriving.add(i); events.push({ t: e.startTime, rank: 0, text: `image arriving, no width and height: ${i.currentSrc.split(/[?#]/)[0].split('/').pop().slice(0, 60)}` })
      }
      shifts.push({ at: Math.round(e.startTime), epoch: performance.timeOrigin + e.startTime, score: e.value, recentInput: e.hadRecentInput,
        moved: e.sources.map((s) => ({ element: name(s.node), from: box(s.previousRect), to: box(s.currentRect) })) })
    }
  }
  const observer = new PerformanceObserver((l) => read(l.getEntries()))
  observer.observe({ type: 'layout-shift', buffered: true })
  window.__detachJumps = () => {
    read(observer.takeRecords())
    return shifts.splice(0).map((s) => { // a file is announced a little after it has moved the page
      const near = events.filter((v) => v.t > s.at - 150 && v.t < s.at + (v.rank ? 20 : 150)).sort((a, b) => a.rank - b.rank)
      return { ...s, justBefore: [...new Set(near.map((v) => v.text))].slice(0, 3) }
    })
  }
}

// CLS as defined on web.dev/articles/cls: the worst window, at most 1 s between two shifts and 5 s in all.
function cls(shifts) {
  let worst = 0, sum = 0, first = 0, last = -Infinity
  for (const s of shifts.filter((x) => !x.expected)) {
    if (s.at - last < 1000 && s.at - first < 5000) sum += s.score
    else { sum = s.score; first = s.at }
    last = s.at; worst = Math.max(worst, sum)
  }
  return worst
}

async function pictures(shifts, frames, screen, view) {
  const page = await browser.newPage({ viewport: { width: view.width * 2 + 60, height: view.height + 80 } })
  for (const [i, s] of [...shifts].sort((a, b) => b.score - a.score).slice(0, 3).entries()) {
    const before = frames.findLast((f) => f.at < s.epoch - 1), after = frames.find((f) => f.at >= s.epoch - 1)
    if (!before || !after) continue
    const side = (f, key, title) => `<figure><figcaption>${title}</figcaption><div><img src="data:image/jpeg;base64,${f.data}">${s.moved.map(({ [key]: r }) => r.w && r.h ? `<i style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"></i>` : '').join('')}</div></figure>`
    await page.setContent(`<style>body{margin:20px;display:flex;gap:20px;font:16px sans-serif;background:#ddd}figure{margin:0}figcaption{height:30px}div{position:relative;overflow:hidden;width:${view.width}px;height:${view.height}px;background:#fff}img{width:100%}i{position:absolute;box-sizing:border-box;border:3px solid #e00000}</style>${side(before, 'from', 'Before')}${side(after, 'to', `After, at ${s.at} ms`)}`)
    s.image = join(o.images, `${screen}-${i + 1}.png`)
    await page.screenshot({ path: s.image })
  }
  await page.close()
}

let browser
const results = []
try {
  if (o.images) {
    for (const s of sizes) for (const n of [1, 2, 3]) if (existsSync(join(o.images, `${s}-${n}.png`))) throw new Error(`${join(o.images, `${s}-${n}.png`)} already exists. Choose another folder.`)
    mkdirSync(o.images, { recursive: true })
  }
  const url = web ? address : await serve(address)
  const real = { timeout: 30000, ignoreDefaultArgs: ['--hide-scrollbars'], args: ['--disable-features=OverlayScrollbar'] } // scrollbars that take room, as on Windows: one that comes and goes moves the page
  browser = await chromium.launch(real).catch(() => chromium.launch({ ...real, channel: 'chrome' }))
  for (const screen of sizes) {
    const ctx = await browser.newContext({ ...SCREENS[screen], serviceWorkers: 'block' })
    const page = await ctx.newPage(), blocked = new Set(), frames = [], shifts = []
    let opened = false
    const waiting = new Set() // Playwright's own "networkidle" is true for good after the first time
    page.on('request', (q) => { if (q.resourceType() !== 'eventsource') waiting.add(q) })
    for (const end of ['requestfinished', 'requestfailed']) page.on(end, (q) => waiting.delete(q))
    const settle = async () => {
      await page.waitForTimeout(100)
      for (let n = 0; waiting.size && n < 200; n++) await page.waitForTimeout(100)
      await page.waitForTimeout(+o.pause)
    }
    await ctx.route('**/*', (r) => {
      const q = r.request(), leaving = opened && q.isNavigationRequest() && !q.frame().parentFrame()
      if (/^(GET|HEAD|OPTIONS)$/.test(q.method()) && !leaving) return r.fallback()
      blocked.add(`${q.method()} ${q.url().split('?')[0]}`)
      return leaving ? r.fulfill({ status: 204 }) : r.abort() // 204: the browser stays where it is
    })
    ctx.on('page', (p) => p.close().catch(() => {}))
    await page.addInitScript(watch)
    const cdp = await ctx.newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: +delay, downloadThroughput: speed * 125, uploadThroughput: speed * 125 })
    if (o.images) {
      cdp.on('Page.screencastFrame', (f) => { frames.push({ at: f.metadata.timestamp * 1000, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) })
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80 })
    }
    // The browser also raises its "recent input" flag when the screen is resized, which happens as a phone is imitated.
    // Before the first action nobody has touched anything, so the flag is ignored there.
    const collect = async (step, acted) => {
      await page.waitForTimeout(200)
      for (const { recentInput, ...s } of await page.evaluate(() => window.__detachJumps())) shifts.push({ step, expected: !!acted && recentInput, ...s })
    }

    const answer = await page.goto(url, { waitUntil: 'load', timeout: 90000 })
    if (answer && answer.status() >= 400) throw new Error(`the page answers ${answer.status()}.`)
    await settle()
    opened = true
    if (!await page.evaluate(() => PerformanceObserver.supportedEntryTypes.includes('layout-shift'))) throw new Error('this browser does not report layout shifts.')
    await collect('loading')
    for (let n = 0; n < 60; n++) { // images further down load, and may jump, only when we get there
      const more = await page.evaluate(() => { const y = scrollY; scrollBy({ top: innerHeight * 0.7, behavior: 'instant' }); return scrollY > y })
      if (!more) break
      await page.waitForTimeout(250)
      await page.waitForFunction(() => [...document.images].every((i) => { const { top, bottom } = i.getBoundingClientRect(); return i.complete || bottom < 0 || top > innerHeight }), null, { timeout: 10000 }).catch(() => {})
      await page.waitForTimeout(100)
    }
    await settle(); await collect('scrolling')
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.waitForTimeout(300); await collect('scrolling')
    for (const a of actions) {
      await page.locator(a.css).first()[a.verb]({ timeout: 5000 }).catch((e) => { throw new Error(`"${a.text}" on ${screen}: ${e.message.split('\n')[0]}`) })
      await settle(); await collect(a.text, true)
    }
    if (o.images) { await cdp.send('Page.stopScreencast'); await pictures(shifts, frames, screen, SCREENS[screen].viewport) }
    results.push({ screen, cls: cls(shifts), shifts: shifts.map(({ epoch, ...s }) => s), blocked: [...blocked] })
    await ctx.close()
  }
} catch (e) {
  process.exitCode = 2
  console.error(`Could not measure: ${e.message.split('\n')[0]}`)
} finally { await browser?.close(); server?.closeAllConnections(); server?.close() }

if (process.exitCode !== 2) {
  const jumps = results.flatMap((r) => r.shifts).filter((s) => !s.expected).length
  if (o.json) console.log(JSON.stringify({ address, network: o.network, results }, null, 2))
  else {
    const way = ({ from, to }) => {
      if (!from.w || !from.h) return `appeared at ${to.x}, ${to.y}`
      if (!to.w || !to.h) return 'left the screen'
      const x = to.x - from.x, y = to.y - from.y
      return [y && `${Math.abs(y)} px ${y > 0 ? 'down' : 'up'}`, x && `${Math.abs(x)} px ${x > 0 ? 'right' : 'left'}`].filter(Boolean).join(', ') || `resized from ${from.w} × ${from.h} to ${to.w} × ${to.h} px`
    }
    for (const r of results) {
      const rating = r.cls <= 0.1 ? 'good' : r.cls <= 0.25 ? 'needs improvement' : 'poor'
      console.log(`\n${r.screen}: CLS ${r.cls.toFixed(3)} (${rating})`)
      for (const s of r.shifts) {
        console.log(`  ${s.expected ? '·' : '✗'} ${s.step}, ${s.at} ms, score ${s.score.toFixed(4)}${s.expected ? ', right after the action: is it what the person asked for?' : ''}`)
        for (const m of s.moved) console.log(`      ${m.element}: ${way(m)}`)
        if (s.justBefore.length) console.log(`      just before: ${s.justBefore.join('; ')}`)
        if (s.image) console.log(`      image: ${s.image}`)
      }
      if (r.blocked.length) console.log(`  Requests blocked: ${r.blocked.join(', ')}`)
    }
    console.log(jumps ? '\n"Just before" is a clue, not a proof. Find the cause, fix it, then run the same command again.' : '\nNothing moved by itself in what was measured. Look at the page all the same.')
  }
  process.exitCode = jumps ? 1 : 0
}
