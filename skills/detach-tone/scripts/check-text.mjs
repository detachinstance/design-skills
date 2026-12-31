#!/usr/bin/env node
// Points at wording worth a second look, in French and English. Exit codes: 0 nothing, 1 remarks, 2 could not check.
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const HELP = `Usage: node check-text.mjs <file.md> [more files] [options]
       cat text.md | node check-text.mjs -
  --lang fr|en     do not guess the language of each paragraph
  --max-words 32   length from which a sentence is reported
  --against <file> also list what vanished or appeared since this original: numbers, dates, links, quotations, names, hedging words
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

// What must survive a rewriting. Each thing gets a key that is the same in both languages: "12 mars" and "March 12", "1 200 €" and "€1,200".
const MONTHS = 'janvier|january|jan,février|february|feb,mars|march,avril|april|apr,mai|may,juin|june|jun,juillet|july|jul,août|august|aug,septembre|september|sept|sep,octobre|october|oct,novembre|november|nov,décembre|december|dec'.split(',').map((m) => m.split('|'))
const MONTH = MONTHS.flat().sort((a, b) => b.length - a.length).join('|'), monthOf = (w) => MONTHS.findIndex((m) => m.includes(w.toLowerCase())) + 1
const COUNTS = { deux: 2, two: 2, trois: 3, three: 3, quatre: 4, four: 4, cinq: 5, five: 5, six: 6, sept: 7, seven: 7, huit: 8, eight: 8, nine: 9, dix: 10, ten: 10, onze: 11, eleven: 11, douze: 12, twelve: 12, treize: 13, thirteen: 13, quatorze: 14, fourteen: 14, quinze: 15, fifteen: 15, seize: 16, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, vingt: 20, twenty: 20, trente: 30, thirty: 30, quarante: 40, forty: 40, cinquante: 50, fifty: 50 }
const UNITS = { '%': '%|pour ?cent|per ?cent', '€': '€|euros?|eur', $: '\\$|dollars?|usd', '£': '£|pounds?|gbp', s: 'secondes?|seconds?|sec|s', min: 'minutes?|mins?|mn', h: 'heures?|hours?|hrs?|h', days: 'jours?|days?|j', weeks: 'semaines?|weeks?', months: 'mois|months?', years: 'années?|ans?|years?', thousand: 'mille|thousand|k', million: 'millions?|m(?=[€$£ ])', billion: 'milliards?|billions?|bn', MB: 'mo|mb', GB: 'go|gb', KB: 'ko|kb', km: 'km', m: 'm', kg: 'kg' }
const UNIT = Object.entries(UNITS).map(([k, p]) => [k, new RegExp(`^[ -]?(?:${p})(?![\\p{L}\\p{N}])`, 'iu')])
const HEDGES = {
  possibility: 'peut-être|peut|peuvent|pourrai(?:t|ent)|possible(?:ment)?|éventuel(?:le)?(?:ment|s)?|may|might|could|perhaps|maybe|possibly|possible',
  probability: 'probable(?:ment)?|sans doute|vraisemblablement|probably|likely|presumably',
  impression: 'sembl(?:e|ent|ait|aient)|paraît|paraissent|seem(?:s|ed)?|appears? to',
  approximation: "environ|presque|à peu près|près d(?:e |')(?=\\d)|quasi(?:ment)?|autour de(?= \\d)|roughly|approximately|nearly|almost|(?:about|around)(?= [€$£]?\\d)",
  sometimes: 'parfois|de temps en temps|sometimes|occasionally', often: 'souvent|fréquemment|often|frequently', usually: "(?:en général|généralement|habituellement|d'habitude)|usually|generally|typically",
  some: 'certaine?s|quelques(?:-une?s)?|plusieurs|some|several|a few', most: 'la plupart|la majorité|most',
  source: "selon|d'après|estim(?:e|ent|ons|é|ée|és|ées)|according to|estimate[sd]?|reported(?:ly)?",
  limit: "jusqu'(?:à|au|aux)|au moins|au plus|au maximum|up to|at least|at most", plan: 'prévue?s?|envisage(?:nt|ons|z)?|à confirmer|planned|expected|to be confirmed|tentative(?:ly)?',
}
const word = (p, flags = 'giu') => new RegExp(`(?<![\\p{L}\\p{N}])(?:${p})(?:(?<=[ '])|(?![\\p{L}\\p{N}]))`, flags)

/** Every fact of a text that a program can recognise: { type, key, text, line }. */
export function factsOf(source, lang = language(source) ?? 'en') {
  const out = []
  let t = source.replace(/\r/g, ' ').replace(/^---\n[\s\S]*?\n---(?=\n)/, blank).replace(/^(```|~~~)[\s\S]*?^\1/gm, blank).replace(/<!--[\s\S]*?-->/g, blank).replace(/`[^`\n]*`/g, blank).replace(/[’‘]/g, "'").replace(/[\u00a0\u202f\u2009]/g, ' ')
  const add = (type, key, m) => out.push({ type, key, text: m[0].trim().replace(/\s+/g, ' '), line: t.slice(0, m.index + m[0].search(/\S/)).split('\n').length })
  // Finds, then hides what was found: the 12 of "12 March" is not also a number.
  const take = (type, r, key) => { const all = [...t.matchAll(r)].map((m) => [m, key(m)]).filter(([, k]) => k !== null); for (const [m, k] of all) add(type, k, m); for (const [m] of all) t = t.slice(0, m.index) + blank(m[0]) + t.slice(m.index + m[0].length) }
  take('link', /https?:\/\/[^\s)>\]"'<]+|(?<=\]\()[^)\s]+|(?<=\bhref=["'])[^"']+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, (m) => m[0].replace(/^mailto:/, '').replace(/[.,;:!?]+$/, '').replace(/\/$/, ''))
  t = t.replace(/<\/?[a-z][^>]*>/gi, blank).replace(/^([ \t]*)(\d+[.)])(?= )/gm, (m, space, n) => space + '-'.padEnd(n.length))
  for (const m of t.matchAll(/«([^»]+)»|“([^”]+)”|"([^"\n]+(?:\n[^"\n]+){0,3})"|(?<=^|\n)((?:>.*(?:\n|$))+)/g)) { const said = (m[1] ?? m[2] ?? m[3] ?? m[4].replace(/^>/gm, '')).replace(/[*_]/g, '').replace(/\s+/g, ' ').trim(); if (said) add('quotation', said.replace(/[.,;:!?…]+$/, '').trim(), m) }
  const date = (d, m, y) => [y ?? '', m ? monthOf(m) : '', d ? parseInt(d) : ''].join('-')
  take('date', /\b(\d{4})-(\d\d)-(\d\d)\b/g, (m) => `${m[1]}-${+m[2]}-${+m[3]}`)
  take('date', /\b(\d\d?)\/(\d\d?)\/(\d{4})\b/g, (m) => lang === 'fr' || +m[1] > 12 ? `${m[3]}-${+m[2]}-${+m[1]}` : +m[2] > 12 ? `${m[3]}-${+m[1]}-${+m[2]}` : m[0]) // 03/04/2026 has two readings in English
  take('date', word(`(\\d{1,2})(?:er|st|nd|rd|th)?\\s(?:of\\s)?(${MONTH})\\.?(?:,?\\s(\\d{4}))?`), (m) => date(m[1], m[2], m[3]))
  take('date', word(`(${MONTH})\\.?\\s(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s(\\d{4}))?`), (m) => date(m[2], m[1], m[3]))
  take('date', word(`(${MONTH})\\s(\\d{4})`), (m) => date(null, m[1], m[2]))
  take('date', word(MONTHS.flat().filter((w) => (w.length > 3 || w === 'mai') && w !== 'sept').join('|') + '|(?<=\\b(?:in|by|since|until|before|after|early|late|mid) )may', 'giu'), (m) => lang === 'en' && !/^\p{Lu}/u.test(m[0]) ? null : date(null, m[0], null))
  take('time', /\b(\d{1,2}) ?(?:h ?|:)(\d\d)\b/g, (m) => `${+m[1]}:${m[2]}`)
  const withUnit = (n, m) => { const money = /[€$£] ?$/.exec(t.slice(Math.max(0, m.index - 2), m.index))?.[0].trim(), rest = t.slice(m.index + m[0].length, m.index + m[0].length + 24).replace(/\n/g, ' '), near = UNIT.find(([, r]) => r.test(rest)); const more = near && /llion|thousand/.test(near[0]) ? UNIT.find(([, r]) => r.test(rest.replace(near[1], '').replace(/^ (?:d'|de |of )/, ' '))) : null; return [n, near?.[0], money ?? more?.[0]].filter(Boolean).join(' ') }
  const numbers = [...t.matchAll(/(?<![\p{L}\p{N}.,])\d+(?:[ .,]\d{3}(?!\d))*(?:[.,]\d+)*/gu)].map((m) => {
    let n = m[0].replace(/(?<=\d) (?=\d{3})/g, '')
    if (!/\..*\./.test(n) || /^\d{1,3}(\.\d{3})+$/.test(n)) n = (lang === 'fr' ? n.replace(/\.(?=\d{3}(?!\d))/g, '').replace(',', '.') : n.replace(/,(?=\d{3}(?!\d))/g, '').replace(/,(?=\d)/, '.'))
    return [m, withUnit(n.includes('.') && !/\..*\./.test(n) ? String(+n) : n, m)]
  })
  for (const m of t.matchAll(word(Object.keys(COUNTS).join('|') + '|neuf(?= \\p{L}+[sx]\\b)'))) if (!/-$/.test(t.slice(0, m.index)) && !/^-(?!\p{L}+(?:s|day|week|month|year|hour|minute)\b)/u.test(t.slice(m.index + m[0].length))) numbers.push([m, withUnit(String(COUNTS[m[0].toLowerCase()] ?? 9), m)])
  for (const [m, key] of numbers) add('number', key, m)
  for (const [kind, p] of Object.entries(HEDGES)) for (const m of t.matchAll(word(p))) if (!(m[0] === 'May')) add('hedging', kind, m)
  // A capital inside a sentence. At the beginning of one, only a second capital, an acronym or a possessive tells a name from an ordinary word.
  const skip = new RegExp(`^(?:I|I'\\p{L}+|(?:mon|tues|wednes|thurs|fri|satur|sun)days?|${MONTH})$`, 'iu')
  for (const m of t.matchAll(/(?<![\p{L}\p{N}'-])(?:[ldLD]')?(\p{Lu}[\p{L}\p{N}]*(?:[-'&]\p{Lu}?[\p{L}\p{N}]+)*(?: (?:(?:de|du|des|van|von|of|la|le) )?\p{Lu}[\p{L}\p{N}]*(?:-\p{L}+)*)*)/gu)) {
    const before = t.slice(0, m.index), line = before.slice(before.lastIndexOf('\n') + 1)
    if (/^\s*#/.test(line) || skip.test(m[1])) continue
    const opens = /(?:^|\n[ \t]*\n|\n[ \t]*[-*+>|][^\p{L}]*|[.!?…:|]["'»”)*_]*\s|[«“"(*_])[\s"'«“(*_>-]*$/u.test(before), possessive = /'s$/.test(m[1])
    if (opens && /\s/.test(m[1])) { // "Les GIF", "Relis le README": the first word only opens the sentence
      const rest = /^(\S+) ((?:de|du|des|van|von|of|la|le) )?(.+)$/u.exec(m[1])
      if (rest[2] || Object.values(WORDS).some((w) => w.has(rest[1].toLowerCase()))) { add('name', rest[3].replace(/'s$/, ''), { 0: rest[3], index: m.index + m[0].length - rest[3].length }); continue }
    }
    if (opens && !/\s/.test(m[1]) && !possessive && !/^\p{Lu}[\p{Lu}\p{N}]+$|^\p{L}+\p{Lu}/u.test(m[1])) continue
    add('name', m[1].replace(/'s$/, ''), { 0: m[1], index: m.index + m[0].length - m[1].length })
  }
  return out
}

/** What vanished from the original, and what appeared. Things to look at, never faults by themselves. */
export function compare(original, text, { lang } = {}) {
  const guess = language(text), first = language(original) ?? guess ?? 'en', langs = [first, lang ?? guess ?? first], both = [original, text].map((s, i) => factsOf(s, langs[i])), out = []
  const plain = [original, text].map((s) => new Set(s.replace(/[’‘]/g, "'").match(/[\p{L}\p{N}]+/gu) ?? []))
  for (const [i, change] of ['gone', 'new'].entries()) {
    const mine = both[i], other = both[1 - i], said = new Set()
    for (const f of mine) {
      const id = f.type + f.key
      if (said.has(id)) continue
      said.add(id)
      if (f.type === 'hedging') {
        const here = mine.filter((x) => x.type === f.type && x.key === f.key), there = other.filter((x) => x.type === f.type && x.key === f.key).length
        if (here.length > there) out.push({ change, type: f.type, text: [...new Set(here.map((x) => x.text))].join(', '), lines: [...new Set(here.map((x) => x.line))], detail: `${f.key}: ${i ? there : here.length} before, ${i ? here.length : there} now` })
      } else if (f.type === 'name' ? !f.key.split(/[^\p{L}\p{N}]+/u).filter((w) => /^\p{Lu}/u.test(w)).every((w) => plain[1 - i].has(w)) : !other.some((x) => x.type === f.type && x.key === f.key)) out.push({ change, type: f.type, text: f.text, lines: [...new Set(mine.filter((x) => x.type === f.type && x.key === f.key).map((x) => x.line))] })
    }
  }
  return out
}

if (process.argv[1] && import.meta.url.endsWith(encodeURI(process.argv[1].split('/').pop()))) {
  let o, files
  try {
    const r = parseArgs({ allowPositionals: true, options: { lang: { type: 'string' }, 'max-words': { type: 'string', default: '32' }, against: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
    o = r.values; files = r.positionals
  } catch (e) { stop(e.message + '\n\n' + HELP) }
  if (o.help) { console.log(HELP); process.exit(0) }
  if (!files.length) stop(HELP)
  if (o.lang && !RULES[o.lang]) stop(`Unknown language: ${o.lang}. Choose fr or en.`)
  if (!/^[1-9]\d{0,2}$/.test(o['max-words'])) stop(`Cannot read this number of words: ${o['max-words']}`)
  if (o.against !== undefined && files.length > 1) stop('--against compares one text with its original: give one file.')
  let text
  const results = files.map((file) => {
    let t
    try { t = readFileSync(file === '-' ? 0 : file, 'utf8') } catch { stop(`Cannot read this file: ${file}`) }
    if (o.against !== undefined) text = t
    return { file, remarks: check(t, { lang: o.lang, maxWords: +o['max-words'] }) }
  })
  let compared = []
  if (o.against !== undefined) {
    if (o.against === '-' || o.against === files[0]) stop('--against needs the original, in another file.')
    try { compared = compare(readFileSync(o.against, 'utf8'), text, { lang: o.lang }) } catch { stop(`Cannot read this file: ${o.against}`) }
    results[0].against = { file: o.against, changes: compared }
  }
  const total = results.reduce((n, r) => n + r.remarks.length, 0)
  if (o.json) console.log(JSON.stringify(results, null, 2))
  else {
    for (const r of results) for (const x of r.remarks) console.log(`${r.file}:${x.line}  ${x.type}: "${x.excerpt}"${x.advice ? ` (${x.advice})` : ''}`)
    if (o.against !== undefined) {
      if (total) console.log()
      for (const x of compared) console.log(`${x.change === 'gone' ? '- gone' : '+ new '}  ${x.type}: ${x.text.slice(0, 90)}${x.detail ? ` (${x.detail})` : ''}  ${x.change === 'gone' ? o.against : files[0]}:${x.lines.join(',')}`)
      console.log(compared.length ? `${compared.length} difference${compared.length === 1 ? '' : 's'} with ${o.against}. Look at each: it may be wanted, a slip or an invention.` : `No number, date, link, quotation, name or hedging word seems to have changed. Read both for the rest.`)
    }
    console.log(total ? `\n${total} remark${total === 1 ? '' : 's'}. Judge each one in context: some are right as they are.` : `${compared.length ? 'In the wording, nothing' : 'Nothing'} to point out. Read the text aloud all the same.`)
  }
  process.exitCode = total || compared.length ? 1 : 0
}
