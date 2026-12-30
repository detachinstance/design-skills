#!/usr/bin/env node
// Checks what can be checked in a README without opening a browser or the network.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const HELP = `Usage: node check-readme.mjs README.md [more files] [--json]
Reports missing files, broken links to headings, images without a description, risky SVG content,
heavy images, personal paths and keys. Websites are not visited.
Exit codes: 0 nothing found, 1 something to look at, 2 could not run.`
const MB = 1024 * 1024

const blank = (s) => s.replace(/[^\n]/g, ' ')
const withoutCode = (t) => t.replace(/^( {0,3})(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\2[^\n]*$/gm, blank).replace(/(`+)(?!`)[^\n]*?[^`]\1(?!`)/g, blank).replace(/<!--[\s\S]*?-->/g, blank)

// The address GitHub gives to a heading.
export function anchors(text) {
  const seen = new Map(), out = new Set()
  const add = (title) => {
    const plain = title.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/[`*]/g, '').trim()
    const slug = plain.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-')
    const n = seen.get(slug) ?? 0; seen.set(slug, n + 1); out.add(n ? `${slug}-${n}` : slug)
  }
  // Inline code counts in a heading, so only fenced blocks are removed here.
  const t = text.replace(/^( {0,3})(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\2[^\n]*$/gm, blank)
  for (const m of t.matchAll(/^ {0,3}#{1,6}[ \t]+(.+?)[ \t]*#*[ \t]*$|^(.+)\n(?:=+|-{2,})[ \t]*$|<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gm)) add(m[1] ?? m[2] ?? m[3])
  for (const m of t.matchAll(/\b(?:id|name)=["']([^"']+)["']/g)) out.add(m[1])
  return out
}

export function checkSvg(source) {
  const found = [], s = source.replace(/<!--[\s\S]*?-->/g, '')
  if (/<script\b/i.test(s)) found.push('contains a script, which GitHub does not run')
  if (/<foreignObject\b/i.test(s)) found.push('contains HTML (foreignObject), which may not appear')
  if (/@import|@font-face/i.test(s)) found.push('loads a font, which GitHub blocks: use system fonts or outlines')
  if (/<(?:image|use)\b[^>]*href=["'](?!#|data:)/i.test(s)) found.push('refers to another file, which will be missing')
  if (/<animate|@keyframes/i.test(s)) found.push('is animated: check it on GitHub, or use a GIF')
  if (!/<svg\b[^>]*\bviewBox=/i.test(s)) found.push('has no viewBox, so it will not scale')
  return found
}

export function check(file) {
  const source = readFileSync(file, 'utf8'), text = withoutCode(source), folder = dirname(resolve(file)), found = []
  const add = (at, type, detail) => found.push({ file, line: source.slice(0, at).split('\n').length, type, detail })
  const links = [], own = anchors(source)
  const refs = new Map([...text.matchAll(/^ {0,3}\[([^\]]+)\]:\s*<?([^\s>]+)>?/gm)].map((m) => [m[1].toLowerCase(), m[2]]))
  const image = (at, src, alt) => {
    if (alt === null) add(at, 'image without a description', src)
    else if (/^(image|img|screenshot|capture|banner|hero|logo|photo)?\.?(png|jpe?g|svg|gif)?$/i.test(alt.trim()) && alt.trim()) add(at, 'description says nothing', `"${alt}"`)
    links.push([at, src, true])
  }
  for (const m of text.matchAll(/(!?)\[((?:[^\[\]]|\[[^\]]*\](?:\([^)]*\))?)*)\]\(\s*<?((?:[^\s()<>]|\([^\s()]*\))+)>?(?:\s+["'(][^)]*)?\)/g)) {
    if (m[1]) image(m.index, m[3], m[2] || null)
    else {
      links.push([m.index, m[3], false])
      for (const i of m[2].matchAll(/!\[([^\]]*)\]\(\s*([^\s)]+)[^)]*\)/g)) image(m.index, i[2], i[1] || null)
    }
  }
  for (const m of text.matchAll(/(!?)\[([^\]]+)\]\[([^\]]*)\]/g)) { const to = refs.get((m[3] || m[2]).toLowerCase()); if (to) m[1] ? image(m.index, to, m[2]) : links.push([m.index, to, false]) }
  const attr = (tag, n) => tag.match(new RegExp(`\\b${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.slice(1).find((x) => x !== undefined) ?? null
  for (const m of text.matchAll(/<img\b[^>]*>/gi)) { const src = attr(m[0], 'src'); if (src) image(m.index, src, attr(m[0], 'alt')) }
  for (const m of text.matchAll(/<source\b[^>]*>/gi)) for (const s of (attr(m[0], 'srcset') ?? '').split(',')) if (s.trim()) links.push([m.index, s.trim().split(/\s+/)[0], true])
  for (const m of text.matchAll(/<a\b[^>]*>/gi)) { const to = attr(m[0], 'href'); if (to) links.push([m.index, to, false]) }

  const looked = new Set()
  for (const [at, raw, isImage] of links) {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) { if (/^http:/i.test(raw)) add(at, 'link without https', raw); continue }
    let path, hash
    try { [path, hash] = raw.split('#').map(decodeURIComponent) } catch { add(at, 'unreadable link', raw); continue }
    path = path.split('?')[0]
    // A path that starts with / means the root of the repository.
    let root = folder; while (path.startsWith('/') && !existsSync(join(root, '.git')) && dirname(root) !== root) root = dirname(root)
    const target = path ? (path.startsWith('/') ? join(root, path) : join(folder, path)) : resolve(file)
    if (!existsSync(target)) { add(at, isImage ? 'missing image' : 'missing file', raw); continue }
    if (hash && !isImage && (!path || /\.md$/i.test(target)) && !/^L\d+/.test(hash)) {
      const known = path ? anchors(readFileSync(target, 'utf8')) : own
      if (!known.has(hash) && !known.has(hash.toLowerCase())) add(at, 'link to a heading that does not exist', raw)
    }
    if (isImage && !looked.has(target)) {
      looked.add(target)
      const size = statSync(target).size
      if (size > 5 * MB) add(at, 'very heavy image', `${raw}: ${(size / MB).toFixed(1)} MB`)
      else if (size > (extname(target) === '.gif' ? 3 : 1) * MB) add(at, 'heavy image', `${raw}: ${(size / MB).toFixed(1)} MB`)
      if (extname(target).toLowerCase() === '.svg') for (const f of checkSvg(readFileSync(target, 'utf8'))) add(at, 'SVG', `${raw} ${f}`)
    }
  }
  for (const m of source.matchAll(/(?:\/Users\/|\/home\/|[A-Z]:\\Users\\)(?!(?:you|user|username|name|me|vous|nom)\b)[\w.-]+/g)) add(m.index, 'personal path', m[0])
  for (const m of source.matchAll(/\b(?:sk-[\w-]{20,}|gh[pousr]_\w{30,}|github_pat_\w{30,}|AKIA[0-9A-Z]{16}|AIza[\w-]{30,}|xox[bpa]-[\w-]{20,})/g)) add(m.index, 'possible key', `${m[0].slice(0, 6)}…`)
  for (const m of source.matchAll(/^[ \t]*\$ \S.*$/gm)) if (!text.slice(m.index, m.index + m[0].length).trim()) add(m.index, 'command that copies badly', `${m[0].trim().slice(0, 50)}: remove the $`)
  if (!own.size) add(0, 'no heading', 'the page has no title')
  return found.sort((a, b) => a.line - b.line)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
    if (o.help) { console.log(HELP); process.exit(0) }
    if (!positionals.length) throw new Error(HELP)
    const found = positionals.flatMap(check)
    if (o.json) console.log(JSON.stringify(found, null, 2))
    else {
      for (const f of found) console.log(`${f.file}:${f.line}  ${f.type}: ${f.detail}`)
      console.log(found.length ? `\n${found.length} to look at.` : 'Nothing found. Read the page as a stranger would, and try the first command.')
    }
    process.exitCode = found.length ? 1 : 0
  } catch (e) { console.error(e.message); process.exitCode = 2 }
}
