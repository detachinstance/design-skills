#!/usr/bin/env node
// Runs the checks of this folder on one page and gathers them in one report: marks, faults, board, plan. See references/before-publishing.md.
// Exit codes: 0 no fault found, 1 at least one fault, 2 could not run.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { stop } from './browser.mjs'
import { french } from './french.mjs'

const HELP = `Usage: node report.mjs <address or file.html> <report.html> [options]
       node report.mjs <report.json> <report.html> --force
The first form measures, then writes the page and, beside it, its content as JSON.
The second writes the page again after you have corrected or translated the JSON. It measures nothing.
  --record <file>     the record made by wiring.mjs before the work, to say what was lost
  --lang fr           the page in French. What is left in English is listed
  --screenshots <folder>  save an image of each screen
  --playwright <folder>   where to find Playwright
  --force             replace the files of an earlier report`
let o, source, out
try {
  const read = parseArgs({ allowPositionals: true, options: { record: { type: 'string' }, lang: { type: 'string' }, screenshots: { type: 'string' }, playwright: { type: 'string' }, force: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  o = read.values
  if (o.help) { console.log(HELP); process.exit(0) }
  if (read.positionals.length !== 2) throw new Error('Two values are needed: what to check, and the page to write.')
  if (o.lang && !/^(en|fr)$/.test(o.lang)) throw new Error('--lang is en or fr.')
  ;[source, out] = read.positionals
} catch (e) { stop(`${e.message}\n\n${HELP}`) }
const again = /\.json$/i.test(source), web = /^https?:/.test(source), data = out.replace(/\.html?$/i, '') + '.json'
if (!/\.html?$/i.test(out)) stop('The page to write must end with .html.')
if (!existsSync(dirname(resolve(out)))) stop(`This folder does not exist: ${dirname(resolve(out))}`)
if (!web && !existsSync(source)) stop(`Not found: ${source}`)
if (!web && resolve(source) === resolve(out)) stop('The report would replace the page to check. Choose another name.')
if (!o.force) for (const f of again ? [out] : [out, data]) if (existsSync(f)) stop(`${f} already exists. Choose another name, or add --force.`)

// ---- The marks. The same words are printed in the report.
const WORDS = {
  en: { stops: 'Stops people', hinders: 'Makes it harder', light: 'Small', check: 'To check', holds: 'Holds well', measured: 'What was measured', none: 'No fault among the points checked.', unmarked: 'Not checked', absent: 'No mark', out: 'out of 4', board: 'The board', plan: 'The plan, in order', details: 'Area by area', anchors: 'How the marks are given', set: 'Set aside after looking', limits: 'What this page does not say', places: (n) => `${n} place${n === 1 ? '' : 's'}`, more: (n) => `and ${n} more`, where: 'Where', done: 'Done when', pick: 'Tell your agent the numbers you want done.', jump: 'Go to the plan', work: { small: 'Small job', medium: 'Medium job', large: 'Large job' },
    areas: { access: 'Accessibility', speed: 'Speed', dark: 'Dark mode', phone: 'Phone and other screens', launch: 'Ready to launch', kept: 'Kept from before' },
    marks: ['4: no fault among the points checked', '3: small faults only', '2: at least one fault makes the page harder to use', '1: at least one fault stops some people', '0: faults stop people in five places or more'], speed: ['4: main content within 2.5 s, CLS up to 0.1, nothing jumps', '3: the same limits, but something jumps', '2: within 4 s and 0.25', '1: within 8 s and 0.5', '0: slower, or moving more'], speedTitle: 'For speed, on the slow network of the test, the worst screen counts:' },
  fr: { stops: 'Bloque des personnes', hinders: 'Gêne', light: 'Petit défaut', check: 'À vérifier', holds: 'Tient bien', measured: 'Ce qui a été mesuré', none: 'Aucun défaut parmi les points vérifiés.', unmarked: 'Non vérifié', absent: 'Pas de note', out: 'sur 4', board: 'Le tableau', plan: 'Le plan, dans l’ordre', details: 'Domaine par domaine', anchors: 'Comment les notes sont données', set: 'Écarté après vérification', limits: 'Ce que cette page ne dit pas', places: (n) => `${n} endroit${n < 2 ? '' : 's'}`, more: (n) => `et ${n} de plus`, where: 'Où', done: 'C’est fait quand', pick: 'Donnez à votre agent les numéros que vous voulez.', jump: 'Aller au plan', work: { small: 'Petit travail', medium: 'Travail moyen', large: 'Gros travail' },
    areas: { access: 'Accessibilité', speed: 'Vitesse', dark: 'Mode sombre', phone: 'Téléphone et autres écrans', launch: 'Prêt à publier', kept: 'Gardé de l’ancienne version' },
    marks: ['4 : aucun défaut parmi les points vérifiés', '3 : petits défauts seulement', '2 : au moins un défaut gêne l’utilisation', '1 : au moins un défaut bloque des personnes', '0 : des défauts bloquent à cinq endroits ou plus'], speed: ['4 : contenu principal en 2,5 s au plus, CLS de 0,1 au plus, rien ne saute', '3 : mêmes limites, mais quelque chose saute', '2 : jusqu’à 4 s et 0,25', '1 : jusqu’à 8 s et 0,5', '0 : plus lent, ou plus de mouvement'], speedTitle: 'Pour la vitesse, sur le réseau lent de l’essai, l’écran le moins bon compte :' },
}
const HARM = ['stops', 'hinders', 'light']
const markOf = (area, faults) => {
  if (area.state !== 'checked') return null
  if (area.speed) {
    const { main, cls } = area.speed, worst = main <= 2500 && cls <= 0.1 ? 4 : main <= 4000 && cls <= 0.25 ? 2 : main <= 8000 && cls <= 0.5 ? 1 : 0
    return worst === 4 && faults.length ? 3 : worst
  }
  const stops = faults.filter((f) => f.harm === 'stops')
  return stops.reduce((n, f) => n + f.count, 0) >= 5 ? 0 : stops.length ? 1 : faults.some((f) => f.harm === 'hinders') ? 2 : faults.length ? 3 : 4
}

// ---- What each fault costs, and what to do. [harm, what to do, why, size of the work]
const FAULTS = {
  'control without a name': ['stops', 'Give a name to every button, link and field', 'A screen reader says only "button" or "edit". Voice control cannot reach it.', 'small'],
  'click without keyboard': ['stops', 'Turn clickable blocks into buttons or links', 'People who use a keyboard or a screen reader cannot use them.', 'small'],
  'covered control': ['stops', 'Uncover the controls that something hides', 'The press goes to what lies on top.', 'medium'],
  'JavaScript error': ['stops', 'Correct the script errors', 'What follows the error in the script does not run.', 'medium'],
  'weak contrast': ['hinders', 'Darken or lighten the texts that are hard to read', 'They disappear in sunlight and for people who see less well.', 'small'],
  'image without a description': ['hinders', 'Describe the images, or mark them as decoration', 'A screen reader reads the name of the file instead.', 'small'],
  'wider than the page': ['hinders', 'Keep everything within the width of the screen', 'The page slides sideways and texts are cut.', 'medium'],
  'cut text': ['hinders', 'Let boxes grow with their text', 'Part of the words cannot be read.', 'small'],
  'text off screen': ['hinders', 'Bring back the texts that leave the screen', 'Nobody can read them.', 'small'],
  'overlapping text': ['hinders', 'Separate the texts that overlap', 'Neither can be read.', 'medium'],
  'overlapping fields': ['hinders', 'Separate the fields that overlap', 'One hides the end of the other, and people press the wrong one.', 'small'],
  'missing image': ['hinders', 'Repair the images that do not load', 'People see a hole or a broken sign.', 'small'],
  'neighbours jump on hover': ['light', 'Keep the size of what the pointer touches', 'The target moves as one aims at it.', 'small'],
  'small target': ['light', 'Enlarge the small targets', 'They are hard to press with a thumb.', 'small'],
  'fixed text size': ['light', 'Size the texts in rem', 'They ignore the size chosen in the browser.', 'medium'],
}
const LAUNCH = {
  'open to search engines': ['stops', 'Open the site to search engines on launch day', 'Nobody finds a site that asks to stay hidden.'],
  'secure address': ['stops', 'Serve the site over https, and lead http to it', 'Browsers warn people away.'],
  'everything loaded securely': ['hinders', 'Load every file over https', 'Browsers block these files, or the form warns.'],
  'page for a wrong address': ['hinders', 'Answer 404 for an unknown address, with a page that leads somewhere', 'People who follow an old link are lost, and search engines keep empty addresses.'],
  'legal page': ['hinders', 'Check whether the law asks for a legal page, and link it', 'It depends on the country and on the activity.'],
  'privacy page': ['hinders', 'Check what the law asks about personal data, and link that page', 'It depends on the country and on what the site collects.'],
  'linked pages': ['stops', 'Repair the links that lead nowhere', 'People stop there, sometimes in the middle of the main action.'],
  'development addresses': ['stops', 'Replace the addresses of the development machine', 'What people send goes to a computer they cannot reach.'],
  'example addresses': ['stops', 'Replace the example addresses by the real ones', 'People write to an address nobody reads.'],
  'phone width': ['hinders', 'Add the viewport to the pages that lack it', 'Phones show the whole page tiny.'],
  'title and language of linked pages': ['hinders', 'Give the linked pages their title and language', 'Their tab has no name, or a screen reader picks the wrong voice.'],
  title: ['hinders', 'Write the title of the page', 'It is what shows in a tab, a search and a bookmark.'],
  language: ['hinders', 'Declare the language of the page', 'A screen reader picks the wrong voice without it.'],
  sitemap: ['hinders', 'Correct the sitemap', 'Search engines are sent to the wrong pages.'],
  'sharing picture': ['light', 'Repair the sharing picture', 'A shared link shows no image.'],
  description: ['light', 'Write the description of the page', 'Search engines choose a sentence by themselves.'],
  'tab icon': ['light', 'Add the tab icon', 'The tab is hard to find among others.'],
  'phone icon': ['light', 'Add the icon for phones', 'The home screen shows a plain letter.'],
  'robots.txt': ['light', 'Repair robots.txt', 'It gives a web page instead of rules.'],
  'official address': ['hinders', 'Give the real address of the site in the page', 'Search engines are sent to a development machine.'],
}

// ---- Measure
const here = dirname(fileURLToPath(import.meta.url))
const run = (script, args) => new Promise((done) => {
  const p = spawn(process.execPath, [join(here, script), ...args]), r = { out: '', err: '' }
  p.stdout.on('data', (d) => { r.out += d }); p.stderr.on('data', (d) => { r.err += d })
  p.on('close', (code) => { let json = null; if (code === 0 || code === 1) try { json = JSON.parse(r.out) } catch { /* told below */ } done({ json, why: r.err.trim().split('\n')[0] || `${script} gave no result` }) })
})
async function measure() {
  const pw = o.playwright ? ['--playwright', o.playwright] : [], phone = '320x740', areas = {}, found = new Map(), toCheck = [], holds = []
  // One element with one fault is one place, whatever the number of screens that show it.
  const fault = (area, title, [harm, todo, why, work], place, screen, done) => {
    const key = `${area}|${title}`, f = found.get(key) ?? found.set(key, { area, title, harm, todo, why, work: work ?? 'small', places: new Map(), done }).get(key)
    const at = f.places.get(place.element) ?? f.places.set(place.element, { detail: place.detail, screens: new Set() }).get(place.element)
    if (screen) at.screens.add(screen)
  }
  const skip = (area, why) => { areas[area] = { state: 'unchecked', measured: [why] } }

  // Together, except the speed: another browser at work would slow it down.
  const [seen, ready, kept] = await Promise.all([run('check.mjs', [source, '--json', '--sizes', `${phone},1440x900`, '--access', '--dark', '--large-text', '--spacing', ...(o.screenshots ? ['--screenshots', o.screenshots] : []), ...pw]),
    web ? run('launch.mjs', [source, '--json']) : { why: 'A file has no status, no robots.txt and no secure address. Give an address, even a local one.' },
    o.record && run('wiring.mjs', ['--against', o.record, '--json', ...(JSON.parse(readFileSync(o.record, 'utf8')).pages?.length === 1 ? [source] : []), ...pw])])
  if (!seen.json) for (const a of ['access', 'dark', 'phone']) skip(a, seen.why)
  else {
    const all = seen.json.results, usual = (r) => all.find((x) => x.screen === r.screen && !x.pass), same = (list, p) => list.some((q) => q.type === p.type && q.element === p.element)
    const ACCESS = /^(control without a name|click without keyboard|weak contrast|image without a description)$/
    let others = 0
    const dark = all.filter((r) => r.pass === 'dark'), changes = dark.some((r) => r.background !== usual(r).background)
    for (const r of all) for (const [list, level] of [[r.problems, 'fault'], [r.notes, 'note']]) for (const p of list) {
      const known = FAULTS[p.type], screen = r.screen
      if (!known) { if (!r.pass) others++; continue }
      if (r.pass && same([...usual(r).problems, ...usual(r).notes], p)) continue
      if (r.pass === 'dark') { if (changes && level === 'fault') fault('dark', p.type, known, p, screen, 'The same check with --access --dark shows no ✗ under "dark".') }
      else if (r.pass) fault('access', level === 'note' ? p.type : `${p.type} with ${r.pass === 'text spacing' ? 'wider text spacing' : 'text at 200%'}`, known, p, screen, 'The same check with --large-text --spacing shows no ✗.')
      else if (ACCESS.test(p.type)) fault('access', p.type, known, p, '', 'The same check with --access shows no ✗ of this kind.')
      else fault('phone', p.type, known, p, screen, 'The same check shows no ✗ of this kind at any size.')
    }
    const eyes = Math.max(0, ...all.filter((r) => !r.pass).map((r) => r.unjudged ?? 0))
    areas.access = { state: 'checked', measured: ['Contrast of texts, names of controls, descriptions of images, clicks a keyboard cannot make.', 'The page again with text at 200% and with wider text spacing, at 320 and 1440 px.', 'An automatic check finds only part of accessibility faults. The rest needs a keyboard, a screen reader and a person.'] }
    if (eyes) toCheck.push({ title: 'Texts on pictures', text: `${eyes} on a picture or a gradient: judge their contrast by eye.` })
    toCheck.push({ title: 'Keyboard and screen reader', text: 'Do the main action with each of them. No program can say that it makes sense.' })
    areas.dark = changes ? { state: 'checked', measured: ['The page as someone who prefers dark, at 320 and 1440 px: contrast, layout, script errors.', `Background ${usual(dark[0]).background} in light, ${dark[0].background} in dark (red, green, blue).`] } : { state: 'absent', measured: ['The page looks the same for people who prefer dark. It is a choice, so there is no mark. A switch inside the page was not tried.'] }
    areas.phone = { state: 'checked', measured: ['Overflow, cut or overlapping text, covered controls, small targets, missing images and script errors, at 320 and 1440 px, in an imitated phone screen.'] }
    if (others) toCheck.push({ title: 'Details of layout', text: `${others} remark${others === 1 ? '' : 's'} on alignment, spacing or line length, all open to discussion: see check.mjs.` })
    const blocked = [...new Set(all.flatMap((r) => r.blocked))]
    if (blocked.length) toCheck.push({ title: 'Requests held back', text: `The page tried to send ${blocked.slice(0, 3).join(', ')}. It may have been incomplete.` })
  }

  const moves = await run('jumps.mjs', [source, '--json', '--network', '1600,150', ...pw])
  if (!moves.json) skip('speed', moves.why)
  else {
    const r = moves.json.results, main = Math.max(...r.map((x) => x.main)), cls = Math.max(...r.map((x) => x.cls)), weight = Math.max(...r.map((x) => x.weight))
    areas.speed = { state: 'checked', speed: { main, cls }, measured: [...r.map((x) => `${x.screen}: main content after ${(x.main / 1000).toFixed(1)} s, CLS ${x.cls.toFixed(3)}, ${x.weight} kB received.`), 'One visit with an empty cache at 1,600 kbit/s and a 150 ms delay. Visits by real people will differ. The answer to a press was not measured.'] }
    for (const x of r) for (const s of x.shifts) if (!s.expected) fault('speed', 'content moves by itself', ['hinders', 'Reserve the place of what arrives late', 'People lose their line, or press the wrong thing.', 'small'], { element: s.moved[0]?.element ?? 'an element', detail: s.justBefore.length ? `just after: ${s.justBefore[0]}` : '' }, x.screen, 'jumps.mjs shows no ✗.')
    if (main > 2500) fault('speed', 'main content arrives late', [main > 8000 ? 'stops' : 'hinders', 'Bring the main content sooner', `People wait ${(main / 1000).toFixed(1)} s on a slow network, and some leave.`, 'medium'], { element: `${weight} kB received before the page settles` }, '', 'jumps.mjs --network 1600,150 gives 2.5 s or less.')
  }

  if (!ready.json) skip('launch', ready.why)
  else {
    const l = ready.json.lines, there = l.filter((x) => x.state === 'present')
    for (const x of l) if (x.fault) fault('launch', x.point, LAUNCH[x.closed ? 'open to search engines' : x.point], { element: x.detail }, '', `launch.mjs says "present" for ${x.point}.`); else if (x.state === 'not proven') toCheck.push({ title: x.point[0].toUpperCase() + x.point.slice(1), text: x.detail[0].toUpperCase() + x.detail.slice(1) })
    areas.launch = { state: 'checked', measured: [`Present: ${there.map((x) => x.point).join(', ') || 'nothing'}.`, `Not proven, so not in the mark: ${l.filter((x) => x.state === 'not proven').map((x) => x.point).join(', ')}.`, 'Legal needs differ with the country and the kind of site. This page does not say that the site respects the law.'] }
  }

  if (o.record) {
    if (!kept.json) skip('kept', kept.why)
    else {
      const lost = (f) => f.level === 'gone' && !/^gone (id|hook)/.test(f.id)
      for (const r of kept.json.results) for (const f of r.found) {
        if (f.level === 'note' || f.accepted) continue
        if (f.level === 'unsure') toCheck.push({ title: 'Kept from before', text: `${f.id}: ${f.detail}` })
        else fault('kept', lost(f) ? 'lost in the redesign' : 'wired differently', lost(f) ? ['stops', 'Put back what the redesign lost', 'What people or other programs used is no longer there.', 'medium'] : ['hinders', 'Check what is wired differently', 'The server, a test or a link may wait for the old form.', 'small'], { element: f.id, detail: f.detail }, '', 'wiring.mjs --against shows no ✗, or the reason is written down.')
      }
      areas.kept = { state: 'checked', measured: [`Links, forms, fields, buttons, identifiers and handlers compared with the record, on ${kept.json.results.length} page${kept.json.results.length === 1 ? '' : 's'}.`] }
    }
  }
  const faults = [...found.values()].map(({ places, ...f }) => ({ ...f, ...(f.todo === LAUNCH['open to search engines'][1] && { last: true }), count: places.size, where: [...places].slice(0, 6).map(([e, { detail, screens }]) => `${e}${detail ? ` (${detail})` : ''}${screens.size ? `, ${[...screens].join(' and ')}` : ''}`) })), n = (h) => faults.filter((f) => f.harm === h).length, unchecked = Object.values(areas).filter((a) => a.state === 'unchecked').length
  const clear = WORDS.en.areas
  for (const a of ['access', 'speed', 'dark', 'phone', 'launch', 'kept']) if (areas[a] && markOf(areas[a], faults.filter((f) => f.area === a)) === 4) holds.push({ title: clear[a], text: 'No fault among the points checked.' })
  if (ready.json?.lines.some((x) => x.state === 'present') && !holds.some((h) => h.title === clear.launch)) holds.push({ title: 'Around the pages', text: areas.launch.measured[0] })
  const verdict = faults.length ? [n('stops') && `${n('stops')} kind${n('stops') === 1 ? '' : 's'} of fault stop${n('stops') === 1 ? 's' : ''} people`, n('hinders') && `${n('hinders')} make${n('hinders') === 1 ? 's' : ''} the page harder to use`, n('light') && `${n('light')} ${n('light') === 1 ? 'is' : 'are'} small`].filter(Boolean).join(', ') + '.' : 'No fault among the points checked.'
  const shown = web ? new URL(source).origin + new URL(source).pathname : basename(source)
  return { lang: 'en', name: shown, date: new Date().toISOString().slice(0, 10), verdict: verdict[0].toUpperCase() + verdict.slice(1) + (unchecked ? ` ${unchecked} area${unchecked === 1 ? '' : 's'} could not be checked.` : ''), areas, faults, toCheck, holds, limits: ['One page, in the state it opens in, in Chromium. Other pages, signed-in screens and other browsers were not opened.', 'The launch checks also read the pages linked from it. Run the report again on the page where the main action ends.', 'A fault found by a program has to be looked at on screen before it is repaired. To set one aside, give it a reason in the JSON file.', 'The marks are not added up: a good speed does not make up for a button nobody can use.'] }
}

// ---- Write
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const ORDER = ['access', 'speed', 'dark', 'phone', 'launch', 'kept']
function problems(r) {
  const bad = []
  if (!r || typeof r !== 'object') return ['the file must hold one object']
  if (!WORDS[r.lang]) bad.push(`"lang" must be ${Object.keys(WORDS).join(' or ')}`)
  for (const k of ['name', 'date', 'verdict']) if (typeof r[k] !== 'string' || !r[k].trim()) bad.push(`"${k}" must be a text`)
  for (const k of ['faults', 'toCheck', 'holds', 'limits']) if (!Array.isArray(r[k])) bad.push(`"${k}" must be a list`)
  for (const [k, a] of Object.entries(r.areas ?? {})) if (!ORDER.includes(k) || !/^(checked|unchecked|absent)$/.test(a?.state) || !Array.isArray(a.measured)) bad.push(`areas, "${k}": unknown area, or "state" and "measured" are wrong`)
  if (!Object.keys(r.areas ?? {}).length) bad.push('"areas" is missing')
  for (const [i, f] of (Array.isArray(r.faults) ? r.faults : []).entries()) {
    if (r.areas?.[f?.area]?.state !== 'checked') bad.push(`fault ${i + 1}: its area was not checked`)
    if (!HARM.includes(f?.harm)) bad.push(`fault ${i + 1}: "harm" must be ${HARM.join(', ')}`)
    if (!WORDS.en.work[f?.work]) bad.push(`fault ${i + 1}: "work" must be small, medium or large`)
    if (!(f?.count > 0) || !Array.isArray(f.where)) bad.push(`fault ${i + 1}: "count" and "where" are needed`)
    for (const k of ['title', 'todo', 'why', 'done']) if (typeof f?.[k] !== 'string' || !f[k].trim()) bad.push(`fault ${i + 1}: "${k}" must be a text`)
    for (const k of ['first', 'last']) if (f?.[k] !== undefined && typeof f[k] !== 'boolean') bad.push(`fault ${i + 1}: "${k}" is true or false`)
    if (f?.aside !== undefined && (typeof f.aside !== 'string' || !f.aside.trim())) bad.push(`fault ${i + 1}: "aside" must be the reason, as a text`)
  }
  return bad
}
function page(r) {
  const w = WORDS[r.lang], rank = (f) => HARM.indexOf(f.harm), kept = r.faults.filter((f) => !f.aside).sort((a, b) => rank(a) - rank(b) || !!b.first - !!a.first || b.count - a.count), aside = r.faults.filter((f) => f.aside)
  const areas = ORDER.filter((a) => r.areas[a]).map((id) => ({ id, ...r.areas[id], faults: kept.filter((f) => f.area === id) })).map((a) => ({ ...a, mark: markOf(a, a.faults) }))
  const big = (s) => esc(s[0].toUpperCase() + s.slice(1)), pips = (n) => `<span class="pips" aria-hidden="true">${[1, 2, 3, 4].map((i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`
  const marks = areas.map((a) => `<li><a href="#${a.id}"><b>${w.areas[a.id]}</b>${a.mark === null ? `<span class="no">${a.state === 'absent' ? w.absent : w.unmarked}</span>` : `<span class="mark"><strong>${a.mark}</strong> ${w.out}</span>${pips(a.mark)}`}</a></li>`).join('')
  const section = (a) => `<section class="area" id="${a.id}"><div><h3>${w.areas[a.id]}</h3><p class="given">${a.mark === null ? (a.state === 'absent' ? w.absent : w.unmarked) : `${a.mark} ${w.out}`}</p><ul class="quiet" aria-label="${w.measured}">${a.measured.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></div><div>${a.faults.length ? `<ol class="faults">${a.faults.map((f) => `<li class="${f.harm}"><h4>${big(f.title)}</h4><p>${w[f.harm]}, ${w.places(f.count)}</p><ul>${f.where.map((x) => `<li>${esc(x)}</li>`).join('')}${f.count > f.where.length ? `<li>${w.more(f.count - f.where.length)}</li>` : ''}</ul></li>`).join('')}</ol>` : a.state === 'checked' ? `<p>${w.none}</p>` : ''}</div></section>`
  const tile = (t, x, n) => `<li>${n ? `<strong>${n}</strong>` : ''}<h4>${big(t)}</h4><p>${esc(x)}</p></li>`
  const groups = [...HARM.map((h) => [h, kept.filter((f) => f.harm === h).map((f) => tile(f.title, w.areas[f.area], f.count))]), ['check', r.toCheck.map((c) => tile(c.title, c.text))], ['holds', r.holds.map((c) => tile(c.title, c.text))]].filter(([, l]) => l.length)
  const actions = [] // faults with one repair make one action
  for (const f of kept) { const x = actions.find((y) => y.todo === f.todo); if (x) { x.at.add(w.areas[f.area]); x.where.push(...f.where); x.count += f.count; x.done.add(f.done) } else actions.push({ ...f, at: new Set([w.areas[f.area]]), where: [...f.where], done: new Set([f.done]) }) }
  actions.sort((a, b) => !!a.last - !!b.last) // opening the site comes after the repairs, however serious it is
  return `<!DOCTYPE html>
<html lang="${r.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(r.name)}</title>
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0f1a15);--ink:light-dark(#14231c,#eef4ef);--soft:light-dark(#4c5c53,#a9b9af);--line:light-dark(#d5ddd7,#2c3d34);--tile:light-dark(#f1f5f1,#18261f);--top:#12372a;--lime:#c9f26b;--stop:light-dark(#a3271a,#ff9d8f)}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.5 "Avenir Next","Segoe UI",system-ui,sans-serif;overflow-wrap:anywhere}
header,main>section,footer{padding:clamp(28px,4vw,56px) max(5vw,20px)}header>*,main>section>*,footer>*{max-width:1160px;margin-inline:auto}
header{background:var(--top);color:#fff}header p{margin:0 auto 12px;color:#cfe0d6}h1{margin-block:0 20px;font-size:clamp(1.625rem,3vw,2.375rem);line-height:1.25;font-weight:500;letter-spacing:-.015em;text-wrap:balance}
ul,ol{margin:0;padding:0;list-style:none}a{color:inherit;text-underline-offset:3px}a:focus-visible{outline:3px solid var(--lime);outline-offset:3px}
.jump{display:inline-block;padding:10px 0;font-weight:600}
.marks{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:24px;margin-block:28px 0;margin-inline:auto}.marks a{display:flex;flex-direction:column;gap:8px;height:100%;text-decoration:none}.marks b{font-weight:500}.marks strong{font-size:3rem;line-height:1;font-weight:500;color:var(--lime);letter-spacing:-.03em}.mark,.no{margin-top:auto}.no{color:#cfe0d6;padding-bottom:14px}
.pips{display:flex;gap:4px}.pips i{flex:1;height:6px;border-radius:3px;background:#3f5f51}.pips .on{background:var(--lime)}
h2{margin-block:0 24px;font-size:1.625rem;line-height:1.2;font-weight:600}h3,h4{margin:0;font-size:1rem;line-height:1.4;font-weight:600}h3{font-size:1.1875rem}
.area{display:grid;gap:20px 48px;padding:28px 0;border-top:1px solid var(--line)}.given{margin:4px 0 12px;font-weight:600}.quiet li,.faults p,.tiles p,.more p{color:var(--soft);font-size:.9375rem;margin:0 0 6px}.faults>li+li{margin-top:22px}.faults ul li{padding:6px 0;font-size:.9375rem}.stops h4,.stops .tiles strong,.stops>h3{color:var(--stop)}
.board{display:grid;gap:36px 28px}.tiles{display:grid;gap:18px;margin-top:16px}.tiles li{border-top:1px solid var(--line);padding-top:12px}.tiles strong{display:block;font-size:2rem;line-height:1.1;font-weight:400}.surface{background:var(--tile)}
.plan>li{display:grid;gap:10px 48px;padding:24px 0;border-top:1px solid var(--line)}.plan h3{margin-bottom:6px}.plan p{margin:0 0 6px;color:var(--soft)}.plan .job{color:var(--ink);font-weight:600}dl{margin:0;display:grid;grid-template-columns:max-content minmax(0,1fr);gap:8px 16px;font-size:.9375rem}dt{color:var(--soft)}dd{margin:0}
.more{display:grid;gap:32px 48px}.more h2{margin-bottom:12px;font-size:1.1875rem}
@media(min-width:760px){.area,.plan>li,.more{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr)}.board{grid-template-columns:repeat(${Math.min(groups.length, 5)},minmax(0,1fr))}.more{grid-template-columns:1fr 1fr}}
</style>
</head>
<body>
<header><p>${esc(r.name)}, ${esc(new Intl.DateTimeFormat(r.lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(r.date)))}</p><h1>${esc(r.verdict)}</h1>${actions.length ? `<div><a class="jump" href="#plan">${w.jump}</a></div>` : ''}<ul class="marks">${marks}</ul></header>
<main>
<section><h2>${w.details}</h2><div>${areas.map(section).join('')}</div></section>
<section class="surface"><h2>${w.board}</h2><div class="board">${groups.map(([k, l]) => `<div class="${k}"><h3>${w[k]}</h3><ul class="tiles">${l.join('')}</ul></div>`).join('')}</div></section>
${actions.length ? `<section id="plan"><h2>${w.plan}</h2><p>${w.pick}</p><ol class="plan">${actions.map((f, i) => `<li><div><h3>${i + 1}. ${esc(f.todo)}</h3><p>${esc(f.why)}</p><p class="job">${w.work[f.work]}</p></div><dl><dt>${w.where}</dt><dd>${esc([...f.at].join(', '))}${r.lang === 'fr' ? ' :' : ':'} ${esc(f.where.slice(0, 3).join('; '))}${f.count > 3 ? `; ${w.more(f.count - Math.min(3, f.where.length))}` : ''}</dd><dt>${w.done}</dt><dd>${esc([...f.done].join(' '))}</dd></dl></li>`).join('')}</ol></section>` : ''}
</main>
<footer><div class="more"><div><h2>${w.anchors}</h2>${w.marks.map((m) => `<p>${m}</p>`).join('')}<p>${w.speedTitle}</p>${w.speed.map((m) => `<p>${m}</p>`).join('')}</div><div><h2>${w.limits}</h2>${r.limits.map((l) => `<p>${esc(l)}</p>`).join('')}${aside.length ? `<h2>${w.set}</h2>${aside.map((f) => `<p>${big(f.title)}: ${esc(f.aside)}</p>`).join('')}` : ''}</div></div></footer>
</body>
</html>
`
}

let report
if (again) { try { report = JSON.parse(readFileSync(source, 'utf8')) } catch (e) { stop(`Cannot read ${source}: ${e.message}`) } } else report = await measure()
if (o.lang && report) report.lang = o.lang
const bad = problems(report)
if (bad.length) stop(`The report cannot be written:\n${bad.map((b) => `  ${b}`).join('\n')}`)
if (Object.values(report.areas).every((a) => a.state === 'unchecked')) stop(`Nothing could be checked: ${Object.values(report.areas)[0].measured[0]}`)
if (!again) writeFileSync(data, JSON.stringify(report, null, 2))
const told = report.lang === 'fr' ? french(report) : { report, left: [] }, html = page(told.report)
// French signs stay with their word.
writeFileSync(out, report.lang === 'fr' ? html.replace(/<body>[\s\S]*/, (b) => b.replace(/ (?=[:;!?»%€])|(?<=«) /g, '\u00a0')) : html)
const left = report.faults.filter((f) => !f.aside)
for (const a of ORDER) if (report.areas[a]) { const m = markOf(report.areas[a], left.filter((f) => f.area === a)); console.log(`  ${WORDS.en.areas[a]}: ${m === null ? (report.areas[a].state === 'absent' ? 'no mark, nothing to judge' : `not checked, ${report.areas[a].measured[0]}`) : `${m} out of 4`}`) }
for (const f of [...left].sort((a, b) => HARM.indexOf(a.harm) - HARM.indexOf(b.harm)).slice(0, 5)) console.log(`  ${f.harm === 'light' ? '·' : '✗'} ${f.title}: ${f.where[0]}${f.count > 1 ? `, and ${f.count - 1} more` : ''}`)
if (told.left.length) console.log(`\nStill in English, to translate in the JSON, then write the page again:\n${told.left.map((t) => `  · ${t}`).join('\n')}`)
console.log(`\nPage: ${resolve(out)}\nIts content: ${resolve(again ? source : data)}`)
process.exitCode = left.length ? 1 : 0
