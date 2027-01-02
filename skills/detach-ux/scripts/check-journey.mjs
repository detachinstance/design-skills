#!/usr/bin/env node
// Reads saved journeys: is anything missing, and does a file hold a secret or somebody's details? See references/saved-journeys.md.
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const HELP = `Usage: node check-journey.mjs <journey.md> [more files]
Checks that a saved journey is complete and holds no password, key or personal detail. What it finds is never printed in full.
✗ is a fault, · is worth a look.
Exit codes: 0 nothing to report, 1 something to look at, 2 a file could not be read.`

const FIELDS = { start: 'start|départ', visitor: 'visitor|visiteur', goal: 'goal|but', success: 'success|réussite', limits: 'limits|limites' }
// ponytail: a list of common verbs in two languages. A rarer one is missed, so the agent still reads each step before acting.
const COMMITS = /(?<![\p{L}])(pay|buy|order|send|submit|publish|post|delete|remove|cancel|invite|subscribe|sign up|book|reserve|confirm|ask to|payer|paie|acheter|commander|envoyer|envoie|publier|supprimer|résilier|annuler|inviter|s.abonner|s.inscrire|réserver|confirmer|valider)(?![\p{L}])/iu
const ASK = /\[(ask|demander)\]/i

const luhn = (d) => [...d].reverse().reduce((sum, c, i) => { const n = c * (i % 2 ? 2 : 1); return sum + (n > 9 ? n - 9 : n) }, 0) % 10 === 0
const digits = (s) => s.replace(/\D/g, '')
const LEAKS = [
  ['a password or a key', /(?:password|passcode|passwd|mot de passe|secret|token|api[ _-]?key|clé d.accès)[*_`]*\s*[:=]\s*[*_`]*([^\s`|]+)([^\n|]*)/giu, (m) => !/^[[<{$(]/.test(m[1]) && (!m[2].replace(/[`*_\s]/g, '') || /[\d!@#$%^&?]/.test(m[1]))],
  ['a key', /\b(?:(?:sk|pk|rk|ghp|gho|xox[abp])[-_][\w-]{12,}|eyJ[\w-]{10,}\.[\w.-]+|AKIA[A-Z\d]{16}|(?=[a-f]*\d)(?=\d*[a-f])[a-f\d]{32,})\b/g],
  ['an address that signs somebody in', /\bhttps?:\/\/[^\s/]+:[^\s/]+@|[?&](?:token|key|code|session|sig|signature|password)=[^\s&)[{<]+/gi],
  ['an e-mail address', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, (m) => !/@(?:[\w-]+\.)*(?:example\.(?:com|org|net)|[\w-]+\.(?:test|example|invalid|localhost))$/i.test(m[0])],
  ['a card number', /(?<![\w-])\d(?:[ -]?\d){12,18}(?![\w-])/g, (m) => luhn(digits(m[0]))],
  ['a bank account', /\b[A-Z]{2}\d{2}(?: ?[A-Z\d]{4}){3,7}(?: ?[A-Z\d]{1,3})?\b/g],
  // Numbers reserved for fiction stay quiet: 01 99 00 in France, 555-01 in North America.
  ['a phone number', /(?<![\w./-])(?:\+\d[\d .()-]{7,17}\d|0[1-9](?:[ .-]?\d{2}){4}|\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4})(?![\w-])/g, (m) => !/19900|55501\d\d$/.test(digits(m[0]))],
]

/** Secrets and personal details in a text, with their line. The value itself is left out on purpose. */
export function leaks(text) {
  return text.split('\n').flatMap((line, i) => LEAKS.filter(([, re, real]) => [...line.matchAll(re)].some((m) => !real || real(m))).map(([what]) => `line ${i + 1}: ${what}. Write where to get it, not the value`))
}

export function check(text) {
  const faults = leaks(text), looks = []
  if (!/^# \S/m.test(text)) faults.push('no title: begin with "# " and the goal in a few words')
  for (const [name, words] of Object.entries(FIELDS)) if (!new RegExp(`^- \\**(?:${words})\\**[ \\u00a0]*:\\**[ \\t]*[^\\s*]`, 'imu').test(text)) faults.push(`"- ${name[0].toUpperCase()}${name.slice(1)}:" is missing or empty`)
  const steps = text.split(/^## /m).find((s) => /^(known steps|étapes connues)/i.test(s))
  if (steps === undefined) faults.push('no "## Known steps" section. Leave it empty if nobody has done the task yet')
  for (const line of (steps ?? '').split('\n')) if (/^\d+\. /.test(line) && COMMITS.test(line) && !ASK.test(line)) looks.push(`step ${parseInt(line)} may commit somebody. Add [ask] if it pays, sends, publishes, deletes or commits`)
  return { faults, looks }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const files = process.argv.slice(2)
  if (files.includes('--help') || files.includes('-h')) { console.log(HELP); process.exit(0) }
  if (!files.length) { console.error(HELP); process.exit(2) }
  let code = 0
  for (const file of files) {
    let text
    try { text = readFileSync(file, 'utf8') } catch (e) { console.error(`Cannot read ${file}: ${e.message}`); code = 2; continue }
    const { faults, looks } = check(text)
    for (const f of faults) console.log(`✗ ${file}: ${f}`)
    for (const l of looks) console.log(`· ${file}: ${l}`)
    if (faults.length + looks.length) code ||= 1
    else console.log(`${file}: complete, no secret found`)
  }
  process.exit(code)
}
