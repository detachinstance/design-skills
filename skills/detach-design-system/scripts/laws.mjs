// The best rate still possible in each country once certain faults are counted, and the law to remember there. The laws are in laws.json, with their sources.
import { readFileSync } from 'node:fs'
import { CRITERIA, RULES } from './wcag.mjs'

export const LAWS = JSON.parse(readFileSync(new URL('./laws.json', import.meta.url), 'utf8'))
const TOTAL = { rgaa: 106, raweb: 136 }, COLUMN = { rgaa: 'RGAA 4.1.2', raweb: 'RAWeb 1.1', en301549: 'EN 301 549', wcag: 'WCAG 2.2' }
const split = (s) => (s ?? '').split(' ').filter(Boolean)

/** What is wrong in the "access" part of the board. */
export function accessProblems(a) {
  const out = [], known = new Map(CRITERIA.map((c) => [c.num, c]))
  if (!a || typeof a !== 'object' || Array.isArray(a) || !Array.isArray(a.failed)) return ['"access" needs "failed", the list of WCAG numbers with a certain fault']
  for (const n of a.failed) if (!known.has(n)) out.push(`access: ${n} is not a criterion A or AA of WCAG 2.2`)
  if (a.sector !== undefined && !['private', 'public'].includes(a.sector)) out.push('access: "sector" is private or public')
  if (a.first !== undefined && !(Array.isArray(a.first) && a.first.every((c) => LAWS.countries[c]))) out.push(`access: "first" lists countries among ${Object.keys(LAWS.countries).join(', ')}`)
  for (const k of Object.keys(TOTAL)) {
    const mine = a[k] ?? [], asked = a.failed.map((n) => known.get(n)).filter((c) => c && c[k])
    if (!Array.isArray(mine)) { out.push(`access: "${k}" must be a list`); continue }
    for (const n of mine) if (!asked.some((c) => split(c[k]).includes(n))) out.push(`access: ${k} ${n} checks none of the WCAG criteria in "failed"`)
    for (const c of asked) if (!mine.some((n) => split(c[k]).includes(n))) out.push(`access: "${k}" needs the criterion that fails with WCAG ${c.num}, among ${c[k]}`)
  }
  return out
}

/** One line per country: the text, the criteria that can still hold, and the law. A ceiling, never a rate of compliance. */
export function countries(a) {
  const sector = a.sector ?? 'private', failed = new Set(a.failed), first = a.first ?? []
  return Object.entries(LAWS.countries).map(([code, c]) => {
    const rules = c.rules ?? 'en301549', [size, upTo] = c.counts?.[sector] ?? [], list = CRITERIA.filter((x) => +x.since <= +(upTo ?? RULES[rules].upTo))
    const total = size ?? TOTAL[rules] ?? list.length, lost = TOTAL[rules] ? new Set(a[rules]).size : list.filter((x) => failed.has(x.num)).length
    return { code, text: upTo ? `WCAG ${upTo}` : COLUMN[rules], total, left: total - lost, best: Math.round((total - lost) / total * 1000) / 10, first: first.includes(code), law: c[sector], also: sector === 'private' ? c.also : undefined }
  }).sort((x, y) => (first.indexOf(y.code) >= 0) - (first.indexOf(x.code) >= 0) || first.indexOf(x.code) - first.indexOf(y.code))
}
