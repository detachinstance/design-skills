#!/usr/bin/env node
// Checks the files of a skill, not its usefulness. Exit codes: 0 nothing, 1 problem, 2 could not check.
// Usage: node check-skill.mjs path/to/skill [--public] [--deep [--simple]] [--strict] [--json] | --test
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const SKIP = new Set(['.git', 'node_modules', '.DS_Store', '__pycache__'])
const TEXT = new Set(['.md', '.mjs', '.js', '.ts', '.py', '.sh', '.json', '.yaml', '.yml', '.toml', '.html', '.css', '.txt', '.svg', ''])
const walk = (d) => readdirSync(d, { withFileTypes: true }).filter((e) => !SKIP.has(e.name)).flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)])

export function check(folder, { pub = false } = {}) {
  const problems = [], notes = [], main = join(folder, 'SKILL.md')
  const problem = (file, detail) => problems.push({ file, detail }), note = (file, detail) => notes.push({ file, detail })
  if (!existsSync(main)) return { problems: [{ file: 'SKILL.md', detail: 'missing' }], notes }
  const source = readFileSync(main, 'utf8').replace(/\r\n/g, '\n'), header = source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!header) problem('SKILL.md', 'the header between --- lines is missing')
  else {
    const field = (k) => {
      const m = header[1].match(new RegExp(`^${k}:[ \\t]*(.*(?:\\n[ \\t]+.*)*)`, 'm'))
      if (!m) return null
      const raw = m[1].trim()
      if (/^[>|]/.test(raw)) return raw.replace(/^[>|][+-]?\s*/, '').replace(/\n\s+/g, ' ')
      if (/^["']/.test(raw)) { if (raw.length < 2 || raw.at(-1) !== raw[0]) problem('SKILL.md', `${k}: the quote is not closed`); return raw.slice(1, -1) }
      if (/:\s|\s#/.test(raw)) problem('SKILL.md', `${k}: put it in quotes, a colon or # breaks it`)
      return raw
    }
    const name = field('name'), description = field('description')
    if (!name) problem('SKILL.md', 'name is missing')
    else {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) problem('SKILL.md', `name "${name}": lowercase letters, digits and single hyphens, 64 at most`)
      if (name !== basename(resolve(folder))) problem('SKILL.md', `name "${name}" differs from the folder "${basename(resolve(folder))}"`)
    }
    if (!description) problem('SKILL.md', 'description is missing')
    else {
      if (description.length > 1024) problem('SKILL.md', `description: ${description.length} characters, 1024 at most`)
      if (description.length < 60) note('SKILL.md', 'description: too short to say when to use it')
      if (!/\b(use|when|quand|utilis|pour)/i.test(description)) note('SKILL.md', 'description: does not say when to use it')
    }
    if (!header[2].trim()) problem('SKILL.md', 'no instructions after the header')
    const lines = header[2].split('\n').length
    if (lines > 500) note('SKILL.md', `${lines} lines: move what serves only some requests to references/`)
  }
  const files = walk(folder), named = new Set([main]), texts = new Map()
  for (const f of files) if (TEXT.has(extname(f)) && basename(f) !== 'LICENSE') texts.set(f, readFileSync(f, 'utf8'))
  for (const [f, t] of texts) {
    const at = relative(folder, f)
    if (f.endsWith('.md')) for (const m of t.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '').matchAll(/\]\(([^)\s]+)\)|\b(?:src|href)="([^"]+)"/g)) {
      const link = m[1] ?? m[2]
      if (/^([a-z]+:|#)/i.test(link)) continue
      const target = resolve(dirname(f), decodeURIComponent(link.split('#')[0]))
      if (!existsSync(target)) problem(at, `broken link: ${link}`)
      else if (!/^README/i.test(basename(f))) { named.add(target); if (relative(folder, target).startsWith('..')) problem(at, `leaves the skill folder: ${link}`) }
    }
    if (/\/Users\/[a-z]|\/home\/[a-z]|C:\\Users\\[a-z]/i.test(t.replace(/\/(Users|home)\/(?=[|)\\[\]])/g, '')) && !/(^|\/)(test|check)[^/]*\.\w+$/.test(at)) problem(at, 'contains a personal path')
    for (const m of t.matchAll(/\b(sk-[A-Za-z0-9_-]{24,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{30,})|-----BEGIN [A-Z ]*PRIVATE KEY/g)) if (!/abcdef|example/i.test(m[0])) problem(at, `looks like a secret: ${m[0].slice(0, 8)}…`)
  }
  // A file nobody mentions will never be opened.
  for (const f of files) {
    const at = relative(folder, f)
    if (!/^(references|scripts|assets)\//.test(at) || named.has(f) || /(^|\/)test/.test(at)) continue
    if (![...texts].some(([g, t]) => g !== f && !/^README/i.test(basename(g)) && t.includes(basename(f)))) note(at, 'no other file mentions it: will the agent know when to use it?')
  }
  for (const f of files) if (/^\.env|\.pem$|credentials.*\.json$/i.test(basename(f))) problem(relative(folder, f), 'must not be shared')
  if (pub) for (const f of ['README.md', 'LICENSE']) if (!existsSync(join(folder, f))) problem(f, 'missing for publication')
  return { problems, notes }
}

function test() {
  const head = (n = 'demo', d = 'Sorts invoices by month. Use when someone gives a folder of invoices.') => `---\nname: ${n}\ndescription: "${d}"\n---\n\n# Demo\n\nDo it.\n`
  const cases = [
    ['healthy', { 'SKILL.md': head() }, '', ''],
    ['no header', { 'SKILL.md': '# Demo' }, 'header', ''],
    ['other name', { 'SKILL.md': head('other') }, 'differs', ''],
    ['capital in name', { 'SKILL.md': head('Demo') }, 'lowercase', ''],
    ['long description', { 'SKILL.md': head('demo', 'Use when '.repeat(130)) }, '1024', ''],
    ['colon without quotes', { 'SKILL.md': '---\nname: demo\ndescription: Sorts invoices by month. Use when: there is a folder of invoices.\n---\nDo it.' }, 'quotes', ''],
    ['folded description', { 'SKILL.md': '---\nname: demo\ndescription: >-\n  Sorts invoices by month: all of them.\n  Use when someone gives a folder.\n---\nDo it.' }, '', ''],
    ['broken link', { 'SKILL.md': head() + '[page](references/no.md)' }, 'broken link', ''],
    ['link in code ignored', { 'SKILL.md': head() + '`[page](references/no.md)`' }, '', ''],
    ['forgotten page', { 'SKILL.md': head(), 'references/lost.md': 'x' }, '', 'no other file'],
    ['personal path', { 'SKILL.md': head() + 'Open /Users/lea/file' }, 'personal path', ''],
    ['secret', { 'SKILL.md': head() + 'sk-' + 'a1B2c3D4'.repeat(4) }, 'secret', ''],
    ['outside link', { 'SKILL.md': head() + '[up](../SHARED.md)' }, 'leaves', '', { '../SHARED.md': 'x' }],
  ]
  let bad = 0
  for (const [name, files, p, n, extra = {}] of cases) {
    const root = mkdtempSync(join(tmpdir(), 'detach-skill-')), d = join(root, 'demo')
    for (const [f, t] of Object.entries({ ...files, ...extra })) { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), t) }
    const r = check(d), ok = (l, w) => w ? l.length > 0 && l.some((x) => x.detail.includes(w)) : !l.length
    rmSync(root, { recursive: true })
    if (ok(r.problems, p) && ok(r.notes, n)) console.log('OK  ', name); else { bad++; console.log('FAIL', name, JSON.stringify(r)) }
  }
  console.log(bad ? `\n${bad} failed` : '\nAll good'); process.exitCode = bad ? 1 : 0
}

if (process.argv[1]?.endsWith('check-skill.mjs')) {
  const args = process.argv.slice(2), folder = args.find((a) => !a.startsWith('--')), has = (x) => args.includes(x)
  const usage = `Usage: node check-skill.mjs path/to/skill [options]
  --public   what publication needs: README.md, LICENSE
  --deep     also size, repetition, pages out of reach, key values, test requests
  --simple   with --deep: tighter limits, for smaller models
  --strict   notes also give exit code 1
  --json     result for a program
  --test     tests this checker`
  if (has('--help')) console.log(usage)
  else if (has('--test')) test()
  else if (!folder || !existsSync(folder)) { console.error(folder ? `Folder not found: ${folder}` : usage); process.exit(2) }
  else {
    const r = check(folder, { pub: has('--public') })
    if (has('--deep')) {
      const more = (await import('./deep-check.mjs')).deepCheck(folder, { pub: has('--public'), simple: has('--simple') })
      r.problems.push(...more.problems); r.notes.push(...more.notes)
    }
    if (has('--json')) console.log(JSON.stringify(r, null, 2))
    else {
      for (const x of r.problems) console.log(`✗ ${x.file}: ${x.detail}`)
      for (const x of r.notes) console.log(`· ${x.file}: ${x.detail}`)
      console.log(r.problems.length ? '\nFix the ✗ first.' : 'The files are in order. Only a comparison will say whether the skill helps.')
    }
    process.exitCode = r.problems.length || (has('--strict') && r.notes.length) ? 1 : 0
  }
}
