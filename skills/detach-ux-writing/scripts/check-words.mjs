#!/usr/bin/env node
// Points at interface words worth a second look, in French and English. Exit codes: 0 nothing, 1 remarks, 2 could not check.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, extname, join, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { realpathSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { kindOfKey, readCode, readJson, slots } from './read-texts.mjs'

const HELP = `Usage: node check-words.mjs <file or folder> [more] [options]
  Reads HTML, JSX, TSX, Vue, Svelte, JS, TS and JSON translation files. Changes nothing.
  --lang fr|en      language of texts whose language cannot be told
  --max-button 32   length from which a button is reported
  --skip a,b        remarks to leave out, for example spaces,urgency
  --json            result for a program`
const TYPES = { '.html': 'html', '.htm': 'html', '.vue': 'vue', '.svelte': 'svelte', '.jsx': 'jsx', '.tsx': 'jsx', '.js': 'jsx', '.mjs': 'js', '.ts': 'js' }
const SKIPPED = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'vendor', '__tests__', '__pycache__'])
const LANGUAGE = /^([a-z]{2})(?:[-_][A-Za-z]{2,4})?$/, KNOWN = new Set('fr en de es it pt nl pl sv da fi nb no cs ro hu el tr ja ko zh ar he ru uk'.split(' '))

// ---- Words. The text is compared in lower case, with straight apostrophes and ordinary spaces.
const B = '(?<![\\p{L}\\p{N}-])', E = '(?![\\p{L}\\p{N}-])'
const any = (list) => new RegExp(`${B}(?:${list.join('|')})${E}`, 'iu')
const VAGUE = new Set(['ok', 'okay', 'go', 'valider', 'confirmer', 'soumettre', 'cliquez ici', 'cliquer ici', 'ici', 'en savoir plus', 'plus d\'infos', "plus d'informations", 'lire la suite', 'lire plus', 'voir plus', 'oui', 'non', 'submit', 'confirm', 'click here', 'here', 'learn more', 'read more', 'more', 'more info', 'yes', 'no', 'proceed', "let's go", "c'est parti"])
const CLICK_HERE = any(['cliquez ici', 'cliquer ici', 'clique ici', 'click here', 'tap here'])
const FAILURES = ['échec', 'échoué', 'impossible', 'invalides?', 'incorrecte?s?', 'refusée?s?', "n'a pas (?:pu|abouti|fonctionné|marché)", "n'avons pas (?:pu|reçu)", 'failed', 'failure', 'invalid', 'incorrect', 'went wrong', 'unable to', "could(?: not|n't)", 'declined', 'exceeded']
// In a message marked as an error, more words count than in an ordinary sentence.
const FAILED = any([...FAILURES, "(?<!d')erreurs?", 'errors?', "can(?:not|'t)(?! be undone)"]), FAILED_IN_TEXT = any([...FAILURES, 'une erreur', 'an error'])
const WAY_OUT = {
  fr: any(['(?:ré)?essaye[rz]?', '(?:ré)?essaie', 'vérifie[rz]?', 'indique[rz]?', 'choisi(?:ssez|r|s)', 'écri(?:vez|re|s)(?:-nous|-moi)?', 'contacte[rz]?(?:-nous)?', 'recharge[rz]?', 'ajoute[rz]?', 'saisi(?:ssez|r|s)', 'entrez', 'utilise[rz]?', 'modifie[rz]?', 'supprime[rz]?', 'connecte[rz]?(?:-vous|-toi)?', 'reconnecte[rz]?(?:-vous|-toi)?', 'actualise[rz]?', 'remplace[rz]?', 'complète', 'compléte[rz]', 'remplissez', 'corrige[rz]?', 'sélectionne[rz]?', 'pouvez', 'peux', 'par exemple', 'patiente[rz]?', 'revene[zr]', 'reviens', 'attende[zr]', 'attends', 'demande[rz]?', 'libère', 'libére[rz]', 'mette[zr]', 'mets', 'passe[rz]', 'allez', 'il manque', 'il faut', 'doit', 'doivent', 'au moins', 'maximum', 'au plus', 'autorise[rz]?', 'active[rz]?', 'relance[rz]?', 'recommence[rz]?', 'ouvre[rz]?', 'enregistre[rz]?', 'désactive[rz]?', 'min', 'max', 'devez', 'devriez']),
  en: any(['try', 'retry', 'check', 'enter', 'choose', 'select', 'pick', 'contact', 'reload', 'refresh', 'use', 'add', 'remove', 'update', 'sign in', 'log in', 'wait', 'go back', 'go to', 'you can', 'for example', 'must', 'needs? to', 'at least', 'at most', 'up to', 'delete', 'turn on', 'allow', 'ask', 'email us', 'call', 'write', 'replace', 'free up', 'open', 'create', 'start again', 'change', 'correct', 'include', 'come back', 'save', 'disable', 'turn off', 'should', 'min', 'max']),
}
const BLAME = any(['vous avez (?:mal|oublié|fait une erreur|commis|échoué)', "tu as (?:mal|oublié|fait une erreur)", "vous n'avez pas (?:rempli|saisi|respecté|renseigné|fourni|réussi)", "tu n'as pas (?:rempli|saisi|respecté)", '(?:votre|ta) faute', 'votre erreur', 'vous auriez dû', "you (?:failed|forgot|neglected)", "you (?:did not|didn't|have not|haven't) (?:fill|filled|enter|entered|provide|provided|complete|completed)", 'you (?:have )?(?:entered|made|provided) (?:an? )?(?:wrong|invalid|incorrect|mistake|error)', 'your (?:mistake|fault)', 'illegal', 'you should have'])
const MANNER = any(['oups', 'oops', 'whoops', 'uh[- ]oh', 'aïe', 'mince', 'veuillez', 'please kindly', 'kindly'])
const FILLER = any(['avec succès', 'successfully'])
const ASK = /^(?:êtes-vous (?:vraiment )?(?:sûr|certain)|es-tu (?:sûr|certain)|voulez-vous vraiment continuer|are you (?:really )?sure)[^?]{0,8}\?/iu
const GUILT = /^(?:non,? merci|no,? thanks?|no thank you)[,.:]? ?(?:je|j'|i|i'll|i'm|i don't)(?![\p{L}])/iu
const URGENCY = any(['plus que (?:\\d+|\\{\\})', 'dernière chance', 'dépêche(?:z-vous|-toi)', 'vite', 'offre limitée', 'ne ratez pas', 'last chance', 'hurry(?: up)?', '(?:only )?(?:\\d+|\\{\\}) left', "don't miss out", 'limited time', '(?:personnes|people) (?:regardent|are (?:viewing|looking))'])
const GENDER = /\p{L}+(?:\((?:e|ne|le|se|euse|rice|trice|ère)s?\)(?:\(?s\)?)?|[·•](?:e|ne|se|euse|rice|trice|ère)(?:[·•]?s)?(?!\p{L}))/iu
const MASCULINE = /(?:vous êtes|tu es|êtes-vous|es-tu)(?: (?:bien|maintenant|déjà|désormais|actuellement|vraiment))? (?:connecté|déconnecté|inscrit|désinscrit|abonné|désabonné|invité|sûr|certain|prêt|redirigé|enregistré)(?!\p{L})/iu

// The same act under two names, only when it bears on the same thing.
const ACTS = [
  ['supprimer', 'effacer'], ['enregistrer', 'sauvegarder'], ['se connecter', "s'identifier", "s'authentifier", 'connexion'], ["s'inscrire", 'créer un compte', 'créer mon compte'], ['envoyer', 'soumettre'], ['modifier', 'éditer'], ['télécharger', 'charger'], ['résilier', 'se désabonner'], ['réserver', 'booker'],
  ['delete', 'erase'], ['save', 'store'], ['sign in', 'log in', 'login', 'signin'], ['sign up', 'register', 'signup', 'create account', 'create an account'], ['send', 'submit'], ['edit', 'modify'], ['sign out', 'log out', 'logout'], ['unsubscribe', 'cancel subscription'],
]

const COMMON = {
  fr: new Set("le la les des du une un et est dans pour que qui sur avec vous nous au aux ce cette ne pas plus par votre vos tu ton tes sont été aucun aucune sans mon ma mes voir votre j'ai n'a d'une à être".split(' ')),
  en: new Set("the a an and is are of to in for that with you we this it not be by your our from as at was have has no my can't don't couldn't all".split(' ')),
}
const plain = (s) => s.replace(/[’‘]/g, "'").replace(/[\u00a0\u202f\s]+/g, ' ').trim()
const words = (s) => plain(s).toLowerCase().match(/[\p{L}']+/gu) ?? []
function count(list, l) { return list.filter((w) => COMMON[l].has(w) || (l === 'fr' && /^[ldnscjmt]'|[éèêàçù]/.test(w))).length }
function guess(s, least = 1) {
  const w = words(s), fr = count(w, 'fr'), en = count(w, 'en')
  return Math.abs(fr - en) < least ? null : fr > en ? 'fr' : 'en'
}

// ---- Files
export function languageOf(path) {
  const parts = path.split(sep), stem = basename(path, extname(path))
  for (const p of [...stem.split('.').reverse(), ...stem.split(/[_-](?=[a-z]{2}(?:[-_][A-Z]{2})?$)/).reverse(), ...parts.slice(0, -1).reverse()]) { const m = LANGUAGE.exec(p); if (m && KNOWN.has(m[1])) return { code: m[1], part: p } }
  return null
}
const TRANSLATIONS = /(?:^|[\\/])(?:locales?|i18n|langs?|languages?|translations?|messages)(?:[\\/]|[._-][^\\/]*$)/i
function list(path, top = true) {
  const s = statSync(path)
  if (!s.isDirectory()) {
    const e = extname(path).toLowerCase()
    if (e === '.json') return top || (TRANSLATIONS.test(path) || LANGUAGE.test(basename(path, e))) ? [path] : []
    if (TYPES[e] && (top || !/\.(?:min|test|spec|stories|config|d)\.\w+$/.test(path))) return [path]
    if (top) throw new Error(`Cannot read this kind of file: ${path}`)
    return []
  }
  return readdirSync(path, { withFileTypes: true }).filter((e) => !e.name.startsWith('.') && !SKIPPED.has(e.name) && !e.isSymbolicLink()).flatMap((e) => list(join(path, e.name), false))
}

// ---- Checks
/** files: [{ path, source }]. Returns remarks sorted by file and line. */
export function check(files, { lang, maxButton = 32, skip = [] } = {}) {
  const remarks = [], seen = new Set(), all = [], sets = []
  for (const f of files) {
    const starts = [0]; for (let i = f.source.indexOf('\n'); i >= 0; i = f.source.indexOf('\n', i + 1)) starts.push(i + 1)
    f.line = (at) => { let a = 0, b = starts.length; while (b - a > 1) { const m = (a + b) >> 1; if (starts[m] <= at) a = m; else b = m } return a + 1 }
    const ext = extname(f.path).toLowerCase()
    if (ext === '.json') {
      const entries = readJson(f.source), first = new Set(entries.map((e) => e.path.split('.')[0]))
      const inside = [...first].filter((k) => LANGUAGE.test(k) && KNOWN.has(k.slice(0, 2))), named = languageOf(f.path)
      if (inside.length > 1 && inside.length === first.size) for (const k of inside) sets.push({ f, family: f.path, code: k.slice(0, 2), entries: entries.filter((e) => e.path.startsWith(k + '.')).map((e) => ({ ...e, path: e.path.slice(k.length + 1) })) })
      else {
        const at = named ? f.path.lastIndexOf(named.part) : -1
        sets.push({ f, family: named ? f.path.slice(0, at) + '*' + f.path.slice(at + named.part.length) : f.path, code: named?.code ?? null, entries })
      }
    } else {
      const r = readCode(f.source, TYPES[ext]), main = r.lang ?? guess(r.items.map((i) => i.s).join(' '), 2)
      for (const i of r.items) all.push({ ...i, f, lang: i.lang || (guess(i.s, 2) ?? main) })
    }
  }
  for (const s of sets) {
    s.code ??= guess(s.entries.map((e) => e.s).join(' '), 2)
    for (const e of s.entries) if (e.s.trim()) {
      const kind = kindOfKey(e.path), sentence = words(e.s).length > 4 && /[.?!…]\s*$/.test(e.s)
      all.push({ ...e, kind: kind === 'button' && sentence ? 'text' : kind, f: s.f, lang: s.code, key: e.path, counted: /[_.]one$/.test(e.path) && s.entries.some((x) => x.path === e.path.replace(/one$/, 'other')) })
    }
  }
  const project = guess(all.map((i) => i.s).join(' '), 2) ?? 'en'
  for (const i of all) i.lang = i.lang || lang || project

  const say = (type, i, from, excerpt, question) => {
    const at = i.at[Math.min(from, i.at.length - 1)] ?? 0, id = `${i.f.path} ${type} ${at}`
    if (skip.includes(type) || seen.has(id)) return
    seen.add(id); remarks.push({ file: i.f.path, line: i.f.line(at), type, text: excerpt.replace(/\s+/g, ' ').trim().slice(0, 90), question })
  }
  const find = (type, i, r, question) => { const flat = i.s.replace(/[’‘]/g, "'").replace(/[\u00a0\u202f]/g, ' '), m = r.exec(flat); if (m) say(type, i, m.index, /\p{L}/u.test(m[0]) && i.s.length <= 60 ? i.s : m[0], question) }

  for (const i of all) {
    const flat = plain(i.s), bare = flat.replace(/[\s→←↗›»«>…!.:]+$/u, '').replace(/^[\s→←+×✓]+/u, '').toLowerCase(), act = i.kind === 'button' || i.kind === 'link'
    if (i.nameless) { say('no name', i, 0, `<${i.kind}>`, 'nothing here for a screen reader to say: what does it do?'); continue }
    if (i.unlabelled) { say('label', i, 0, 'placeholder only', 'the example disappears at the first letter: which visible label names this field?'); continue }
    if (act && VAGUE.has(bare) && !(i.kind === 'link' && i.described && !VAGUE.has(plain(i.spoken ?? '').toLowerCase()))) say('vague', i, 0, i.s, i.kind === 'link' ? 'read alone, does it say where it leads?' : 'could it name what happens: verb and object?')
    else if (!act || i.s.length > 20) find('vague', i, CLICK_HERE, 'can the link sit on the words that name its destination?')
    if (act && i.spoken && /\p{L}/u.test(bare) && !bare.includes('{}') && !plain(i.spoken).toLowerCase().includes(bare)) say('spoken name', i, 0, `${i.s} / ${i.spoken}`, 'the aria-label leaves out the visible words: can voice control users still call it?')
    if (i.kind === 'button' && bare.length > maxButton) say('long button', i, 0, i.s, `${bare.length} characters: does it fit on the smallest screen?`)

    const sentence = words(flat).length >= 2
    // "Could not save" names the failure: its verb is not advice.
    const wayOut = (WAY_OUT[i.lang] ?? WAY_OUT.en).test(flat.replace(/(?:could(?: not|n't)|can(?:not|'t)|unable to|failed to|impossible d(?:e |'))\s*(?:be )?\p{L}+/giu, ' '))
    if (sentence && (i.kind === 'error' || (i.kind === 'text' && flat.length <= 160 && /[.!]$/.test(flat))) && (i.kind === 'error' ? FAILED : FAILED_IN_TEXT).test(flat) && !wayOut) say('dead end', i, 0, i.s, 'what can people do now? Fine if a button beside it says so')
    else if (sentence && i.kind === 'error' && !FAILED.test(flat) && !wayOut && i.key && /[.!]$/.test(flat)) say('dead end', i, 0, i.s, 'what can people do now? Fine if a button beside it says so')
    find('blame', i, BLAME, 'can it say what is missing instead of who did wrong?')
    find('manner', i, MANNER, 'does this word help, or can the sentence start with the fact?')
    find('filler', i, FILLER, 'the result already says it worked: is this needed?')
    if (ASK.test(flat)) say('empty question', i, 0, i.s, 'does it name what will be lost, and whether it can be undone?')
    if (act || i.kind === 'text') if (GUILT.test(flat)) say('guilt', i, 0, i.s, 'can people refuse without being made to say something silly?')
    if (i.kind !== 'field') find('urgency', i, URGENCY, 'is this true and up to date when people read it?')
    if (i.lang === 'fr') { find('gender', i, GENDER, 'can the sentence avoid agreeing with the reader?'); if (!GENDER.test(i.s)) find('gender', i, MASCULINE, 'written for a man: can the sentence avoid the agreement?') }
    if (i.lang === 'fr') frenchSpaces(i, say)
    if (i.lang === 'en') { const m = /[\p{L}\p{N}][ \u00a0\u202f][:;?!](?=\s|$)/u.exec(i.s); if (m) say('spaces', i, m.index, i.s, 'French spacing in an English text?') }
    if (i.key && i.lang === 'fr') {
      const one = i.counted ? [{ text: i.s, at: 0 }] : slots(i.s).branches.filter((b) => b.name === 'one')
      for (const b of one) if (/(?<![\p{L}\p{N}])(?:1|une?)(?![\p{L}\p{N}])/iu.test(b.text) && !/#|\{\{?\s*\w+/.test(b.text)) say('plural', i, b.at, b.text, 'in French this form also serves zero: use the variable')
    }
  }

  // « tu » and « vous »: report the side with fewer texts.
  const you = { tu: [], vous: [] }
  for (const i of all) if (i.lang === 'fr') {
    const t = i.s.replace(/[’‘]/g, "'").replace(/rendez-vous/gi, (m) => 'x'.repeat(m.length))
    const tu = /(?<![\p{L}'-])(?:[Tt]u|[Tt]oi|[Tt]es|[Tt]a|(?<!(?<!\p{L})(?:[Ll]e|[Uu]n|[Cc]e|[Dd]u|de|[Aa]u|son|bon|même|[Qq]uel) )[Tt]on)(?![\p{L}'-])|(?<![\p{L}'-])[Tt]'(?=\p{L})|-(?:toi|tu)(?!\p{L})/u.exec(t)
    const vous = /(?<!\p{L})(?:vous|votre|vos)(?!\p{L})|(?<![\p{L}-])(?!(?:chez|assez|nez|rez)(?!\p{L}))\p{L}{2,}ez(?!\p{L})/iu.exec(t)
    if (tu) you.tu.push([i, tu.index]); if (vous) you.vous.push([i, vous.index])
  }
  if (you.tu.length && you.vous.length) {
    const less = you.tu.length <= you.vous.length ? 'tu' : 'vous', other = less === 'tu' ? 'vous' : 'tu'
    for (const [i, at] of you[less]) say('tu / vous', i, at, i.s, `« ${less} » here, « ${other} » in ${you[other].length} other text${you[other].length === 1 ? '' : 's'}: which one does the product use?`)
  }

  // One act, one name.
  const named = new Map()
  for (const i of all) if (i.kind === 'button' || i.kind === 'link') {
    const t = plain(i.s).toLowerCase().replace(/[\s→←!.…]+$/u, '')
    ACTS.forEach((group, g) => {
      const verb = group.filter((v) => t === v || t.startsWith(v + ' ')).sort((a, b) => b.length - a.length)[0]
      if (!verb) return
      const thing = t.slice(verb.length).replace(/(?<!\p{L})(?:le|la|les|un|une|des|mon|ma|mes|votre|vos|ton|ta|tes|ce|cette|the|a|an|my|your|this)(?!\p{L})|l'/gu, ' ').replace(/\s+/g, ' ').trim(), id = `${g} ${thing}`
      if (!named.has(id)) named.set(id, new Map())
      const verbs = named.get(id); if (!verbs.has(verb)) verbs.set(verb, i)
    })
  }
  for (const verbs of named.values()) if (verbs.size > 1) { const [[, first], ...rest] = verbs; for (const [, i] of rest) say('two names', i, 0, i.s, `also "${first.s}" (${basename(first.f.path)}:${first.f.line(first.at[0])}): same act, same word?`) }

  // French counts: zero takes the singular.
  for (const f of files) if (extname(f.path) !== '.json' && all.some((i) => i.f === f && i.lang === 'fr')) for (const m of f.source.matchAll(/([\w.\])]+)\s*(===?|!==?)\s*1\s*\?\s*['"`][^'"`\n]*['"`]/g)) say('plural', { f, at: [m.index] }, 0, m[0], 'in French, zero is singular too: n < 2, unless zero has its own sentence')

  // Translations side by side.
  const families = new Map(); for (const s of sets) families.set(s.family, [...(families.get(s.family) ?? []), s])
  for (const group of families.values()) if (group.length > 1) {
    const base = (k) => k.replace(/_(?:zero|one|two|few|many|other|plural)$/, '')
    const maps = group.map((s) => ({ s, keys: new Map(s.entries.map((e) => [e.path, e])), bases: new Set(s.entries.filter((e) => e.s.trim()).map((e) => base(e.path))) }))
    const ref = maps.reduce((a, b) => (b.bases.size > a.bases.size ? b : a))
    for (const m of maps) if (m !== ref) {
      const miss = (from, to) => { const done = new Set(); for (const e of from.s.entries) { const b = base(e.path); if (e.s.trim() && !to.bases.has(b) && !done.has(b)) { done.add(b); say('missing', { ...e, f: from.s.f }, 0, b, `no text in ${to.s.code ?? '?'} (${basename(to.s.f.path)}): to translate, or to remove?`) } } }
      miss(ref, m); miss(m, ref)
      for (const e of m.s.entries) {
        const o = ref.keys.get(e.path); if (!o || !e.s.trim() || !o.s.trim()) continue
        const a = slots(o.s).vars, b = slots(e.s).vars, lost = [...a].filter((v) => !b.has(v)), extra = [...b].filter((v) => !a.has(v))
        if (lost.length || extra.length) say('variables', { ...e, f: m.s.f }, 0, e.path, `${[lost.length && `missing ${lost.join(' ')}`, extra.length && `extra ${extra.join(' ')}`].filter(Boolean).join(', ')} compared with ${ref.s.code ?? '?'}`)
        else if (e.s === o.s && words(e.s.replace(/\{[^}]*\}/g, '')).length > 2 && m.s.code !== ref.s.code) say('untranslated', { ...e, f: m.s.f }, 0, e.s, `same text as in ${ref.s.code}: left to translate?`)
      }
    }
  }
  return { remarks: remarks.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line), texts: all.length }
}

function frenchSpaces(i, say) {
  const s = i.s, faults = [
    /[\p{L}\p{N})»”"’'}%€] [:;?!»](?!\p{L}|[-)(])/u, /[\p{L})»}][;?!](?=\s|$|[»)])/u, /\p{L}{2}:(?=\s|$)/u,
    /«(?![\u00a0\u202f])/u, /[^\u00a0\u202f ]»/u, /[\p{N}}] ?[€%](?!\p{L}|[\p{N}])/u, /(?<![\p{N}.,])\p{N}{1,3} \p{N}{3}(?!\p{N})/u,
  ].map((r) => r.exec(s)).filter(Boolean).sort((a, b) => a.index - b.index)
  if (faults.length) say('spaces', i, faults[0].index, s.slice(Math.max(0, faults[0].index - 24), faults[0].index + 12), 'non-breaking space missing')
}

const stop = (m) => { console.error(m); process.exit(2) }
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  let o, paths
  try { const r = parseArgs({ allowPositionals: true, options: { lang: { type: 'string' }, 'max-button': { type: 'string', default: '32' }, skip: { type: 'string', default: '' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } }); o = r.values; paths = r.positionals } catch (e) { stop(e.message + '\n\n' + HELP) }
  if (o.help) { console.log(HELP); process.exit(0) }
  if (!paths.length) stop(HELP)
  if (o.lang && !/^(?:fr|en)$/.test(o.lang)) stop(`Unknown language: ${o.lang}. Choose fr or en.`)
  if (!/^[1-9]\d{0,2}$/.test(o['max-button'])) stop(`Cannot read this length: ${o['max-button']}`)
  let result
  try {
    const files = [...new Set(paths.flatMap((p) => list(p)))].map((path) => ({ path, source: readFileSync(path, 'utf8') }))
    if (!files.length) stop('No file to read here: HTML, JSX, TSX, Vue, Svelte, JS, TS, or JSON in a locales folder.')
    for (const f of files) if (f.path.endsWith('.json')) try { JSON.parse(f.source) } catch (e) { stop(`This JSON file is broken: ${f.path}\n${e.message}`) }
    result = check(files, { lang: o.lang, maxButton: +o['max-button'], skip: o.skip.split(',').map((x) => x.trim()).filter(Boolean) })
    result.files = files.length
  } catch (e) { stop(e.message) }
  const n = result.remarks.length, s = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`
  if (o.json) console.log(JSON.stringify(result, null, 2))
  else {
    // A whole file without special spaces, or a language far behind, is one thing to say.
    for (const type of ['spaces', 'missing']) for (const file of new Set(result.remarks.filter((r) => r.type === type).map((r) => r.file))) {
      const l = result.remarks.filter((r) => r.type === type && r.file === file)
      if (l.length < 4) continue
      result.remarks = result.remarks.filter((r) => !l.includes(r))
      console.log(`${file}:${l[0].line}  ${type}: ${l.length} texts, lines ${[...new Set(l.map((r) => r.line))].join(', ')}, the first is "${l[0].text}"  ${l[0].question}`)
    }
    for (const r of result.remarks) console.log(`${r.file}:${r.line}  ${r.type}: "${r.text}"  ${r.question}`)
    console.log(`${n ? '\n' : ''}${s(result.texts, 'text')} read in ${s(result.files, 'file')}, ${s(n, 'remark')}. ${n ? 'Each one is a question: keep the words when they are right.' : 'Read the screen aloud all the same.'}`)
  }
  process.exitCode = n ? 1 : 0
}
