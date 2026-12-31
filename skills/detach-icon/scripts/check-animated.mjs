#!/usr/bin/env node
// Compares an animated SVG with its still original, films it and looks for measurable faults.
// Exit codes: 0 nothing, 1 to correct, 2 could not run.
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const HELP = `Usage: node check-animated.mjs <animated.svg> <original.svg> [options]
  --sizes 32,64,180,512  sizes compared at rest, in px
  --allow 1              percentage of differing pixels accepted at rest
  --frames 24            number of images on the sheet
  --crop "x y w h"       film only this part, in viewBox units, enlarged
  --background "#fff"    ground of the sheet
  --out film.png         where to save the sheet (none is saved without this)
  --json                 print the result as JSON
  --playwright <folder>
  --test                 try the script on its own drawings, good and bad
Reads CSS animations, CSS transitions and element.animate(). SMIL (<animate>) and script loops
are refused rather than half checked. The drawing is opened without network access.
Exit codes: 0 nothing, 1 a fault to correct, 2 could not run.`

class Stop extends Error {}
const stop = (m) => { throw new Stop(m) }
function load(folder) {
  if (folder) { try { return createRequire(import.meta.url)(resolve(folder)) } catch { stop(`Playwright not found in ${folder}`) } }
  for (const base of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) { try { return createRequire(base)(n) } catch { /* next */ } }
  stop('Playwright is missing. Install it in the project, or give its folder with --playwright.')
}
const GREY = '#808080', FILM = 180                                    // grey: light and dark shapes both show
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// Runs in the page. Pixels are compared in the browser: no image library is needed.
function tools() {
  const svg = () => document.querySelector('#host svg'), shots = []
  window.K = {
    running: () => (svg()?.getAnimations({ subtree: true }) ?? []).filter((a) => a.playState === 'running'),
    timing() { const l = this.running().map((a) => { const t = a.effect.getComputedTiming(), one = t.delay + t.duration * Math.min(t.iterations, 1); return { end: t.endTime, one, at: a.effect.getKeyframes().map((k) => t.delay + k.computedOffset * t.duration) } }); return { count: l.length, endless: l.some((x) => x.end === Infinity), end: Math.max(0, ...l.map((x) => x.end === Infinity ? x.one : x.end)), at: l.flatMap((x) => x.at) } },
    hold() { this.held = this.running(); this.held.forEach((a) => a.pause()); return this.held.length },
    // Stops the movement on its first image, even on a slow computer
    arm(ms) { this.armed = new Promise((done) => { const t0 = performance.now(), f = () => { const l = this.running(); if (l.length) { const t = this.timing(); this.hold(); done(t) } else if (performance.now() - t0 > ms) done(null); else requestAnimationFrame(f) }; f() }) },
    seek(t) { this.held.forEach((a) => { a.currentTime = t }) },
    pose() { return [...svg().querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,use')].flatMap((e) => { const m = e.getScreenCTM(), b = e.getBBox(); return m ? [[b.x, b.y], [b.x + b.width, b.y + b.height]].flatMap(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]) : [0, 0, 0, 0] }) },
    move: (a, b) => { let m = 0; for (let i = 0; i < a.length; i += 2) m = Math.max(m, Math.hypot(a[i] - b[i], a[i + 1] - b[i + 1])); return m },
    watch(ms) { return new Promise((done) => { const o = [], t0 = performance.now(); const f = () => { const l = this.running(), t = performance.now(); o.push({ t, at: l.length ? Math.min(...l.map((a) => +a.currentTime)) : null, pose: this.pose() }); if (t - t0 < ms) requestAnimationFrame(f); else done(o.slice(1).map((s, i) => ({ dt: s.t - o[i].t, moved: this.move(s.pose, o[i].pose), start: s.at !== null && (o[i].at === null || s.at < o[i].at - 5), middle: o[i].at !== null })).concat({ first: o[0].at !== null })) }; f() }) },
    async keep(b64) { const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d', { willReadFrequently: true }); c.drawImage(i, 0, 0); return shots.push(c.getImageData(0, 0, i.width, i.height)) - 1 },
    // share: % of pixels that differ; hard: those that differ a lot; patch: a solid block, not only an edge; box: what differs
    diff(a, b, edge = 4) {
      const A = shots[a], B = shots[b], w = A.width, h = A.height, run = new Uint16Array(w * h); let n = 0, hard = 0, patch = null, x0 = w, y0 = h, x1 = -1, y1 = -1
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
        const k = i * 4, d = Math.max(Math.abs(A.data[k] - B.data[k]), Math.abs(A.data[k + 1] - B.data[k + 1]), Math.abs(A.data[k + 2] - B.data[k + 2]))
        if (d > 8) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
        if (d > 64) { hard++; run[i] = x && y ? 1 + Math.min(run[i - 1], run[i - w], run[i - w - 1]) : 1; if (run[i] >= edge && !patch) patch = [x, y] }
      }
      return { share: 100 * n / (w * h), hard: 100 * hard / (w * h), patch, box: n ? [x0, y0, x1 + 1, y1 + 1] : null }
    },
  }
}

export async function check(browser, animated, original, { sizes = [32, 64, 180, 512], allow = 1, frames = 24, crop, background = '#fff', out, fps = 60, first = false } = {}) {
  const facts = {}, faults = [], notes = [], contexts = []
  const box = (s) => { const v = s.match(/<svg\b[^>]*?viewBox\s*=\s*["']([^"']+)/i)?.[1].trim().split(/[\s,]+/).map(Number); return v?.length === 4 && v.every(Number.isFinite) ? v : stop('An SVG without a viewBox cannot be compared.') }
  const vb = box(animated), vo = box(original)
  if (/<(animate|animateTransform|animateMotion|set)\b/i.test(animated)) stop('This drawing uses SMIL (<animate>), which this script does not read.')
  if (vb.join() !== vo.join()) faults.push(`The frame changed: viewBox ${vb.join(' ')}, the original has ${vo.join(' ')}`)
  const wh = (size) => { const k = size / Math.max(vb[2], vb[3]); return [vb[2] * k, vb[3] * k] }
  const css = ([w, h], m, bg = GREY) => `html,body{margin:0;background:${bg}}#host{all:unset;display:block;position:absolute;left:${m[0]}px;top:${m[1]}px}#host svg,#host img{display:block;width:${w}px;height:${h}px}`
  const open = async (inside, { size = FILM, reduce = false, hold = false, m = [size / 2, size / 2], bg } = {}) => {
    const c = await browser.newContext({ viewport: { width: Math.ceil(size * 2), height: Math.ceil(size * 2) }, reducedMotion: reduce ? 'reduce' : 'no-preference' }); contexts.push(c)
    await c.route('**/*', (r) => r.abort())
    const p = await c.newPage(); p.setDefaultTimeout(8000)
    await p.setContent(`<!doctype html><script>(${tools})()${hold ? `;K.arm(${hold})` : ''}</script><style id="css">${css(wh(size), m, bg)}</style><button id="host" type="button">${inside}</button>`)
    return p
  }
  const shot = async (p, clip) => {                                  // two images later: the screen may still show the former one
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); return (await p.screenshot({ clip })).toString('base64')
  }
  const image = (s) => `<img alt="" src="data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}">`
  const centre = (p) => { const [w, h] = wh(FILM); return p.mouse.move(FILM / 2 + w / 2, FILM / 2 + h / 2) }
  const away = (p) => p.mouse.move(1, 1)
  const act = { load: async () => {}, pointer: centre, keyboard: (p) => p.keyboard.press('Tab'), click: (p) => p.evaluate(() => document.querySelector('#host').click()) }
  const begin = async (p, how, ms) => { if (how !== 'load') { await p.evaluate((x) => { K.arm(x) }, ms); await act[how](p) } return p.evaluate(() => K.armed) }
  const count = (p) => p.evaluate(() => K.running().length)

  try {
    const lab = await open(original), keep = (b) => lab.evaluate((x) => K.keep(x), b), diff = (a, b, e) => lab.evaluate(([x, y, z]) => K.diff(x, y, z), [a, b, e])
    const xml = await lab.evaluate((s) => new DOMParser().parseFromString(s, 'image/svg+xml').querySelector('parsererror')?.textContent.split('\n').find((l) => /error|line/i.test(l)) ?? null, animated)
    if (xml) faults.push(`Not valid XML: it will show nothing when opened alone or through <img>. ${xml.trim().slice(0, 160)}`)
    const resize = (p, size) => p.evaluate((c) => { document.querySelector('#css').textContent = c }, css(wh(size), [20, 20]))
    const still = async (p) => { const ids = []; for (const s of sizes) { await p.setViewportSize({ width: Math.max(64, s + 40), height: Math.max(64, s + 40) }); await resize(p, s); ids.push(await keep(await shot(p))) } return ids }
    const source = await still(await open(original))
    const compare = async (p, when) => {
      const ids = await still(p), list = []
      for (const [i, id] of ids.entries()) {
        const d = await diff(source[i], id); list.push(+d.share.toFixed(3))
        if (d.share > allow) faults.push(`${when}, ${sizes[i]} px: ${d.share.toFixed(2)} % of the pixels differ from the original`)
        else if (d.patch && sizes[i] >= 180) { const k = Math.max(vb[2], vb[3]) / sizes[i]; faults.push(`${when}, ${sizes[i]} px: a small area differs from the original, near ${Math.round(vb[0] + (d.patch[0] - 20) * k)} ${Math.round(vb[1] + (d.patch[1] - 20) * k)}`) }
      }
      return list
    }

    // 1. What starts it
    const starts = []
    for (const name of ['load', 'pointer', 'keyboard', 'click']) { const p = await open(animated, { hold: name === 'load' && 400 }); if (await begin(p, name, 400)) starts.push(name); await p.close(); if (name === 'load' && starts.length) break }
    facts.starts = starts
    const how = starts[0]
    const quiet = async () => { const q = await open(animated, { hold: how === 'load' && 4000 }); if (how === 'load') await q.evaluate(async () => { await K.armed; K.held.forEach((a) => a.cancel()) }); return q }     // one that plays on load is taken without its movement
    const rest = await quiet(), before = await keep(await shot(rest))
    facts.rest = await compare(rest, 'At rest')
    if (!how) { faults.push('Nothing moves on load, pointer, keyboard focus or click'); return { facts, faults, notes, sizes } }
    if (how !== 'load') for (const n of ['pointer', 'keyboard', 'click']) if (!starts.includes(n)) notes.push(`Does not start on: ${n}`)
    if (first && faults.length) return { facts, faults, notes, sizes }
    // 2. Frame by frame
    const p = await open(animated, { hold: how === 'load' && 4000 })
    const t = await begin(p, how, 4000) ?? stop('The movement started once, then not again.')
    if (t.endless) faults.push('Endless: it never comes back to rest')
    facts.duration = Math.round(t.end)
    if (t.end > 12000) stop('The movement lasts more than 12 seconds: too long to check.')
    const at = async (ms) => { await p.evaluate((x) => K.seek(x), ms); return keep(await shot(p)) }
    const last = t.end - 0.01, n = Math.min(90, Math.max(8, Math.ceil(t.end / 1000 * fps))), ids = [], poses = []
    for (let i = 0; i <= n; i++) { ids.push(await at(last * i / n)); poses.push(await p.evaluate(() => K.pose())) }
    const steps = []; for (let i = 0; i < n; i++) steps.push({ i, share: (await diff(ids[i], ids[i + 1])).share, moved: await p.evaluate(([a, b]) => K.move(a, b), [poses[i], poses[i + 1]]) })
    const fast = steps.reduce((a, b) => b.moved > a.moved ? b : a), speed = fast.moved / (last / n)   // px per ms
    facts.fastest = { move: +(100 * fast.moved / FILM).toFixed(1), at: Math.round(last * fast.i / n) }
    // A jump stays when the time between two images shrinks to nothing; a fast movement does not.
    // Edges are redrawn a little differently as a movement starts: only solid areas count.
    const jump = async (a, b, text, around, thin = 1) => { const d = await diff(a, b, 3); if (d.patch || (d.hard > thin && !(around && await around(d.hard)))) faults.push(`Jump ${text}: a part changes place or appears at once`) }
    await jump(before, ids[0], 'at the start')
    const cuts = [...new Set(t.at.map((x) => +x.toFixed(2)))].filter((x) => x > 0.5 && x < last - 0.5).slice(0, 80)
    for (const { i } of [...steps].sort((a, b) => b.share - a.share).slice(0, 3)) {              // steps() change between key images
      let a = last * i / n, b = last * (i + 1) / n, ia = ids[i], ib = ids[i + 1]
      while (b - a > 0.4) { const m = (a + b) / 2, im = await at(m); if ((await diff(ia, im)).share > (await diff(im, ib)).share) { b = m; ib = im } else { a = m; ia = im } }
      if (!cuts.some((c) => Math.abs(c - (a + b) / 2) < 0.5)) cuts.push((a + b) / 2)
    }
    for (const c of cuts) {
      const a = await at(c - 0.25), b = await at(c + 0.25)
      // Long thin edges at full speed change as much just before or just after: that is movement, not a jump.
      await jump(a, b, `at ${Math.round(c)} ms`, async (hard) => 3 * Math.max((await diff(await at(c - 0.75), a)).hard, (await diff(b, await at(c + 0.75))).hard) > hard, 0.12)
    }
    if (first && faults.length) return { facts, faults, notes, sizes }
    // 3. The frame of the drawing
    const [w, h] = wh(FILM), M = FILM / 2, blank = await (async () => { const q = await open('<svg></svg>'); return keep(await shot(q)) })(), over = [0, 0, 0, 0]
    for (const id of ids) { const b = (await diff(blank, id)).box; if (b) [M - b[0], M - b[1], b[2] - M - w, b[3] - M - h].forEach((v, i) => { over[i] = Math.max(over[i], v - 1) }) }
    facts.beyond = Object.fromEntries(['left', 'top', 'right', 'bottom'].map((s, i) => [s, +(100 * over[i] / FILM).toFixed(1)]))
    const some = Object.entries(facts.beyond).filter(([, v]) => v > 0)
    if (some.length) notes.push(`Goes beyond its frame: ${some.map(([s, v]) => `${v} % ${s}`).join(', ')}. Leave this space around it, in a parent that does not clip`)
    const style = await p.addStyleTag({ content: '#host svg{overflow:visible!important}' }); let cut = 0, when = 0
    for (let i = 0; i <= n; i += Math.max(1, Math.floor(n / 24))) { const d = (await diff(ids[i], await at(last * i / n))).hard; if (d > cut) { cut = d; when = last * i / n } }
    if (cut > 0.05) faults.push(`Clipped by its frame around ${Math.round(when)} ms: add overflow: visible, or move less`)
    await style.evaluate((e) => e.remove())
    if (first && faults.length) return { facts, faults, notes, sizes }
    // 4. In real time: the end, then quick clicks
    const live = await open(animated); if (how !== 'load') await act[how](live)
    await wait(t.end + 200)
    if (!t.endless) {
      if (await count(live)) faults.push('Something is still running after the end')
      await jump(ids[n], await keep(await shot(live)), 'at the end')
      if (how !== 'load') { await away(live); await live.evaluate(() => document.activeElement.blur()); await wait(100); await live.waitForFunction(() => !K.running().length, null, { timeout: 4000 }).catch(() => {}) }
      facts.end = await compare(live, 'After the movement')
      if (starts.includes('click')) {
        const q = await open(animated), seen = q.evaluate((ms) => K.watch(ms), t.end * 2 + 250)
        for (const d of [30, t.end * 0.3, t.end * 0.2, 60, 60]) { await wait(d); await act.click(q) }
        const log = (await seen).slice(0, -1), begun = log.filter((s) => s.start).length
        const bad = log.find((s) => s.start && s.middle && s.moved > FILM * 0.03 && s.moved > 2 * speed * s.dt)
        facts.repeated = bad ? 'jumps' : begun > 1 ? 'answered' : 'ignored'
        if (bad) faults.push(`A click during the movement makes it jump by ${(100 * bad.moved / FILM).toFixed(0)} % of its size`)
        else if (begun < 2) notes.push('Clicks during the movement are ignored: tell the user, or remember one')
      }
    }
    if (first && faults.length) return { facts, faults, notes, sizes }
    // 5. Reduced motion, and through <img>
    const calm = await open(animated, { reduce: true }), c0 = await keep(await shot(calm)), pose0 = await calm.evaluate(() => K.pose()); let moved = 0, changed = 0
    if (how !== 'load') { await act.pointer(calm); await act.click(calm) }
    for (let i = 0; i < 5; i++) { await wait(Math.min(t.end / 6, 150)); moved = Math.max(moved, await calm.evaluate((a) => K.move(a, K.pose()), pose0)); changed = Math.max(changed, (await diff(c0, await keep(await shot(calm)))).share) }
    if (moved > 0.5) faults.push('Moves although the person asked for reduced motion')
    else if (changed > 0.05) notes.push('Changes without moving under reduced motion: check that it is calm')
    facts.reduced = moved > 0.5 ? 'moves' : 'still'
    if (!xml) {
      const flat = await open(image(animated)), f = []; for (let i = 0; i < 5; i++) { f.push(await keep(await shot(flat))); await wait(Math.min(t.end / 6, 150)) }
      let d = 0; for (const x of f) d = Math.max(d, (await diff(f[0], x)).share)
      facts.image = d > 0.05 ? 'plays by itself' : 'stays still'
    }

    // 6. The sheet
    if (out) {
      let film = p, clip = { x: M / 2, y: M / 2, width: w + M, height: h + M }
      if (crop) {
        const [x, y, cw, ch] = crop, k = 320 / cw, size = Math.max(vb[2], vb[3]) * k
        film = await open(animated, { hold: how === 'load' && 4000 }); await film.setViewportSize({ width: 320, height: Math.max(1, Math.round(ch * k)) })
        await begin(film, how, 4000)
        await film.evaluate((c) => { document.querySelector('#css').textContent = c }, css(wh(size), [(vb[0] - x) * k, (vb[1] - y) * k], background)); clip = undefined
      } else await film.evaluate((b) => { document.documentElement.style.background = document.body.style.background = b }, background)
      const cells = []
      for (let i = 0; i < frames; i++) { const ms = last * i / Math.max(1, frames - 1); await film.evaluate((x) => K.seek(x), ms); cells.push(`<figure><img src="data:image/png;base64,${await shot(film, clip)}"><figcaption>${Math.round(ms)} ms</figcaption></figure>`) }
      const wide = crop ? 4 : 6, sheet = await (await browser.newContext({ viewport: { width: wide * ((crop ? 320 : Math.ceil(clip.width)) + 8) + 8, height: 400 } })).newPage(); contexts.push(sheet.context())
      await sheet.setContent(`<style>body{margin:8px;display:grid;grid-template-columns:repeat(${wide},max-content);gap:8px;background:#ddd;font:12px sans-serif}figure{margin:0}img{display:block}</style>${cells.join('')}`)
      await sheet.screenshot({ path: out, fullPage: true })
    }
    return { facts, faults, notes, sizes }
  } finally { await Promise.all(contexts.map((c) => c.close().catch(() => {}))) }
}

// ---------- its own drawings
async function test(browser) {
  const shapes = (o = {}) => `<path fill="#235" d="M${o.shift ?? 10} 70h80v20h-80z"/>${o.dot === false ? '' : '<circle cx="80" cy="80" r="2" fill="#fff"/>'}`, arm = '<path fill="#e64" d="M10 50h80v12h-80z"/>'
  const plain = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${shapes()}${arm}</svg>`
  const turn = '0%,100%{transform:rotate(0deg)}40%{transform:rotate(-25deg)}'
  const make = ({ keys = turn, count = 1, calm = true, over = 'visible', js, inside = shapes(), extra = '' } = {}) => {
    const rule = `.t.go .t-arm{animation:t-arm .4s linear ${count}}`
    const script = js ?? `h.addEventListener('pointerenter',go);h.addEventListener('focus',go);h.addEventListener('click',go);s.addEventListener('animationend',()=>s.classList.remove('go'))`
    return `<svg xmlns="http://www.w3.org/2000/svg" class="t" viewBox="0 0 100 100"><style>.t{overflow:${over}}.t-arm{transform-origin:10px 62px}${calm ? `@media (prefers-reduced-motion:no-preference){${rule}}` : rule}@keyframes t-arm{${keys}}${extra}</style>${inside}<g class="t-arm">${arm}</g><script>(s=>{const h=s.closest('button')||s,go=()=>s.classList.add('go');${script}})(document.currentScript.ownerSVGElement)</script></svg>`
  }
  const cases = [
    ['a good one', make(), null],
    ['fast, but continuous', make({ keys: '0%,100%{transform:rotate(0deg)}12%{transform:rotate(-40deg)}' }), null],
    ['another drawing at rest', make({ inside: shapes({ shift: 13 }) }), /^At rest/],
    ['a small detail lost', make({ inside: shapes({ dot: false }) }), /small area/],
    ['a copy that plays by itself', make({ js: 'go()' }), null],
    ['jump at the end', make({ keys: '0%{transform:rotate(0deg)}100%{transform:rotate(-20deg)}' }), /Jump at the end/],
    ['jump in the middle', make({ keys: '0%,50%{transform:rotate(0deg)}50.01%{transform:rotate(-15deg)}100%{transform:rotate(0deg)}' }), /Jump at 200 ms/],
    ['a part that blinks', make({ keys: '0%,100%{opacity:1}30%,60%{opacity:0;animation-timing-function:step-end}' }), /Jump at/],
    ['a thin line that blinks', make({ inside: shapes() + '<path class="t-line" d="M5 95h90" stroke="#235" stroke-width="1"/>', extra: '.t-line{opacity:0}.t.go .t-line{animation:t-line .4s step-end}@keyframes t-line{0%,100%{opacity:0}30%{opacity:1}60%{opacity:0}}' }), /Jump at/],
    ['endless', make({ count: 'infinite' }), /Endless/],
    ['moves under reduced motion', make({ calm: false }), /reduced motion/],
    ['clipped', make({ over: 'hidden', keys: '0%,100%{transform:translateY(0px)}50%{transform:translateY(-80px)}' }), /Clipped/],
    ['restarts at each click', make({ keys: '0%,100%{transform:rotate(0deg)}50%{transform:rotate(-60deg)}', js: `h.addEventListener('click',()=>{s.classList.remove('go');s.getBoundingClientRect();go()})` }), /makes it jump/],
    ['broken outside a page', make().replace("s.closest('button')||s", "s.closest('button')||s,x=1&&1"), /Not valid XML/],
    ['does not move', make({ js: '' }), /Nothing moves/],
  ]
  let bad = 0
  const one = async ([name, svg, expected]) => {
    const { faults } = await check(browser, svg, plain, { sizes: [180], fps: 25, first: true })
    const ok = expected ? faults.some((f) => expected.test(f)) : !faults.length
    if (!ok) bad++
    console.log(ok ? 'OK  ' : 'FAIL', name, ok ? '' : faults)
  }
  const queue = [...cases], worker = async () => { for (let c; (c = queue.shift());) await one(c) }
  await Promise.all(Array.from({ length: 6 }, worker))
  const refused = await check(browser, plain.replace('</svg>', '<animate/></svg>'), plain).then(() => false, (e) => e instanceof Stop)
  if (!refused) bad++
  console.log(refused ? 'OK  ' : 'FAIL', 'SMIL is refused')
  console.log(bad ? `\n${bad} failed` : '\nAll good')
  return bad ? 1 : 0
}

if (process.argv[1]?.endsWith('check-animated.mjs')) {
  let browser, late
  try {
    let o, files
    try { const r = parseArgs({ allowPositionals: true, options: { sizes: { type: 'string' }, allow: { type: 'string' }, frames: { type: 'string' }, crop: { type: 'string' }, background: { type: 'string' }, out: { type: 'string' }, json: { type: 'boolean' }, playwright: { type: 'string' }, test: { type: 'boolean' }, help: { type: 'boolean' } } }); o = r.values; files = r.positionals } catch (e) { stop(e.message) }
    if (o.help || (!o.test && files.length !== 2)) { console.log(HELP); process.exitCode = o.help ? 0 : 2 } else {
      const number = (v, name, low) => { const n = Number(v); return Number.isFinite(n) && n >= low ? n : stop(`--${name}: "${v}" is not a suitable number.`) }
      const opts = { background: o.background, out: o.out && resolve(o.out) }
      if (o.sizes) opts.sizes = o.sizes.split(',').map((v) => Math.min(1000, number(v, 'sizes', 8)))
      if (o.allow) opts.allow = number(o.allow, 'allow', 0)
      if (o.frames) opts.frames = Math.min(60, Math.round(number(o.frames, 'frames', 2)))
      if (o.crop) { opts.crop = o.crop.trim().split(/[\s,]+/).map((v) => number(v, 'crop', -1e6)); if (opts.crop.length !== 4 || opts.crop[2] <= 0 || opts.crop[3] <= 0) stop('--crop needs four numbers: "x y width height".'); if (!o.out) stop('--crop only changes the sheet: add --out film.png.') }
      const read = (f) => existsSync(f) ? readFileSync(f, 'utf8') : stop(`File not found: ${f}`)
      const [a, b] = o.test ? [] : files.map(read)
      const pw = load(o.playwright), { chromium } = pw.default ?? pw
      try { browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' })) } catch (e) { stop(`No browser could be opened: ${e.message.split('\n')[0]}`) }
      const limit = new Promise((_, no) => { late = setTimeout(() => no(new Stop('Stopped after 55 seconds.')), 55000) })
      if (o.test) process.exitCode = await Promise.race([test(browser), limit])
      else {
        const r = await Promise.race([check(browser, a, b, opts), limit]), { facts, faults, notes, sizes } = r
        if (o.json) console.log(JSON.stringify(r, null, 2))
        else {
          const row = (l) => l.map((v, i) => `${sizes[i]} px ${v} %`).join(' · ')
          console.log(`Difference at rest:  ${row(facts.rest)}`)
          if (facts.end) console.log(`After the movement:  ${row(facts.end)}`)
          if (facts.duration) console.log(`Movement:            ${facts.duration} ms, starts on ${facts.starts.join(', ')}; fastest ${facts.fastest.move} % of the size in one image, at ${facts.fastest.at} ms`)
          if (facts.repeated) console.log(`Clicks meanwhile:    ${facts.repeated}`)
          if (facts.reduced) console.log(`Reduced motion:      ${facts.reduced}`)
          if (facts.image) console.log(`Through <img>:       ${facts.image}`)
          for (const f of faults) console.log(`✗ ${f}`)
          for (const f of notes) console.log(`· ${f}`)
          if (opts.out && facts.duration) console.log(`Sheet: ${opts.out}`)
          console.log(faults.length ? '\nCorrect every ✗.' : '\nNo measurable fault. Now look at the sheet, whole and close up.')
        }
        process.exitCode = faults.length ? 1 : 0
      }
    }
  } catch (e) { console.error(e instanceof Stop ? e.message : `Could not finish: ${e.message}`); process.exitCode = 2 }
  finally { clearTimeout(late); await browser?.close().catch(() => {}) }
}
