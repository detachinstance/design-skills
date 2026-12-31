#!/usr/bin/env node
// Compares the SVG files of a folder. Exit codes: 0 consistent, 1 to look at, 2 could not check.
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const HELP = `Usage: node check-icons.mjs folder/ [--playwright <folder>]
       node check-icons.mjs --test [--playwright <folder>]

Compares frames, colours, stroke widths and line ends of the SVG files in a folder, and finds text, images, scripts and empty files.
With --playwright, a browser draws each icon: the width of a line is measured after every enlargement, and the share of ink and the
margins are compared. Without it, widths are read as they are written, and the answer says so.
Reads only. ✗ is a fault or an exception, · is a note that does not change the exit code.
Exit codes: 0 consistent, 1 something to look at, 2 could not check.`
const stop = (m) => { console.error(m); process.exit(2) }
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]

// Runs in the page: draws one icon and measures it. Lengths are shares of the frame, from 0 to 1.
const measure = async (source) => {
  const svg = new DOMParser().parseFromString(source.replace(/<\?xml[\s\S]*?\?>|<!DOCTYPE[^>]*>/gi, ''), 'text/html').querySelector('svg')
  const box = svg?.getAttribute('viewBox')?.trim().split(/[\s,]+/).map(Number)
  if (!(box?.[2] > 0 && box[3] > 0)) return null
  for (const e of [svg, ...svg.querySelectorAll('*')]) { if (e.localName === 'script') e.remove(); for (const a of [...e.attributes]) if (/^on/i.test(a.name)) e.removeAttribute(a.name) }
  const N = 240, w = Math.round(N * Math.min(1, box[2] / box[3])), h = Math.round(N * Math.min(1, box[3] / box[2]))
  svg.setAttribute('width', w); svg.setAttribute('height', h); svg.style.cssText += `;width:${w}px;height:${h}px;max-width:none;max-height:none`

  // The lines, from the drawing. Copies made by <use> are written out first.
  document.body.replaceChildren(svg)
  for (let turn = 0, use; turn < 500 && (use = svg.querySelector('use')); turn++) {
    const id = (use.getAttribute('href') ?? use.getAttribute('xlink:href') ?? '').slice(1), from = id && svg.querySelector('#' + CSS.escape(id)), g = document.createElementNS(svg.namespaceURI, 'g')
    if (from && !from.contains(use)) {
      let copy = from.cloneNode(true)
      if (from.localName === 'symbol') { copy = document.createElementNS(svg.namespaceURI, 'svg'); for (const a of from.attributes) copy.setAttribute(a.name, a.value); copy.append(...from.cloneNode(true).childNodes); for (const n of ['width', 'height']) copy.setAttribute(n, use.getAttribute(n) ?? '100%') }
      for (const a of use.attributes) if (!/^(x|y|width|height|(xlink:)?href)$/.test(a.name)) g.setAttribute(a.name, a.value)
      g.setAttribute('transform', `${use.getAttribute('transform') ?? ''} translate(${parseFloat(use.getAttribute('x')) || 0} ${parseFloat(use.getAttribute('y')) || 0})`); g.append(copy)
    }
    use.replaceWith(g)
  }
  const root = svg.getScreenCTM().inverse(), strokes = [], uneven = []
  for (const e of svg.querySelectorAll('path, circle, rect, ellipse, line, polyline, polygon')) {
    const s = getComputedStyle(e), written = parseFloat(s.strokeWidth) * (s.strokeWidth.endsWith('%') ? Math.hypot(box[2], box[3]) / Math.SQRT2 / 100 : 1)
    if (e.closest('defs, symbol, clipPath, mask, pattern, marker') || s.stroke === 'none' || !(written > 0) || +s.strokeOpacity === 0 || !e.checkVisibility({ visibilityProperty: true })) continue
    // A line that never scales counts at the size of its viewBox: it is wider or thinner at any other size.
    const fixed = s.vectorEffect === 'non-scaling-stroke'
    if (fixed) e.style.strokeWidth = written * w / box[2]
    const m = fixed ? new DOMMatrix() : root.multiply(e.getScreenCTM())
    const sum = m.a ** 2 + m.b ** 2 + m.c ** 2 + m.d ** 2, det = Math.abs(m.a * m.d - m.b * m.c), gap = Math.sqrt(Math.max(0, sum ** 2 - 4 * det ** 2))
    const [large, small] = [Math.sqrt((sum + gap) / 2), Math.sqrt(Math.max(0, (sum - gap) / 2))]
    strokes.push(written * Math.sqrt(det) / box[2]); if (large > small * 1.1) uneven.push([small, large].map((k) => written * k / box[2]))
  }

  // The ink, from the picture.
  const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(svg)); await img.decode()
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d'); c.drawImage(img, 0, 0, w, h)
  const rgba = c.getImageData(0, 0, w, h).data, W = w + 2, deep = new Float32Array(W * (h + 2))
  let ink = 0, count = 0, x0 = w, x1 = -1, y0 = h, y1 = -1
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = rgba[(y * w + x) * 4 + 3] / 255; ink += a
    if (a > .5) { count++; deep[(y + 1) * W + x + 1] = 1e6; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  }
  // How deep each point lies inside the ink: a line has no depth, however it was written.
  const near = (i, ...l) => { if (deep[i]) for (const [d, by] of l) deep[i] = Math.min(deep[i], deep[i + d] + by) }
  for (let y = 1; y <= h; y++) for (let x = 1; x <= w; x++) near(y * W + x, [-1, 1], [-W, 1], [-W - 1, 1.41], [-W + 1, 1.41])
  for (let y = h; y; y--) for (let x = w; x; x--) near(y * W + x, [1, 1], [W, 1], [W + 1, 1.41], [W - 1, 1.41])
  const thick = deep.reduce((n, d) => n + (d > N * .07), 0)
  return { strokes, uneven, ink: ink / (w * h), line: thick < count * .1, margins: count ? [y0 / h, 1 - (x1 + 1) / w, 1 - (y1 + 1) / h, x0 / w] : null }
}

/** Draws every icon in a browser. The page has no access to the network. */
export async function draw(browser, files) {
  const page = await browser.newPage(), drawn = {}
  try {
    await page.route('**/*', (r) => r.abort())
    for (const [name, source] of Object.entries(files)) drawn[name] = await page.evaluate(measure, source).catch(() => null)
  } finally { await page.close() }
  return drawn
}

export function check(files, drawn) { // { name: svg }, and what draw() measured
  const remarks = [], notes = [], resized = [], add = (file, type, detail) => remarks.push({ file, type, detail }), sheet = {}
  for (const [name, source] of Object.entries(files)) {
    const s = source.replace(/<!--[\s\S]*?-->/g, ''), root = s.match(/<svg\b[^>]*>/i)?.[0]
    if (!root) { add(name, 'not an SVG', ''); continue }
    const values = (prop) => [...s.matchAll(new RegExp(`(?<![\\w-])${prop}\\s*[=:]\\s*["']?\\s*([^"';}>]+)`, 'gi'))].map((m) => m[1].trim().toLowerCase())
    const box = root.match(/viewBox\s*=\s*["']([^"']+)/i)?.[1].trim().split(/[\s,]+/).map(Number)
    if (!box) add(name, 'no viewBox', 'the icon cannot change size')
    if (!/<(path|circle|rect|ellipse|line|polyline|polygon|use)\b/i.test(s)) add(name, 'empty', 'no shape inside')
    if (/<text\b/i.test(s)) add(name, 'text', 'turn letters into shapes')
    if (/<image\b/i.test(s)) add(name, 'embedded image', 'this is not a real vector file')
    if (/<script\b|\son\w+\s*=/i.test(s)) add(name, 'script', 'remove it')
    const full = (c) => c.replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/, '#$1$1$2$2$3$3').replace(/^#fff(?:fff)?$|^white$/, '#ffffff').replace(/^black$/, '#000000')
    const scale = box ? box[2] : 1, real = drawn?.[name], percent = (n) => +(n * 100).toFixed(1)
    const strokes = real ? real.strokes.map(percent) : values('stroke-width').map(parseFloat).filter((n) => n > 0).map((n) => percent(n / scale))
    if (!real && strokes.length && /\b(scale|matrix)\(|<use\b/i.test(s)) resized.push(name)
    if (real?.uneven.length) add(name, 'uneven stroke', `stretched from ${real.uneven[0].map(percent).join(' to ')}% of the frame, depending on its direction`)
    sheet[name] = {
      frame: box ? `${box[2]} × ${box[3]}` : null,
      colours: new Set([...values('fill'), ...values('stroke'), ...values('stop-color')].filter((c) => !/^(none|transparent|inherit|url\()/.test(c)).map(full)),
      strokes: new Set(strokes),
      caps: new Set(values('stroke-linecap')),
      size: Buffer.byteLength(source),
    }
  }
  const names = Object.keys(sheet)
  const most = (list) => { const n = {}; for (const x of list) n[x] = (n[x] ?? 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] }
  const frame = most(names.map((n) => sheet[n].frame).filter(Boolean))
  const same = names.filter((n) => sheet[n].frame === frame).length
  if (names.length > 2 && same <= names.length / 2) add('whole set', 'no common frame', `${new Set(names.map((n) => sheet[n].frame)).size} different sizes: icons will not line up unless the page corrects it`)
  else for (const n of names) if (sheet[n].frame && sheet[n].frame !== frame) add(n, 'different frame', `${sheet[n].frame}, the others use ${frame}`)
  // A value is suspicious when only one icon uses it in a set of four or more.
  if (names.length > 3) for (const [key, type, unit] of [['colours', 'colour used once', ''], ['strokes', 'stroke width used once', '% of the frame'], ['caps', 'line end used once', '']]) {
    const users = {}
    for (const n of names) for (const v of sheet[n][key]) (users[v] ??= []).push(n)
    if (Object.keys(users).length > 1) for (const [v, u] of Object.entries(users)) if (u.length === 1) add(u[0], type, v + unit)
  }
  const usual = middle(names.map((n) => sheet[n].size))
  for (const n of names) if (sheet[n].size > 20000 && sheet[n].size > usual * 4) add(n, 'much heavier than the others', `${Math.round(sheet[n].size / 1024)} KB: more detailed, or badly traced?`)
  // Ink and margins: only notes, because an arrow is rightly lighter than a house.
  const seen = names.filter((n) => drawn?.[n]?.margins), note = (file, type, detail) => notes.push({ file, type, detail }), whole = (n) => Math.round(n * 100) + ' %'
  for (const line of [true, false]) {
    const group = seen.filter((n) => drawn[n].line === line), usual = middle(group.map((n) => drawn[n].ink))
    if (group.length === 1 && seen.length > 3) note(group[0], `the only ${line ? 'line' : 'solid'} icon`, 'its ink was compared with nothing')
    if (group.length > 2) for (const n of group) { const k = drawn[n].ink / usual; if (k > 1.6 || k < 1 / 1.6) note(n, k > 1 ? 'more ink than its neighbours' : 'less ink than its neighbours', `${whole(drawn[n].ink)} of the frame, ${whole(usual)} is usual among the ${line ? 'line' : 'solid'} icons`) }
  }
  const least = (n) => Math.min(...drawn[n].margins), room = middle(seen.map(least))
  for (const n of seen) {
    const [top, right, bottom, left] = drawn[n].margins, side = `top ${whole(top)}, right ${whole(right)}, bottom ${whole(bottom)}, left ${whole(left)}`
    if (least(n) < .005 && room >= .005) note(n, 'touches the edge of the frame', `${side}. Is something cut off?`)
    else if (seen.length > 2 && Math.abs(least(n) - room) > .06) note(n, least(n) > room ? 'looks smaller than its neighbours' : 'looks larger than its neighbours', `narrowest margin ${whole(least(n))}, ${whole(room)} is usual`)
    if (Math.max(Math.abs(left - right), Math.abs(top - bottom)) > .12) note(n, 'off centre', side)
  }
  const widths = {}
  for (const n of names) for (const v of sheet[n].strokes) widths[v] = (widths[v] ?? 0) + 1
  return { remarks, notes, widths, resized, unmeasured: drawn ? Object.keys(files).filter((n) => !drawn[n]) : null, lines: seen.filter((n) => drawn[n].line).length, solids: seen.filter((n) => !drawn[n].line).length, frame, colours: [...new Set(names.flatMap((n) => [...sheet[n].colours]))], count: names.length }
}

async function test(browser) {
  const svg = (inside, box = '0 0 24 24') => `<svg viewBox="${box}">${inside}</svg>`, line = '<path d="M1 1h9" stroke="#123456" stroke-width="2" stroke-linecap="round" fill="none"/>'
  const cases = [
    ['healthy set', { a: svg(line), b: svg(line), c: svg(line), d: svg(line) }, []],
    ['same set at two scales', { a: svg(line), b: svg(line), c: svg(line), d: svg(line.replace('"2"', '"2.0"')) }, []],
    ['another frame', { a: svg(line), b: svg(line), c: svg('<path d="M0 0" stroke="#123456" stroke-width="4"/>', '0 0 48 48') }, ['different frame']],
    ['every frame different', { a: svg(line), b: svg(line, '0 0 30 24'), c: svg(line, '0 0 24 30') }, ['no common frame']],
    ['odd colour and stroke', { a: svg(line), b: svg(line), c: svg(line), d: svg('<path stroke="#f00" stroke-width="3" stroke-linecap="round"/>') }, ['colour used once', 'stroke width used once']],
    ['short and long colours', { a: svg('<path fill="#abc"/>'), b: svg('<path fill="#AABBCC"/>'), c: svg('<path fill="#abc"/>'), d: svg('<path style="fill:#aabbcc"/>') }, []],
    ['text and image', { a: svg('<text>A</text><path/>'), b: svg('<image href="x"/><path/>') }, ['text', 'embedded image']],
    ['empty and broken', { a: svg(''), b: 'hello' }, ['empty', 'not an SVG']],
  ]
  let bad = 0
  for (const [name, files, expected] of cases) { const got = check(files).remarks.map((r) => r.type); if (got.sort().join() !== expected.sort().join()) { bad++; console.log('FAIL', name, got) } else console.log('OK  ', name) }
  if (browser) {
    const has = async (name, files, remarks, notes) => {
      const r = check(files, await draw(browser, files)), got = [r.remarks, r.notes].map((l) => l.map((x) => `${x.file} ${x.type}`).sort().join('; ')), ok = got[0] === remarks && got[1] === notes
      if (!ok) bad++; console.log(ok ? 'OK  ' : 'FAIL', name, ok ? '' : got); return r
    }
    const ink = (inside) => svg(`<g fill="none" stroke="#123456" stroke-width="2" stroke-linecap="round">${inside}</g>`), square = ink('<path d="M4 4h16v16H4z"/>'), round = ink('<circle cx="12" cy="12" r="9"/>'), full = svg('<rect x="3" y="3" width="18" height="18"/>')
    const three = { a: square, b: round, c: square }
    const big = { ...three, d: ink('<g transform="scale(3)"><path d="M2 2h4v4H2z"/></g>') }
    if (check(big).remarks.length || check(big).resized.join() !== 'd') { bad++; console.log('FAIL', 'without a browser, the enlarged icon is named') } else console.log('OK  ', 'without a browser, the enlarged icon is named')
    await has('drawn: a line enlarged three times', big, 'd stroke width used once', 'd the only solid icon')
    await has('drawn: enlarged, and its line corrected', { ...three, d: ink('<g transform="scale(2)" stroke-width="1"><path d="M2 2h8v8H2z"/></g>') }, '', '')
    await has('drawn: a line that keeps its width', { ...three, d: ink('<g transform="scale(2)"><path vector-effect="non-scaling-stroke" d="M2 2h8v8H2z"/></g>') }, '', '')
    await has('drawn: enlarged through a copy', { ...three, d: ink('<defs><path id="p" d="M2 2h4v4H2z"/></defs><use href="#p" transform="scale(3)"/>') }, 'd stroke width used once', 'd the only solid icon')
    await has('drawn: a width given by a class', { ...three, d: svg('<style>.k{fill:none;stroke:#123456;stroke-width:4;stroke-linecap:round}</style><path class="k" d="M4 4h16v16H4z"/>') }, 'd stroke width used once', 'd the only solid icon')
    await has('drawn: stretched in one direction', { ...three, d: ink('<g transform="scale(1.5 1)"><path d="M3 4h10v16H3z"/></g>') }, 'd stroke width used once; d uneven stroke', '')
    const mixed = await has('drawn: lines and solids are compared apart', { ...three, d: full, e: full, f: svg('<circle cx="12" cy="12" r="10"/>') }, '', '')
    if (`${mixed.lines} ${mixed.solids}` !== '3 3') { bad++; console.log('FAIL', 'three lines, three solids', mixed.lines, mixed.solids) }
    await has('drawn: a line written as an outline is still a line', { ...three, d: svg('<path fill="#123456" fill-rule="evenodd" d="M3 3h18v18H3zM5 5v14h14V5z"/>') }, '', '')
    await has('drawn: one much heavier among lines', { ...three, d: ink('<path d="M4 4h16v16H4zM8 4v16M12 4v16M16 4v16"/>') }, '', 'd more ink than its neighbours')
    await has('drawn: a small one, one at the edge, one aside', { ...three, d: ink('<path d="M8 8h8v8H8z"/>'), e: ink('<path d="M1 4h19v16H1z"/>'), f: ink('<path d="M4 4h10v16H4z"/>') }, '', 'd less ink than its neighbours; d looks smaller than its neighbours; e off centre; e touches the edge of the frame; f off centre')
    await has('drawn: a script inside does not run', { ...three, d: square.replace('<g', '<script>document.body.remove()</script><g onload="document.body.remove()"') }, 'd script', '')
  } else console.log('\nThe measurements in a browser were not tested: add --playwright <folder>.')
  console.log(bad ? `\n${bad} failed` : '\nAll good'); process.exitCode = bad ? 1 : 0
}

if (process.argv[1]?.endsWith('check-icons.mjs')) {
  let o, folder, names, browser
  try { const r = parseArgs({ allowPositionals: true, options: { playwright: { type: 'string' }, test: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } }); o = r.values; folder = r.positionals[0] } catch (e) { stop(e.message + '\n\n' + HELP) }
  if (o.help) { console.log(HELP); process.exit(0) }
  if (!o.test) {
    if (!folder) stop(HELP)
    try { names = readdirSync(folder).filter((f) => f.toLowerCase().endsWith('.svg')).sort() } catch { stop(`Cannot read this folder: ${folder}`) }
    if (!names.length) stop(`No SVG file in ${folder}`)
  }
  if (o.playwright) {
    let pw; try { pw = createRequire(import.meta.url)(resolve(o.playwright)) } catch { stop(`Playwright not found in ${o.playwright}`) }
    const { chromium } = pw.default ?? pw
    try { browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' })) } catch (e) { stop(`The browser did not start: ${e.message.split('\n')[0]}`) }
  }
  try {
    if (o.test) await test(browser)
    else {
      const files = Object.fromEntries(names.map((n) => [n, readFileSync(join(folder, n), 'utf8')])), r = check(files, browser && await draw(browser, files))
      console.log(`${r.count} icons, frame ${r.frame ?? 'unknown'}, ${r.colours.length} colours: ${r.colours.slice(0, 12).join(', ')}${r.colours.length > 12 ? '…' : ''}`)
      const widths = Object.entries(r.widths).sort((a, b) => b[1] - a[1])
      if (widths.length) console.log(`Lines, ${browser ? 'measured as drawn' : 'as written'}, in % of the frame: ${widths.slice(0, 8).map(([w, n]) => `${w} (${n} icon${n > 1 ? 's' : ''})`).join(', ')}${widths.length > 8 ? '…' : ''}`)
      if (browser) console.log(`Ink and margins: ${r.lines} line icons and ${r.solids} solid ones, compared separately`)
      for (const x of r.remarks) console.log(`✗ ${x.file}  ${x.type}${x.detail ? `: ${x.detail}` : ''}`)
      for (const x of r.notes) console.log(`· ${x.file}  ${x.type}: ${x.detail}`)
      if (!browser) console.log(`\nNot measured: the width of the lines once drawn, the share of ink, the margins. Add --playwright <folder> to measure them.${r.resized.length ? `\nThe widths above may be wrong for ${r.resized.join(', ')}: these files enlarge or copy a part of the drawing.` : ''}`)
      if (r.unmeasured?.length) console.log(`\nNot measured, because it could not be drawn or has no viewBox: ${r.unmeasured.join(', ')}`)
      console.log(r.remarks.length || r.notes.length ? '\nLook at each one: a single accent can be intended.' : '\nThe files are consistent. Now look at them side by side.')
      process.exitCode = r.remarks.length ? 1 : 0
    }
  } catch (e) { console.error(`Could not check: ${e.message.split('\n')[0]}`); process.exitCode = 2 } finally { await browser?.close() }
}
