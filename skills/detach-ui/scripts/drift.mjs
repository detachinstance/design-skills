#!/usr/bin/env node
// Does a design document still describe the code? Reads both as text, changes nothing.
// Exit codes: 0 they agree, 1 something to look at, 2 could not run.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'

const HELP = `Usage: node drift.mjs <DESIGN.md> <folder of the code> [more folders] [--json]
  ✗ the document gives a value or a name that the code contradicts
  · a colour or a font lives on one side only, a font is loaded by nothing,
    a corner or a shadow goes against a line of the document`
const stop = (m) => { console.error(m); process.exit(2) }
let o, doc, folders
try { const r = parseArgs({ allowPositionals: true, options: { json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } }); o = r.values; [doc, ...folders] = r.positionals } catch (e) { stop(`${e.message}\nSee --help.`) }
if (o.help) { console.log(HELP); process.exit(0) }
if (!doc || !folders.length) stop(HELP)
for (const f of [doc, ...folders]) if (!existsSync(f)) stop(`Not found: ${f}`)

const SKIP = /^(node_modules|dist|build|out|coverage|vendor|\..*)$/, CODE = /^\.(css|scss|sass|less|[cm]?[jt]sx?|vue|svelte|astro|html?)$/
const walk = (f) => statSync(f).isDirectory() ? readdirSync(f).filter((n) => !SKIP.test(n)).flatMap((n) => walk(join(f, n))) : CODE.test(extname(f)) && !/\.min\./.test(f) && statSync(f).size < 1.5e6 ? [f] : []
const files = folders.flatMap(walk).filter((f) => resolve(f) !== resolve(doc))
if (!files.length) stop('No code file found there')
const text = readFileSync(doc, 'utf8'), code = files.map((f) => [f, readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')])

const two = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')
const COLOUR = /#[\da-f]{3,8}\b|rgba?\(\s*\d+[\s,]+\d+[\s,]+\d+[^)]*\)/gi
// One way to write a colour. Transparency is left out: the same ink at 60 % is the same ink.
const same = (c) => c[0] === '#' ? '#' + (c.length < 6 ? [...c.slice(1, 4)].map((x) => x + x).join('') : c.slice(1, 7)).toLowerCase() : '#' + c.match(/\d+/g).slice(0, 3).map(two).join('')
const colours = (t) => (t.match(COLOUR) ?? []).filter((c) => c[0] !== '#' || [4, 5, 7, 9].includes(c.length)).map(same)
const plain = (v) => { const c = colours(v); return c.length ? c[0] : v.trim().toLowerCase().replace(/^(-?[\d.]+)rem$/, (_, n) => +n * 16 + 'px').replace(/^0px$/, '0') }

const names = new Map() // variable -> its values in the code. Several are normal: light, dark, small screens
for (const [f, t] of code) for (const m of t.matchAll(/(--[\w-]+)\s*:\s*([^;}\n]+)/g)) (names.get(m[1]) ?? names.set(m[1], []).get(m[1])).push({ value: plain(m[2]), file: f })
const used = new Map(); for (const [f, t] of code) for (const c of colours(t)) { const u = used.get(c) ?? used.set(c, { times: 0, file: f }).get(c); u.times++ }
const fonts = new Map(); for (const [f, t] of code) for (const m of [...t.matchAll(/font-?family["']?\s*:\s*["'`]?([^;}\n]+)/gi), ...t.matchAll(/(?<![\w-])font\s*:\s*[^;}\n]*?\d(?:px|r?em|%|pt|vw|\))(?:\s*\/\s*[\d.]+(?:px|r?em|%)?)?\s+([^;}\n\d]+)/gi)]) { const name = m[1].split(',')[0].replace(/["'`\\]/g, '').trim(); if (name && !/^(var\(|inherit|initial|unset|\$|\{|system-ui|sans-serif|serif|monospace|ui-|-apple-system)/i.test(name)) fonts.set(name, f) }

const out = [], say = (level, subject, detail, line) => out.push({ level, subject, detail, ...(line && { line }) })
const told = new Set(), wrong = new Set()
text.split('\n').forEach((l, i) => {
  const found = [...l.matchAll(/--[a-z][\w-]*/gi)].filter((m) => !/[\w/-]$/.test(l.slice(0, m.index)))
  found.forEach((m, k) => {
    const name = m[0], after = l.slice(m.index + name.length, found[k + 1]?.index), value = after.match(/#[\da-f]{3,8}\b|rgba?\([^)]*\)|(?<![\w.-])-?\d*\.?\d+(?:px|rem)\b/i)?.[0]
    if (!names.has(name)) { if (!told.has(name) && !/^--[\w-]*\*?$/.test(after.startsWith('*') ? name + '*' : '')) say('fault', name, 'named in the document, not defined in the code', i + 1); told.add(name); return }
    const now = names.get(name).filter((v) => !v.value.startsWith('var('))
    if (value && now.length && !now.some((v) => v.value === plain(value))) wrong.add(plain(value)) && say('fault', name, `document ${value}, code ${[...new Set(now.map((v) => v.value))].join(' or ')}`, i + 1)
  })
})
const written = new Set(colours(text))
for (const c of written) if (!used.has(c) && !wrong.has(c)) say('remark', c, 'in the document, never used in the code', text.split('\n').findIndex((l) => colours(l).includes(c)) + 1)
if (written.size) for (const [c, u] of [...used].sort((a, b) => b[1].times - a[1].times)) if (u.times >= 3 && !written.has(c) && !/^#(000000|ffffff)$/.test(c)) say('remark', c, `${u.times} times in the code, absent from the document, first in ${relative(process.cwd(), u.file)}`)
const rare = written.size ? [...used].filter(([c, u]) => u.times < 3 && !written.has(c) && !/^#(000000|ffffff)$/.test(c)) : []
if (rare.length) say('remark', 'rare colours', `once or twice in the code, absent from the document: ${rare.slice(0, 8).map(([c, u]) => `${c} in ${relative(process.cwd(), u.file)}`).join(', ')}${rare.length > 8 ? `, and ${rare.length - 8} more` : ''}`)
for (const [name, f] of fonts) if (!text.toLowerCase().includes(name.toLowerCase())) say('remark', name, `font of the code, absent from the document, in ${relative(process.cwd(), f)}`)

// Fonts that no file loads: visitors get the next one in the list. Those that come with a computer are left out.
const all = code.map(([, t]) => t).join('\n'), OWNED = /^(arial|helvetica|times|georgia|courier|verdana|tahoma|trebuchet|palatino|garamond|menlo|monaco|consolas|segoe|avenir|futura|gill sans|optima|sf |san francisco|impact)/i
const literal = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
for (const [name, f] of fonts) if (!OWNED.test(name) && !new RegExp(`@font-face[^}]*${literal(name)}|family=[^"'\\s]*${literal(name.replace(/ /g, '+'))}|fontsource[^"']*/${literal(name.replace(/ /g, '-'))}|import[^;]*\\b${literal(name.replace(/ /g, '_'))}\\b[^;]*next/font`, 'i').test(all)) say('remark', name, `nothing in the files read loads this font, named in ${relative(process.cwd(), f)}`)
// Two kinds of sentence that can be read safely: the size of the corners, and "no shadow".
text.split('\n').forEach((l, i) => {
  if (/\b(corners?|radius|radii|rounded|arrondis?|rayons?)\b/i.test(l)) {
    const allowed = new Set((l.match(/\d*\.?\d+(?:px|rem)\b/gi) ?? []).map(plain)), other = new Map()
    if (allowed.size) for (const m of all.matchAll(/border-radius\s*:\s*([^;}\n]+)/g)) for (const v of m[1].match(/\d*\.?\d+(?:px|rem)\b/g) ?? []) if (!allowed.has(plain(v)) && parseFloat(plain(v)) < 99 && parseFloat(v)) other.set(plain(v), (other.get(plain(v)) ?? 0) + 1)
    if (other.size) say('remark', 'corners', `document ${[...allowed].join(', ')}, code also ${[...other].map(([v, n]) => `${v} (${n})`).join(', ')}`, i + 1)
  }
  if (/\b(never|no|without|aucune?|jamais|sans|pas)\b[^.]{0,20}\b(shadows?|ombres?)\b/i.test(l)) { const n = [...all.matchAll(/box-shadow\s*:\s*(?!none|inset|0\s*[;}])[^;}\n]+/g)].length; if (n) say('remark', 'shadow', `refused by the document, ${n} in the code`, i + 1) }
})

if (o.json) console.log(JSON.stringify({ files: files.length, variables: names.size, findings: out }, null, 2))
else {
  for (const f of out) console.log(`${f.level === 'fault' ? '✗' : '·'} ${f.subject}: ${f.detail}${f.line ? ` (line ${f.line})` : ''}`)
  console.log(`${out.length ? '' : 'The values of the document and of the code agree. '}${files.length} files read. Spaces, text sizes, where a colour may be used and every other rule written as a sentence remain to be compared by eye.`)
}
process.exitCode = out.length ? 1 : 0
