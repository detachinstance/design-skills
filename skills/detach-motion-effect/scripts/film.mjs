#!/usr/bin/env node
// Slows down an interaction, saves its images on one sheet and reports measurable faults.
// Exit codes: 0 nothing, 1 to look at, 2 could not run.
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { parseArgs } from 'node:util'
import { audit } from './audit.mjs'

const HELP = `Usage: node film.mjs <address or file.html> [options]
  --click <css>        click this element (repeat for a sequence; only the last action is filmed)
  --press <key>        press a key instead, for example Escape
  --hover <css>        hover over this element instead
  --fill "<css>=text"  type a text in a field
  --audit              find menus, dialogs, tabs, folds and buttons, and try each one:
                       opening, closing, quick clicks, focus, Escape, reduced motion
  --crop <css>         keep only this element on the images of a film
  --rapid <css>        click this element five times quickly and look for restarts
  --scroll <css>       film this section from 0 to 100 %, come back to 50 %, compare
  --timeline <ms>[@<css>]  after the actions, film this long at normal speed (one element only, if given)
  --stutter <ms>       put a number on "it stutters": slow the processor, do the last action with a real
                       pointer or keyboard, count the dropped frames and long tasks for this long, three times
  --cpu 4              how many times slower the processor is, with --stutter
  --json               print the result as JSON
  --size 1280x800      screen size
  --slow 8             how many times slower
  --frames 12          number of images (film and timeline)
  --out film.png       where to save the sheet
  --playwright <folder>
  --test               try the script on its own pages
Without an action, films the opening of the page. Requests other than GET are blocked.
Timers and script loops of the page are slowed too, not the network. A film may use one of
--audit, --rapid, --scroll, --timeline and --stutter. Animations inside a frame (iframe) are not read.
Exit codes: 0 nothing, 1 a problem, 2 could not run.`
const stop = (m) => { console.error(m); process.exit(2) }

function load(folder) {
  if (folder) { try { return createRequire(import.meta.url)(resolve(folder)) } catch { stop(`Playwright not found in ${folder}`) } }
  for (const base of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) { try { return createRequire(base)(n) } catch { /* next */ } }
  stop('Playwright is missing. Install it in the project, or give its folder with --playwright.')
}

// Runs in the page from the start: notes every animation, image after image.
const watch = () => {
  const read = () => document.getAnimations().filter((a) => a.playState === 'running' && !(a.timeline && !(a.timeline instanceof DocumentTimeline))).map((a) => {
    const e = a.effect?.target, t = a.effect?.getComputedTiming(), c = e && typeof e.className === 'string' ? e.className.trim().split(/\s+/)[0] : ''
    const frames = a.effect?.getKeyframes() ?? [], skip = new Set(['offset', 'computedOffset', 'easing', 'composite'])
    const props = [...new Set(frames.flatMap(Object.keys))].filter((p) => !skip.has(p)).filter((p) => frames.length === 1 || new Set(frames.map((f) => f[p])).size > 1)
    const scales = frames.map((f) => {
      const one = f.scale && f.scale !== 'none' ? f.scale.split(' ').map(Number) : [1], s = [one[0], one[1] ?? one[0]]
      for (const m of (f.transform ?? '').matchAll(/(scale[XY]?|scale3d|matrix)\(([^)]*)\)/g)) {
        const v = m[2].split(',').map(parseFloat)
        if (m[1] !== 'scaleY') s[0] *= v[0]
        if (m[1] !== 'scaleX') s[1] *= m[1] === 'matrix' ? v[3] : v[1] ?? v[0]
      }
      return s.map(Math.abs)
    })
    const big = e instanceof HTMLElement && !a.effect.pseudoElement && Math.max(e.offsetWidth, e.offsetHeight) >= 80
    const holds = big && (e.innerText?.trim() || e.matches('img, video, iframe, canvas') || e.querySelector('img, video, iframe, canvas, svg'))
    const uneven = holds ? Math.max(1, ...scales.map(([x, y]) => x > .02 && y > .02 ? Math.max(x / y, y / x) : 1)) : 1
    const least = big && frames.length > 1 && scales.length ? Math.max(...scales[0]) : 1
    const flies = props.some((p) => /translate|offset/.test(p)) || frames.some((f) => /translate|matrix/.test(f.transform ?? ''))
    return { uneven, least: flies ? 1 : least, element: e ? e.tagName.toLowerCase() + (e.id ? '#' + e.id : c ? '.' + c : '') + (a.effect.pseudoElement ?? '') : '?', props, ms: t?.endTime === Infinity ? 'endless' : Math.round(t?.endTime ?? 0) }
  })
  const w = window.__film = { seen: {}, before: new Set(), start: 0, last: 0, waiting: false }
  w.mark = () => { w.before = new Set(read().map((a) => a.element + a.props)); w.seen = {}; w.start = w.last = performance.now(); w.waiting = true }
  for (const type of ['pointerover', 'pointerdown', 'keydown', 'input']) addEventListener(type, () => { if (w.waiting) { w.waiting = false; w.start = w.last = performance.now() } }, true)
  const step = () => {
    for (const a of read()) {
      const key = a.element + a.props
      if (w.before.has(key)) continue
      w.seen[key] = a; if (a.ms !== 'endless') w.last = performance.now()
    }
    if (!w.off) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
// Waits until nothing finite has moved for a while.
const quiet = async (page, ms = 300) => {
  const from = await page.evaluate(() => performance.now())
  await page.waitForFunction(([ms, from]) => performance.now() - Math.max(window.__film.last, from) > ms, [ms, from], { timeout: 5000 }).catch(() => {})
}
const result = (page) => page.evaluate(() => ({ seen: Object.values(window.__film.seen), ms: window.__film.last - window.__film.start }))

// What the numbers of an animation already say, before looking at any image.
const faults = (seen) => seen.flatMap((a) => [
  a.uneven >= 1.35 && ['problem', `stretches its content (one side ${a.uneven.toFixed(1)} times more than the other)`, a.element],
  a.least < .5 && ['problem', 'grows from almost nothing', a.element],
].filter(Boolean))

// Slows the clock that the page's scripts read. window.__pace(n) changes the speed from now on.
const clock = (first) => {
  const real = performance.now.bind(performance), wall = Date.now, later = setTimeout, every = setInterval, frame = requestAnimationFrame
  let pace = first, r0 = 0, v0 = 0
  const seen = (r) => v0 + (r - r0) / pace, day = wall() - real()
  window.__pace = (n) => { const r = real(); v0 = seen(r); r0 = r; pace = n }
  performance.now = () => seen(real()); Date.now = () => Math.round(day + seen(real()))
  window.setTimeout = (f, ms = 0, ...a) => later(f, ms * pace, ...a); window.setInterval = (f, ms = 0, ...a) => every(f, ms * pace, ...a)
  window.requestAnimationFrame = (f) => frame((t) => f(seen(t)))
}

const LAYOUT = /^(width|height|(min|max)(Width|Height)|top|left|right|bottom|inset|margin|padding|border.*Width|fontSize|lineHeight|letterSpacing|gap|rowGap|columnGap|gridTemplate|flexBasis|blockSize|inlineSize)/
const MOVES = /^(transform|translate|scale|rotate|offset|top|left|right|bottom|inset|width|height|margin)/

async function sheet(browser, shots, out) {
  const cols = 4, w = 380, page = await browser.newPage({ viewport: { width: cols * (w + 10) + 10, height: 600 } })
  try {
    await page.setContent(`<body style="margin:10px;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:10px;background:#777;font:14px sans-serif;color:#fff">${shots.map(([name, s]) => `<div>${name}<img style="width:100%;display:block" src="data:image/png;base64,${s.toString('base64')}"></div>`).join('')}</body>`)
    await page.screenshot({ path: out, fullPage: true })
  } finally { await page.close() }
}

const visitor = (browser, url, [width, height]) => ({
  open: async (reduced) => {
    const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference' })
    await ctx.route('**/*', (r) => /^(GET|HEAD|OPTIONS)$/.test(r.request().method()) ? r.fallback() : r.abort())
    const page = await ctx.newPage()
    page.setDefaultTimeout(8000)
    return { ctx, page }
  },
  go: async (page) => {
    const r = await page.goto(url, { waitUntil: 'load', timeout: 20000 })
    if (r && r.status() >= 400) throw new Error(`the page answers ${r.status()}`)
  },
})
const act = (page, [kind, value]) => {
  if (kind === 'press') return page.keyboard.press(value)
  if (kind === 'fill') { const i = value.lastIndexOf('='); return page.locator(value.slice(0, i)).first().fill(value.slice(i + 1)) }
  return page.locator(value).first()[kind]()
}
// Opens the page, waits until it is calm, performs the actions.
const arrive = async (v, page, actions, before) => {
  await page.addInitScript(watch); if (before) await page.addInitScript(before)
  await v.go(page); await quiet(page)
  for (const a of actions) { await page.evaluate(() => window.__film.mark()); await act(page, a); await quiet(page) }
}

// Share of the pixels that differ between two images, calculated in the browser.
async function difference(browser, a, b) {
  const page = await browser.newPage()
  try {
    return await page.evaluate(async (two) => {
      const [x, y] = await Promise.all(two.map(async (s) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + s; await img.decode()
        const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d')
        c.drawImage(img, 0, 0); return c.getImageData(0, 0, img.width, img.height).data
      }))
      if (x.length !== y.length) return 1
      let n = 0; for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 45) n++
      return n / (x.length / 4)
    }, [a, b].map((s) => s.toString('base64')))
  } finally { await page.close() }
}

/** At normal speed, in real time: strips, carousels, anything a timer drives. */
export async function timeline(browser, url, { actions = [], size = [1280, 800], ms, focus, frames = 12, out }) {
  const v = visitor(browser, url, size), { ctx, page } = await v.open(false), shots = [], remarks = []
  try {
    if (actions.length) await arrive(v, page, actions.slice(0, -1)); else await v.go(page)
    let clip
    if (focus) { await page.locator(focus).first().scrollIntoViewIfNeeded(); clip = await page.locator(focus).first().boundingBox(); if (!clip) throw new Error(`nothing visible at ${focus}`) }
    if (actions.length) { await act(page, actions.at(-1)) }
    const t0 = Date.now()
    for (let i = 0; i < frames; i++) {
      await page.waitForTimeout(Math.max(0, t0 + ms * i / (frames - 1) - Date.now()))
      const at = Date.now() - t0; shots.push([`${at} ms`, await page.screenshot({ clip })])
      if (at > ms) break
    }
  } finally { await ctx.close() }
  if (shots.every(([, s]) => s.equals(shots[0][1]))) remarks.push({ level: 'note', type: 'no image changes', where: focus ?? 'the page' })
  if (out) await sheet(browser, shots, out)
  return { remarks }
}

/** Advances a section by its scroll position, comes back to the middle, then arrives there directly. */
export async function scrolled(browser, url, { size = [1280, 800], css, frames = 11, out }) {
  const v = visitor(browser, url, size), shots = [], remarks = []
  const range = (page) => page.evaluate((css) => {
    const e = document.querySelector(css); if (!e) return null
    const r = e.getBoundingClientRect(), top = r.top + scrollY, end = document.documentElement.scrollHeight - innerHeight
    const [a, b] = r.height > innerHeight * 1.2 ? [top, top + r.height - innerHeight] : [top - innerHeight, top + r.height]
    return [Math.max(0, a), Math.min(end, b)]
  }, css)
  // Small steps, as a wheel gives. Endless loops are frozen: they would make every comparison false.
  const move = async (page, to, steps = 6) => {
    await page.evaluate(async ([to, steps]) => {
      const from = scrollY; for (let i = 1; i <= steps; i++) { scrollTo({ top: from + (to - from) * i / steps, behavior: 'instant' }); await new Promise(requestAnimationFrame) }
      for (const a of document.getAnimations()) if (a.effect?.getComputedTiming().endTime === Infinity && a.timeline instanceof DocumentTimeline) { a.pause(); a.currentTime = 0 }
    }, [to, steps])
    await quiet(page, 350)
    // A scroll smoothed by a script is not an animation: wait until two images are the same.
    for (let i = 0, last; i < 8; i++) { const now = await page.screenshot(); if (last?.equals(now)) break; last = now; await page.waitForTimeout(100) }
  }
  let { ctx, page } = await v.open(false), middle, back
  try {
    await arrive(v, page, [])
    const ends = await range(page); if (!ends) throw new Error(`no element for ${css}`)
    if (ends[1] - ends[0] < 40) throw new Error(`${css} does not scroll`)
    const spot = (p) => ends[0] + (ends[1] - ends[0]) * p
    for (let i = 0; i < frames; i++) { const p = i / (frames - 1); await move(page, spot(p)); const s = await page.screenshot(); shots.push([`${Math.round(p * 100)} %`, s]) }
    await move(page, spot(.5)); middle = await page.screenshot()
    await move(page, spot(1), 12); await move(page, spot(.5), 12); back = await page.screenshot(); shots.push(['back at 50 %', back])
    await ctx.close(); ({ ctx, page } = await v.open(false))
    await arrive(v, page, []); await move(page, spot(.5), 1); const direct = await page.screenshot(); shots.push(['arrived directly at 50 %', direct])
    const forth = frames % 2 ? shots[(frames - 1) / 2][1] : middle
    if (await difference(browser, forth, back) > .01) remarks.push({ level: 'problem', type: 'is not the same picture at 50 % after scrolling back', where: css })
    else if (await difference(browser, back, direct) > .01) remarks.push({ level: 'problem', type: 'is not the same picture when arriving directly at 50 %', where: css })
  } finally { await ctx.close() }
  let same = 0; for (let i = 1; i < frames; i++) if (shots[i][1].equals(shots[i - 1][1])) same++
  if (same === frames - 1) remarks.push({ level: 'note', type: 'does not change with the scroll', where: css })
  if (out) await sheet(browser, shots, out)
  return { remarks }
}

/** Five clicks, 70 ms apart: does a movement restart from its beginning? */
export async function rapid(browser, url, { actions = [], size = [1280, 800], css, out }) {
  const v = visitor(browser, url, size), { ctx, page } = await v.open(false), remarks = [], shots = []
  try {
    await arrive(v, page, actions)
    await page.evaluate(() => {
      const last = new Map(), jumps = window.__jumps = new Map()
      const face = (e) => { const r = e.getBoundingClientRect(); let o = 1; for (let n = e; n; n = n.parentElement) o *= getComputedStyle(n).opacity; return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height, o * 60] }
      const step = () => {
        for (const a of document.getAnimations()) {
          const e = a.effect?.target; if (!e || a.effect.pseudoElement || a.playState !== 'running') continue
          const now = face(e), was = last.get(e)
          if (was && was.by !== a && !was.known.has(a)) { // another animation has taken over: from the same picture?
            const far = Math.max(...now.map((n, i) => Math.abs(n - was.face[i]))); was.known.add(a)
            if (!(a instanceof CSSTransition) && far > 6 && performance.now() - was.t < 60) jumps.set(e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : ''), Math.round(far))
          }
          last.set(e, { face: now, by: a, t: performance.now(), known: was?.known ?? new Set([a]) })
        }
        requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    const box = await page.locator(css).first().boundingBox(); if (!box) throw new Error(`nothing visible at ${css}`)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    for (let i = 0; i < 5; i++) { await page.mouse.down(); await page.waitForTimeout(20); await page.mouse.up(); await page.waitForTimeout(50) }
    shots.push(['after 5 clicks', await page.screenshot()]); await quiet(page); shots.push(['at rest', await page.screenshot()])
    for (const [e] of await page.evaluate(() => [...window.__jumps])) remarks.push({ level: 'problem', type: 'starts again from the beginning on quick clicks: use a transition, or start from what is seen', where: e })
  } finally { await ctx.close() }
  if (out) await sheet(browser, shots, out)
  return { remarks }
}

// Runs in the page: counts the images it had time to prepare, and the tasks that held it for more than 50 ms.
const count = ([ms, now]) => {
  const frames = [], tasks = [], c = window.__count = { start: now ? performance.now() : null }
  const read = (list) => { for (const t of list) tasks.push({ from: t.startTime, ms: t.duration }) }
  const watcher = new PerformanceObserver((l) => read(l.getEntries())); watcher.observe({ entryTypes: ['longtask'] })
  for (const type of ['pointerover', 'pointerdown', 'keydown']) addEventListener(type, () => { if (type === c.type) c.start ??= performance.now() }, true)
  c.done = new Promise((end) => {
    const step = (t) => {
      if (c.start !== null) frames.push(t)
      if (c.start === null || t < c.start + ms) return requestAnimationFrame(step)
      setTimeout(() => { read(watcher.takeRecords()); watcher.disconnect(); end({ start: c.start, frames, tasks }) }, 100)
    }
    requestAnimationFrame(step)
  })
}

/** "It stutters", as a number: the median of several runs on a slowed processor. */
export async function stutter(browser, url, { actions = [], size = [1280, 800], ms, cpu = 4, runs = 3 }) {
  const v = visitor(browser, url, size), all = [], last = actions.at(-1)
  for (let i = 0; i < runs; i++) { // one after the other: together they would slow each other down
    const { ctx, page } = await v.open(false)
    try {
      const cdp = await ctx.newCDPSession(page), slow = (rate) => cdp.send('Emulation.setCPUThrottlingRate', { rate })
      if (last) {
        await arrive(v, page, actions.slice(0, -1))
        await page.evaluate(() => { window.__film.off = true }) // the watcher itself costs time
        if (last[0] === 'fill') await page.locator(last[1].slice(0, last[1].lastIndexOf('='))).first().focus()
        await page.evaluate(count, [ms, false])
        await page.evaluate((type) => { window.__count.type = type }, { hover: 'pointerover', click: 'pointerdown' }[last[0]] ?? 'keydown')
        await slow(cpu)
        if (last[0] === 'fill') await page.keyboard.type(last[1].slice(last[1].lastIndexOf('=') + 1)); else await act(page, last)
      } else { await page.addInitScript(count, [ms, true]); await slow(cpu); await v.go(page) }
      let timer
      const got = await Promise.race([page.evaluate(() => window.__count.done), new Promise((_, no) => { timer = setTimeout(() => no(new Error('the action never reached the page')), ms + 8000) })]).finally(() => clearTimeout(timer))
      all.push(got)
    } finally { await ctx.close() }
  }
  const gaps = (r) => r.frames.map((t, i) => t - (i ? r.frames[i - 1] : Math.min(r.start, t)))
  const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]
  const every = await pace(browser), due = Math.round(ms / every)
  const each = all.map((r) => {
    const inside = r.tasks.filter((t) => t.from + t.ms > r.start && t.from < r.start + ms)
    return { dropped: Math.max(0, due - new Set(r.frames.filter((t) => t > r.start && t <= r.start + ms)).size), longest: Math.round(Math.max(...gaps(r))), tasks: inside.length, busy: Math.round(inside.reduce((n, t) => n + t.ms, 0)) }
  })
  const m = Object.fromEntries(Object.keys(each[0]).map((k) => [k, median(each.map((e) => e[k]))]))
  return { stutter: { ...m, due, ms, cpu, runs: each }, remarks: m.dropped > due / 10 ? [{ level: 'problem', type: `drops ${m.dropped} images out of ${due}`, where: last ? last.join(' ') : 'the opening of the page' }] : [], films: [] }
}
// Time between two images of an empty page, at normal speed.
async function pace(browser) {
  const page = await browser.newPage()
  try { return await page.evaluate(() => new Promise((end) => { const t = []; const step = (n) => { t.push(n); if (t.length < 31) requestAnimationFrame(step); else end(t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b)[15]) }; requestAnimationFrame(step) })) } finally { await page.close() }
}

/** Tries every control of the page. */
export const audited = (browser, url, { size = [1280, 800], out, limit } = {}) => {
  const v = visitor(browser, url, size)
  return audit({ open: v.open, load: async (p) => { await p.addInitScript(watch); await v.go(p); await quiet(p) }, quiet, result, faults, MOVES, sheet: (shots, f) => sheet(browser, shots, f) }, { out, limit })
}

export async function film(browser, url, { actions = [], size = [1280, 800], slow = 8, frames = 12, out, crop } = {}) {
  const remarks = new Map()
  const remark = (level, type, where) => remarks.set(type + where, { level, type, where })
  const { open, go } = visitor(browser, url, size)
  const prepare = async (page) => {
    await page.addInitScript(watch)
    if (!actions.length) return
    await go(page); await quiet(page)
    for (const a of actions.slice(0, -1)) { await page.evaluate(() => window.__film.mark()); await act(page, a); await quiet(page) }
    await page.evaluate(() => window.__film.mark())
  }
  const last = (page) => actions.length ? act(page, actions.at(-1)) : go(page)

  // 1. At normal speed: what moves, and for how long.
  let { ctx, page } = await open(false)
  await prepare(page); await last(page); await quiet(page)
  const { seen, ms } = await result(page)
  await ctx.close()

  // 2. Film at reduced speed: the browser's animations and the page's own clock.
  ;({ ctx, page } = await open(false))
  await page.addInitScript(clock, actions.length ? 1 : slow)
  await prepare(page)
  if (actions.length) await page.evaluate((n) => window.__pace(n), slow)
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Animation.enable')
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / slow })
  const shots = []
  let clip
  const shoot = async () => { // measured once, with a margin: the element moves inside its frame
    if (crop && !clip) { const b = await page.locator(crop).first().boundingBox().catch(() => null); if (b) { const x = Math.max(0, b.x - 24), y = Math.max(0, b.y - 24); clip = { x, y, width: Math.min(size[0], b.x + b.width + 24) - x, height: Math.min(size[1], b.y + b.height + 24) - y } } if (!(clip?.width > 0 && clip.height > 0)) throw new Error(`nothing visible at ${crop}`) }
    shots.push(await page.screenshot({ clip }))
  }
  if (actions.length) await shoot()
  const start = Date.now(), total = Math.min(Math.max(ms, 200) * slow, 20000)
  await last(page)
  for (let i = 1; i <= frames; i++) {
    const wait = start + total * i / frames - Date.now()
    if (wait > 0) await page.waitForTimeout(wait)
    await shoot()
  }
  await ctx.close()

  for (const f of faults(seen)) remark(...f)
  for (const a of seen) {
    const heavy = a.props.filter((p) => LAYOUT.test(p))
    if (heavy.length) remark('note', `recalculates the page (${heavy.join(', ')})`, a.element)
    if (a.ms === 'endless') remark('note', 'loops without end: stop it off screen and offer a way to pause', a.element)
    else if (a.ms > 1000) remark('note', `lasts ${a.ms} ms`, a.element)
  }

  // 3. Same thing with reduced motion.
  ;({ ctx, page } = await open(true))
  await prepare(page); await last(page); await quiet(page)
  for (const a of (await result(page)).seen) if ((a.ms === 'endless' || a.ms > 20) && a.props.some((p) => MOVES.test(p))) remark('problem', 'still moves with reduced motion', a.element)
  await ctx.close()

  // 4. The sheet.
  if (out) await sheet(browser, shots.map((s, i) => [actions.length && !i ? 'before' : Math.round(total / slow * (i + (actions.length ? 0 : 1)) / frames) + ' ms', s]), out)
  return { remarks: [...remarks.values()], animations: seen, ms }
}

async function test(browser) {
  const dir = mkdtempSync(join(tmpdir(), 'detach-film-'))
  const page = (css, body = '<button id="b" onclick="x.classList.toggle(\'on\')">Go</button><div id="x">Box</div>') => `<!doctype html><meta charset="utf-8"><style>#x{width:100px;height:50px;background:#9c6}${css}</style>${body}`
  const calm = '@media (prefers-reduced-motion:reduce){#x{transition:opacity .15s}}'
  const cases = [
    ['good transition', page('#x{transition:translate .2s}#x.on{translate:50px}' + calm), ''],
    ['recalculates the page', page('#x{transition:width .2s}#x.on{width:300px}' + calm), 'recalculates the page (width)'],
    ['ignores reduced motion', page('#x{transition:translate .2s}#x.on{translate:50px}'), 'still moves with reduced motion'],
    ['a fade is allowed', page('#x{transition:opacity .2s}#x.on{opacity:0}'), ''],
    ['endless loop', page('@media (prefers-reduced-motion:no-preference){#x.on{animation:r 1s infinite}}@keyframes r{to{rotate:1turn}}'), 'loops without end: stop it off screen and offer a way to pause'],
    ['no animation', page(''), ''],
    ['starts after a delay', page('#x{transition:translate .2s}#x.on{translate:50px}', '<button id="b" onclick="setTimeout(()=>x.classList.add(\'on\'),150)">Go</button><div id="x">Box</div>'), 'still moves with reduced motion'],
    ['second of two steps', page('', '<button id="b" onclick="x.animate({opacity:0},150).finished.then(()=>x.animate({width:[\'100px\',\'0px\']},150))">Go</button><div id="x">Box</div>'), 'recalculates the page (width),still moves with reduced motion'],
    ['stretches its content', page('#x{transition:scale .2s}#x.on{scale:2 1}' + calm), 'stretches its content (one side 2.0 times more than the other)'],
    ['grows from nothing', page('#x.on{animation:g .2s}@keyframes g{from{scale:0}}@media (prefers-reduced-motion:reduce){#x.on{animation:none}}'), 'grows from almost nothing'],
  ]
  let bad = 0
  await Promise.all(cases.map(async ([name, html, expected], i) => {
    const f = join(dir, `${i}.html`); writeFileSync(f, html)
    const r = await film(browser, pathToFileURL(f).href, { actions: [['click', '#b']], slow: 3, frames: 3, size: [400, 300], out: i ? undefined : join(dir, 'film.png') })
    const got = r.remarks.map((x) => x.type).join(), ok = got === expected && (i || existsSync(join(dir, 'film.png')))
    if (!ok) bad++; console.log(ok ? 'OK  ' : 'FAIL', name, ok ? '' : got)
  }))
  const check = (name, got, expected) => { const ok = got === expected; if (!ok) bad++; console.log(ok ? 'OK  ' : 'FAIL', name, ok ? '' : `\n       got ${got}\n  expected ${expected}`) }
  const write = (name, html) => { const f = join(dir, name + '.html'); writeFileSync(f, html); return pathToFileURL(f).href }
  const small = { size: [500, 400] }

  // The page's timers are slowed with the animations: at one third of the film, a 100 ms timer has not ended a 300 ms wait.
  {
    const v = visitor(browser, write('clock', '<!doctype html><p>'), small.size), { ctx, page: p } = await v.open(false)
    await p.addInitScript(clock, 5); await v.go(p)
    const real = Date.now(), shown = await p.evaluate(() => new Promise((end) => { const t = performance.now(); setTimeout(() => end(performance.now() - t), 100) }))
    check('timers are slowed', `${Date.now() - real > 400} ${Math.abs(shown - 100) < 25}`, 'true true'); await ctx.close()
  }

  const calmDialog = '@media (prefers-reduced-motion:reduce){dialog,#p{transition:opacity .1s;translate:none!important}}'
  const nice = `<!doctype html><meta charset="utf-8"><style>button:active{scale:.95}body{height:300px}dialog,dialog::backdrop{opacity:0;transition:opacity .12s,translate .12s,overlay .12s allow-discrete,display .12s allow-discrete}dialog{translate:0 10px}dialog:not([open]){pointer-events:none}dialog[open],dialog[open]::backdrop{opacity:1;translate:0 0;transition-duration:.2s}@starting-style{dialog[open],dialog[open]::backdrop{opacity:0}dialog[open]{translate:0 10px}}${calmDialog}</style><button id="o" aria-haspopup="dialog" onclick="d.showModal()">Open</button><dialog id="d"><button onclick="d.close()">Close it</button></dialog>`
  const poor = `<!doctype html><meta charset="utf-8"><style>#p{position:fixed;inset:100px 50px 50px;background:#cde;opacity:0;translate:0 20px;transition:opacity .2s,translate .2s;pointer-events:none}#p.on{opacity:1;translate:0;pointer-events:auto}</style><button id="o" aria-expanded="false" aria-controls="p" onclick="p.classList.toggle('on')">Menu</button><div id="p" role="dialog"><a href="#x">Link</a></div>`
  const timer = `<!doctype html><meta charset="utf-8"><style>button:active{opacity:.5}#p{position:fixed;inset:100px 50px 50px;background:#cde;opacity:0;transition:opacity .3s}#p.on{opacity:1}@media (prefers-reduced-motion:reduce){#p{color:red}}</style><button id="o" aria-haspopup="menu" aria-controls="p" onclick="toggle()">Menu</button><div id="p" role="menu" hidden>Items</div><script>let open=false;function toggle(){open=!open;if(open){p.hidden=false;p.offsetWidth;p.classList.add('on')}else{p.classList.remove('on');setTimeout(()=>{p.hidden=true},300)}}addEventListener('keydown',e=>{if(e.key==='Escape'&&open)toggle()})</script>`
  const flash = `<!doctype html><meta charset="utf-8"><style>p{height:300px;margin:0}.in{animation:f 1s}@keyframes f{from{opacity:0}}@media (prefers-reduced-motion:reduce){.in{animation:none}}</style><p>One<p>Two<p id="late">Three<p>Four<script>new IntersectionObserver(([e],o)=>{if(e.isIntersecting){late.className='in';o.disconnect()}}).observe(late)</script>`
  const tried = async (name, html) => (await audited(browser, write(name, html), small)).remarks.filter((x) => x.level === 'problem' || /timer|press/.test(x.type)).map((x) => x.type).sort().join('; ')
  const story = (script) => `<!doctype html><meta charset="utf-8"><style>body{margin:0}#s{height:1600px}#g{position:sticky;top:0;height:400px;overflow:clip}#b{width:200px;height:200px;background:#36c}</style><div id="s"><div id="g"><div id="b"></div></div></div><script>const P=()=>Math.min(1,scrollY/1200);${script}</script>`
  const film50 = async (name, script) => (await scrolled(browser, write(name, story(script)), { ...small, css: '#s', frames: 5 })).remarks.map((x) => x.type).join()
  const quick = async (name, html) => String((await rapid(browser, write(name, html), { ...small, css: '#b' })).remarks.length)
  const lost = '<!doctype html><button id="b">Go</button><script>addEventListener("pointerdown",e=>e.stopImmediatePropagation(),true)</script>'
  const [a, b, c, d, r1, r2, l] = await Promise.all([tried('nice', nice), tried('poor', poor), tried('timer', timer), tried('flash', flash),
    quick('r1', page('#x{transition:translate .3s}#x.on{translate:200px}')), quick('r2', page('', '<button id="b" onclick="x.getAnimations().forEach(a=>a.cancel());x.animate({translate:[\'0 0\',\'200px 0\']},400)">Go</button><div id="x">Box</div>')),
    stutter(browser, write('lost', lost), { ...small, actions: [['click', '#b']], ms: 100, runs: 1 }).then(() => 'measured', (e) => e.message)])
  check('audit: a good dialog passes', a, '')
  check('audit: a poor panel', b, ['is closed but can be reached with Tab', 'shows nothing when pressed', 'still moves with reduced motion', 'the focus stays outside when it opens'].sort().join('; '))
  check('audit: an exit cut by a timer', c, 'a timer hides it before its exit has ended: on a slow device it vanishes; opened again during its exit, it ends closed')
  check('audit: text that goes out on arrival', d, 'was visible, disappears and returns when scrolling reaches it')
  check('rapid: a transition turns around', r1, '0')
  check('rapid: keyframes restart', r2, '1')
  check('stutter: an action that is not seen is said', l, 'the action never reached the page')
  const [s1, s2, s3] = await Promise.all([film50('s1', "addEventListener('scroll',()=>{b.style.translate=P()*200+'px'})"), film50('s2', "let m=0;addEventListener('scroll',()=>{m=Math.max(m,P());b.style.translate=m*200+'px'})"), film50('s3', '')])
  check('scroll: reversible', s1, '')
  check('scroll: does not turn back', s2, 'is not the same picture at 50 % after scrolling back')
  check('scroll: nothing moves', s3, 'does not change with the scroll')

  const line = await timeline(browser, write('t', page('', '<button id="b">Go</button><div id="x">Box</div><script>setInterval(()=>{x.style.marginLeft=Date.now()%200+"px"},50)</script>')), { ...small, ms: 500, focus: 'body', frames: 4, out: join(dir, 't.png') })
  // The sheet has three rows here: a shorter image gives a shorter sheet.
  const cropped = (name, crop) => film(browser, write(name, page('')), { ...small, actions: [['click', '#b']], slow: 1, frames: 11, crop, out: join(dir, `${name}.png`) }).then(() => readFileSync(join(dir, `${name}.png`)).readUInt32BE(20))
  const [seen, whole, part] = await Promise.all([audited(browser, write('plain', page('', '<button id="b">Save</button><input type="range" aria-label="Cut"><div id="x">Box</div>')), small), cropped('whole'), cropped('crop', '#x')])
  check('audit: names what it did not try', `${seen.tried.length} ${seen.untried.join()}`, '0 button "Save",slider "Cut"')
  check('one element only', String(part < whole), 'true')
  check('timeline', `${line.remarks.length} ${existsSync(join(dir, 't.png'))}`, '0 true')

  // Alone, at the end: other pages at work would drop images too. "blocked" waits a fixed time, "loaded" does a fixed amount of work.
  const busy = (work) => `<!doctype html><button id="b">Go</button><input id="i"><div id="x">Box</div><script>const go=()=>{const t0=performance.now();const f=()=>{const t=performance.now();let n=0;${work};x.style.translate=(t-t0)/10+(n?0:1)+'px';if(t-t0<500)requestAnimationFrame(f)};requestAnimationFrame(f)};b.onclick=go;i.onkeydown=go</script>`
  const blocked = busy('while(performance.now()-t<40)n++'), loaded = busy('for(let k=0;k<2e7;k++)n+=Math.sqrt(k)')
  const shake = async (name, html, more) => (await stutter(browser, write(name, html), { ...small, actions: [['click', '#b']], ms: 500, runs: 1, ...more }))
  const light = await shake('light', busy(''), { runs: 3 }), heavy = await shake('blocked', blocked), typed = await shake('typed', blocked, { actions: [['fill', '#i=a']] })
  const usual = await shake('usual', loaded, { cpu: 1 }), slowed = await shake('slowed', loaded, { cpu: 4 })
  check('stutter: a light movement passes, three runs', `${light.remarks.length} ${light.stutter.runs.length}`, '0 3')
  check('stutter: a heavy one is counted', `${heavy.remarks.length} ${heavy.stutter.dropped > light.stutter.dropped + 8}`, '1 true')
  check('stutter: real keys start it too', String(typed.remarks.length), '1')
  check('stutter: the slower processor drops more', String(slowed.stutter.dropped > usual.stutter.dropped + 5), 'true')
  rmSync(dir, { recursive: true, force: true })
  console.log(bad ? `\n${bad} failed` : '\nAll good'); return bad ? 1 : 0
}

if (process.argv[1]?.endsWith('film.mjs')) {
  let o, target, actions = []
  try {
    const r = parseArgs({ allowPositionals: true, tokens: true, options: { audit: { type: 'boolean' }, rapid: { type: 'string' }, crop: { type: 'string' }, scroll: { type: 'string' }, timeline: { type: 'string' }, stutter: { type: 'string' }, cpu: { type: 'string', default: '4' }, json: { type: 'boolean' }, click: { type: 'string', multiple: true }, fill: { type: 'string', multiple: true }, press: { type: 'string', multiple: true }, hover: { type: 'string', multiple: true }, size: { type: 'string', default: '1280x800' }, slow: { type: 'string', default: '8' }, frames: { type: 'string', default: '12' }, out: { type: 'string', default: 'film.png' }, playwright: { type: 'string' }, test: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
    o = r.values; target = r.positionals[0]
    actions = r.tokens.filter((t) => t.kind === 'option' && /^(click|press|hover|fill)$/.test(t.name)).map((t) => [t.name, t.value])
  } catch (e) { stop(e.message + '\n\n' + HELP) }
  for (const [k, v] of actions) if (k === 'fill' && v.lastIndexOf('=') < 1) stop('Write --fill "#field=text".')
  if (o.help) { console.log(HELP); process.exit(0) }
  if (!target && !o.test) stop(HELP)
  const size = o.size.match(/^(\d{2,4})x(\d{2,4})$/)?.slice(1).map(Number) ?? stop(`Cannot read this size: ${o.size}`)
  if (!/^\d{1,2}$/.test(o.slow) || +o.slow < 1 || !/^\d{1,2}$/.test(o.frames) || +o.frames < 2) stop('Give --slow from 1 to 99 and --frames from 2 to 99.')
  if (['audit', 'rapid', 'scroll', 'timeline', 'stutter'].filter((m) => o[m]).length > 1) stop('Use one of --audit, --rapid, --scroll, --timeline and --stutter at a time.')
  if (o.crop && ['audit', 'rapid', 'scroll', 'timeline', 'stutter'].some((m) => o[m])) stop('--crop goes with a film of one action. For --timeline, write "1500@.card".')
  if ((o.audit || o.scroll) && actions.length) stop('--audit and --scroll start from the page as it opens: use them without --click, --press, --hover or --fill.')
  const [, span, focus] = o.timeline?.match(/^(\d{2,5})(?:@(.+))?$/) ?? []
  if (o.timeline && !(+span <= 20000)) stop('Write --timeline 1500 or --timeline "1500@.card", 20000 ms at most.')
  if (o.stutter !== undefined && !(/^\d{2,5}$/.test(o.stutter) && +o.stutter >= 100 && +o.stutter <= 20000)) stop('Write --stutter 600: the time to measure after the action, from 100 to 20000 ms.')
  if (!/^\d{1,2}$/.test(o.cpu) || +o.cpu < 1 || +o.cpu > 20) stop('Give --cpu from 1 to 20.')
  const pw = load(o.playwright), { chromium } = pw.default ?? pw
  let browser
  try {
    browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }))
    if (o.test) process.exitCode = await test(browser)
    else {
      const url = /^(https?|file):/.test(target) ? target : existsSync(target) ? pathToFileURL(resolve(target)).href : null
      if (!url) throw new Error(`page not found: ${target}`)
      mkdirSync(dirname(resolve(o.out)), { recursive: true })
      const common = { actions, size, out: o.out }
      const r = o.audit ? await audited(browser, url, common)
        : o.scroll ? await scrolled(browser, url, { ...common, css: o.scroll })
        : o.rapid ? await rapid(browser, url, { ...common, css: o.rapid })
        : o.stutter ? await stutter(browser, url, { ...common, ms: +o.stutter, cpu: +o.cpu })
        : o.timeline ? await timeline(browser, url, { ...common, ms: +span, focus, frames: +o.frames })
        : await film(browser, url, { ...common, slow: +o.slow, frames: +o.frames, crop: o.crop })
      if (o.json) console.log(JSON.stringify(r, null, 2))
      else {
        for (const a of r.animations ?? []) console.log(`${a.element}: ${a.props.join(', ') || 'no visible change'}, ${a.ms === 'endless' ? 'endless' : a.ms + ' ms'}`)
        if (r.animations && !r.animations.length) console.log('No CSS or Web animation seen. Look for movement drawn by a script on the sheet.')
        if (r.stutter) {
          const t = r.stutter
          console.log(`Processor ${t.cpu} times slower, ${t.ms} ms after the action, median of ${t.runs.length} runs:
  dropped images   ${t.dropped} out of ${t.due}   (runs: ${t.runs.map((x) => x.dropped).join(', ')})
  longest wait     ${t.longest} ms between two images
  long tasks       ${t.tasks}, ${t.busy} ms in all   (a task of more than 50 ms)
Run the same command after the repair. This slows the page's own work only. It does not imitate a weak graphics chip:
large blurs, shadows and layers can pass here and stutter on a phone.\n`)
        }
        if (r.tried) console.log(r.tried.length ? `Tried: ${r.tried.join(', ')}` : 'Found nothing that opens. Give the action yourself with --click.')
        if (r.untried?.length) console.log(`Not tried: ${r.untried.join(', ')}`)
        for (const x of r.remarks) console.log(`${x.level === 'problem' ? '✗' : '·'} ${x.where}: ${x.type}`)
        if (!r.remarks.length) console.log(r.tried?.length === 0 ? 'No fault seen in what could be read, but no control was opened.' : 'Nothing to report.')
        const files = r.films ?? [o.out]
        if (files.length) console.log(`\nLook at ${files.join(', ')}, then try it by hand at normal speed.`)
      }
      process.exitCode = r.remarks.some((x) => x.level === 'problem') ? 1 : 0
    }
  } catch (e) { console.error(`Could not film: ${e.message.split('\n')[0]}`); process.exitCode = 2 } finally { await browser?.close() }
}
