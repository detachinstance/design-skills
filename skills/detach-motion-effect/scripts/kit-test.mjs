#!/usr/bin/env node
// Tries every function of assets/motion.js, explore.js and ripples.js in a real browser.
// Exit codes: 0 fine, 1 a function misbehaves, 2 could not run.
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const HELP = 'Usage: node kit-test.mjs [--playwright <folder>]\nTries the movement kit in Chrome. Run it after changing a file of assets/.'
const args = process.argv.slice(2)
if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0) }
let pw
for (const [base, name] of [args[0] === '--playwright' && [import.meta.url, resolve(args[1] ?? '.')], [join(process.cwd(), 'x.js'), 'playwright'], [import.meta.url, 'playwright']].filter(Boolean)) { try { pw = createRequire(base)(name); break } catch { /* next */ } }
if (!pw) { console.error('Playwright is missing. Give its folder with --playwright.'); process.exit(2) }

const css = 'body{margin:0;height:3000px}div{position:absolute;left:100px;top:100px;width:200px;height:100px;background:#9c6}'
const cases = {
  'a movement leaves from the current position when interrupted': async (m, box, wait) => {
    m.go(box, { translate: '100px 0' }, { duration: 400 }); await wait(120)
    const before = box.getBoundingClientRect().x
    const first = m.go(box, { translate: '0 0' }, { duration: 400 })
    const jump = Math.abs(box.getBoundingClientRect().x - before)
    return jump < 1 && before > 110 && await first && !box.getAnimations().length
  },
  'pressing does not stop another movement': async (m, box, wait) => {
    const off = m.pressable(box), a = m.go(box, { translate: '50px 0' }, { duration: 200 })
    box.dispatchEvent(new PointerEvent('pointerdown', { button: 0 })); await wait(150)
    const small = box.getBoundingClientRect().width < 199
    box.dispatchEvent(new PointerEvent('pointerup')); await wait(300); off()
    return small && await a && Math.abs(box.getBoundingClientRect().width - 200) < 0.1
  },
  'a disabled button does not shrink': async (m, box, wait) => {
    box.setAttribute('aria-disabled', 'true'); m.pressable(box)
    box.dispatchEvent(new PointerEvent('pointerdown', { button: 0 })); await wait(120)
    return box.getBoundingClientRect().width === 200
  },
  'hide makes unreachable, removes and returns focus': async (m, box) => {
    box.innerHTML = '<button>In</button>'; const opener = document.body.appendChild(document.createElement('button')); box.firstChild.focus()
    const p = m.hide(box, { focus: opener }); const now = box.inert && document.activeElement === opener
    return now && await p && box.hidden && !box.getAttribute('style')
  },
  'reopening during the exit keeps the element': async (m, box, wait) => {
    const gone = m.hide(box, { duration: 200 }); await wait(80)
    const back = m.show(box)
    return !(await gone) && await back && !box.hidden && !box.inert && getComputedStyle(box).opacity === '1'
  },
  'a cascade stays under its limit': async (m, box) => {
    const many = Array.from({ length: 30 }, () => document.body.appendChild(document.createElement('div')))
    const t = performance.now(); await m.cascade(many, { limit: 200 })
    return performance.now() - t < 700
  },
  'travel starts on the exact former rectangle, without stretching': async (m, box, wait) => {
    const from = { x: 400, y: 300, width: 60, height: 90, radius: 8 }
    const p = m.travel(box, from); for (const a of box.getAnimations()) a.currentTime = 0
    const s = getComputedStyle(box), r = box.getBoundingClientRect(), k = +s.scale, cut = s.clipPath.match(/-?[\d.]+(?=px)/g).map(Number)
    const y = cut[0] * k, x = cut[1] * k
    const good = Math.abs(r.x + x - 400) < 1 && Math.abs(r.width - 2 * x - 60) < 1 && Math.abs(r.y + y - 300) < 1 && Math.abs(r.height - 2 * y - 90) < 1
    return good && !s.scale.includes(' ') && await p && !box.getAttribute('style')
  },
  'rearrange slides, and a second change does not jump': async (m, box, wait) => {
    box.innerHTML = '<p>a</p><p>b</p><p>c</p>'
    m.rearrange(box, () => box.append(box.firstChild)); await wait(60)
    const a = box.lastChild, y = a.getBoundingClientRect().y
    const p = m.rearrange(box, () => box.prepend(a))
    return Math.abs(a.getBoundingClientRect().y - y) < 2 && (await p).every(Boolean)
  },
  'travel interrupted leaves from what is seen': async (m, box, wait) => {
    m.travel(box, { x: 500, y: 300, width: 60, height: 90, radius: 8 }); await wait(120)
    const a = m.place(box); box.style.left = '300px'; box.style.width = '400px'
    const p = m.travel(box, a), b = m.place(box)
    return ['x', 'y', 'width', 'height'].every((k) => Math.abs(a[k] - b[k]) < 1) && await p && !box.style.translate && !box.style.clipPath
  },
  'rearrange fades in what was hidden, and hide closes the gap': async (m, box, wait) => {
    box.innerHTML = '<p>a</p><p hidden>b</p><p hidden>c</p><p>d</p>'; const [a, b, c, d] = box.children
    m.rearrange(box, () => { b.hidden = false })
    const fades = b.getAnimations().every((x) => x.id !== 'rearrange') && c.hidden, y = d.getBoundingClientRect().y; await wait(600)
    const from = d.getBoundingClientRect().y; await m.hide(a, { remove: true })
    return fades && y < from && !a.isConnected && Math.abs(d.getBoundingClientRect().y - from) < 2
  },
  'unfold opens from a button and closes on it': async (m, box) => {
    const from = { x: 120, y: 120, width: 40, height: 20 }
    const a = await m.unfold(box, from) && !box.style.clipPath
    return a && await m.unfold(box, from, { back: true }) && getComputedStyle(box).clipPath.startsWith('inset(20px 140px 60px 20px')
  },
  'a number resumes from what is shown': async (m, box, wait) => {
    m.tally(box, 1000, { duration: 400, format: (n) => String(Math.round(n)) }); await wait(150)
    const mid = +box.textContent; const p = m.tally(box, 0, { duration: 300, format: (n) => String(Math.round(n)) })
    await wait(20)
    return mid > 300 && Math.abs(+box.textContent - mid) < 250 && box.getAttribute('aria-label') === '0' && await p && box.textContent === '0'
  },
  'scroll: right state on arrival, both ways, then rest': async (m, box, wait) => {
    box.style.cssText = 'top:0;height:2000px'; scrollTo(0, (2000 - innerHeight) / 2); let p, count = 0
    const off = m.follow(box, (x) => { p = x; count++ }); const start = p
    scrollTo(0, 0); await wait(1300); const end = p, c = count; await wait(150); off()
    return Math.abs(start - 0.5) < 0.01 && end === 0 && count === c
  },
  'the stretch slows down and stops': async (m) => m.stretch(10) < 10 && m.stretch(50) < 50 && m.stretch(5000) <= 110,
}

const exe = await (async () => {
  let browser, bad = 0
  try {
    browser = await pw.chromium.launch().catch(() => pw.chromium.launch({ channel: 'chrome' }))
    const open = async (reducedMotion) => {
      const page = await browser.newPage({ viewport: { width: 800, height: 600 }, reducedMotion })
      const file = (name) => ({ contentType: 'text/javascript', body: readFileSync(new URL(`../assets/${name}.js`, import.meta.url), 'utf8') })
      await page.route('http://kit.test/**', (r) => { const u = r.request().url(); return r.fulfill(u.endsWith('motion.js') ? file('motion') : u.endsWith('ripples.js') ? file('ripples') : u.endsWith('explore.js') ? file('explore') : { contentType: 'text/html', body: `<!doctype html><style>${css}</style><div id="box"></div>` }) })
      await page.goto('http://kit.test/'); return page
    }
    const say = (name, good, why = '') => { if (!good) bad++; console.log(good ? 'OK  ' : 'FAIL', name, why) }
    const run = (page, fn) => page.evaluate(`import('/motion.js').then((m) => (${fn})(m, document.querySelector('#box'), (ms) => new Promise((r) => setTimeout(r, ms))))`)
    for (const [name, fn] of Object.entries(cases)) { const page = await open('no-preference'); try { say(name, await run(page, fn)) } catch (e) { say(name, false, e.message.split('\n')[0]) } await page.close() }

    // Drag with a real pointer.
    let page = await open('no-preference')
    await page.evaluate(async () => { const { grab } = await import('/motion.js'); window.seen = []; window.clicks = 0; box.onclick = () => clicks++; window.g = grab(box, { axis: 'x', max: 400, stops: [0, 400], onMove: (n) => seen.push(n) }) })
    await page.mouse.move(150, 150); await page.mouse.down()
    for (let i = 1; i <= 8; i++) { await page.mouse.move(150 + i * 14, 150); await page.waitForTimeout(8) }
    const held = await page.evaluate(() => g.at)
    await page.mouse.up(); await page.waitForTimeout(80)
    const rolling = await page.evaluate(() => g.at)
    await page.mouse.move(110 + rolling + 60, 150); await page.mouse.down(); await page.waitForTimeout(80)
    const caught = await page.evaluate(() => { const a = g.at; return new Promise((r) => setTimeout(() => r(g.at - a), 60)) })
    await page.mouse.up(); await page.waitForTimeout(900)
    say('drag follows the pointer', Math.abs(held - 112) < 1, held)
    say('a quick throw reaches the far stop', await page.evaluate(() => g.at === 400))
    say('a moving object can be caught', rolling > held && caught === 0)
    const clicked = await page.evaluate(() => clicks) // the drag gives no click; catching without moving gives one
    await page.mouse.move(550, 150); await page.mouse.down(); await page.mouse.move(700, 150, { steps: 5 })
    const past = await page.evaluate(() => g.at); await page.mouse.up()
    say('it resists past the limit', past > 400 && past < 500, past); say('dragging does not click', clicked <= 1)
    await page.close()

    page = await open('no-preference')
    await page.evaluate(async () => { const { grab } = await import('/motion.js'); box.style.height = '10px'; window.g = grab(box, { max: 300 }) })
    await page.mouse.move(150, 105); await page.mouse.down(); await page.mouse.move(150, 200); await page.mouse.move(150, 220)
    say('a quick hand does not lose a small handle', await page.evaluate(() => g.at) === 115); await page.mouse.up(); await page.close()

    page = await open('reduce')
    say('reduced motion: fades only', await run(page, async (m, box) => { const p = m.show(box); const props = box.getAnimations().map((a) => Object.keys(a.effect.getKeyframes()[0])).flat(); m.tally(box, 5); return props.includes('opacity') && !props.includes('translate') && box.textContent === '5' && await p }))
    say('reduced motion: scrolling draws once', await run(page, async (m, box) => { let k = 0; m.follow(box, () => k++); scrollTo(0, 500); await new Promise((r) => setTimeout(r, 100)); return k === 1 }))
    await page.close()

    page = await open('no-preference')
    await page.evaluate(async () => {
      const view = box, plane = view.appendChild(document.createElement('p')); view.style.overflow = 'hidden'; plane.style.cssText = 'margin:0;width:200px;height:100px'
      Object.assign(window, { plane, look: (await import('/explore.js')).explore(view, plane) })
    })
    const under = (x, y) => page.evaluate(([x, y]) => { const r = plane.getBoundingClientRect(); return [(x - r.x) / r.width * 200, (y - r.y) / r.height * 100].map(Math.round).join() }, [x, y])
    await page.mouse.dblclick(140, 175); await page.waitForTimeout(650)
    say('a double click enlarges around the point', await under(140, 175) === '40,75' && await page.evaluate(() => look.at.k) === 1.85, await under(140, 175))
    await page.mouse.move(140, 175); await page.mouse.down(); await page.mouse.move(500, 500, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(650)
    say('the photo never leaves its frame', await under(100, 100) === '0,0', await under(100, 100))
    await page.close()

    page = await open('no-preference')
    const water = await page.evaluate(async () => {
      const c = Object.assign(document.createElement('canvas'), { width: 100, height: 100 }), x = c.getContext('2d')
      for (let i = 0; i < 100; i += 10) { x.fillStyle = i % 20 ? '#fff' : '#036'; x.fillRect(i, 0, 10, 100) }
      const view = document.body.appendChild(document.createElement('canvas')); view.style.cssText = 'position:absolute;top:0;left:0;width:200px;height:200px'
      const pond = await (await import('/ripples.js')).ripples(view, c.toDataURL())
      if (!pond) return 'no WebGL here'
      window.pond = pond; return ''
    })
    if (water) console.log('SKIP ripples:', water)
    else {
      const shot = () => page.screenshot({ clip: { x: 0, y: 0, width: 200, height: 200 } })
      const still = await shot(); await page.evaluate(() => pond.touch(100, 100)); await page.waitForTimeout(300)
      const waves = await shot(); await page.waitForTimeout(2000)
      say('ripples move the picture, then leave it as it was', !still.equals(waves) && still.equals(await shot()))
    }
  } catch (e) { console.error(`Could not run: ${e.message.split('\n')[0]}`); return 2 } finally { await browser?.close() }
  console.log(bad ? `\n${bad} failed` : '\nAll good'); return bad ? 1 : 0
})()
process.exit(exe)
