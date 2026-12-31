// Tries the checker on sentences with a known answer. Usage: node test.mjs
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { check, compare } from './check-text.mjs'

const long = (w) => w + ' the cat sat on the mat'.repeat(6) + '.'
const cases = [
  ['fr stock phrase', 'Dans un monde où tout va vite, vous avez besoin de repères.', ['stock phrase']],
  ['fr curly apostrophe', 'N’hésitez pas à nous écrire pour en savoir plus.', ['stock phrase']],
  ['fr era', 'À l’ère de l’image, le texte est dans tous les écrans.', ['stock phrase']],
  ['fr heavy', 'Nous allons procéder à la vérification du dossier.', ['heavy wording']],
  ['fr afin d’', 'Écrivez-nous afin d’obtenir une réponse sur les dates.', ['heavy wording']],
  ['fr contrast', 'Ce n’est pas une formation, c’est une aventure pour vous.', ['contrast formula']],
  ['fr question', 'Nous avons changé le bouton. Résultat ? Les gens cliquent.', ['empty question']],
  ['fr anglicism', 'Il faut adresser ce problème dans la semaine.', ['from English']],
  ['fr phrase over two lines', 'Vous pouvez être en\nmesure de le faire dans la journée.', ['heavy wording']],
  ['en stock phrase', "In today's fast-paced world, you need this.", ['stock phrase']],
  ['en exaggeration', 'The tool offers a seamless setup for you.', ['exaggeration']],
  ['en heavy', 'We utilize the camera in order to see the page.', ['heavy wording', 'heavy wording']],
  ['en from French', 'We have worked with them since two years.', ['from French']],
  ['en contrast', "It's not a course. It's a journey for the team.", ['contrast formula']],
  ['long sentence', long('Today'), ['long sentence']],
  ['repeated opening', 'You open the page. You choose a date. You send the form.', ['repeated opening']],
  ['many dashes', 'The page — the first one — opens — at last — on the date.', ['many dashes']],
  ['mixed languages', 'Nous sommes dans la salle avec vous.\n\nThe team is able to help you.', ['heavy wording']],
  // Texts that must stay quiet
  ['plain French', 'En deux jours, vous dessinez les écrans et vous les testez avec trois personnes.', []],
  ['plain English', 'In one day, your team redraws a page and tries it with five customers.', []],
  ['code and links', 'See `utilize` in [the page](https://a.fr/leverage).\n\n```\nin order to\n```', []],
  ['quoted passage', '> We utilize the thing in order to win.\n\nThe quote is from the brochure.', []],
  ['front matter', '---\ntitle: a revolutionary tool\n---\n\nThe page is here for you.', []],
  ['word inside a word', 'The ultimatum was sent to the team by the client.', []],
  ['decimal numbers', 'The page is 3.5 MB. It was 7.2 MB in March.', []],
  ['affirmation twice', "It is late, it's the end of the day for the team.", []],
  ['list items apart', '- You open the page\n- You choose a date\n- You send the form', []],
]
let failed = 0
const verdict = (ok, name, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ': ' + detail}`) }
for (const [name, text, expected] of cases) {
  const got = check(text).map((r) => r.type)
  verdict(got.join() === expected.join(), name, JSON.stringify(check(text)))
}
// What a rewriting lost or added. Written as "gone link", "new number"…
const before = "L'atelier a lieu le 12 mars 2026 à Nantes. Il dure deux jours et coûte 1 200 € par personne.\nMaëlle Kervran a formé 14 équipes. Selon l'enquête, il peut réduire les erreurs d'environ 3,5 %.\n\n« On relit moins, et mieux », dit Paul Vidal. Voir [le programme](https://exemple.fr/programme)."
const swap = (...pairs) => pairs.reduce((t, [a, b]) => { if (!t.includes(a)) throw new Error('absent: ' + a); return t.replace(a, b) }, before)
const changes = [
  ['nothing changed', before, before, []],
  ['other spelling, same facts', before, swap(['deux jours', '2 jours'], ['1 200 €', '1200 euros'], ['14 équipes', 'quatorze équipes'], ['3,5 %', '3,5 pour cent'], ["Selon l'", 'D’après l’']), []],
  ['other order', before, before.split('\n\n').reverse().join('\n\n'), []],
  ['another date', before, swap(['12 mars 2026', '13 mars 2026']), ['gone date', 'new date']],
  ['another unit', before, swap(['deux jours', 'deux semaines']), ['gone number', 'new number']],
  ['a hedge lost', before, swap(['peut réduire', 'réduit']), ['gone hedging']],
  ['a lost link and a lost name', before, swap(['[le programme](https://exemple.fr/programme)', 'le programme'], ['Paul Vidal', 'un élève']), ['gone link', 'gone name']],
  ['an improved quotation', before, swap(['moins, et mieux', 'moins, et bien mieux']), ['gone quotation', 'new quotation']],
  ['an invented customer', before, swap(['14 équipes', '14 équipes chez Orange']), ['new name']],
  ['English facts', 'On March 12, 2026, Ana Ruiz trained 1,200 people. It may help some of them, up to 40%.', 'Ana Ruiz trained 1,300 people on 12 March 2026. It helps 40% of them.', ['gone hedging', 'gone hedging', 'gone hedging', 'gone number', 'new number']],
  ['a translation keeps the facts', before.split('\n\n')[0], 'The workshop takes place on March 12, 2026 in Nantes. It lasts two days and costs €1,200 per person.\nMaëlle Kervran has trained 14 teams. According to the survey, it may reduce errors by about 3.5%.', []],
  ['a common word that only opens a sentence', 'The team is in the room.', 'Les écrans sont prêts. The GIF is here for you.', ['new name']],
  ['code, list numbers and the modal May', 'The team is here.\n\n1. Open it\n\n```\nport 8080\n```', 'The team is here.\n\n1. Open it\n2. Close it\n\n```\nport 9090\n```', []],
]
for (const [name, a, b, expected] of changes) { const got = compare(a, b); verdict(got.map((x) => `${x.change} ${x.type}`).sort().join() === expected.join(), name, JSON.stringify(got)) }
verdict(compare(before, swap(['3,5 %', '4 %'])).find((x) => x.change === 'gone')?.lines.join() === '2', 'line of what vanished')
verdict(check('The page.\n\nIt is here.\n\nWe utilize the page.')[0]?.line === 5, 'line number')
const run = (args, input) => spawnSync(process.execPath, [fileURLToPath(new URL('./check-text.mjs', import.meta.url)), ...args], { input, encoding: 'utf8' })
verdict(run(['-'], 'We utilize the page.').status === 1, 'remark, code 1')
verdict(run(['-'], 'We use the page.').status === 0, 'nothing, code 0')
verdict(run(['nowhere.md']).status === 2, 'missing file, code 2')
verdict(run(['-', '--lang', 'de'], 'x').status === 2, 'unknown language, code 2')
const dir = mkdtempSync(join(tmpdir(), 'check-text-'))
try {
  const [a, b] = ['a.md', 'b.md'].map((f) => join(dir, f))
  writeFileSync(a, before); writeFileSync(b, swap(['12 mars', '13 mars']))
  const r = run([b, '--against', a])
  verdict(r.status === 1 && /gone\s+date: 12 mars 2026/.test(r.stdout) && /new\s+date: 13 mars 2026/.test(r.stdout), '--against, code 1', r.stdout + r.stderr)
  verdict(run(['-', '--against', a], before).status === 0, '--against, the same text on the standard input, code 0')
  verdict(JSON.parse(run([b, '--against', a, '--json']).stdout)[0].against.changes.length === 2, '--against, for a program')
  verdict([[b, '--against', join(dir, 'no.md')], [a, '--against', a], [a, b, '--against', a]].every((x) => run(x).status === 2), '--against without a usable original, code 2')
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `\n${failed} failed` : `\nAll good`)
process.exitCode = failed ? 1 : 0
