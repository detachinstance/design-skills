// Tries the checker on sentences with a known answer. Usage: node test.mjs
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { check } from './check-text.mjs'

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
verdict(check('The page.\n\nIt is here.\n\nWe utilize the page.')[0]?.line === 5, 'line number')
const run = (args, input) => spawnSync(process.execPath, [fileURLToPath(new URL('./check-text.mjs', import.meta.url)), ...args], { input, encoding: 'utf8' })
verdict(run(['-'], 'We utilize the page.').status === 1, 'remark, code 1')
verdict(run(['-'], 'We use the page.').status === 0, 'nothing, code 0')
verdict(run(['nowhere.md']).status === 2, 'missing file, code 2')
verdict(run(['-', '--lang', 'de'], 'x').status === 2, 'unknown language, code 2')
console.log(failed ? `\n${failed} failed` : `\nAll good`)
process.exitCode = failed ? 1 : 0
