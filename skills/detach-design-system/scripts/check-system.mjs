#!/usr/bin/env node
// Reviews the design system of a project from its files, read as text. Nothing is run, changed or sent. Usage: see HELP.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CI, CODE, GUIDE, MARKUP, SCALE, STYLE, TOKENS, added, audit, plural, readableFile, repairs, round } from './audit.mjs'
import { RULES, accessReport, tellAccess } from './wcag.mjs'
import { compareFigma, joinFigma, studyFigma, tellFigma, tellStudy } from './figma.mjs'
import { ASSET, NATIVE, RESOURCE } from './native.mjs'

const HELP = `Usage: node check-system.mjs [folder] [options]
  --inventory         list the values in use, without a score
  --judged <file>     add what the agent examined (see references/examining.md)
  --rules <text>      accessibility only, against one text: ${Object.keys(RULES).join(', ')} (see references/accessibility.md)
  --figma <file>      compare with what was read in Figma (see references/figma.md); can be repeated
  --figma-only        with --figma: study the Figma file by itself, without any code
  --since <git ref>   report only the problems added since the branch left this ref
  --hook              after an edit by an agent: read the edited file on the standard input, and report only what the edit added
  --exclude <path>    leave out a file or folder of the project; can be repeated
  --skip <line>       leave a line of the scale out, when the user decides so: colours, text, spacing…
  --all               print every finding, not only the first ones
  --json              machine-readable answer
Exit codes: 0 no fault, 1 faults to look at, 2 could not check.`
const SKIP = /(^|\/)(node_modules|bower_components|dist|build|out|coverage|vendor|storybook-static|__pycache__|Pods|Carthage|DerivedData|\.(git|next|nuxt|svelte-kit|output|vercel|venv|gradle|dart_tool|build|claude|agents|codex))\//
const LIMIT = 1.5e6
const wanted = (f) => !SKIP.test(f) && !/\.min\.\w+$/.test(f) && readableFile(f)

const git = (root, args, input) => { const r = spawnSync('git', ['-C', root, ...args], { input, maxBuffer: 1 << 29 }); return r.status === 0 ? r.stdout : null }
const listed = (root) => git(root, ['ls-files', '-co', '--exclude-standard', '-z'])?.toString().split('\0').filter(Boolean)
const walk = (root, dir = '') => readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) => { const p = dir ? `${dir}/${e.name}` : e.name; return e.isDirectory() ? (SKIP.test(p + '/') ? [] : walk(root, p)) : e.isFile() ? [p] : [] })
function readFolder(root, excluded) {
  const files = new Map(), notes = []
  for (const f of new Set(listed(root) ?? walk(root))) {
    if (!wanted(f) || excluded(f)) continue
    const s = statSync(join(root, f), { throwIfNoEntry: false }) // git still lists a deleted file
    if (!s?.isFile()) continue
    if (s.size > LIMIT) notes.push(`${f}: over 1.5 MB, not read.`)
    else files.set(f, readFileSync(join(root, f), 'utf8'))
  }
  return { files, notes }
}
function readRef(root, commit, excluded) {
  const list = (git(root, ['ls-tree', '-r', '-l', '-z', commit])?.toString().split('\0') ?? []).map((l) => /^\d+ blob (\w+)\s+(\d+)\t([\s\S]+)$/.exec(l)).filter((m) => m && wanted(m[3]) && !excluded(m[3]) && +m[2] <= LIMIT)
  const files = new Map(), out = list.length ? git(root, ['cat-file', '--batch'], list.map((m) => m[1] + '\n').join('')) : null
  let at = 0
  for (const [, , size, name] of out ? list : []) { const from = out.indexOf(10, at) + 1; files.set(name, out.subarray(from, from + +size).toString('utf8')); at = from + +size + 1 }
  return files
}
// Instructions and automatic checks often sit at the top of the repository, above the folder examined.
function readOuter(root) {
  const top = git(root, ['rev-parse', '--show-toplevel'])?.toString().trim(), out = new Map()
  if (!top || realpathSync(top) === root) return out
  for (const f of listed(top) ?? []) if ((GUIDE.test(f) && (!f.includes('/') || f.startsWith('.'))) || (CI.test(f) && f.startsWith('.')) || f === 'package.json') try { out.set(relative(root, join(realpathSync(top), f)), readFileSync(join(top, f), 'utf8')) } catch { /* deleted but still listed */ }
  return out
}

/** What is wrong with the file of the agent. A remark without a proof is refused. */
export function checkJudged(j, root) {
  const errors = [], keys = SCALE.filter((s) => s.by === 'agent').map((s) => s.key)
  if (!j || typeof j !== 'object' || Array.isArray(j)) return ['it must hold one object']
  for (const [k, v] of Object.entries(j)) {
    if (!keys.includes(k)) { errors.push(`"${k}" is not one of: ${keys.join(', ')}`); continue }
    if (typeof v?.not_examined === 'string' && v.not_examined.trim()) continue
    if (!Array.isArray(v?.examined) || !v.examined.length || new Set(v.examined).size < v.examined.length) { errors.push(`${k}: "examined" lists what was examined, each once. If nothing was, "not_examined" gives the reason`); continue }
    if (!Array.isArray(v.findings)) { errors.push(`${k}: "findings" must be a list, even empty`); continue }
    for (const [i, f] of v.findings.entries()) {
      const say = (m) => errors.push(`${k}, finding ${i + 1}: ${m}`), path = resolve(root, String(f?.file ?? '')), inside = f?.file && !relative(root, path).startsWith('..') && statSync(path, { throwIfNoEntry: false })?.isFile()
      if (!v.examined.includes(f?.item)) say('"item" must be one of the examined items')
      if (!String(f?.reason ?? '').trim() || !String(f?.repair ?? '').trim()) say('a reason and a repair are needed')
      if (!inside) say(`no such file in the project: ${f?.file}`)
      else if (!Number.isInteger(f.line) || f.line < 1 || f.line > readFileSync(path, 'utf8').split('\n').length) say(`${f.file} has no line ${f.line}`)
    }
  }
  return errors
}

const place = (p) => p.line ? `${p.file}:${p.line}` : `${p.file} (missing)`
const placesOf = (list, most) => {
  const seen = [...new Map(list.map((p) => [place(p), p])).values()], byFile = new Map()
  for (const p of seen.slice(0, most)) byFile.set(p.file, [...(byFile.get(p.file) ?? []), p.line ?? '(missing)'])
  return [...byFile].map(([f, l]) => l[0] === '(missing)' ? `${f} (missing)` : `${f}:${l.sort((a, b) => a - b).join(',')}`).join('; ') + (seen.length > most ? `; and ${plural(seen.length - most, 'more place')}` : '')
}

function options(argv) {
  const o = { exclude: [], skip: [], figma: [], rest: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], name = a.replace(/^--/, '')
    if (a === '--help' || a === '-h') o.help = true
    else if (['--json', '--all', '--inventory', '--hook', '--figma-only'].includes(a)) o[name] = true
    else if (['--judged', '--since', '--exclude', '--skip', '--figma', '--rules'].includes(a)) {
      const v = argv[++i]
      if (!v || v.startsWith('-')) throw new Error(`${a} needs a value.\n${HELP}`)
      if (a === '--figma') o.figma.push(v); else if (a === '--exclude') o.exclude.push(v.replace(/^\.\/|\/$/g, '')); else if (a === '--skip') { if (!SCALE.some((s) => s.key === v)) throw new Error(`--skip knows: ${SCALE.map((s) => s.key).join(', ')}`); o.skip.push(v) } else if (a === '--rules' && !RULES[v]) throw new Error(`--rules knows: ${Object.keys(RULES).join(', ')}`); else o[name] = v
    } else if (a.startsWith('-')) throw new Error(`Unknown option: ${a}\n${HELP}`)
    else o.rest.push(a)
  }
  if (o.rest.length > 1) throw new Error(HELP)
  if (o.hook && (o.since || o.judged || o.inventory || o.json || o.rules || o.figma.length)) throw new Error('--hook goes alone.')
  if (o.since && (o.judged || o.inventory || o.rules || o.figma.length)) throw new Error('--since goes alone: it compares two states and gives no score.')
  return o
}

function main(argv) {
  const o = options(argv)
  if (o.help) { console.log(HELP); return 0 }
  if (o.hook) return hook(o)
  const readFigma = () => joinFigma(new Map(o.figma.map((f) => { try { return [f, JSON.parse(readFileSync(f, 'utf8'))] } catch (e) { throw new Error(`Cannot read ${f}: ${e.message}`) } })))
  if (o['figma-only']) {
    if (!o.figma.length) throw new Error('--figma-only needs --figma <file>.')
    const s = studyFigma(readFigma())
    console.log(o.json ? JSON.stringify(s, null, 2) : tellStudy(s, o.all))
    return s.findings.length ? 1 : 0
  }
  const folder = resolve(o.rest[0] ?? '.')
  if (!statSync(folder, { throwIfNoEntry: false })?.isDirectory()) throw new Error(`Not a folder: ${folder}`)
  const root = realpathSync(folder), excluded = (f) => o.exclude.some((x) => f === x || f.startsWith(x + '/')), { files, notes } = readFolder(root, excluded)
  if (![...files.keys()].some((f) => [STYLE, MARKUP, CODE, TOKENS, NATIVE, RESOURCE, ASSET].some((x) => x.test(f)))) throw new Error('No style, page, component or token file to read here.')
  if (o.since) return since(root, files, excluded, o)
  let judged = null
  if (o.judged) {
    try { judged = JSON.parse(readFileSync(o.judged, 'utf8')) } catch (e) { throw new Error(`Cannot read ${o.judged}: ${e.message}`) }
    const errors = checkJudged(judged, root)
    if (errors.length) throw new Error(`${o.judged} cannot be counted:\n  ${errors.join('\n  ')}`)
  }
  const drawn = o.figma.length ? readFigma() : null
  const r = audit(files, { outer: readOuter(root), judged, skip: o.skip }), todo = repairs(r.findings)
  r.notes.unshift(...notes)
  if (o.rules) {
    const a = accessReport(r, o.rules)
    console.log(o.json ? JSON.stringify(a, null, 2) : tellAccess(a, o.all))
    return a.criteria.some((c) => c.state === 'faults') ? 1 : 0
  }
  const figma = drawn && compareFigma(drawn, r)
  if (o.json) console.log(JSON.stringify({ files: files.size, ...r, ...(figma && { figma }), repairs: todo.map((t) => ({ check: t.check, reason: t.reason, repair: t.repair, cost: round(t.cost), places: t.findings.flatMap((f) => f.places.map(place)) })) }, null, 2))
  else if (o.inventory) inventory(r)
  else report(files.size, r, todo, o.all ? Infinity : 0)
  if (figma && !o.json) console.log('\n' + tellFigma(figma, o.all))
  return !o.inventory && (todo.length || figma?.differences.length) ? 1 : 0
}

// The agent has just changed a file. 2 sends the message to it. If anything else goes wrong, stay silent: a check must not stop the work.
function hook(o) {
  let fresh = []
  try {
    const root = realpathSync(resolve(o.rest[0] ?? '.')), edited = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path, file = edited && relative(root, realpathSync(resolve(root, edited))).replaceAll('\\', '/')
    const excluded = (f) => o.exclude.some((x) => f === x || f.startsWith(x + '/'))
    if (!file || file.startsWith('..') || !wanted(file) || excluded(file) || !git(root, ['rev-parse', '--verify', '--quiet', 'HEAD'])) return 0
    const now = readFolder(root, excluded).files
    if (now.has(file)) fresh = added(audit(now, { skip: o.skip }), audit(readRef(root, 'HEAD', excluded), { skip: o.skip })).filter((f) => f.level === 'fault').map((f) => ({ ...f, places: f.places.filter((p) => p.file === file) })).filter((f) => f.places.length)
  } catch { return 0 }
  if (!fresh.length) return 0
  console.error(`Design system: ${plural(fresh.length, 'new problem')} in this file since the last commit.\n${fresh.slice(0, 8).map((f) => `✗ ${placesOf(f.places, 4)}\n  ${f.reason}.\n  ${f.repair}.`).join('\n')}${fresh.length > 8 ? `\n… ${fresh.length - 8} more.` : ''}\nCorrect what you added. If a difference is wanted, ask the user, then write design-ok: and the reason in a comment.`)
  return 2
}

function since(root, files, excluded, o) {
  const commit = (git(root, ['merge-base', o.since, 'HEAD']) ?? git(root, ['rev-parse', '--verify', '--quiet', o.since + '^{commit}']))?.toString().trim()
  if (!commit) throw new Error(`Git does not know "${o.since}" here. In an automatic check, fetch the whole history (fetch-depth: 0).`)
  const fresh = added(audit(files, { skip: o.skip }), audit(readRef(root, commit, excluded), { skip: o.skip })), faults = fresh.filter((f) => f.level === 'fault').length
  if (o.json) console.log(JSON.stringify({ since: commit, findings: fresh }, null, 2))
  else {
    for (const f of fresh) console.log(`${f.level === 'fault' ? '✗' : '·'} ${placesOf(f.places, 8)}\n  ${f.reason}.\n  ${f.repair}.`)
    console.log(faults ? `\n${plural(faults, 'new problem')} since ${commit.slice(0, 8)}.` : `No new problem since ${commit.slice(0, 8)}.`)
  }
  return faults ? 1 : 0
}

function inventory(r) {
  let kind
  for (const v of r.inventory) {
    if (v.kind !== kind) console.log(`\n${(kind = v.kind).toUpperCase()}`)
    console.log(`${String(v.count).padStart(4)} × ${v.value}${v.names.length ? `  = ${v.names.join(', ')}` : ''}${v.almost.length ? `  almost ${v.almost.join(', ')}` : ''}  (${v.props.slice(0, 4).join(', ')}; first at ${v.file}:${v.line})`)
  }
  console.log(`\nWritten by hand, declarations of names left out. ${plural(r.names.length, 'declared name')}, ${plural(r.components.length, 'component file')}.`)
}

function report(size, r, todo, all) {
  const cut = (n) => all || n, none = r.state === 'none'
  console.log(`${plural(size, 'file')} read: ${plural(r.names.length, 'declared name')}, ${plural(r.components.length, 'component file')}${r.modes.length ? `, appearances: default, ${r.modes.join(', ')}` : ''}.\n`)
  if (none) console.log('No design system yet: no declared name and no component file, so no score.\nSee the values in use with --inventory, then references/first-system.md.')
  else {
    console.log(`Score: ${r.score}/100${r.base < 100 ? `, on the ${r.base} points examined out of 100` : ''}\n`)
    let theme
    for (const l of r.scale) {
      if (l.theme !== theme) console.log(theme = l.theme)
      console.log(l.state === 'examined' ? `  ${(l.points - l.lost).toFixed(2).padStart(5)} of ${String(l.points).padEnd(3)} ${l.title}: ${l.faulty} at fault out of ${l.items}${l.by === 'agent' ? ' (agent)' : ''}` : `  not examined  ${l.title}: ${l.why}`)
    }
    if (r.base < 100) console.log(`\nWith ${100 - r.base} points not examined, one point above counts for ${round(100 / r.base)} in the score.`)
  }
  if (todo.length) console.log(`\nRepairs, the most useful first${none ? '' : ', with the points out of 100 they give back'}`)
  for (const [i, t] of todo.slice(0, cut(12)).entries()) console.log(`${String(i + 1).padStart(3)}. ${none ? '' : `+${t.cost.toFixed(2)}  `}${t.reason}.\n     ${t.repair}.\n     ${placesOf(t.findings.flatMap((f) => f.places), cut(4))}`)
  if (todo.length > cut(12)) console.log(`     … ${todo.length - 12} more: --all`)
  const looks = r.findings.filter((f) => f.level === 'look')
  if (looks.length) console.log(`\nWorth a look, no point lost: ${looks.length}\n${looks.slice(0, cut(5)).map((f) => `  · ${f.reason}. ${placesOf(f.places, cut(2))}`).join('\n')}${looks.length > cut(5) ? `\n  … ${looks.length - 5} more: --all` : ''}`)
  if (r.accepted.length) console.log(`\nAccepted by a comment: ${r.accepted.length}\n${r.accepted.map((a) => `  ${a.file}:${a.line} ${a.subject}: ${a.reason}`).join('\n')}`)
  if (r.notes.length) console.log('\n' + r.notes.map((n) => 'Note: ' + n).join('\n'))
  if (!none) console.log('\nThe score describes the files read. It does not say that the design is good, that the product is accessible, or that one project is better than another.')
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (e) { console.error(e.message); process.exitCode = 2 }
}
