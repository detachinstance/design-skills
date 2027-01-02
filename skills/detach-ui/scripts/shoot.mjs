#!/usr/bin/env node
// Photographs a page as people meet it, and lists what a machine can see wrong.
// Exit codes: 0 nothing to report, 1 something to look at, 2 could not run.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import vm from 'node:vm'
import { dataUrl, drawSheet, freshFolder, openBrowser, serve, stop } from './browser.mjs'
import { closer } from './closer.mjs'
import { look } from './look.mjs'
import { parts } from './pictures.mjs'

const HELP = `Usage: node shoot.mjs <page.html | folder | address> [more pages] [options]

What to photograph
  --sizes <list>      desktop (1440x900), laptop (1280x800), tablet (820x1180), phone (390x844)
                      or 1024x600. Add :full for the whole page. Default: desktop,phone
  --element <css>     only this element
  --scroll <list>     one image per position: 0,50%,1200
  --do "<actions>"    act first, then photograph. Repeat it: each one starts from a fresh page.
                      "menu open: click .menu; wait 300"
  --query <a=1&b=2>   add to the address
  --states <k=a,b>    one image per value, when the page already reads ?k=
  --reduced-motion    as someone who asked for less movement
  --dark              as someone who prefers dark
  --density <n>       2 for a sharper image of the same layout

Extra images
  --no-text           a second image without any text, to judge the composition alone
  --mark "1=<css>; 2=<css>"  a second image with numbered frames
  --sheet             everything on one sheet (automatic with several pages)
  --light             a light WebP copy, 1600 px at most, for a reviewer
  --thumb             quick half-size image without the checks
  --against <image>   next to a reference, with a map of the differences (first size only)
  --zones "title=x,y,w,h; photo=…"  with --against: say which of these parts of the reference
                      is the same, moved, in other colours, different or missing

Movement
  --frames <n>        2 to 60 moments of the actions, with their time, on one sheet
  --entry             with --frames or --video: start before the page opens
  --video             also an MP4, needs ffmpeg
  --hold <ms>         keep watching after the last action (1200)

Checks
  --keyboard          walk through the page with Tab, and measure jumps on a slow network
  --code-only         no browser: only read the scripts written in the page for syntax errors

Running
  --out <folder>      default shots; a numbered folder is used if it already has something
  --root <folder>     folder served to local pages. Default: the folder of the page
  --wait-for <css>    --pause <ms>    --ignore <css>
  --allow-writes      let through requests other than GET, blocked by default
  --plan              show what would be done
  --playwright <folder>   --json   --help

Actions, separated by ;
  click, doubleclick, hover <selector>       fill, type, choose <selector> <text>
  drag <selector> <dx> <dy>                  key <Escape | ControlOrMeta+K>
  scroll <px>    wait <ms>    waitfor <selector>
  Selectors are those of Playwright: .save, text=Save, button:has-text("Save").
  Quote a selector that contains a space when text follows it: fill "form .name" Ada`

const SIZES = { desktop: [1440, 900], laptop: [1280, 800], tablet: [820, 1180], phone: [390, 844], mobile: [390, 844] }
const NEEDS = { click: 1, doubleclick: 1, hover: 1, waitfor: 1, fill: 2, type: 2, choose: 2, drag: 2, key: 1, scroll: 1, wait: 1 }

export function readActions(text) {
  const verbs = Object.keys(NEEDS).join('|'), named = text.match(new RegExp(`^([^;"']*?):\\s+(?=(?:${verbs})\\b)([\\s\\S]*)$`))
  const label = named?.[1].trim() ?? ''
  const pieces = (named?.[2] ?? text).match(/(?:"[^"]*"|'[^']*'|[^;"'])+/g) ?? []
  return { label, steps: pieces.map((s) => s.trim()).filter(Boolean).map((raw) => {
    const [, verb, rest] = raw.match(/^(\S+)\s*([\s\S]*)$/)
    if (!NEEDS[verb]) throw new Error(`Unknown action "${verb}" in "${raw}". Known: ${verbs.replaceAll('|', ', ')}`)
    if (!rest) throw new Error(`"${raw}" needs something after ${verb}`)
    const bare = (s) => s.replace(/^(["'])([\s\S]*)\1$/, '$2')
    if (NEEDS[verb] === 1) {
      if (/^(scroll|wait)$/.test(verb) && !/^-?\d+$/.test(rest)) throw new Error(`"${raw}" needs a number`)
      return { verb, raw, target: bare(rest) }
    }
    const m = rest.match(/^("[^"]*"|'[^']*'|\S+)\s+([\s\S]+)$/)
    if (!m || (verb === 'drag' && !/^-?\d+\s+-?\d+$/.test(m[2]))) throw new Error(`"${raw}" is incomplete. Write it like: ${verb} .thing ${verb === 'drag' ? '120 0' : 'some text'}`)
    return { verb, raw, target: bare(m[1]), value: bare(m[2]) }
  }) }
}

export function scriptErrors(file) {
  const html = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ' ')), errors = []
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const type = m[1].match(/\btype\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? '', line = html.slice(0, m.index).split('\n').length
    if (/\bsrc\s*=/i.test(m[1]) || !m[2].trim() || (type && !/^module$|javascript|ecmascript/i.test(type))) continue
    if (type === 'module') {
      const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: m[2], encoding: 'utf8' })
      if (r.status) errors.push(`script at line ${line}: ${r.stderr.match(/\w*Error: .*/)?.[0] ?? 'cannot be read'}`)
    } else try { new vm.Script(m[2]) } catch (e) { errors.push(`script at line ${line}: ${e.message}`) }
  }
  return errors
}

async function act(page, { verb, target, value }) {
  const at = () => page.locator(`${target} >> visible=true`).first(), limit = { timeout: 5000 }
  if (verb === 'click') return at().click(limit)
  if (verb === 'doubleclick') return at().dblclick(limit)
  if (verb === 'hover') return at().hover(limit)
  if (verb === 'fill') return at().fill(value, limit)
  if (verb === 'type') { await at().focus(limit); return page.keyboard.type(value) }
  if (verb === 'choose') return at().selectOption(value, limit)
  if (verb === 'waitfor') return at().waitFor(limit)
  if (verb === 'key') return page.keyboard.press(target)
  if (verb === 'wait') return page.waitForTimeout(+target)
  if (verb === 'scroll') return page.evaluate((y) => scrollBy({ top: y, behavior: 'smooth' }), +target)
  await at().scrollIntoViewIfNeeded(limit)
  const b = await at().boundingBox(limit), [dx, dy] = value.split(/\s+/).map(Number), x = b.x + b.width / 2, y = b.y + b.height / 2
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 12 }); await page.mouse.up()
}

// Fonts, first images, then animations that have an end. Two seconds at most.
const settle = (page) => page.evaluate(async () => {
  const pause = (ms) => new Promise((r) => setTimeout(r, ms)), until = performance.now() + 2000
  await Promise.race([document.fonts.ready, pause(2000)])
  const busy = () => document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().endTime < 5000 && !(window.ScrollTimeline && a.timeline instanceof ScrollTimeline)) || [...document.images].some((i) => !i.complete && i.loading !== 'lazy')
  do await pause(80); while (busy() && performance.now() < until)
})
const wakeLazy = (page) => page.evaluate(async () => {
  for (let y = 0, n = 0; y < document.documentElement.scrollHeight && n < 60; y += innerHeight * 0.7, n++) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)) }
  scrollTo({ top: 0, behavior: 'instant' })
})

// Tab from the top, comparing each control before and after it takes focus.
const walk = async (page) => {
  await page.addStyleTag({ content: '*{scroll-behavior:auto!important}' }) // a smooth scroll would still be on its way when we look
  await page.evaluate(() => {
    const face = (e) => { const s = getComputedStyle(e), b = getComputedStyle(e, '::after'); return [s.outline, s.boxShadow, s.border, s.backgroundColor, s.color, s.textDecoration, s.transform, b.boxShadow, b.outline, b.opacity].join('|') }
    window.__detach = { face, before: new Map([...document.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')].map((e) => [e, face(e)])), seen: new Set() }
    document.activeElement?.blur(); scrollTo(0, 0)
  })
  const stops = []
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab'); await page.waitForTimeout(40)
    const s = await page.evaluate(() => {
      const e = document.activeElement, d = window.__detach
      if (!e || e === document.body) return { end: true }
      if (d.seen.has(e)) return { again: true, last: [...d.seen].at(-1) === e }
      d.seen.add(e)
      const r = e.getBoundingClientRect(), t = (e.innerText || e.getAttribute('aria-label') || e.name || '').trim().slice(0, 40)
      return { name: e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '') + (t ? ` "${t}"` : ''), marked: !d.before.has(e) || d.before.get(e) !== d.face(e), seen: r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }
    })
    if (s.end || s.again) { if (s.last) stops.push({ name: stops.at(-1)?.name, stuck: true }); break }
    stops.push(s)
  }
  return stops
}

async function main() {
  let o, inputs, groups, sizes, zones
  try {
    const read = parseArgs({ allowPositionals: true, options: {
      sizes: { type: 'string', default: 'desktop,phone' }, element: { type: 'string' }, scroll: { type: 'string' }, do: { type: 'string', multiple: true, default: [] },
      query: { type: 'string', default: '' }, states: { type: 'string' }, 'reduced-motion': { type: 'boolean' }, dark: { type: 'boolean' }, density: { type: 'string', default: '1' },
      'no-text': { type: 'boolean' }, mark: { type: 'string' }, sheet: { type: 'boolean' }, light: { type: 'boolean' }, thumb: { type: 'boolean' }, against: { type: 'string' }, zones: { type: 'string', default: '' },
      frames: { type: 'string' }, entry: { type: 'boolean' }, video: { type: 'boolean' }, hold: { type: 'string', default: '1200' }, keyboard: { type: 'boolean' }, 'code-only': { type: 'boolean' },
      out: { type: 'string', default: 'shots' }, root: { type: 'string' }, 'wait-for': { type: 'string' }, pause: { type: 'string', default: '0' }, ignore: { type: 'string' },
      'allow-writes': { type: 'boolean' }, plan: { type: 'boolean' }, playwright: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
    o = read.values; inputs = read.positionals
    if (o.help) { console.log(HELP); process.exit(0) }
    groups = o.do.map(readActions)
    sizes = o.sizes.split(',').map((t) => {
      const [word, full] = t.trim().split(':'), m = word.match(/^(\d{2,5})x(\d{2,5})$/), wh = SIZES[word] ?? (m && [+m[1], +m[2]])
      if (!wh || (full && full !== 'full')) throw new Error(`Cannot read the size "${t}". Write desktop, phone:full or 1024x600.`)
      return { word, full: !!full, width: wh[0], height: wh[1] }
    })
    for (const k of ['pause', 'hold', 'density', 'frames']) if (o[k] !== undefined && !/^\d+(\.\d+)?$/.test(o[k])) throw new Error(`--${k} needs a number, got "${o[k]}"`)
    if (o.frames && !(+o.frames >= 2 && +o.frames <= 60)) throw new Error('--frames goes from 2 to 60')
    if (+o.density < 0.25 || +o.density > 4) throw new Error('--density goes from 0.25 to 4')
    if (o.states && !/^[^=]+=.+/.test(o.states)) throw new Error('Write --states like tab=orders,invoices')
    if (o.scroll && !o.scroll.split(',').every((p) => /^\s*\d+(\.\d+)?%?\s*$/.test(p))) throw new Error('Write --scroll like 0,50%,1200')
    if (o.against && !existsSync(o.against)) throw new Error(`Reference not found: ${o.against}`)
    zones = o.zones.split(';').map((z) => z.trim()).filter(Boolean).map((z) => { const m = z.match(/^(.+?)\s*=\s*(\d+)\s*,\s*(\d+)\s*,\s*([1-9]\d*)\s*,\s*([1-9]\d*)$/); if (!m) throw new Error(`Cannot read the zone "${z}". Write title=40,60,500,120`); return { name: m[1], area: m.slice(2).map(Number) } })
    if (zones.length && !o.against) throw new Error('--zones goes with --against')
    if (o.entry && !o.frames && !o.video) throw new Error('--entry goes with --frames or --video')
  } catch (e) { stop(`${e.message}\nSee --help.`) }
  if (!inputs.length) stop(HELP)

  const pages = inputs.flatMap((i) => {
    if (/^(https?|file):/.test(i)) return [i]
    const [, path, tail] = i.match(/^([^?#]*)(.*)$/)
    const [file, rest] = existsSync(i) ? [i, ''] : [path, tail]
    if (!existsSync(file)) stop(`Page not found: ${i}`)
    if (!statSync(file).isDirectory()) return [{ file: resolve(file), rest }]
    const all = readdirSync(file).filter((f) => /\.html?$/i.test(f) && f !== 'compare.html').sort().map((f) => ({ file: resolve(file, f), rest: '' }))
    return all.length ? all : stop(`No HTML file in ${file}`)
  })

  if (o['code-only']) {
    let bad = 0
    for (const p of pages) { if (!p.file) stop('--code-only reads local files'); for (const e of scriptErrors(p.file)) { bad++; console.log(`✗ ${basename(p.file)}, ${e}`) } }
    console.log(bad ? '' : 'The scripts can be read. Nothing says that they work: open the page.')
    process.exit(bad ? 1 : 0)
  }

  const [key, values] = o.states ? [o.states.slice(0, o.states.indexOf('=')), o.states.slice(o.states.indexOf('=') + 1).split(',')] : ['', ['']]
  const jobs = pages.flatMap((page) => sizes.flatMap((size) => values.flatMap((value) => (groups.length ? groups : [{ label: '', steps: [] }]).map((group, n) => ({ page, size, value, group, n })))))
  if (o.plan) { console.log(JSON.stringify(jobs, null, 2)); process.exit(0) }

  const servers = new Map(), report = [], done = [], used = new Set()
  const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '-').replace(/^[-.]+|-+$/g, '').slice(0, 60)
  const unique = (s) => { let n = s; for (let i = 2; used.has(n); i++) n = `${s}-${i}`; used.add(n); return n }
  let browser, lab, temp
  const quit = async () => { await browser?.close().catch(() => {}); for (const s of servers.values()) s.close(); if (temp) rmSync(temp, { recursive: true, force: true }) }
  try {
    browser = await openBrowser(o.playwright)
    lab = await browser.newPage()
    const out = freshFolder(o.out)
    const save = (file, bytes) => { writeFileSync(join(out, file), bytes); return file }

    for (const { page: source, size, value, group, n } of jobs) {
      let address = source
      if (source.file) {
        const root = resolve(o.root ?? dirname(source.file))
        if (!servers.has(root)) servers.set(root, await serve(root))
        const s = servers.get(root), path = relative(s.base, join(dirname(source.file) === root ? s.base : dirname(source.file).replace(root, s.base), basename(source.file)))
        if (path.startsWith('..')) throw new Error(`${source.file} is outside --root ${root}`)
        address = `${s.origin}/${path.split(sep).map(encodeURIComponent).join('/')}${source.rest}`
      }
      const url = new URL(address)
      for (const [k, v] of new URLSearchParams(o.query)) url.searchParams.set(k, v)
      if (key) url.searchParams.set(key, value)

      const title = [source.file ? basename(source.file).replace(/\.html?$/i, '') : url.hostname + url.pathname, size.word + (size.full ? ' full' : ''), value, group.label || (groups.length > 1 ? `actions ${n + 1}` : '')].filter(Boolean)
      const entry = { page: source.file ?? source, screen: `${size.width}x${size.height}`, state: value, actions: group.label, images: [], faults: [], habits: [] }
      const fault = (type, detail, count = 1) => entry.faults.push({ type, count, places: [{ element: 'page', detail }] })
      const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: o.thumb ? 0.5 : +o.density, hasTouch: size.width <= 500, isMobile: size.width <= 500, reducedMotion: o['reduced-motion'] ? 'reduce' : 'no-preference', colorScheme: o.dark ? 'dark' : 'light', serviceWorkers: 'block' })
      try {
        const blocked = new Set(), errors = new Set(), missing = new Set()
        if (!o['allow-writes']) await context.route('**/*', (r) => /^(GET|HEAD|OPTIONS)$/.test(r.request().method()) ? r.fallback() : (blocked.add(`${r.request().method()} ${r.request().url().split('?')[0]}`), r.request().isNavigationRequest() ? r.fulfill({ status: 204 }) : r.abort()))
        const page = await context.newPage()
        page.on('pageerror', (e) => errors.add(e.message.split('\n')[0]))
        page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errors.add(m.text().split('\n')[0].slice(0, 200)) })
        page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) missing.add(`${r.status()} ${r.url().slice(0, 120)}`) })

        const film = [], watching = o.frames || o.video
        let cdp
        const roll = async () => {
          cdp = await context.newCDPSession(page)
          cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { film.push({ at: metadata.timestamp * 1000, data }); cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}) })
          await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: size.width, maxHeight: size.height })
        }
        if (watching && o.entry) await roll()
        const answer = await page.goto(url.href, { waitUntil: 'load', timeout: 30000 })
        if (answer?.status() >= 400) throw new Error(`${url.href} answers ${answer.status()}`)
        if (o['wait-for']) await page.waitForSelector(o['wait-for'], { timeout: 10000 })
        await page.waitForLoadState('networkidle', { timeout: 2000 }).catch(() => {})
        await page.waitForTimeout(+o.pause)
        if (!(watching && o.entry)) await settle(page)
        if (watching && !o.entry) await roll()
        for (const s of group.steps) try { await act(page, s) } catch (e) { fault('action failed', `${s.raw}: ${e.message.split('\n')[0]}`); break }

        if (watching) {
          await page.waitForTimeout(+o.hold)
          await cdp.send('Page.stopScreencast')
          const base = unique(slug([...title, 'movement'].join('-')))
          if (film.length < 2) entry.habits.push({ type: 'nothing moved', count: 1, places: [{ element: 'page', detail: o.entry ? 'when opening' : 'after the actions' }] })
          if (o.frames && film.length) {
            const first = film[0].at, last = film.at(-1).at, want = Math.min(+o.frames, film.length), pick = new Set()
            for (let i = 0; i < want; i++) { const t = first + (last - first) * i / Math.max(1, want - 1); pick.add(film.reduce((a, b) => Math.abs(b.at - t) < Math.abs(a.at - t) ? b : a)) }
            for (const f of film) if (pick.size < want) pick.add(f) // a short movement: complete with what happened first
            await drawSheet(browser, [...pick].sort((a, b) => a.at - b.at).map((f) => ({ label: `${Math.round(f.at - first)} ms`, src: 'data:image/jpeg;base64,' + f.data })), join(out, `${base}.png`), { cell: size.width > size.height ? 420 : 240 })
            entry.images.push(`${base}.png`)
          }
          if (o.video && film.length > 1) {
            temp ??= mkdtempSync(join(tmpdir(), 'detach-shoot-'))
            const list = film.map((f, i) => { const p = join(temp, `${base}-${i}.jpg`); writeFileSync(p, Buffer.from(f.data, 'base64')); return `file '${p}'\nduration ${(((film[i + 1]?.at ?? f.at + 300) - f.at) / 1000).toFixed(3)}` })
            writeFileSync(join(temp, 'list.txt'), list.join('\n'))
            const r = spawnSync('ffmpeg', ['-v', 'error', '-n', '-f', 'concat', '-safe', '0', '-i', join(temp, 'list.txt'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2,fps=30', '-pix_fmt', 'yuv420p', join(out, `${base}.mp4`)], { encoding: 'utf8' })
            if (r.status === 0) entry.images.push(`${base}.mp4`); else fault('no video', r.error ? 'ffmpeg is missing' : r.stderr.split('\n')[0])
          }
        }

        await settle(page)
        if (size.full) await wakeLazy(page)
        if (!o.thumb) {
          const seen = await page.evaluate(look, { ignore: o.ignore })
          entry.faults.push(...seen.faults); entry.habits.push(...seen.habits); entry.unjudged = seen.unjudged
          for (const { level, type, ...place } of await page.evaluate(closer, { ignore: o.ignore })) {
            const list = level === 'fault' ? entry.faults : entry.habits, f = list.find((x) => x.type === type) ?? list[list.push({ type, count: 0, places: [] }) - 1]
            if (++f.count <= 5) f.places.push(place)
          }
        }
        const stops = o.scroll ? o.scroll.split(',').map((s) => s.trim()) : ['']
        for (const stopAt of stops) {
          if (stopAt) {
            await page.evaluate((p) => scrollTo({ top: p.endsWith('%') ? (document.documentElement.scrollHeight - innerHeight) * parseFloat(p) / 100 : +p, behavior: 'instant' }), stopAt)
            await settle(page)
          }
          const base = unique(slug([...title, stopAt && `at ${stopAt.replace('%', 'pc')}`].filter(Boolean).join('-')))
          const shot = async (suffix = '') => {
            const file = `${base}${suffix}.png`, target = o.element && page.locator(`${o.element} >> visible=true`).first()
            if (target) await target.screenshot({ path: join(out, file), timeout: 5000 }).catch(() => { throw new Error(`Element not found or not visible: ${o.element}`) })
            else await page.screenshot({ path: join(out, file), fullPage: size.full })
            entry.images.push(file); return file
          }
          const plain = await shot()
          done.push({ label: [...title, stopAt].filter(Boolean).join(' · '), file: plain, words: '' })
          if (o['no-text']) {
            const style = await page.addStyleTag({ content: '*,*::before,*::after,*::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important}svg text{fill:transparent!important}' })
            done.at(-1).words = await shot('-no-text'); await style.evaluate((e) => e.remove())
          }
          if (o.mark) {
            const lost = await page.evaluate((marks) => marks.filter(([n, css]) => {
              const e = document.querySelector(css); if (!e) return true
              const r = e.getBoundingClientRect(), frame = document.createElement('div'), tag = document.createElement('b')
              frame.dataset.detachMark = ''
              const place = { top: scrollY + r.y, left: scrollX + r.x, width: r.width, height: r.height }
              for (const k in place) frame.style[k] = place[k] + 'px'
              frame.style.cssText += ';position:absolute;z-index:2147483647;pointer-events:none;outline:3px solid #e5004f;outline-offset:2px'
              tag.textContent = n; tag.style.cssText = 'position:absolute;left:-3px;top:-3px;background:#e5004f;color:#fff;font:700 15px/22px system-ui;min-width:22px;text-align:center'
              frame.append(tag); document.documentElement.append(frame)
            }).map(([, css]) => css), o.mark.split(';').map((m) => m.trim()).filter(Boolean).map((m, i) => { const q = m.match(/^(\d+)\s*=\s*(.+)$/); return q ? [q[1], q[2]] : [String(i + 1), m] }))
            for (const css of lost) fault('mark not found', css)
            await shot('-marked'); await page.evaluate(() => document.querySelectorAll('[data-detach-mark]').forEach((e) => e.remove()))
          }
          if (o.light) entry.images.push(save(`${base}-light.webp`, Buffer.from(await lab.evaluate(async (src) => {
            const i = new Image(); i.src = src; await i.decode()
            const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = Object.assign(document.createElement('canvas'), { width: Math.round(i.width * k), height: Math.round(i.height * k) })
            c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.85).split(',')[1]
          }, dataUrl(join(out, plain))), 'base64')))
          if (o.against && size === sizes[0]) {
            const r = await lab.evaluate(async ([a, b]) => {
              const open = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i }
              const [ref, now] = [await open(a), await open(b)], w = now.width, h = Math.min(now.height, Math.round(ref.height * w / ref.width)), gap = 12
              const sheet = Object.assign(document.createElement('canvas'), { width: w * 2 + gap, height: h * 2 + gap }), g = sheet.getContext('2d', { willReadFrequently: true })
              const put = (i, x, y) => g.drawImage(i, 0, 0, i.width, i === ref ? h * ref.width / w : h, x, y, w, h)
              put(ref, 0, 0); put(now, w + gap, 0); const one = g.getImageData(0, 0, w, h), two = g.getImageData(w + gap, 0, w, h)
              put(ref, 0, h + gap); g.globalAlpha = 0.5; put(now, 0, h + gap); g.globalAlpha = 1
              const zones = Array(9).fill(0), heat = g.createImageData(w, h)
              for (let p = 0; p < w * h; p++) {
                const i = p * 4, d = (Math.abs(one.data[i] - two.data[i]) + Math.abs(one.data[i + 1] - two.data[i + 1]) + Math.abs(one.data[i + 2] - two.data[i + 2])) / 3
                if (d > 16) zones[Math.floor(Math.floor(p / w) / h * 3) * 3 + Math.floor(p % w / w * 3)]++
                heat.data.set([255, 255 - Math.min(255, d * 3), 255 - Math.min(255, d * 3), 255], i)
              }
              g.putImageData(heat, w + gap, h + gap)
              // Rows that are the same, counted from each end: a longer section only pushes down what follows.
              let same = null
              if (ref.width === now.width) {
                const rows = [ref, now].map((i) => { const k = Object.assign(document.createElement('canvas'), { width: w, height: i.height }), x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, w, i.height).data })
                const alike = (y, z) => { for (let x = 0; x < w * 4; x += 4) for (let c = 0; c < 3; c++) if (Math.abs(rows[0][y * w * 4 + x + c] - rows[1][z * w * 4 + x + c]) > 8) return false; return true }
                const least = Math.min(ref.height, now.height); let top = 0, end = 0
                while (top < least && alike(top, top)) top++
                while (end < least - top && alike(ref.height - 1 - end, now.height - 1 - end)) end++
                same = { top, end }
              }
              return { same, png: sheet.toDataURL('image/png').split(',')[1], zones: zones.map((z) => Math.round(z / (w * h / 9) * 100)), gap: Math.round(now.height - ref.height * w / ref.width) }
            }, [dataUrl(o.against), dataUrl(join(out, plain))])
            entry.images.push(save(`${base}-against.png`, Buffer.from(r.png, 'base64')))
            entry.against = { 'different pixels, %, by ninth of the image': [r.zones.slice(0, 3), r.zones.slice(3, 6), r.zones.slice(6)], 'height difference, px': r.gap, ...(r.same && { 'identical from the top, px': r.same.top, 'identical from the bottom, px': r.same.end }) }
            if (zones.length) {
              entry.zones = await lab.evaluate(parts, [dataUrl(o.against), dataUrl(join(out, plain)), zones])
              for (const z of entry.zones) if (z.verdict.startsWith('missing')) fault(`part ${z.verdict}`, z.name)
            }
          }
        }
        for (const e of errors) fault('script error', e)
        for (const m of missing) fault('file not received', m)
        entry.blocked = [...blocked]

        if (o.keyboard) {
          entry.tab = await walk(page)
          for (const s of entry.tab) if (s.stuck) fault('keyboard stuck', s.name); else if (!s.seen) fault('focus out of sight', s.name); else if (!s.marked) fault('focus invisible', s.name)
          const slow = await context.newPage(), line = await context.newCDPSession(slow)
          await slow.addInitScript(() => { window.__jumps = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__jumps.push({ by: e.value, what: e.sources?.[0]?.node?.nodeName?.toLowerCase() ?? '' }) }).observe({ type: 'layout-shift', buffered: true }) })
          await line.send('Network.enable'); await line.send('Network.setCacheDisabled', { cacheDisabled: true })
          await line.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 })
          await slow.goto(url.href, { waitUntil: 'load', timeout: 60000 }); await slow.waitForTimeout(800)
          const jumps = await slow.evaluate(() => window.__jumps)
          entry.jumps = +jumps.reduce((s, j) => s + j.by, 0).toFixed(3)
          if (entry.jumps > 0.1) fault('page jumps while loading', `${entry.jumps}, aim under 0.1; first: ${jumps[0].what}`)
        }
      } finally { await context.close() }
      report.push(entry)
    }
    if ((o.sheet || pages.length > 1) && done.length > 1) {
      await drawSheet(browser, done.map((d) => ({ label: d.label, src: dataUrl(join(out, d.file)) })), join(out, 'sheet.png'), { mixed: true })
      if (o['no-text']) await drawSheet(browser, done.map((d) => ({ label: d.label, src: dataUrl(join(out, d.words)) })), join(out, 'sheet-no-text.png'), { mixed: true })
    }
    save('report.json', JSON.stringify(report, null, 2))
    await quit()

    const faults = report.reduce((s, r) => s + r.faults.length, 0)
    if (o.json) console.log(JSON.stringify({ folder: out, report }, null, 2))
    else {
      console.log(`Images in ${out}`)
      for (const r of report) {
        console.log(`\n${basename(r.page)} ${r.screen}${r.state ? ', ' + r.state : ''}${r.actions ? ', ' + r.actions : ''}: ${r.images.join(', ')}`)
        for (const [sign, list] of [['✗', r.faults], ['·', r.habits]]) for (const f of list) console.log(`  ${sign} ${f.type}${f.count > 1 ? ` (${f.count} places)` : ''}: ${f.places.slice(0, 2).map((p) => `${p.element}${p.detail ? ', ' + p.detail : ''}`).join(' | ')}`)
        if (r.unjudged) console.log(`  · ${r.unjudged} text(s) on a picture or a gradient: judge the contrast by eye`)
        if (r.blocked.length) console.log(`  Requests blocked, the page may be incomplete: ${r.blocked.join(', ')}`)
        if (r.against) console.log(`  Difference map: ${JSON.stringify(r.against)}`)
        for (const z of r.zones ?? []) console.log(`  ${z.name}: ${z.verdict}${z.by ? ` by ${z.by[0]} px across, ${z.by[1]} px down` : ''}${z.likeness === undefined ? '' : `, ${z.likeness} % alike in place`}`)
      }
      console.log(`\n${faults ? '✗ is a fault to correct. ' : 'No fault among the points checked. '}· is a habit to question. Now open the images: only eyes can judge the rest.`)
    }
    process.exitCode = faults ? 1 : 0
  } catch (e) { await quit(); stop(`Could not finish: ${e.message.split('\n')[0]}`) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main()
