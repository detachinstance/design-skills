// Used by skill-tool.mjs mix and mark: one examination for all the skills of a folder. Reads no file and calls no model.
import { createHash } from 'node:crypto'

const sha = (x) => createHash('sha256').update(x).digest('hex')
const words = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
export const arrow = (p) => `${p.expected} → ${p.opened}`

/** Joins the requests of all the skills and says where their expectations are missing or disagree. */
export function expectations(skills) {
  const names = new Set(skills.map((s) => s.name)), same = new Map(), problems = [], notes = []
  for (const { name, cases } of skills) {
    if (!cases?.some((c) => c.should_trigger)) problems.push(`${name}: no request that should open it`)
    if (!cases?.some((c) => !c.should_trigger)) notes.push(`${name}: no request that should leave it closed`)
    // ponytail: the same request in other words is not recognised, only case, accents and punctuation are ignored.
    for (const c of cases ?? []) { const k = words(c.query); same.set(k, [...(same.get(k) ?? []), { ...c, by: name }]) }
  }
  const requests = [...same].sort(([a], [b]) => (sha(a) < sha(b) ? -1 : 1)).map(([, cases], i) => {
    const query = cases[0].query, say = (why) => problems.push(`"${query}": ${why}`)
    const claims = [...new Set(cases.filter((c) => c.should_trigger).map((c) => c.by))], closed = [...new Set(cases.filter((c) => !c.should_trigger).map((c) => c.by))]
    const written = cases.filter((c) => c.right)
    for (const n of new Set(written.flatMap((c) => c.right))) if (!names.has(n)) notes.push(`"${query}": "right" names ${n}, which is not in this folder`)
    const right = [...new Set([...claims, ...written.flatMap((c) => c.right)])].filter((n) => names.has(n))
    const against = [...new Set([
      ...right.filter((n) => closed.includes(n)).map((n) => `${n} says both yes and no, or refuses what another skill gives it`),
      ...written.filter((c) => c.should_trigger && !c.right.includes(c.by)).map((c) => `${c.by} claims it and leaves itself out of "right"`),
      ...(right.length && written.some((c) => !c.right.length) ? [`one skill says none should open, another expects ${right.join(' or ')}`] : []),
    ])]
    against.forEach(say)
    // Two claims are fine when at least one of the skills says so.
    if (!against.length && claims.length > 1 && !written.some((c) => claims.every((n) => c.right.includes(n)))) say(`claimed by ${claims.join(' and ')}. Each is accepted: confirm with "right", or take it from one`)
    return { id: i + 1, query, right: right.length || written.some((c) => !c.right.length) ? right : null, closed, disputed: against.length > 0 }
  })
  const open = requests.filter((r) => !r.right && !r.disputed).length
  if (open) notes.push(`${open} requests say which skill stays closed, not which one is right: add "right" to those that matter`)
  if (!requests.some((r) => r.right && !r.right.length)) notes.push('no request is marked "right": [], so nothing tests the case where no skill should open')
  return { requests, problems, notes }
}

const EMPTY = new Set('also avec dans from into make pour sans someone that their then they this wants when with'.split(' '))
// The whole name: detach-ux is not in detach-ux-writing.
const names = (text, name) => new RegExp(`(?<![\\w-])${name}(?![\\w-])`, 'i').test(text)

/** Pairs of descriptions that share their distinctive words. Sentences that send the reader elsewhere do not count. */
export function overlaps(skills, least = 0.08) {
  const bags = skills.map((s) => new Set(words(s.description.split(/(?<=[.;])\s+|— FR : /).filter((p) => !/^(not|pas)\b/i.test(p) && !skills.some((o) => o !== s && names(p, o.name))).join(' ')).split(' ').filter((w) => w.length > 3 && !EMPTY.has(w))))
  const weight = (w) => Math.log(1 + skills.length / bags.filter((b) => b.has(w)).length)
  const size = (b) => Math.sqrt([...b].reduce((n, w) => n + weight(w) ** 2, 0)) || 1
  return skills.flatMap((a, i) => skills.slice(i + 1).map((b, k) => {
    const other = bags[i + 1 + k], shared = [...bags[i]].filter((w) => other.has(w)).sort((x, y) => weight(y) - weight(x))
    return {
      pair: [a.name, b.name], alike: Math.round(100 * shared.reduce((n, w) => n + weight(w) ** 2, 0) / (size(bags[i]) * size(other))) / 100,
      shared: shared.slice(0, 8), named: names(a.description, b.name) || names(b.description, a.name),
    }
  })).filter((p) => p.alike >= least).sort((x, y) => y.alike - x.alike)
}

/** The page for the agent: no expected answer, no skill beside a request. */
export const question = ({ round, skills, requests }) => `# Which skill opens?

You are a coding agent. The skills below are installed, and you see only their names and descriptions. A user sends the requests at the end, each one alone, in a new conversation, with the files it mentions.

For each request, name the one skill you would open first. Write "none" if you would do the work without a skill, or if no description fits. Judge each request by itself. "none" may be right many times, or never.

Use this page only. Do not open the skills, their folders or any other file, and do not write a program that answers for you.

Give back JSON and nothing else, with every number from 1 to ${requests.length}:

\`\`\`json
{ "round": "${round}", "opens": { "1": "name-of-a-skill", "2": "none" } }
\`\`\`

## Skills

${skills.map((s) => `- **${s.name}**: ${s.description}`).join('\n')}

## Requests

${requests.map((r) => `${r.id}. ${r.query.replace(/\s+/g, ' ')}`).join('\n')}
`

/** Compares the answers, one list per try, with what was expected. */
export function mark({ requests }, tries) {
  const lines = requests.map((r) => {
    const opened = tries.map((t) => t[r.id])
    const fits = (o) => (r.right ? (r.right.length ? r.right.includes(o) : o === 'none') : !r.closed.includes(o))
    const wrong = opened.filter((o) => !fits(o))
    return { ...r, expected: !r.right ? null : r.right.length ? r.right : ['none'], opened, wrong, ok: r.disputed ? null : wrong.length < opened.length / 2 } // half and half counts as wrong
  })
  const pairs = new Map()
  for (const l of lines) if (!l.disputed) for (const o of new Set(l.wrong)) {
    const p = { expected: l.expected?.join(' or ') ?? 'another skill or none', opened: o, requests: [] }, k = arrow(p)
    if (!pairs.has(k)) pairs.set(k, p)
    pairs.get(k).requests.push({ query: l.query, times: l.wrong.filter((x) => x === o).length, failed: !l.ok })
  }
  const count = (f) => { const g = lines.filter((l) => !l.disputed && f(l)); return { right: g.filter((l) => l.ok).length, of: g.length } }
  return {
    scores: { one_skill: count((l) => l.right?.length), none: count((l) => l.right && !l.right.length), stays_closed: count((l) => !l.right) },
    confused: [...pairs.values()].sort((a, b) => b.requests.length - a.requests.length), requests: lines.map(({ closed, wrong, right, ...l }) => l),
  }
}
