#!/usr/bin/env node
// A page where the user decides, before any code, which parts of a drawing become pictures and which are built in code.
// Exit codes: 0 written, 2 not written.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'

const HELP = `Usage: node parts.mjs <parts.json> [--out parts.html] [--force]

{ "title": "Home page", "language": "en", "drawing": "home.png",
  "parts": [
    { "name": "Workshop photo", "area": [0, 80, 1536, 620], "make": "picture", "why": "Real light and hands", "cost": "1 paid image" },
    { "name": "Title and button", "area": [90, 160, 600, 260], "make": "code", "why": "Must stay readable and translatable" },
    { "name": "Logo", "area": [90, 24, 140, 40], "make": "existing", "file": "img/logo.svg", "agreed": true } ] }

area     x, y, width, height in pixels of the drawing
make     picture (a new file), code, existing (a file you have) or drop
agreed   true for what the user accepted in an earlier round: shown last, folded`
const stop = (m) => { console.error(m); process.exit(2) }
let o, file
try { const r = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, force: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } }); o = r.values; [file] = r.positionals } catch (e) { stop(`${e.message}\nSee --help.`) }
if (o.help) { console.log(HELP); process.exit(0) }
if (!file) stop(HELP)
if (!existsSync(file)) stop(`Not found: ${file}`)
let d; try { d = JSON.parse(readFileSync(file, 'utf8')) } catch (e) { stop(`${file} is not valid JSON: ${e.message}`) }
const base = dirname(resolve(file)), out = resolve(o.out ?? join(base, 'parts.html')), wrong = []
const drawing = typeof d.drawing === 'string' ? resolve(base, d.drawing) : ''
if (!/\.(png|jpe?g|webp|avif)$/i.test(drawing) || !existsSync(drawing)) wrong.push(`drawing "${d.drawing ?? ''}" is not an image I can find`)
d.language ??= 'en'; if (!/^(fr|en)$/.test(d.language)) wrong.push(`language "${d.language}": fr or en`)
if (!Array.isArray(d.parts) || !d.parts.length) wrong.push('"parts" is empty')
else d.parts.forEach((p, i) => {
  const where = `part ${i + 1}${p?.name ? ` "${p.name}"` : ''}`
  if (!p?.name) wrong.push(`${where}: give it a name`)
  if (!Array.isArray(p?.area) || p.area.length !== 4 || p.area.some((n) => !(n >= 0)) || !p.area[2] || !p.area[3]) wrong.push(`${where}: area is [x, y, width, height]`)
  if (!/^(picture|code|existing|drop)$/.test(p?.make)) wrong.push(`${where}: make is picture, code, existing or drop`)
  if (p?.make === 'picture' && !p.cost) wrong.push(`${where}: say what the picture costs, or "no cost"`)
})
if (d.parts?.length && new Set(d.parts.map((p) => p?.name)).size < d.parts.length) wrong.push('two parts have the same name')
if (existsSync(out) && !o.force) wrong.push(`${out} exists already: --force replaces it, --out writes elsewhere`)
if (wrong.length) stop('Nothing written.\n' + wrong.map((w) => '✗ ' + w).join('\n'))
d.drawing = relative(dirname(out), drawing).split(sep).map(encodeURIComponent).join('/')
const template = readFileSync(new URL('../assets/parts.html', import.meta.url), 'utf8'), json = JSON.stringify(d, null, 2).replaceAll('<', '\\u003c')
try { writeFileSync(out, template.replace(/(<script type="application\/json" id="data">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}\n${json}\n${b}`)) } catch (e) { stop(`Cannot write ${out}: ${e.message}`) }
console.log(`${d.parts.length} parts in ${out}`)
