// Used by check-skill.mjs --deep and by packaging. Reads a skill the way a reviewer would: size, order, repetition, keys.
// Most findings are notes, because a reader may have a good reason. Only keys, bad data and a broken version are problems.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'

const SKIP = new Set(['.git', '.venv', 'node_modules', '.DS_Store', '__pycache__', 'dist'])
const TEXT = /\.(md|m?js|ts|tsx|py|sh|ps1|json|ya?ml|toml|ini|conf|cfg|properties|html|css|txt|rb|go|rs|swift|java|kt|xml|csv|pem|key|asc)$|(^|\/)(Dockerfile|Makefile|\.env[^/]*)$/i
const LIMITS = { usual: { lines: 500, section: 120, paragraph: 1200, heading: 4, list: 4 }, simple: { lines: 300, section: 70, paragraph: 600, heading: 3, list: 3 } }
const KEYS = /\b(xox[abprs]-[\w-]{20,}|glpat-[\w-]{20,}|npm_[A-Za-z0-9]{30,}|ASIA[A-Z0-9]{16}|(?:sk|rk)_live_[A-Za-z0-9]{16,})/g
const ASSIGNED = /^[ \t]*(?:export\s+|(?:const|let|var)\s+)?["']?([\w-]*(?:secret(?:[_-]?key)?|pass(?:word|wd|phrase)|(?:auth|access|bearer|refresh)[_-]?token|api[_-]?key))["']?\s*[:=]\s*["']?([\w./+=:@-]{16,})["']?\s*[,;]?\s*$/gim
const PRETEND = /example|sample|placeholder|replace|your[_-]|dummy|fake|xxxx|process\.env|environ/i
const AGENTS = 'Claude(?: Code)?|Codex|Cursor|ChatGPT|Windsurf|Gemini(?: CLI)?|Copilot'
const TIED = new RegExp(`\\b(?:only (?:in|with|works in)|requires?|must (?:use|run in))\\s+(?:${AGENTS})\\b|~/\\.(?:claude|codex|cursor|gemini)/`, 'i')

const walk = (d) => readdirSync(d, { withFileTypes: true }).filter((e) => !SKIP.has(e.name)).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.isFile() ? [join(d, e.name)] : []))
const plain = (t) => t.replace(/\]\([^)]*\)/g, ']').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

// Paragraphs and list items outside code, tables and headings, with their line number.
function paragraphs(text) {
  const out = []
  let code = false, open = null
  text.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) { code = !code; open = null; return }
    if (code || !line.trim() || /^\s*(#{1,6}\s|\|)/.test(line)) { open = null; return }
    if (!open || /^\s*([-*+]|\d+[.)])\s/.test(line)) out.push(open = { line: i + 1, text: '' })
    open.text += ` ${line}`
  })
  return out.map((p) => ({ ...p, text: plain(p.text) })).filter((p) => p.text)
}

const triples = (t) => { const w = t.split(' '); return new Set(w.slice(2).map((_, i) => w.slice(i, i + 3).join(' '))) }
function alike(a, b) {
  let both = 0
  for (const x of a) if (b.has(x)) both++
  return both / (a.size + b.size - both || 1)
}

export function deepCheck(folder, { pub = false, simple = false } = {}) {
  folder = resolve(folder)
  const problems = [], notes = [], main = join(folder, 'SKILL.md')
  const say = (list, file, detail) => list.push({ file, detail })
  if (!existsSync(main)) return { problems, notes }
  const at = (f) => relative(folder, f).split(sep).join('/')
  const texts = new Map(walk(folder).filter((f) => TEXT.test(at(f)) && basename(f) !== 'LICENSE').map((f) => [f, readFileSync(f, 'utf8').replace(/\r\n/g, '\n')]))
  const [, head = '', body = ''] = texts.get(main).match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/) ?? []

  // Header
  for (const [, key] of head.matchAll(/^([\w-]+):/gm)) if (!['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'].includes(key)) say(notes, 'SKILL.md', `header: "${key}" is not a common field, some agents may refuse it`)
  const description = head.match(/^description:[ \t]*(.*(?:\n[ \t]+.*)*)/m)?.[1] ?? ''
  if (/[<>]/.test(description.replace(/^[>|][+-]?\s*\n/, ''))) say(notes, 'SKILL.md', 'description: angle brackets are refused by some agents')
  if (description.length > 800) say(notes, 'SKILL.md', `description: ${description.length} characters loaded in every conversation. About 300 per language is enough`)
  if (!/\bnot (for|when)\b|\bdo(es)? not\b|\bdon.t\b|only when|\bpas (pour|quand)\b|\bne pas\b|\bsauf\b|uniquement/i.test(description)) say(notes, 'SKILL.md', 'description: does not say when to leave the task to something else')
  const version = head.match(/^[ \t]+version:[ \t]*(.*)$/m)?.[1]
  if (version !== undefined && !/^("?)\d+\.\d+\.\d+\1$/.test(version.trim())) say(problems, 'SKILL.md', `version ${version.trim()}: three numbers, plain or in double quotes, nothing after`)
  if (/^metadata:[ \t]*\{/m.test(head)) say(problems, 'SKILL.md', 'metadata: one value per line, many tools read the version line by line')

  // Shape of the main page
  const limit = LIMITS[simple ? 'simple' : 'usual'], lines = body.split('\n'), found = paragraphs(body)
  const heads = [], marks = lines.map((l) => /^\s*(```|~~~)/.test(l))
  let code = false
  lines.forEach((l, i) => { if (marks[i]) code = !code; else if (!code && /^#{1,6}\s/.test(l)) heads.push([i, l.match(/^#+/)[0].length]) })
  const longest = Math.max(...[-1, ...heads.map(([i]) => i)].map((i, n, all) => (all[n + 1] ?? lines.length) - i - 1))
  const big = found.reduce((a, p) => (p.text.length > a.text.length ? p : a), { text: '' })
  const nested = Math.max(0, ...lines.map((l) => { const m = l.match(/^(\s*)([-*+]|\d+[.)])\s/); return m ? 1 + Math.floor(m[1].replace(/\t/g, '    ').length / 2) : 0 }))
  if (lines.length > limit.lines) say(notes, 'SKILL.md', `${lines.length} lines, ${limit.lines} at most here`)
  if (longest > limit.section) say(notes, 'SKILL.md', `a section of ${longest} lines: add a heading or move details to references/`)
  if (big.text.length > limit.paragraph) say(notes, 'SKILL.md', `a paragraph of ${big.text.length} characters: one action per instruction`)
  if (heads.some(([, d]) => d > limit.heading)) say(notes, 'SKILL.md', `headings deeper than ${limit.heading} levels`)
  if (nested > limit.list) say(notes, 'SKILL.md', `lists nested ${nested} levels deep`)

  // Pages: reachable, with a table of contents when long, nothing said twice
  const pages = [...texts].filter(([f]) => f.endsWith('.md')), reached = new Set(), queue = [main]
  while (queue.length) {
    const page = queue.pop()
    if (reached.has(page) || !texts.has(page)) continue
    reached.add(page)
    for (const m of texts.get(page).matchAll(/\]\(([^)\s#]+)[^)]*\)|`((?:references|assets)\/[^`\s]+\.md)`/g)) if (!/^[a-z]+:/i.test(m[1] ?? '')) queue.push(m[1] ? resolve(dirname(page), m[1]) : join(folder, m[2]))
  }
  for (const [f, t] of pages) {
    const name = at(f), n = t.split('\n').length
    if (name.startsWith('references/') && !reached.has(f)) say(notes, name, 'no path from SKILL.md leads here')
    if (name.startsWith('references/') && n > 200 && !/^#{1,3}\s*(table of contents|contents|on this page|sommaire|table des matières)\s*$/im.test(t)) say(notes, name, `${n} lines without a list of contents`)
    if (!name.includes('/') && !/^(SKILL|README[\w.-]*|LICENSE|NOTICE|CHANGELOG)\.md$/i.test(name)) say(notes, name, 'a page at the root: references/ is where agents look')
    const prose = t.replace(/```[\s\S]*?```/g, '')
    if (/^#{1,6}\s*(change ?log|version history|revision history|historique|journal des modifications)\s*$/im.test(prose) && !/^CHANGELOG/i.test(name)) say(notes, name, 'contains its own history: keep the rules in force, the past belongs to git')
    if (/\bTODO\b|\{\{\w+\}\}/.test(prose.replace(/`[^`\n]*`/g, '')) && !name.startsWith('assets/')) say(notes, name, 'still contains something to fill in')
    if (!/README/i.test(name) && !/^compatibility:/m.test(head)) prose.split('\n').forEach((l, i) => { if (TIED.test(l)) say(notes, name, `line ${i + 1} depends on one agent: describe the ability needed, or declare it in compatibility`) })
  }
  const blocks = pages.flatMap(([f, t]) => paragraphs(t.replace(/^---\n[\s\S]*?\n---(?=\n)/, (h) => h.replace(/.+/g, ''))).filter((p) => p.text.length >= 80).map((p) => ({ ...p, file: at(f), set: triples(p.text) })))
  // ponytail: compares every pair, fine for a skill, slow beyond a few thousand paragraphs.
  for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
    const [a, b] = [blocks[i], blocks[j]]
    if (a.text === b.text) say(notes, `${b.file}:${b.line}`, `same paragraph as ${a.file}:${a.line}: keep one and link to it`)
    else if (a.file !== b.file && Math.min(a.text.length, b.text.length) >= 200 && alike(a.set, b.set) > 0.7) say(notes, `${b.file}:${b.line}`, `almost the same as ${a.file}:${a.line}: keep one and link to it`)
  }

  // Keys. Only the name is printed, never the value.
  for (const [f, t] of texts) {
    if (/(^|\/)(test|check)[^/]*\.\w+$/.test(at(f))) continue
    for (const [m] of t.matchAll(KEYS)) if (!PRETEND.test(m)) say(problems, at(f), `looks like a key: ${m.slice(0, 6)}…`)
    for (const m of t.matchAll(ASSIGNED)) if (!PRETEND.test(m[2]) && /\d/.test(m[2])) say(problems, at(f), `line ${t.slice(0, m.index).split('\n').length}: ${m[1]} seems to have its real value`)
    if (/(^|\/)(\.netrc|\.npmrc|\.pypirc|\.git-credentials|secrets\.json|service-account\.json|id_(rsa|ed25519))$/.test(at(f))) say(problems, at(f), 'this kind of file holds keys')
  }
  for (const f of walk(folder)) if (/^(\.netrc|\.npmrc|\.pypirc|\.git-credentials|id_(rsa|ed25519))$/.test(basename(f)) && !texts.has(f)) say(problems, at(f), 'this kind of file holds keys')

  // Test requests
  const shapes = { 'evals/triggers.json': (r) => typeof r?.query === 'string' && typeof r.should_trigger === 'boolean', 'evals/requests.json': (r) => typeof r?.name === 'string' && typeof r.request === 'string' }
  for (const [name, fits] of Object.entries(shapes)) if (existsSync(join(folder, name))) {
    try {
      const all = JSON.parse(readFileSync(join(folder, name), 'utf8'))
      if (!Array.isArray(all) || !all.every(fits)) say(problems, name, 'the format is not the one described in testing')
      else if (!all.length) say(notes, name, 'empty: add real requests or remove it')
    } catch { say(problems, name, 'is not valid JSON') }
  }

  // Public page
  const readme = texts.get(join(folder, 'README.md'))
  if (pub && readme) {
    const wants = { 'how to install it': /install/i, 'what it needs (software, account, cost), even if nothing': /\bneeds?\b|requires?|demande|nécessit|besoin|no setup|rien à configurer/i, 'an example request': /example|exemple|usage|try/i, 'the licence': /licen[cs]e/i }
    for (const [what, look] of Object.entries(wants)) if (!look.test(readme)) say(notes, 'README.md', `does not say ${what}`)
  }
  if (readme && [...texts.keys()].some((f) => ['.sh', '.ps1', '.swift', '.applescript'].includes(extname(f))) && !/mac ?os|windows|linux/i.test(readme)) say(notes, 'README.md', 'scripts depend on the system: say which ones were tried')
  return { problems, notes }
}
