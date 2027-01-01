#!/usr/bin/env node
// Opens the real page after each edit by an agent, and speaks only of what has just become wrong.
// The same file serves detach-ui and detach-frontend: change both. Exit codes: 0 silence, 2 a message for the agent.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HELP = `Usage: node after-edit.mjs <address or page.html> [options of the page check]
Started by the agent's own mechanism, before and after an edit. It reads this on the standard input:
  { "hook_event_name": "PreToolUse or PostToolUse", "session_id": "…", "tool_input": { "file_path": "…" } }
Before the first edit of a session it notes what is already wrong. After each edit it reports only what is new.`
const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2)
if (!args.length || args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0) }

let told = {}
try { told = JSON.parse(readFileSync(0, 'utf8')) } catch { process.exit(0) }
const file = told.tool_input?.file_path ?? '', first = told.hook_event_name === 'PreToolUse'
if (!/\.(css|scss|sass|less|styl|html?|[cm]?[jt]sx?|vue|svelte|astro|mdx|php|erb|twig|liquid|hbs|njk|blade)$/i.test(file) || /\.(test|spec|d)\.\w+$|(^|[\\/])node_modules[\\/]/.test(file)) process.exit(0)
const memory = join(tmpdir(), `detach-after-edit-${createHash('sha256').update([process.cwd(), told.session_id, ...args].join('\n')).digest('hex').slice(0, 16)}.json`)
const before = existsSync(memory) ? JSON.parse(readFileSync(memory, 'utf8')) : null
if (first && before) process.exit(0)

// { "1440x900|cut text": { count, names } }, whichever check this skill owns
const bare = (n) => n.split(' "')[0]
function faults() {
  const own = existsSync(join(here, 'check.mjs')), shots = own ? null : mkdtempSync(join(tmpdir(), 'detach-after-edit-'))
  try {
    const r = spawnSync(process.execPath, own ? [join(here, 'check.mjs'), ...args, '--json'] : [join(here, 'shoot.mjs'), ...args, '--json', '--out', join(shots, 's')], { encoding: 'utf8', timeout: 45000, maxBuffer: 1e8 })
    if (r.status !== 0 && r.status !== 1) return { error: (r.stderr || 'the check took more than 45 seconds').trim().split('\n')[0] }
    const now = {}, add = (key, n, places) => { const f = now[key] ??= { count: 0, places: [] }; f.count += n; f.places.push(...places) }
    const read = JSON.parse(r.stdout)
    for (const s of read.results ?? []) for (const p of s.problems) add(`${s.screen}${s.pass ? ', ' + s.pass : ''}|${p.type}`, 1, [p])
    for (const s of read.report ?? []) for (const f of s.faults) add(`${s.screen}|${f.type}`, f.count, f.places)
    return { now }
  } catch (e) { return { error: e.message.split('\n')[0] } } finally { if (shots) rmSync(shots, { recursive: true, force: true }) }
}
const { now, error } = faults()
if (error) { // said once to the user, never to the agent: a check must not stop the work
  if (!before) { writeFileSync(memory, JSON.stringify({ failed: true })); console.log(JSON.stringify({ systemMessage: `The page is not being checked after each edit: ${error}` })) }
  process.exit(0)
}
writeFileSync(memory, JSON.stringify(now))
if (first || !before || before.failed) process.exit(0) // nothing to compare with yet

const fresh = new Map()
for (const [key, f] of Object.entries(now)) {
  const old = before[key] ?? { count: 0, places: [] }, known = new Set(old.places.map((p) => p.element)), kinds = new Set(old.places.map((p) => bare(p.element)))
  const more = f.count > old.count, another = old.count === old.places.length && f.places.some((p) => !kinds.has(bare(p.element)))
  if (!more && !another) continue
  const [screen, type] = key.split('|'), p = f.places.find((x) => !kinds.has(bare(x.element))) ?? f.places.find((x) => !known.has(x.element)) ?? f.places[0], k = `${type}: ${p.element}${p.detail ? ', ' + p.detail : ''}`, id = type + bare(p.element)
  if (fresh.has(id)) fresh.get(id).screens.push(screen); else fresh.set(id, { text: k, screens: [screen] })
}
if (!fresh.size) process.exit(0)
console.error(`The page has ${fresh.size} new fault${fresh.size > 1 ? 's' : ''} since this edit of ${file.split(/[\\/]/).pop()}:\n${[...fresh.values()].slice(0, 8).map((f) => `✗ ${f.text} (${f.screens.join('; ')})`).join('\n')}${fresh.size > 8 ? `\n… ${fresh.size - 8} more.` : ''}\nLook at the page, then correct what you caused. If your change is only half done, finish it first. This is said once.`)
process.exit(2)
