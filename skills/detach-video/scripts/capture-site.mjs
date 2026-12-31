#!/usr/bin/env node
// Photographs real pages for a film: settled, dense, with the place of the elements the camera will aim at.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { openBrowser, run } from './common.mjs'

const HELP = `Usage: node capture-site.mjs https://site.example/page --list          what can be aimed at: titles, buttons, pictures, links
       node capture-site.mjs plan.json --out my-film/screens        takes the captures
       node capture-site.mjs --test                                 tries itself on made-up pages
  --force                 replace earlier captures
  --block a.com,b.io      never contact these hosts (part of the name is enough)
  --allow-post            let the pages send data (stopped by default; some pages need it to load their content)
  --playwright <folder>   where to find Playwright
Writes one PNG per screen, one -check.jpg with the aimed elements framed, and screens.js for assets/screen.js.
✗ to correct, · to look at. Exit codes: 0 done, 1 done but something to look at, 2 could not run.`
const MOST = 8192 // pixels on one side: the largest picture that nearly every graphics card accepts
const COLOURS = ['red', 'blue', 'lime', 'orange', 'magenta', 'cyan', 'yellow', 'purple']
const PLACEHOLDER = ['lorem ipsum', 'à compléter', 'to be completed', 'todo:']

// Loads everything the visitor would have seen by scrolling, then comes back to the top.
async function settle(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), limit = (p, ms) => Promise.race([p, wait(ms)])
    await limit(document.fonts.ready, 8000)
    for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 30000); y += innerHeight * 0.6) { scrollTo({ top: y, behavior: 'instant' }); await wait(120) }
    await limit(Promise.all([...document.images].filter((i) => i.currentSrc).map((i) => i.decode().catch(() => {}))), 8000)
    await limit(document.fonts.ready, 4000)
    scrollTo({ top: 0, behavior: 'instant' }); await wait(200)
    const ends = document.getAnimations().filter((a) => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime))
    await limit(Promise.allSettled(ends.map((a) => a.finished)), 5000); await wait(200)
  })
}

// Signing in, an account, a payment: visible fields say so more surely than an address.
const isPrivate = (page) => page.evaluate(() => [...document.querySelectorAll('input[type=password],[autocomplete^="cc-"],[autocomplete="one-time-code"],iframe[src*="stripe.com"],iframe[src*="paypal.com"]')].some((e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 20))

// A bar fixed at the top is seen once, at the top, as on the site. Any other fixed element would float in the middle of a long capture.
const clearFloating = (page) => page.evaluate(() => {
  const gone = []
  for (const e of document.querySelectorAll('body *')) {
    if (getComputedStyle(e).position !== 'fixed') continue
    const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue
    if (b.top <= 1 && b.height < innerHeight * 0.3) continue
    if (b.width >= innerWidth && b.height >= innerHeight && getComputedStyle(e).zIndex < 0) continue // a background
    gone.push(`${e.tagName.toLowerCase()}${e.id ? `#${e.id}` : ''} “${(e.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 40)}”`); e.style.setProperty('visibility', 'hidden', 'important')
  }
  return gone
})

// The box of an element in the page. For a title or a paragraph, that of its words and not of the whole line.
// "only" narrows it to one sentence of the element.
const boxOf = (el, only) => {
  if (only) {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange(); let at = -1
    while (at < 0 && walk.nextNode()) at = walk.currentNode.data.indexOf(only)
    if (at < 0) return null
    range.setStart(walk.currentNode, at); range.setEnd(walk.currentNode, at + only.length); const b = range.getBoundingClientRect(), e = walk.currentNode.parentElement
    return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, text: only, size: parseFloat(getComputedStyle(e).fontSize), seen: e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) }
  }
  const words = /^(H[1-6]|P|LI|SPAN|EM|STRONG|TD|TH|DT|DD|LABEL|FIGCAPTION|BLOCKQUOTE)$/.test(el.tagName), range = document.createRange(); range.selectNodeContents(el)
  const b = words && range.getBoundingClientRect().width ? range.getBoundingClientRect() : el.getBoundingClientRect()
  return { x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, text: (el.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 200), size: parseFloat(getComputedStyle(el).fontSize), seen: el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) }
}

// Nothing is sent: neither a form nor a visit counter. Blocked hosts are never contacted.
async function open(browser, { viewport: [width, height] = [1440, 900], scale = 2, phone = false }, { allowPost, block = [] }) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, serviceWorkers: 'block' }), stopped = new Set()
  const refused = (url) => block.some((b) => new URL(url).host.includes(b))
  await context.route('**/*', (r) => {
    const q = r.request(); if (!refused(q.url()) && (allowPost || ['GET', 'HEAD', 'OPTIONS'].includes(q.method()))) return r.continue()
    stopped.add(new URL(q.url()).host); return r.abort()
  })
  if (block.length) await context.routeWebSocket((u) => refused(u.href), (w) => { stopped.add(new URL(w.url()).host); w.close() })
  return { context, stopped }
}
async function visit(context, url) {
  const page = await context.newPage(), answer = await page.goto(url, { waitUntil: 'load', timeout: 30000 })
  if (answer && !answer.ok()) throw new Error(`${url} answered ${answer.status()}`)
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {})
  return page
}

async function list(browser, url, options) {
  const { context } = await open(browser, {}, options), page = await visit(context, url); await settle(page)
  const rows = await page.evaluate(() => {
    const path = (e) => { const bits = []; for (; e && e !== document.body; e = e.parentElement) { if (e.id) { bits.unshift(`#${CSS.escape(e.id)}`); break } const same = [...e.parentElement.children].filter((c) => c.tagName === e.tagName); bits.unshift(e.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(e) + 1})` : '')) } return bits.join('>') }
    return [...document.querySelectorAll('h1,h2,h3,button,a,img,video,canvas,svg,article,p')].flatMap((e) => {
      const b = e.getBoundingClientRect(); if (b.width < 24 || b.height < 12 || (e.tagName === 'svg' && b.width < 80) || !e.checkVisibility({ visibilityProperty: true })) return []
      return [`${e.tagName.toLowerCase().padEnd(8)}y ${String(Math.round(b.top + scrollY)).padStart(5)}  ${Math.round(b.width)}×${Math.round(b.height)}  ${(e.innerText || e.alt || '').trim().replace(/\s+/g, ' ').slice(0, 70)}${e.href ? `  → ${e.getAttribute('href')}` : ''}\n          ${path(e)}`]
    })
  })
  console.log(rows.join('\n'))
}

export async function capture(browser, plan, out, options = {}) {
  const names = Object.keys(plan.screens ?? {}), found = [], add = (level, name, detail) => found.push({ level, name, detail }), screens = {}
  if (!names.length) throw new Error('The plan names no screen. Expected { "screens": { "home": { "url": "https://…", "aim": { "title": "h1" } } } }')
  for (const n of names) if (!/^[\w-]+$/.test(n) || !plan.screens[n].url) throw new Error(`Screen "${n}": give it a simple name (letters, digits, hyphens) and a url.`)
  mkdirSync(out, { recursive: true })
  for (const name of names) {
    const s = { ...plan, ...plan.screens[name] }, both = (key) => [...(plan[key] ?? []), ...(plan.screens[name][key] ?? [])]
    const [vw, vh] = s.viewport ?? [1440, 900], scale = s.scale ?? 2, { context, stopped } = await open(browser, s, { ...options, block: [...(options.block ?? []), ...(plan.block ?? [])] })
    try {
      const page = await visit(context, s.url)
      for (const sel of both('click')) {
        const el = page.locator(sel).first()
        if (!await el.count()) { add('·', name, `nothing to click for ${sel}`); continue }
        if (await el.evaluate((e) => { const b = e.closest('button,input') ?? e; return !!b.form && (b.type === 'submit' || b.type === 'image') })) { add('✗', name, `${sel} sends a form: not clicked`); continue }
        await el.click({ timeout: 5000 }).catch(() => add('✗', name, `could not click ${sel}`)); await page.waitForTimeout(500)
      }
      if (await isPrivate(page)) { add('✗', name, 'asks for a password, a code or a card: not captured'); continue }
      await settle(page)
      for (const sel of both('hide')) await page.locator(sel).evaluateAll((all) => all.forEach((e) => e.style.setProperty('visibility', 'hidden', 'important')))
      let top = 0, high = vh
      const find = async (sel, only) => { const el = page.locator(sel).first(); return await el.count() ? el.evaluate(boxOf, only) : null }
      if (s.view) { // what a visitor sees at that place, and nothing more
        const el = page.locator(s.view).first(); if (!await el.count()) { add('✗', name, `nothing matches ${s.view}`); continue }
        await el.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); top = await page.evaluate(() => scrollY)
      } else {
        if (s.from) { const b = await find(s.from); if (!b) { add('✗', name, `nothing matches ${s.from}`); continue } top = Math.max(0, Math.round(b.y - (s.margin ?? 80))) }
        high = Math.min(s.height ?? vh * 2, await page.evaluate(() => document.documentElement.scrollHeight) - top)
      }
      if (vw * scale > MOST) throw new Error(`Screen "${name}": ${vw} × scale ${scale} is wider than ${MOST} pixels.`)
      if (high * scale > MOST) { high = Math.floor(MOST / scale); add('·', name, `cut at ${high} px high: use "from" to reach further down`) }
      const gone = await clearFloating(page); if (gone.length) add('·', name, `hidden because it floats over the page: ${gone.join(', ')}`)
      if (s.wait) await page.waitForTimeout(s.wait)
      if (await page.evaluate(() => [...document.querySelectorAll('dialog[open],[aria-modal=true]')].some((e) => e.checkVisibility({ visibilityProperty: true })))) add('·', name, 'a window is open over the page: close it with "click", or keep it if it is the subject')
      // The same picture twice in a row means that the entrances are over.
      const shoot = () => page.screenshot({ fullPage: !s.view, clip: s.view ? undefined : { x: 0, y: top, width: vw, height: high }, animations: 'disabled', caret: 'hide' })
      let png = await shoot(), still = false
      for (let i = 0; i < 6 && !still; i++) { await page.waitForTimeout(400); const next = await shoot(); still = next.equals(png); png = next }
      if (!still) add('·', name, 'something never stops moving: this capture is one moment of it')
      const file = join(out, `${name}.png`), width = png.readUInt32BE(16), height = png.readUInt32BE(20), boxes = {}; writeFileSync(file, png)
      if (Math.abs(width - vw * scale) > 1) add('·', name, `${width} px wide instead of ${vw * scale}`)
      for (const [key, sel] of Object.entries(s.aim ?? {})) {
        const b = sel.in ? await find(sel.in, sel.text) : await find(sel); if (!b) { add('✗', name, `"${key}": nothing matches ${sel.in ? `“${sel.text}” in ${sel.in}` : sel}`); continue }
        const { seen, ...box } = b; box.y -= top
        if (box.x < -1 || box.y < -1 || box.x + box.w > vw + 1 || box.y + box.h > height / scale + 1) { add('✗', name, `"${key}" is not entirely in the capture (y ${Math.round(box.y)}, ${Math.round(box.h)} px high)`); continue }
        const crop = [box.w, box.h, box.x, box.y].map((v) => Math.max(0, Math.floor(v * scale))), grey = crop[0] > 1 && crop[1] > 1 ? run('ffmpeg', ['-nostdin', '-v', 'error', '-i', file, '-vf', `crop=${crop.join(':')},format=gray`, '-f', 'rawvideo', '-'], { encoding: 'buffer' }).stdout : Buffer.alloc(0)
        if (grey.reduce((m, v) => Math.max(m, v), 0) - grey.reduce((m, v) => Math.min(m, v), 255) < 12) { add('✗', name, `"${key}" is empty in the picture: hidden, not loaded or not arrived yet`); continue }
        if (!seen) add('·', name, `"${key}" is itself invisible, but something is drawn at its place: check that it is what you want`)
        boxes[key] = box
      }
      // What must stay out of the frame: unfinished words, and whatever the plan names. The camera checks it later.
      const avoid = await page.evaluate(({ words, sels }) => {
        const hits = [], put = (e, why) => { const b = e.getBoundingClientRect(); if (b.width > 1 && e.checkVisibility({ visibilityProperty: true })) hits.push({ x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height, why }) }
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) { const w = words.find((x) => walk.currentNode.data.toLowerCase().includes(x)); if (w && !/^(SCRIPT|STYLE)$/.test(walk.currentNode.parentElement.tagName)) put(walk.currentNode.parentElement, w) }
        for (const sel of sels) for (const e of document.querySelectorAll(sel)) put(e, sel)
        return hits
      }, { words: [...PLACEHOLDER, ...both('avoidText').map((w) => w.toLowerCase())], sels: both('avoid') })
      const near = avoid.map((b) => ({ ...b, y: b.y - top })).filter((b) => b.y + b.h > 0 && b.y < height / scale)
      if (near.length) add('·', name, `to keep out of the frame: ${near.slice(0, 5).map((b) => `“${b.why}” at y ${Math.round(b.y)}`).join(', ')}${near.length > 5 ? ` and ${near.length - 5} more` : ''}`)
      if (stopped.size) add('·', name, `stopped requests to ${[...stopped].join(', ')}: check that nothing is missing`)
      screens[name] = { src: `data:image/png;base64,${png.toString('base64')}`, w: width / scale, h: height / scale, scale, boxes, avoid: near }
      const drawn = Object.values(boxes).map((b, i) => `drawbox=${[b.x, b.y, b.w, b.h].map((v) => Math.round(v * scale)).join(':')}:${COLOURS[i % 8]}:6`)
      run('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', file, '-vf', [...drawn, "scale='min(1440,iw)':-2"].join(','), '-frames:v', '1', '-q:v', '3', join(out, `${name}-check.jpg`)])
      console.log(`${name}: ${width} × ${height}, ${Object.keys(boxes).map((k, i) => `${k} (${COLOURS[i % 8]})`).join(', ') || 'nothing to aim at'}`)
    } finally { await context.close() }
  }
  // Inside a script and not beside it: a page opened from the disk may not give a neighbouring picture to the graphics card.
  writeFileSync(join(out, 'screens.js'), `window.SCREENS = ${JSON.stringify(screens)}\n`)
  return { found, screens }
}

async function test(playwright) {
  let failed = 0, posts = 0
  const verdict = (ok, name, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : `: ${detail}`}`) }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><path fill="red" d="M0 0h100v100H0z"/><path fill="blue" d="M100 0h100v100H100z"/></svg>'
  const pages = {
    '/': `<style>body{margin:0;font:20px sans-serif;height:3000px}h1{margin:200px 60px 0;font-size:60px}#late{position:absolute;top:1200px;left:60px;opacity:0;transition:opacity .6s}#late.in{opacity:1}#pic{position:absolute;top:1500px;left:60px}#bar{position:fixed;top:0;left:0;right:0;height:50px;background:#080}#cookies{position:fixed;bottom:0;left:0;right:0;height:120px;background:#f0f}#todo{position:absolute;top:900px}#blank{position:absolute;top:700px;width:200px;height:60px}</style>
      <div id="bar">Bar</div><h1>A real title</h1><p id="late">Arrives when seen</p><img id="pic" loading="lazy" src="/pic.svg" width="200" height="100"><p id="todo">À compléter</p><div id="blank"></div><div id="cookies">Cookies?</div><form method="post" action="/send"><button id="send">Send</button></form>
      <script>new IntersectionObserver(([e])=>e.isIntersecting&&e.target.classList.add('in')).observe(document.querySelector('#late'));navigator.sendBeacon('/count','x');fetch('/send',{method:'POST'}).catch(()=>{});fetch('http://blocked.localhost:'+location.port+'/pic.svg').catch(()=>{})</script>`,
    '/login': '<input type="password"><h1>Sign in</h1>',
  }
  let blocked = 0
  const server = createServer((q, r) => { if (q.method === 'POST') posts++; if (q.headers.host.startsWith('blocked')) blocked++; if (q.url === '/pic.svg') return r.setHeader('content-type', 'image/svg+xml').end(svg); r.statusCode = pages[q.url] ? 200 : 404; r.setHeader('content-type', 'text/html; charset=utf-8').end(`<!doctype html>${pages[q.url] ?? 'none'}`) })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  const at = `http://127.0.0.1:${server.address().port}`, dir = mkdtempSync(join(tmpdir(), 'capture-test-'))
  let browser
  try {
    browser = await openBrowser(playwright)
    const { found, screens } = await capture(browser, { viewport: [800, 600], block: ['blocked'], screens: {
      home: { url: `${at}/`, height: 1800, click: ['#send'], aim: { title: 'h1', word: { in: 'h1', text: 'real title' }, late: '#late', pic: '#pic', blank: '#blank', none: '#nothing', far: 'body' } },
      low: { url: `${at}/`, from: '#late', height: 500, aim: { late: '#late' } }, seen: { url: `${at}/`, view: '#late', aim: { late: '#late' } }, login: { url: `${at}/login`, aim: { title: 'h1' } } } }, dir)
    const said = (name, words) => found.some((f) => f.name === name && f.detail.includes(words)), home = screens.home
    const pixel = (name, x, y) => [...run('ffmpeg', ['-nostdin', '-v', 'error', '-i', join(dir, `${name}.png`), '-vf', `crop=2:2:${x * 2}:${y * 2},scale=1:1,format=rgb24`, '-f', 'rawvideo', '-'], { encoding: 'buffer' }).stdout]
    verdict(home.w === 800 && home.h === 1800 && pixel('home', 5, 5)[1] > 100, 'real width, twice the points, top bar kept', `${home.w} ${home.h}`)
    verdict(home.boxes.late && home.boxes.pic && pixel('home', 80, 1550)[0] > 200, 'late text and lazy picture are there', JSON.stringify(found))
    verdict(home.boxes.title.w < 500 && home.boxes.title.text === 'A real title' && home.boxes.title.size === 60 && home.boxes.word.x > home.boxes.title.x + 20, 'the box of a title is that of its words, or of some of them')
    verdict(pixel('home', 400, 560).every((v) => v > 240) && said('home', 'Cookies?'), 'the floating banner is hidden and named')
    verdict(said('home', '"blank" is empty') && said('home', '"none": nothing matches') && said('home', '"far" is not entirely'), 'an empty, missing or cut element is refused', JSON.stringify(found))
    verdict(said('home', 'à compléter') && home.avoid.length === 1, 'an unfinished text is reported')
    verdict(said('home', 'sends a form') && posts === 0 && blocked === 0 && said('home', 'stopped requests'), 'nothing is sent, and a blocked host is not contacted', `${posts} sent, ${blocked} contacted`)
    verdict(!screens.login && !existsSync(join(dir, 'login.png')) && said('login', 'password'), 'a sign-in page is not captured')
    verdict(Math.abs(screens.low.boxes.late.y - 80) < 2 && pixel('low', 5, 5)[0] > 240, 'a capture taken lower has no bar and right places', JSON.stringify(screens.low.boxes))
    verdict(screens.seen.h === 600 && pixel('seen', 5, 5)[0] < 60 && screens.seen.boxes.late.y > 200, 'what a visitor sees at one place')
    let why = ''; try { await capture(browser, { screens: { gone: { url: `${at}/gone` } } }, dir) } catch (e) { why = e.message } verdict(/404/.test(why), 'a missing page is an error', why)
  } finally { await browser?.close(); server.close(); server.closeAllConnections(); rmSync(dir, { recursive: true, force: true }) }
  console.log(failed ? `${failed} failed` : 'All good'); return failed ? 1 : 0
}

if (process.argv[1]?.endsWith('capture-site.mjs')) {
  let browser
  try {
    const { values: o, positionals: [given] } = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, list: { type: 'boolean' }, test: { type: 'boolean' }, force: { type: 'boolean' }, block: { type: 'string' }, 'allow-post': { type: 'boolean' }, playwright: { type: 'string' }, help: { type: 'boolean', short: 'h' } } })
    const options = { allowPost: o['allow-post'], block: o.block?.split(',').map((b) => b.trim()).filter(Boolean) }
    if (o.test) process.exitCode = await test(o.playwright)
    else if (o.help || !given || !(o.list || o.out)) { console.log(HELP); process.exitCode = o.help ? 0 : 2 }
    else if (o.list) { browser = await openBrowser(o.playwright); await list(browser, given, options) }
    else {
      if (!existsSync(given)) throw new Error(`Plan not found: ${given}`)
      const out = resolve(o.out); let plan
      try { plan = JSON.parse(readFileSync(given, 'utf8')) } catch (e) { throw new Error(`${given} is not valid JSON: ${e.message}`) }
      if (existsSync(join(out, 'screens.js')) && !o.force) throw new Error(`${join(out, 'screens.js')} already exists. Choose another folder, or add --force.`)
      browser = await openBrowser(o.playwright)
      const { found } = await capture(browser, plan, out, options)
      for (const f of found) console.log(`${f.level} ${f.name}: ${f.detail}`)
      console.log(`Now look at every picture of ${out}`)
      process.exitCode = found.length ? 1 : 0
    }
  } catch (e) { console.error(e.message); process.exitCode = 2 } finally { await browser?.close() }
}
