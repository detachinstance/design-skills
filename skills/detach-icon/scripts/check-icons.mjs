#!/usr/bin/env node
// Compares the SVG files of a folder. Exit codes: 0 consistent, 1 to look at, 2 could not check. Usage: node check-icons.mjs folder/ | --test
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export function check(files) { // { name: svg }
  const remarks = [], add = (file, type, detail) => remarks.push({ file, type, detail }), sheet = {}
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
    const scale = box ? box[2] : 1
    sheet[name] = {
      frame: box ? `${box[2]} × ${box[3]}` : null,
      colours: new Set([...values('fill'), ...values('stroke'), ...values('stop-color')].filter((c) => !/^(none|transparent|inherit|url\()/.test(c)).map(full)),
      strokes: new Set(values('stroke-width').map(parseFloat).filter((n) => n > 0).map((n) => +(n / scale * 100).toFixed(1))),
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
  const middle = names.map((n) => sheet[n].size).sort((a, b) => a - b)[Math.floor(names.length / 2)]
  for (const n of names) if (sheet[n].size > 20000 && sheet[n].size > middle * 4) add(n, 'much heavier than the others', `${Math.round(sheet[n].size / 1024)} KB: more detailed, or badly traced?`)
  return { remarks, frame, colours: [...new Set(names.flatMap((n) => [...sheet[n].colours]))], count: names.length }
}

function test() {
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
  console.log(bad ? `\n${bad} failed` : '\nAll good'); process.exitCode = bad ? 1 : 0
}

if (process.argv[1]?.endsWith('check-icons.mjs')) {
  const folder = process.argv[2]
  if (folder === '--test') test()
  else if (folder === '--help') console.log('Usage: node check-icons.mjs folder/ | --test\n\nCompares frames, colours, stroke widths and line ends of the SVG files in a folder, and finds text, images, scripts and empty files.\nReads only. Exit codes: 0 consistent, 1 something to look at, 2 could not check.')
  else {
    let names
    try { names = readdirSync(folder).filter((f) => f.toLowerCase().endsWith('.svg')).sort() } catch { console.error(folder ? `Cannot read this folder: ${folder}` : 'Usage: node check-icons.mjs folder/'); process.exit(2) }
    if (!names.length) { console.error(`No SVG file in ${folder}`); process.exit(2) }
    const r = check(Object.fromEntries(names.map((n) => [n, readFileSync(join(folder, n), 'utf8')])))
    console.log(`${r.count} icons, frame ${r.frame ?? 'unknown'}, ${r.colours.length} colours: ${r.colours.slice(0, 12).join(', ')}${r.colours.length > 12 ? '…' : ''}`)
    for (const x of r.remarks) console.log(`✗ ${x.file}  ${x.type}${x.detail ? `: ${x.detail}` : ''}`)
    console.log(r.remarks.length ? '\nLook at each one: a single accent can be intended.' : '\nThe files are consistent. Now look at them side by side.')
    process.exitCode = r.remarks.length ? 1 : 0
  }
}
