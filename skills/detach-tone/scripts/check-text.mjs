#!/usr/bin/env node
// Points at wording worth a second look, in French and English. Exit codes: 0 nothing, 1 remarks, 2 could not check.
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const HELP = `Usage: node check-text.mjs <file.md> [more files] [options]
       cat text.md | node check-text.mjs -
  --lang fr|en     do not guess the language of each paragraph
  --max-words 32   length from which a sentence is reported
  --json           result for a program`
const stop = (m) => { console.error(m); process.exit(2) }

// Written with straight apostrophes and ordinary spaces: the text is normalised before the search.
const RULES = {
  fr: {
    'stock phrase': ["dans un monde (?:où|en)", "à l'ère d(?:e|u|es)(?: |')", "(?:plongez|plongeons) dans", "n'hésitez pas à", "que vous soyez [^.!?]{2,60} ou ", "bien plus qu'une? simple", "il est (?:important|essentiel|crucial) de (?:noter|souligner|rappeler|comprendre)", "force est de constater", "véritable (?:levier|atout|révolution|game changer)", "au cœur d(?:e|u) (?:notre|nos|votre|vos|la stratégie)", "repouss\\p{L}+ les limites", "expérience (?:fluide|unique|inoubliable)", "clés? en main", "monter en compétences?", "libérez (?:le|votre|tout)", "en (?:somme|définitive|conclusion)(?=,)"],
    'exaggeration': ["révolutionnaires?", "incontournables?", "inégalée?s?", "ultime", "sans (?:aucun )?effort", "à couper le souffle", "exceptionnel(?:le)?s?", "100 ?% (?:garanti|efficace|gratuit)", "le meilleur (?:du marché|de sa catégorie)"],
    'heavy wording': ["procéder à", "effectuer (?:une|la|le|un|des|les)", "au sein d(?:e|u|es)", "au niveau d(?:e|u|es)", "dans le cadre d(?:e|u|es)", "être en mesure de", "afin d(?:e |')", "mise en place d(?:e|u|es)"],
    'from English': ["adresser (?:un|le|ce|les|des|ces) (?:problème|besoin|enjeu|sujet)s?", "délivrer de la valeur", "faire (?:du|le) sens", "supporte (?:les|le|la|des) (?:format|fichier|navigateur)s?"],
    'contrast formula': ["(?:ce n'est|il ne s'agit) pas (?:seulement |juste |que )?[^.!?;]{2,70}[,.;:] ?(?:c'est|mais|il s'agit)", "pas (?:seulement|uniquement|juste) [^.!?;]{2,70}, mais"],
    'empty question': ["(?:le )?résultat ?\\?", "pourquoi ?\\? (?:parce que|car)", "la solution ?\\?"],
  },
  en: {
    'stock phrase': ["in today's [^.!?]{0,30}(?:world|landscape|age|era)", "in a world where", "imagine a world", "let's dive in", "dive (?:deep )?into", "delv(?:e|es|ing) into", "here's the thing", "at the end of the day", "it(?:'s| is) (?:important|worth) (?:to note|noting|mentioning)", "whether you're [^.!?]{2,60} or ", "(?:a|stands as a) testament to", "rich tapestry", "ever-(?:evolving|changing)", "(?:unlock|unleash)(?:s|ing)? (?:the|your|their|its)", "take [^.!?]{2,30} to the next level", "highlighting the importance of", "in conclusion(?=,)"],
    'exaggeration': ["game-?chang(?:er|ing)", "revolutionary", "cutting-edge", "unparalleled", "effortless(?:ly)?", "seamless(?:ly)?", "breathtaking", "best-in-class", "world-class", "100% (?:guaranteed|effective)"],
    'heavy wording': ["utiliz(?:e|es|ed|ing)", "in order to", "prior to", "subsequent to", "with regards? to", "facilitat(?:e|es|ed|ing)", "leverag(?:e|es|ed|ing)", "due to the fact that", "is able to"],
    'from French': ["propose you", "permits? to", "(?:informations|feedbacks|trainings)", "since (?:two|three|four|five|six|seven|eight|nine|ten|many|several|\\d+) (?:days|weeks|months|years)"],
    'contrast formula': ["(?:it's|it is|this is|it isn't|this isn't) (?:not )?(?:just |only |about )?[^.!?;]{2,60}[,.;] ?it's (?:about )?", "not (?:just|only) [^.!?;]{2,70}, but"],
    'empty question': ["the (?:result|best part|catch|solution) ?\\?", "why\\? because"],
  },
}
// "It is X. It's Y" is only a formula when the first half is negative.
const falseAlarm = (type, m) => type === 'contrast formula' && !/n't|\bnot\b|\bpas\b/i.test(m)
const compiled = Object.fromEntries(Object.entries(RULES).map(([l, t]) => [l, Object.entries(t).flatMap(([type, list]) => list.map((p) => [type, new RegExp(`(?<![\\p{L}\\p{N}])(?:${p})(?![\\p{L}\\p{N}])`, 'giu')]))]))
// Patterns that end with a space or an apostrophe already mark their own end.
for (const l of Object.keys(RULES)) compiled[l] = compiled[l].map(([type, r]) => [type, new RegExp(r.source.replace(/\(\?!\[\\p\{L\}\\p\{N\}\]\)$/, "(?:(?<=[ '])|(?![\\p{L}\\p{N}]))"), 'giu')])

const WORDS = {
  fr: new Set('le la les des du une un et est dans pour que qui sur avec vous nous au aux ce cette ne pas plus par votre vos il elle on se sont'.split(' ')),
  en: new Set("the a an and is are of to in for that with you we on this it not be by your our their from as at they was were have has".split(' ')),
}
const language = (t) => {
  const w = t.toLowerCase().match(/\p{L}+/gu) ?? [], n = (l) => w.filter((x) => WORDS[l].has(x)).length
  return n('fr') === n('en') ? null : n('fr') > n('en') ? 'fr' : 'en'
}
const blank = (s) => s.replace(/[^\n]/g, ' ')

// Same length and same lines as the source, so positions stay true.
function clean(t) {
  return t.replace(/\r/g, ' ').replace(/^---\n[\s\S]*?\n---(?=\n)/, blank)
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, blank).replace(/<!--[\s\S]*?-->/g, blank).replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, blank)
    .replace(/`[^`\n]*`/g, (s) => 'x'.repeat(s.length)).replace(/\]\([^)\n]*\)/g, blank).replace(/<\/?[a-z][^>]*>/gi, blank)
    .replace(/https?:\/\/[^\s)>]+/g, (s) => 'x'.repeat(s.length)).replace(/^>.*$/gm, blank)
    .replace(/[’‘]/g, "'").replace(/[\u00a0\u202f]/g, ' ')
}

export function check(source, { lang, maxWords = 32 } = {}) {
  const remarks = [], text = clean(source), main = lang ?? language(text) ?? 'en'
  const add = (at, type, excerpt, advice) => remarks.push({ line: text.slice(0, at).split('\n').length, type, excerpt: excerpt.trim().replace(/\s+/g, ' ').slice(0, 90), advice })
  // A block is a paragraph, a title, a list item or a table row.
  const blocks = [...text.matchAll(/(?:(?!\n[ \t]*(?:\n|[-*+] |\d+[.)] |#|\|))[\s\S])+/g)].filter((m) => /\p{L}/u.test(m[0]))
  for (const { 0: block, index } of blocks) {
    const l = lang ?? language(block) ?? main, flat = block.replace(/\n/g, ' '), taken = []
    for (const [type, r] of compiled[l]) for (const m of flat.matchAll(r)) {
      if (falseAlarm(type, m[0]) || taken.some(([a, b]) => m.index < b && m.index + m[0].length > a)) continue
      taken.push([m.index, m.index + m[0].length]); add(index + m.index, type, m[0])
    }
    if (/^\s*(#|\|)/.test(block)) continue
    const sentences = [...flat.matchAll(/[^.!?…]+(?:[.!?…]+(?=[\s"'»”)*_]|$)|[.!?…]+|$)+/g)].filter((m) => /\p{L}/u.test(m[0]))
    const joined = [] // "3.5" or "e.g." does not end a sentence
    for (const s of sentences) {
      const last = joined.at(-1)
      if (last && !/^\s*["'«“(*_]*[\p{Lu}\p{N}]/u.test(s[0])) last.t += s[0]
      else if (last && !/^\s/.test(s[0]) && !/\s$/.test(last.t)) last.t += s[0]
      else joined.push({ t: s[0], at: index + s.index })
    }
    let run = 0, before = ''
    for (const s of joined) {
      const w = s.t.match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu) ?? []
      const at = s.at + s.t.search(/\S/)
      if (w.length > maxWords) add(at, 'long sentence', s.t, `${w.length} words: read it aloud, then split it if you run out of breath`)
      const first = (w[0] ?? '').toLowerCase()
      run = first && first === before ? run + 1 : 1; before = first
      if (run === 3) add(at, 'repeated opening', s.t, `third sentence in a row that starts with "${w[0]}"`)
    }
    if ((flat.match(/ [—–] /g) ?? []).length > 2) add(index + block.search(/\S/), 'many dashes', block, 'use full stops or commas for some of them')
  }
  return remarks.sort((a, b) => a.line - b.line)
}

if (process.argv[1] && import.meta.url.endsWith(encodeURI(process.argv[1].split('/').pop()))) {
  let o, files
  try {
    const r = parseArgs({ allowPositionals: true, options: { lang: { type: 'string' }, 'max-words': { type: 'string', default: '32' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
    o = r.values; files = r.positionals
  } catch (e) { stop(e.message + '\n\n' + HELP) }
  if (o.help) { console.log(HELP); process.exit(0) }
  if (!files.length) stop(HELP)
  if (o.lang && !RULES[o.lang]) stop(`Unknown language: ${o.lang}. Choose fr or en.`)
  if (!/^[1-9]\d{0,2}$/.test(o['max-words'])) stop(`Cannot read this number of words: ${o['max-words']}`)
  const results = files.map((file) => {
    let t
    try { t = readFileSync(file === '-' ? 0 : file, 'utf8') } catch { stop(`Cannot read this file: ${file}`) }
    return { file, remarks: check(t, { lang: o.lang, maxWords: +o['max-words'] }) }
  })
  const total = results.reduce((n, r) => n + r.remarks.length, 0)
  if (o.json) console.log(JSON.stringify(results, null, 2))
  else {
    for (const r of results) for (const x of r.remarks) console.log(`${r.file}:${x.line}  ${x.type}: "${x.excerpt}"${x.advice ? ` (${x.advice})` : ''}`)
    console.log(total ? `\n${total} remark${total === 1 ? '' : 's'}. Judge each one in context: some are right as they are.` : 'Nothing to point out. Read the text aloud all the same.')
  }
  process.exitCode = total ? 1 : 0
}
