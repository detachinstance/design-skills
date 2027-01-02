#!/usr/bin/env node
// Creates, measures, versions and packages skills. Local files only, no network.
// Exit codes: 0 done, 1 something to look at, 2 could not run.
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { deflateRawSync } from 'node:zlib'
import { arrow, expectations, mark, overlaps, question } from './mixed.mjs'
import { reviewPage } from './review-page.mjs'

const HELP = `node skill-tool.mjs <command> …     --help shows this text

Start
  new NAME --in DIR --description TEXT     smallest skill folder
      [--parts references,scripts,assets,evals] [--public] [--version 0.1.0] [--dry-run]
  clues SKILL                              places a review must look at: keys, network, deletion, generation

Compare results
  snapshot SKILL [--to DIR]                copy without evals/, before a repair or for a tester
  digest SKILL                             fingerprint of the content, evals/ not counted
  prepare SKILL --against nothing|before --model M --agent A
      [--times 1] [--work DIR] [--dry-run] folders for one round, from evals/requests.json
  report ROUND [--lang en|fr] [--named] [--partial] [--replace]
                                           figures, and a page where a person compares without names

Triggering
  triggers SKILL --results FILE --phase tune|choose
      [--strict] [--against REPORT] [--out FILE]
  mix FOLDER --to DIR [--replace]          one examination for all the skills of a folder: DIR/for-the-agent/question.md
  mark DIR --answers FILE [--answers FILE …] [--out FILE] [--replace]
                                           which skill was expected, which one opened

Versions
  version SKILL [--set X.Y.Z | --bump major|minor|patch] [--write]
  compare OLD NEW                          what changed between two copies
  package SKILL [--out DIR] [--public] [--strict] [--with-evals] [--replace]

Nothing is overwritten without --replace. Exit codes: 0 done, 1 look at the result, 2 could not run.`

class Stop extends Error {}
const stop = (message) => { throw new Stop(message) }
const LEAVE = new Set(['.git', '.venv', 'node_modules', '__pycache__', 'dist', '.DS_Store'])
const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/
const sha = (x) => createHash('sha256').update(x).digest('hex')
const toJson = (x) => JSON.stringify(x, null, 2) + '\n'
const round4 = (x) => Math.round(x * 1e4) / 1e4

function readJson(file) {
  if (!existsSync(file)) stop(`File not found: ${file}`)
  try { return JSON.parse(readFileSync(file, 'utf8')) } catch (e) { stop(`Not valid JSON: ${file} (${e.message})`) }
}

function save(file, content, replace = false) {
  if (existsSync(file) && !replace) stop(`Already there, nothing written: ${file}`)
  mkdirSync(dirname(file), { recursive: true })
  const draft = `${file}.${process.pid}.part` // a cut in the middle leaves the old file whole
  writeFileSync(draft, content, existsSync(file) ? { mode: statSync(file).mode } : {})
  renameSync(draft, file)
}

function list(folder, { evals = false } = {}, at = folder) {
  return readdirSync(at, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap((e) => {
    const path = join(at, e.name)
    if (LEAVE.has(e.name) || /\.(pyc|tmp|log|part)$/.test(e.name) || (!evals && path === join(folder, 'evals'))) return []
    if (e.isSymbolicLink()) stop(`Symbolic link refused, it may lead outside the skill: ${path}`)
    return e.isDirectory() ? list(folder, { evals }, path) : [path]
  })
}

const inside = (folder, file) => relative(folder, file).split(sep).join('/')

export function digest(folder) {
  const hash = createHash('sha256')
  for (const file of list(folder)) hash.update(`${inside(folder, file)}\0${sha(readFileSync(file))}\n`)
  return hash.digest('hex')
}

export function header(folder) {
  const file = join(folder, 'SKILL.md')
  if (!existsSync(file)) stop(`No SKILL.md in ${folder}`)
  const block = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/)?.[1] ?? stop(`SKILL.md has no header: ${folder}`)
  const value = (key) => {
    const raw = block.match(new RegExp(`^${key}:[ \\t]*(.*(?:\\n[ \\t]+.*)*)`, 'm'))?.[1].trim() ?? ''
    if (/^[>|]/.test(raw)) return raw.replace(/^[>|][+-]?\s*/, '').replace(/\n\s+/g, ' ')
    if (raw[0] === '"') { try { return JSON.parse(raw.replace(/\n\s+/g, ' ')) } catch { /* read below */ } }
    return raw.replace(/^(["'])([\s\S]*)\1$/, '$2')
  }
  return { name: value('name'), description: value('description'), version: block.match(/^metadata:[ \t]*\n(?:[ \t]+.*\n)*?[ \t]+version:[ \t]*"?([^"\n]*?)"?[ \t]*$/m)?.[1] ?? null }
}

// Next to skills/, not in it: agents would load a copy as a second skill.
const workFolder = (skill) => join(basename(dirname(skill)) === 'skills' ? dirname(dirname(skill)) : dirname(skill), 'skill-work', basename(skill))

function create(name, o) {
  if (!NAME.test(name ?? '') || name.length > 64) stop('Name: lowercase letters, digits and single hyphens, 64 at most')
  if (!o.in) stop('Say where with --in DIR')
  const text = o.description?.trim()
  if (!text || text.length > 1024 || /[<>]/.test(text)) stop('Give --description TEXT: 1024 characters at most, no angle brackets')
  if (o.version && !SEMVER.test(o.version)) stop('--version is three numbers, such as 0.1.0')
  const parts = (o.parts ?? '').split(',').map((x) => x.trim()).filter(Boolean)
  const strange = parts.filter((p) => !['references', 'scripts', 'assets', 'evals'].includes(p))
  if (strange.length) stop(`Unknown part: ${strange.join(', ')}`)
  const root = join(resolve(o.in), name)
  if (existsSync(root)) stop(`Already there, nothing written: ${root}`)
  const files = {
    'SKILL.md': `---\nname: ${name}\ndescription: ${JSON.stringify(text)}\n${o.version ? `metadata:\n  version: "${o.version}"\n` : ''}---\n\n# ${name}\n\nTODO: the aim, and what is better once the skill is used.\n\n## Path\n\nTODO: the steps, each choice where it arises.\n\n## Finished when\n\nTODO: what is delivered, where, and how the agent knows it is right.\n`,
  }
  if (o.public) files['README.md'] = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../assets/readme-template.md'), 'utf8').replaceAll('{{name}}', name).replaceAll('{{description}}', text)
  if (parts.includes('evals')) { files['evals/triggers.json'] = '[]\n'; files['evals/requests.json'] = '[]\n' }
  const folders = parts.filter((p) => p !== 'evals')
  if (!o['dry-run']) {
    for (const [f, t] of Object.entries(files)) save(join(root, f), t)
    for (const f of folders) mkdirSync(join(root, f))
  }
  console.log([`${o['dry-run'] ? 'Would create' : 'Created'} ${root}`, ...Object.keys(files), ...folders.map((f) => `${f}/`)].join('\n  '))
}

// Line numbers only: printing the line could print a key.
function clues(skill) {
  header(skill)
  const looks = {
    'access key': /api[ _-]?key|access[ _-]?token|client[ _-]?secret|password|clé d.accès|mot de passe/i,
    network: /\bfetch\(|https?\.request|\bcurl\b|urllib|requests\.(get|post)/,
    'deletes or replaces': /\brm -r|rmSync|unlink|rmtree|--force\b|overwrite/i,
    'generates media': /(generate|create)[ _-]?(image|video)|image[ _-]?gen/i,
    'publishes or sends': /git push|npm publish|sendmail|gh release/i,
  }
  let any = false
  for (const file of list(skill)) if (/\.(md|m?js|ts|py|sh|ps1)$/.test(file)) {
    const lines = readFileSync(file, 'utf8').split('\n')
    for (const [name, look] of Object.entries(looks)) {
      const at = lines.flatMap((l, i) => (look.test(l) ? [i + 1] : []))
      if (at.length) { any = true; console.log(`${name}: ${inside(skill, file)}:${at.slice(0, 12).join(',')}${at.length > 12 ? '…' : ''}`) }
    }
  }
  console.log(any ? '\nClues, not faults. Open each place and write down what you find.' : 'No clue found. That does not prove there is nothing.')
}

function snapshot(skill, o) {
  const { name } = header(skill), own = !o.to, work = workFolder(skill)
  const target = join(own ? join(work, 'before') : resolve(o.to), name)
  if (existsSync(target)) stop(`A copy is already there, nothing written: ${target}`)
  if (!relative(skill, target).startsWith('..')) stop('The copy cannot go inside the skill')
  for (const file of list(skill)) {
    const to = join(target, inside(skill, file))
    mkdirSync(dirname(to), { recursive: true }); copyFileSync(file, to)
  }
  const print = digest(target)
  if (own) save(join(work, 'before.json'), toJson({ folder: `before/${name}`, digest: print }), true)
  console.log(`${target}\n${print}\nThe evals/ folder is not copied.`)
}

export function readRequests(file) {
  const all = readJson(file), names = new Set()
  if (!Array.isArray(all) || !all.length) stop(`${file}: a list of requests is expected`)
  const texts = (x) => Array.isArray(x) && x.every((s) => typeof s === 'string' && s.trim())
  return all.map((r, i) => {
    const bad = (why) => stop(`${file}, request ${i + 1}: ${why}`)
    const extra = Object.keys(r ?? {}).filter((k) => !['name', 'request', 'files', 'expect', 'ask'].includes(k))
    if (extra.length) bad(`unknown field ${extra.join(', ')}`)
    if (!NAME.test(r?.name ?? '') || names.has(r.name)) bad('name: lowercase words with hyphens, used once')
    names.add(r.name)
    if (typeof r.request !== 'string' || !r.request.trim()) bad('request is empty')
    const { files = [], expect = [], ask = [] } = r
    if (!texts(files) || !texts(expect) || !texts(ask)) bad('files, expect and ask are lists of texts')
    if (!expect.length && !ask.length) bad('give expect (can be measured) or ask (for a person)')
    if (new Set(expect).size !== expect.length) bad('expect: the same text twice')
    for (const f of files) if (!existsSync(resolve(dirname(file), f))) bad(`file not found: ${f}`)
    return { name: r.name, request: r.request.trim(), files: files.map((f) => resolve(dirname(file), f)), expect, ask }
  })
}

function prepare(skill, o) {
  if (!['nothing', 'before'].includes(o.against)) stop('--against nothing (new skill) or --against before (repair)')
  if (!o.model?.trim() || !o.agent?.trim()) stop('--model and --agent are needed: one round keeps one of each')
  const times = Number(o.times ?? 1)
  if (!Number.isInteger(times) || times < 1 || times > 20) stop('--times: from 1 to 20')
  if (!existsSync(skill)) stop(`Folder not found: ${skill}`)
  const requests = readRequests(join(skill, 'evals/requests.json')), written = existsSync(join(skill, 'SKILL.md'))
  if (o.against === 'nothing' && requests.length < 3) stop('A new skill needs at least 3 requests in evals/requests.json')
  const work = o.work ? resolve(o.work) : workFolder(skill), digests = { with: written ? digest(skill) : null }
  if (o.against === 'before') {
    if (!written) stop('Nothing to repair: SKILL.md is missing')
    const kept = join(work, 'before.json')
    if (!existsSync(kept)) stop('No old version kept. Run snapshot before the first change')
    const old = readJson(kept)
    digests.before = digest(join(work, old.folder))
    if (digests.before !== old.digest) stop('The old version was modified after it was kept. It can no longer serve for comparison')
    if (digests.before === digests.with) stop('The skill is identical to the old version: nothing to compare')
  }
  const other = o.against === 'before' ? 'before' : 'without', sides = ['with', other]
  const number = Math.max(0, ...(existsSync(work) ? readdirSync(work) : []).map((f) => Number(f.match(/^round-(\d+)$/)?.[1] ?? 0))) + 1
  const root = join(work, `round-${number}`)
  const plan = { skill: basename(skill), round: number, model: o.model.trim(), agent: o.agent.trim(), sides, times, digests, requests }
  if (o['dry-run']) return console.log(`Would create ${root}: ${requests.length * times * 2} runs`)
  for (const r of requests) for (const side of sides) for (let n = 1; n <= times; n++) {
    const run = join(root, r.name, side, String(n))
    mkdirSync(join(run, 'result'), { recursive: true })
    save(join(run, 'run.json'), toJson({ model: null, agent: null, digest: null, seconds: null, tokens: null, checks: r.expect.map((text) => ({ text, ok: null, proof: '' })) }))
  }
  save(join(root, 'plan.json'), toJson(plan))
  console.log(`${root}\n${requests.length * times * 2} runs. Each writes in its result/ folder, then run.json is filled in.${written ? '' : '\nThe skill does not exist yet: run the "without" side first.'}`)
}

function readRun(folder, side, request, plan) {
  const file = join(folder, 'run.json'), run = readJson(file), bad = (why) => stop(`${file}: ${why}`)
  if (run.model !== plan.model || run.agent !== plan.agent) bad(`model and agent must be those of the plan (${plan.model}, ${plan.agent})`)
  if (side === 'without' ? run.digest !== null : !/^[0-9a-f]{64}$/.test(run.digest ?? '')) bad(side === 'without' ? 'digest stays null without a skill' : 'digest is missing, see the digest command')
  if (side !== 'without' && plan.digests[side] && plan.digests[side] !== run.digest) bad('another version of the skill was used than the one planned')
  for (const k of ['seconds', 'tokens']) if (run[k] !== 'unknown' && !(Number.isFinite(run[k]) && run[k] >= 0)) bad(`${k}: a number, or "unknown"`)
  const checks = run.checks ?? []
  if (checks.length !== request.expect.length || request.expect.some((t) => !checks.some((c) => c.text === t))) bad('checks differ from the plan')
  for (const c of checks) if (typeof c.ok !== 'boolean' || !c.proof?.trim()) bad(`"${c.text}" needs ok (true or false) and a proof (a file, or what a command printed)`)
  return { ...run, checks }
}

function stats(values) {
  const known = values.filter((v) => typeof v === 'number')
  if (!known.length) return null
  const mean = known.reduce((a, b) => a + b, 0) / known.length
  return { mean: round4(mean), spread: round4(Math.sqrt(known.reduce((a, b) => a + (b - mean) ** 2, 0) / known.length)), runs: known.length }
}

export function measure(root, partial = false) {
  const plan = readJson(join(root, 'plan.json')), runs = [], missing = []
  for (const r of plan.requests) for (const side of plan.sides) for (let n = 1; n <= plan.times; n++) {
    const folder = join(root, r.name, side, String(n))
    try { runs.push({ request: r.name, side, n, folder, ...readRun(folder, side, r, plan) }) }
    catch (e) { if (!(e instanceof Stop) || !partial) throw e; missing.push({ request: r.name, side, n, why: e.message.replace(root + sep, '') }) }
  }
  const sides = {}
  for (const side of plan.sides) {
    const mine = runs.filter((r) => r.side === side), prints = new Set(mine.map((r) => r.digest))
    if (prints.size > 1) stop(`"${side}": the skill changed during the round. Start a new round`)
    sides[side] = {
      digest: [...prints][0] ?? null, runs: mine.length,
      passed: stats(mine.filter((r) => r.checks.length).map((r) => r.checks.filter((c) => c.ok).length / r.checks.length)),
      seconds: stats(mine.map((r) => r.seconds)), tokens: stats(mine.map((r) => r.tokens)),
    }
  }
  const [a, b] = plan.sides.map((s) => sides[s])
  const difference = Object.fromEntries(['passed', 'seconds', 'tokens'].map((k) => [k, a[k] && b[k] ? round4(a[k].mean - b[k].mean) : null]))
  return { plan, runs, missing, sides, difference }
}

export const show = (s, percent) => !s ? '–' : percent ? `${Math.round(s.mean * 100)} % ± ${Math.round(s.spread * 100)}` : `${Math.round(s.mean * 10) / 10} ± ${Math.round(s.spread * 10) / 10}`

function report(root, o) {
  const lang = o.lang ?? 'en'
  if (!['en', 'fr'].includes(lang)) stop('--lang en or --lang fr')
  const m = measure(root, o.partial), { plan } = m
  const out = ['summary.json', 'summary.md', 'review.html', 'key.json'].map((f) => join(root, f))
  const taken = out.find((f) => existsSync(f))
  if (taken && !o.replace) stop(`Already there, nothing written: ${taken}. Use --replace`)
  // Same letters for the whole round, but not predictable from the order of the sides.
  const swap = parseInt(sha(`${plan.skill} ${plan.round} ${plan.model}`).slice(0, 2), 16) % 2
  const letters = o.named ? Object.fromEntries(plan.sides.map((s) => [s, s])) : { [plan.sides[swap]]: 'A', [plan.sides[1 - swap]]: 'B' }
  const rows = plan.sides.map((s) => `| ${s} | ${m.sides[s].runs} | ${show(m.sides[s].passed, true)} | ${show(m.sides[s].seconds)} | ${show(m.sides[s].tokens)} | ${m.sides[s].digest?.slice(0, 12) ?? 'none'} |`)
  const summary = [`# ${plan.skill}, round ${plan.round}`, '', `Model: ${plan.model}. Agent: ${plan.agent}. ${plan.requests.length} requests, ${plan.times} time(s) each.`, '',
    '| Side | Runs | Checks passed | Seconds | Tokens | Version |', '| --- | ---: | ---: | ---: | ---: | --- |', ...rows, '',
    `"${plan.sides[0]}" minus "${plan.sides[1]}": checks ${m.difference.passed === null ? 'not measured' : `${Math.round(m.difference.passed * 100)} points`}, seconds ${m.difference.seconds ?? 'unknown'}, tokens ${m.difference.tokens ?? 'unknown'}.`,
    ...(plan.times < 3 ? ['', 'Few runs: a small difference may be chance.'] : []),
    ...(m.missing.length ? ['', '## Missing runs', '', ...m.missing.map((x) => `- ${x.request}, ${x.side}, ${x.n}: ${x.why}`)] : []), ''].join('\n')
  save(out[0], toJson({ skill: plan.skill, round: plan.round, model: plan.model, agent: plan.agent, sides: m.sides, difference: m.difference, missing: m.missing, runs: m.runs.map(({ folder, ...r }) => r) }), true)
  save(out[1], summary, true)
  save(out[2], reviewPage(m, letters, { lang, show }), true)
  save(out[3], toJson({ letters }), true)
  console.log(`${summary}\nFor the person: ${out[2]}\nWhich letter is which: ${out[3]}`)
  if (m.missing.length) process.exitCode = 1
}

export function split(cases) {
  const kept = new Set()
  for (const kind of [true, false]) {
    const group = cases.filter((c) => c.should_trigger === kind).sort((a, b) => (sha(a.query) < sha(b.query) ? -1 : 1))
    if (group.length < 2) stop('At least 2 requests that should open the skill and 2 that should not')
    for (const c of group.slice(0, Math.ceil(group.length * 0.4))) kept.add(c.query)
  }
  return kept
}

function triggers(skill, o) {
  if (!['tune', 'choose'].includes(o.phase)) stop('--phase tune (while rewriting) or --phase choose (once, at the end)')
  if (!o.results) stop('--results FILE is missing')
  if (o.against && o.phase === 'tune') stop('--against belongs to --phase choose')
  const cases = readCases(join(skill, 'evals/triggers.json')) ?? stop('evals/triggers.json is missing'), results = readJson(resolve(o.results)), { description } = header(skill)
  if (new Set(cases.map((c) => c.query)).size !== cases.length) stop('evals/triggers.json: the same request twice')
  if (results.description !== description) stop('The results were obtained with another description than the one in SKILL.md')
  if (!Array.isArray(results.runs)) stop('The results need "runs", a list of {"query", "opened"}')
  const opened = new Map(results.runs.map((r) => [r.query, r.opened]))
  const lost = cases.filter((c) => !opened.has(c.query)).length, extra = results.runs.length - (cases.length - lost)
  if (lost || extra) stop(`Results and requests differ: ${lost} without a result, ${extra} unknown or repeated`)
  if (o.strict && [true, false].some((k) => cases.filter((c) => c.should_trigger === k).length < 8)) stop('--strict: at least 8 requests of each kind')
  const kept = split(cases)
  const lines = cases.map((c) => {
    const tries = opened.get(c.query)
    if (!Array.isArray(tries) || !tries.length || tries.some((t) => typeof t !== 'boolean')) stop(`"opened" must be a list of true and false: ${kept.has(c.query) ? 'one of the requests' : c.query}`)
    if (o.strict && (tries.length < 3 || tries.length % 2 === 0)) stop('--strict: 3 tries at least, and an odd number')
    const right = tries.filter((t) => t === c.should_trigger).length / tries.length // half and half counts as wrong
    return { query: c.query, should_trigger: c.should_trigger, right: right > 0.5, steady: round4(Math.max(right, 1 - right)), kept: kept.has(c.query) }
  }).filter((l) => l.kept === (o.phase === 'choose')).map(({ kept: _, ...l }) => l)
  const share = (x) => (x.length ? round4(x.filter((l) => l.right).length / x.length) : null)
  const yes = lines.filter((l) => l.should_trigger), no = lines.filter((l) => !l.should_trigger)
  const hits = yes.filter((l) => l.right).length, wrong = no.filter((l) => !l.right).length
  const scores = { all: share(lines), opens: share(yes), stays_closed: share(no), right_when_opened: hits + wrong ? round4(hits / (hits + wrong)) : null, steady: round4(lines.reduce((a, l) => a + l.steady, 0) / lines.length) }
  const doc = { phase: o.phase, description, set: sha(JSON.stringify(cases.map((c) => [c.query, c.should_trigger]).sort())), scores, requests: lines }
  if (o.against) {
    const old = readJson(resolve(o.against))
    if (old.phase !== 'choose' || old.set !== doc.set) stop('--against needs a "choose" report on the same requests')
    const change = Object.fromEntries(Object.keys(scores).map((k) => [k, scores[k] === null || old.scores[k] === null ? null : round4(scores[k] - old.scores[k])]))
    const loses = change.opens < 0 || change.stays_closed < 0
    doc.compared = { change, verdict: change.all > 0 && !loses ? 'better' : change.all > 0 || (loses && (change.opens > 0 || change.stays_closed > 0)) ? 'mixed' : 'not better' }
    if (doc.compared.verdict !== 'better') process.exitCode = 1
  } else if (lines.some((l) => !l.right)) process.exitCode = 1
  if (o.out) save(resolve(o.out), toJson(doc))
  console.log(toJson(doc).trimEnd())
}

function readCases(file) {
  if (!existsSync(file)) return null
  const cases = readJson(file)
  if (!Array.isArray(cases) || cases.some((c) => !c?.query?.trim?.() || typeof c.should_trigger !== 'boolean')) stop(`${file}: a list of {"query", "should_trigger"}`)
  if (cases.some((c) => c.right !== undefined && !(Array.isArray(c.right) && c.right.every((n) => typeof n === 'string')))) stop(`${file}: "right" is a list of skill names, empty if none should open`)
  return cases
}

const tellPairs = (pairs) => pairs.map((p) => `· ${p.pair.join(' and ')} (${p.alike}): ${p.shared.join(', ')}${p.named ? '' : '. Neither names the other'}`)

function mix(folder, o) {
  if (!o.to) stop('Say where with --to DIR')
  if (!existsSync(folder)) stop(`Folder not found: ${folder}`)
  const skills = readdirSync(folder).sort().map((f) => join(folder, f)).filter((d) => existsSync(join(d, 'SKILL.md'))).map((d) => ({ ...header(d), cases: readCases(join(d, 'evals/triggers.json')) }))
  if (skills.length < 2) stop(`At least two skills are needed in ${folder}`)
  if (new Set(skills.map((s) => s.name)).size !== skills.length) stop('Two skills have the same name')
  const { requests, problems, notes } = expectations(skills), close = overlaps(skills)
  if (!requests.length) stop('No request found: each skill keeps its own in evals/triggers.json')
  const seen = skills.map(({ name, description }) => ({ name, description })), round = sha(JSON.stringify([seen, requests])).slice(0, 12)
  const root = resolve(o.to), page = join(root, 'for-the-agent/question.md'), key = join(root, 'key.json')
  const taken = [page, key].find((f) => existsSync(f))
  if (taken && !o.replace) stop(`Already there, nothing written: ${taken}. Use --replace`)
  save(page, question({ round, skills: seen, requests }), true)
  save(key, toJson({ round, folder, skills: seen, problems, notes, overlaps: close, requests }), true)
  console.log([`${skills.length} skills, ${requests.length} requests`, ...problems.map((p) => `✗ ${p}`), ...notes.map((n) => `· ${n}`),
    ...(close.length ? ['', 'Descriptions that share their distinctive words:', ...tellPairs(close)] : []),
    '', `For the agent, and nothing else: ${page}`, `Keep it from the agent: ${key}`].join('\n'))
  if (problems.length) process.exitCode = 1
}

function markMix(root, o) {
  if (!o.answers) stop('--answers FILE is missing. Repeat it for each try')
  const key = readJson(join(root, 'key.json')), known = new Set(['none', ...key.skills.map((s) => s.name)])
  const tries = o.answers.map((f) => {
    const a = readJson(resolve(f))
    if (a?.round !== key.round) stop(`${f}: these answers belong to another question ("round" must be ${key.round})`)
    const ids = Object.keys(a.opens ?? {}), lost = key.requests.filter((r) => !(r.id in (a.opens ?? {}))).map((r) => r.id)
    if (lost.length || ids.length !== key.requests.length) stop(`${f}: ${lost.length} without an answer (${lost.slice(0, 10).join(', ')}), ${ids.length + lost.length - key.requests.length} unknown`)
    const odd = ids.find((i) => !known.has(a.opens[i]))
    if (odd) stop(`${f}: request ${odd} opens "${a.opens[odd]}", which is not one of the skills`)
    return a.opens
  })
  const m = mark(key, tries), { one_skill: one, none, stays_closed: closed } = m.scores, n = tries.length
  const changed = key.skills.filter((s) => { try { return header(join(key.folder, s.name)).description !== s.description } catch { return true } }).map((s) => s.name)
  const disputed = m.requests.filter((r) => r.disputed).length
  const out = [`${key.skills.length} skills, ${key.requests.length} requests, ${n} ${n > 1 ? 'tries' : 'try'}`,
    `  a skill is expected    ${one.right} right of ${one.of}`, `  none should open       ${none.right} right of ${none.of}`,
    `  only a refusal known   ${closed.right} of ${closed.of} left that skill closed`, ...(disputed ? [`  contradictory          ${disputed}, not counted`] : [])]
  if (m.confused.length) out.push('', 'Expected → opened')
  for (const p of m.confused) {
    const back = m.confused.find((q) => q.expected === p.opened && q.opened === p.expected)
    out.push(`${p.requests.some((r) => r.failed) ? '✗' : '·'} ${arrow(p)}: ${p.requests.length}${back ? `, and ${back.requests.length} the other way` : ''}`, ...p.requests.map((r) => `    ${r.times}/${n}  ${r.query}`))
  }
  if (key.problems.length || key.notes.length) out.push('', 'Expectations to settle', ...key.problems.map((p) => `✗ ${p}`), ...key.notes.map((p) => `· ${p}`))
  if (key.overlaps.length) out.push('', 'Descriptions that share their distinctive words', ...tellPairs(key.overlaps))
  if (changed.length) out.push('', `· Description changed or moved since the question was written: ${changed.join(', ')}. This result speaks of the former one`)
  if (o.out) { save(resolve(o.out), toJson({ round: key.round, tries: n, ...m, problems: key.problems, notes: key.notes, overlaps: key.overlaps, changed }), o.replace); out.push('', `Every request, expected and opened: ${resolve(o.out)}`) }
  console.log(out.join('\n'))
  if (key.problems.length || m.requests.some((r) => r.ok === false)) process.exitCode = 1
}

export function withVersion(source, next) {
  const end = source.match(/^---\r?\n[\s\S]*?\r?\n(?=---)/)?.[0].length ?? stop('SKILL.md has no header')
  const head = source.slice(0, end), rest = source.slice(end), nl = head.includes('\r\n') ? '\r\n' : '\n'
  const block = head.match(/^metadata:([ \t]*[^\r\n]*)\r?\n((?:[ \t]+.*\r?\n)*)/m)
  if (!block) return `${head}metadata:${nl}  version: "${next}"${nl}${rest}`
  if (block[1].trim()) stop('metadata is written on one line. Put each value on its own line first')
  const pad = block[2].match(/^[ \t]+/)?.[0] ?? '  ', line = /^([ \t]+version:[ \t]*).*?(?=\r?$)/m
  const body = line.test(block[2]) ? block[2].replace(line, `$1"${next}"`) : `${pad}version: "${next}"${nl}${block[2]}`
  return head.slice(0, block.index) + `metadata:${nl}${body}` + head.slice(block.index + block[0].length) + rest
}

function version(skill, o) {
  const now = header(skill).version, file = join(skill, 'SKILL.md')
  if (!o.set && !o.bump) return console.log(now ?? 'No version')
  if (o.set && o.bump) stop('--set or --bump, not both')
  if (now && !SEMVER.test(now)) stop(`The present version is not three numbers: ${now}`)
  let next = o.set
  if (o.set) {
    if (!SEMVER.test(o.set)) stop('--set needs three numbers, such as 1.0.0')
    if (now) stop(`The version is already ${now}. Use --bump`)
  } else {
    const at = ['major', 'minor', 'patch'].indexOf(o.bump)
    if (at < 0) stop('--bump major, minor or patch')
    if (!now) stop('No version yet. Use --set')
    next = now.split('.').map((n, i) => (i < at ? n : i === at ? Number(n) + 1 : 0)).join('.')
  }
  const text = withVersion(readFileSync(file, 'utf8'), next)
  if (o.write) save(file, text, true)
  console.log(`${now ?? 'none'} → ${next}${o.write ? '' : '  (preview, add --write)'}`)
}

function compare(a, b) {
  const [x, y] = [a, b].map((d) => ({ head: header(d), files: new Map(list(d).map((f) => [inside(d, f), sha(readFileSync(f))])) }))
  const lines = [...new Set([...x.files.keys(), ...y.files.keys()])].sort().flatMap((f) => !x.files.has(f) ? [`+ ${f}`] : !y.files.has(f) ? [`- ${f}`] : x.files.get(f) !== y.files.get(f) ? [`~ ${f}`] : [])
  if (!lines.length) return console.log('Same content (evals/ not compared).')
  console.log(lines.join('\n') + `\n\nVersion: ${x.head.version ?? 'none'} → ${y.head.version ?? 'none'}`)
  if (x.head.name !== y.head.name) console.log(`Name: ${x.head.name} → ${y.head.name}. Existing calls break: major version.`)
  if (x.head.description !== y.head.description) console.log('Description changed: test triggering again.')
  if (lines.some((l) => l[0] === '-')) console.log('Files removed: check that nothing still needs them.')
  if (x.head.version === y.head.version) { console.log('Content changed but the version did not.'); process.exitCode = 1 }
}

const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0 })
const crc32 = (data) => { let c = 0xffffffff; for (const byte of data) c = CRC[(c ^ byte) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }

// Zip with fixed dates, so that the same files give the same archive.
// ponytail: no ZIP64, so 65,535 files and 4 GB at most.
export function zip(entries) {
  const bodies = [], index = []
  let offset = 0
  for (const { name, data, run } of entries) {
    const path = Buffer.from(name), packed = deflateRawSync(data, { level: 9 }), shared = Buffer.alloc(26)
    shared.writeUInt16LE(20, 0); shared.writeUInt16LE(0x0800, 2); shared.writeUInt16LE(8, 4); shared.writeUInt16LE(0, 6); shared.writeUInt16LE(33, 8)
    shared.writeUInt32LE(crc32(data), 10); shared.writeUInt32LE(packed.length, 14); shared.writeUInt32LE(data.length, 18); shared.writeUInt16LE(path.length, 22)
    const tail = Buffer.alloc(14)
    tail.writeUInt32LE(((run ? 0o100755 : 0o100644) << 16) >>> 0, 6); tail.writeUInt32LE(offset, 10)
    const body = Buffer.concat([Buffer.from('PK\x03\x04'), shared, path, packed])
    index.push(Buffer.from('PK\x01\x02'), Buffer.from([20, 3]), shared, tail, path)
    bodies.push(body); offset += body.length
  }
  const directory = Buffer.concat(index), end = Buffer.alloc(18)
  end.writeUInt16LE(entries.length, 4); end.writeUInt16LE(entries.length, 6); end.writeUInt32LE(directory.length, 8); end.writeUInt32LE(offset, 12)
  return Buffer.concat([...bodies, directory, Buffer.from('PK\x05\x06'), end])
}

async function pack(skill, o) {
  const { check } = await import('./check-skill.mjs'), { deepCheck } = await import('./deep-check.mjs')
  const base = check(skill, { pub: o.public }), deep = deepCheck(skill, { pub: o.public })
  const problems = [...base.problems, ...deep.problems], notes = [...base.notes, ...deep.notes]
  for (const p of problems) console.error(`✗ ${p.file}: ${p.detail}`)
  if (o.strict) for (const n of notes) console.error(`· ${n.file}: ${n.detail}`)
  if (problems.length || (o.strict && notes.length)) { console.error('\nNot packaged. Correct the points above.'); process.exitCode = 1; return }
  const { name } = header(skill), target = join(o.out ? resolve(o.out) : join(dirname(skill), 'dist'), `${name}.skill`)
  const files = list(skill, { evals: o['with-evals'] })
  const data = zip(files.map((f) => ({ name: `${name}/${inside(skill, f)}`, data: readFileSync(f), run: ['.sh', '.py', '.mjs'].includes(extname(f)) })))
  save(target, data, o.replace)
  console.log(`${target}\n${files.length} files, ${data.length} bytes\nsha256 ${sha(data)}`)
}

const COMMANDS = {
  new: [1, create], clues: [1, (a) => clues(resolve(a))], snapshot: [1, (a, o) => snapshot(resolve(a), o)], digest: [1, (a) => { header(resolve(a)); console.log(digest(resolve(a))) }],
  prepare: [1, (a, o) => prepare(resolve(a), o)], report: [1, (a, o) => report(resolve(a), o)], triggers: [1, (a, o) => triggers(resolve(a), o)],
  mix: [1, (a, o) => mix(resolve(a), o)], mark: [1, (a, o) => markMix(resolve(a), o)],
  version: [1, (a, o) => version(resolve(a), o)], compare: [2, (a, o, b) => compare(resolve(a), resolve(b))], package: [1, (a, o) => pack(resolve(a), o)],
}

// Installers often link the skill folder: compare real paths, or the script would do nothing.
if (process.argv[1] && existsSync(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const text = { type: 'string' }, flag = { type: 'boolean' }
    const { values, positionals: [name, ...rest] } = parseArgs({ allowPositionals: true, options: {
      in: text, description: text, parts: text, version: text, to: text, against: text, model: text, agent: text, times: text, work: text, lang: text, results: text, phase: text, out: text, set: text, bump: text, answers: { type: 'string', multiple: true },
      public: flag, 'dry-run': flag, named: flag, partial: flag, replace: flag, strict: flag, write: flag, 'with-evals': flag, help: flag } })
    if (values.help) console.log(HELP)
    else {
      const [count, run] = COMMANDS[name] ?? stop(name ? `Unknown command: ${name}. See --help` : HELP)
      if (rest.length !== count) stop(`${name}: ${count} path or name expected. See --help`)
      await run(rest[0], values, rest[1])
    }
  } catch (e) {
    if (!(e instanceof Stop) && !e.code) throw e
    console.error(e.message); process.exitCode = 2
  }
}
