#!/usr/bin/env node
// Puts several directions on one page to choose from. Exit codes: 0 written, 1 written with something to look at, 2 not written.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'

const HELP = `Usage: node compare.mjs <folder | directions.json | a.html b.html c.png …> [options]
  --title <text>      name of this round, repeated in the sentence the person copies
  --language fr|en    language of the page (en)
  --out <file>        default: compare.html next to the directions
  --force             replace an existing page
  --help

A folder is read through its directions.json, or else through its HTML files.
directions.json, everything optional except one source per direction:
{ "title": "Home page, round 1", "language": "fr", "start": "npm run dev",
  "directions": [
    { "file": "a.html", "name": "The drawer", "idea": "Every tool in its slot.", "fonts": ["Archivo 700"],
      "palette": ["#f4f1ea", "#1b1b1b"], "traits": ["dense"], "strength": "…", "cost": "…", "recommended": true },
    { "url": "http://localhost:3000/", "name": "Site today", "current": true },
    { "image": "c.png", "name": "Drawing only" },
    { "file": "app.html", "screen": "390x844" } ] }`
const stop = (m) => { console.error(m); process.exit(2) }

let o, inputs
try {
  const read = parseArgs({ allowPositionals: true, options: { title: { type: 'string' }, language: { type: 'string' }, out: { type: 'string' }, force: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  o = read.values; inputs = read.positionals
} catch (e) { stop(`${e.message}\nSee --help.`) }
if (o.help) { console.log(HELP); process.exit(0) }
if (!inputs.length) stop(HELP)
for (const i of inputs) if (!existsSync(i)) stop(`Not found: ${i}`)

const PICTURE = /\.(png|jpe?g|webp|avif)$/i, PAGE = /\.html?$/i
let base, data
const folder = inputs.length === 1 && statSync(inputs[0]).isDirectory() && resolve(inputs[0])
const list = folder ? existsSync(join(folder, 'directions.json')) && join(folder, 'directions.json') : /\.json$/i.test(inputs[0]) && resolve(inputs[0])
if (list) {
  base = dirname(list)
  try { data = JSON.parse(readFileSync(list, 'utf8')) } catch (e) { stop(`${basename(list)} is not valid JSON: ${e.message}`) }
} else {
  const files = folder ? readdirSync(folder).filter((f) => PAGE.test(f) && f !== 'compare.html').sort().map((f) => join(folder, f)) : inputs.map((f) => resolve(f))
  base = folder || dirname(files[0])
  data = { directions: files.map((f) => PICTURE.test(f) ? { image: relative(base, f) } : { file: relative(base, f) }) }
}

// Say everything that is wrong at once.
const wrong = [], look = []
if (!Array.isArray(data?.directions) || !data.directions.length) stop('No direction to show. See --help for the expected list.')
data.title = o.title ?? data.title ?? ''
data.language = o.language ?? data.language ?? 'en'
if (!/^(fr|en)$/.test(data.language)) wrong.push(`language "${data.language}": fr or en`)
const target = resolve(o.out ?? join(base, 'compare.html'))
data.directions = data.directions.map((d, i) => {
  const where = `direction ${i + 1}`, kinds = ['file', 'url', 'image'].filter((k) => d?.[k])
  if (kinds.length !== 1) { wrong.push(`${where}: give one of file, url or image`); return d }
  const [kind] = kinds, made = { ...d }
  if (kind === 'url') {
    let u; try { u = new URL(d.url) } catch { /* told below */ }
    if (!u || !/^https?:$/.test(u.protocol) || !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname)) wrong.push(`${where}: "${d.url}" must be an address on this computer, like http://localhost:3000/`)
    if (!data.start) look.push(`${where}: add "start", the command that runs the server`)
  } else {
    const file = resolve(base, d[kind])
    if (!existsSync(file)) { wrong.push(`${where}: ${d[kind]} not found`); return d }
    if (!(kind === 'image' ? PICTURE : PAGE).test(file)) wrong.push(`${where}: ${d[kind]} is not ${kind === 'image' ? 'an image' : 'an HTML page'}`)
    if (file === target) wrong.push(`${where}: the page would replace this direction, choose another --out`)
    if (kind === 'file') {
      const html = readFileSync(file, 'utf8')
      made.name ??= html.match(/<title[^>]*>([^<]+)</i)?.[1].trim().replace(/&(lt|gt|quot|amp|#39);/g, (_, e) => ({ lt: '<', gt: '>', quot: '"', amp: '&', '#39': "'" })[e])
      const far = [...html.matchAll(/(?:src|href)\s*=\s*["'](https?:\/\/[^"']+)|url\(\s*["']?(https?:\/\/[^"')]+)/gi)].filter((m) => !/<a\b[^>]*$/i.test(html.slice(0, m.index)) && !/rel=["'](canonical|alternate)/i.test(html.slice(html.lastIndexOf('<', m.index), html.indexOf('>', m.index))))
      if (far.length) look.push(`${where}: needs the network for ${(far[0][1] ?? far[0][2]).slice(0, 80)}${far.length > 1 ? ` and ${far.length - 1} more` : ''}`)
    }
    made[kind] = relative(dirname(target), file).split(sep).map(encodeURIComponent).join('/')
  }
  made.name ??= basename(d[kind], extname(d[kind])) || d[kind]
  if (d.screen && !/^\d{2,5}x\d{2,5}$/.test(d.screen)) wrong.push(`${where}: screen "${d.screen}", write it like 390x844`)
  for (const c of [].concat(d.palette ?? [])) if (!/^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(c)) wrong.push(`${where}: "${c}" is not a colour like #1b1b1b`)
  return made
})
const names = data.directions.map((d) => d?.name)
for (const n of new Set(names.filter((x, i) => names.indexOf(x) !== i))) wrong.push(`two directions are called "${n}"`)
if (existsSync(target) && !o.force) wrong.push(`${target} exists already: --force replaces it, --out writes elsewhere`)
if (wrong.length) stop('Nothing written.\n' + wrong.map((w) => '✗ ' + w).join('\n'))

const template = readFileSync(new URL('../assets/compare.html', import.meta.url), 'utf8')
const json = JSON.stringify(data, null, 2).replaceAll('<', '\\u003c')
try { writeFileSync(target, template.replace(/(<script type="application\/json" id="data">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}\n${json}\n${b}`)) } catch (e) { stop(`Cannot write ${target}: ${e.message}`) }
console.log(`${data.directions.length} directions in ${target}`)
for (const l of look) console.log('· ' + l)
process.exitCode = look.length ? 1 : 0
