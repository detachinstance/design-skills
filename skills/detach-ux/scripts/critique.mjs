#!/usr/bin/env node
// Turns the notes of a full critique into one page: score, board, ordered plan, and what changed since last time. See references/critique.md.
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { leaks } from './check-journey.mjs'

const HELP = `Usage: node critique.mjs <critique.json> [page.html] [--since <earlier.json>] [--force]
       node critique.mjs --accepted <earlier.json>
Without a page, it only checks the file and gives the score.
Works out the score, compares with an earlier critique, and writes one page that works without a network.
--since checks that every earlier problem has an answer and that accepted remarks are not raised again.
--accepted prints only the remarks the user accepted, without the earlier problems.
--force replaces a page that exists. The JSON file is described in references/critique.md.
Exit codes: 0 written, 1 written but something deserves a look, 2 the file cannot be used.`

const HARMS = ['blocked', 'misled', 'slowed', 'polish'], GROUPS = { first: ['blocked', 'misled'], worth: ['slowed'], polish: ['polish'] }
const STATUS = ['solved', 'partly', 'still', 'unchecked', 'reopened']
const WORDS = {
  en: { principles: ['You can tell what is happening', 'It speaks your language', 'You can go back or get out', 'Same thing, same behaviour', 'It prevents mistakes', 'Nothing to remember', 'Everyone can do it their way', 'Nothing superfluous', 'Errors say how to recover', 'Help where it is needed'],
    first: 'Fix first', worth: 'Worth fixing', polish: 'Polish', board: 'What we found', plan: 'What we propose, in order', healthy: 'No problem was found in what was examined.', marks: 'The ten principles', of: (a, b) => `${a} out of ${b}`, score: (n) => `on ${n} principles out of 10`, blocked: 'The task is blocked for some visitors', na: 'Not applicable', unseen: 'Not seen', raise: (l, n) => `Repair ${l} to reach ${n}`, visitors: 'How far each visitor gets', stop: 'Stops here', end: 'Gets to the end', choices: 'Choices at each decision', moments: 'What people will remember', best: 'Best moment', worst: 'Worst moment', ending: 'The ending', keep: 'Keep as it is', where: 'Where', repair: 'Repair', done: 'Done when', decide: 'To decide', work: { small: 'Small job', medium: 'Medium job', large: 'Large job' },
    since: 'Since last time', status: { solved: 'Solved', partly: 'Partly solved', still: 'Still there', unchecked: 'Could not be checked', reopened: 'Raised again' }, news: (l, n) => `${n === 1 ? 'One problem was' : `${n} problems were`} not in the last critique: ${l}. ${n === 1 ? 'It' : 'They'} may have existed already, so a lower score does not prove that the page got worse.`, accepted: 'Accepted, not raised again', limits: 'What this does not cover', cap: { blocked: (n) => `The marks add up to ${n}. A blocked task limits the score to half.`, misled: (n) => `The marks add up to ${n}. A problem that misleads limits the score to three quarters.` }, questions: 'To confirm first', provisional: 'Provisional until the questions are answered', pick: 'Tick what you want done, then send the list to your agent.', none: 'Nothing ticked yet', some: 'Ticked: *', copy: 'Copy my choice', copied: 'Copied', select: 'Select the text and copy it', ask: 'Make these repairs from the critique' },
  fr: { principles: ['On sait ce qui se passe', 'Les mots sont ceux des utilisateurs', 'On peut revenir ou sortir', 'Même chose, même comportement', 'Les erreurs sont évitées', 'Rien à retenir', 'Chacun peut faire à sa manière', 'Rien de superflu', 'Les erreurs disent quoi faire', 'L’aide est là où il faut'],
    first: 'À corriger d’abord', worth: 'À améliorer', polish: 'Finitions', board: 'Ce que nous avons trouvé', plan: 'Ce que nous proposons, dans l’ordre', healthy: 'Aucun problème dans ce qui a été examiné.', marks: 'Les dix principes', of: (a, b) => `${a} sur ${b}`, score: (n) => `pour ${n} principes sur 10`, blocked: 'La tâche est bloquée pour une partie des visiteurs', na: 'Sans objet', unseen: 'Pas vu', raise: (l, n) => `Corriger le ${l} pour atteindre ${n}`, visitors: 'Jusqu’où va chaque visiteur', stop: 'S’arrête ici', end: 'Va jusqu’au bout', choices: 'Nombre de choix à chaque décision', moments: 'Ce dont on se souviendra', best: 'Meilleur moment', worst: 'Pire moment', ending: 'La fin', keep: 'À garder', where: 'Où', repair: 'Correction', done: 'C’est fait quand', decide: 'À décider', work: { small: 'Petit travail', medium: 'Travail moyen', large: 'Gros travail' },
    since: 'Depuis la dernière fois', status: { solved: 'Résolu', partly: 'En partie résolu', still: 'Toujours là', unchecked: 'Impossible à vérifier', reopened: 'À nouveau signalé' }, news: (l, n) => `${n === 1 ? 'Un problème ne figurait pas' : `${n} problèmes ne figuraient pas`} dans la dernière critique : ${l}. ${n === 1 ? 'Il existait' : 'Ils existaient'} peut-être déjà : une note plus basse ne prouve pas que la page s’est dégradée.`, accepted: 'Accepté, plus signalé', limits: 'Ce que cette page ne couvre pas', cap: { blocked: (n) => `Les points font ${n}. Une tâche bloquée limite la note à la moitié.`, misled: (n) => `Les points font ${n}. Un problème qui induit en erreur limite la note aux trois quarts.` }, questions: 'À confirmer d’abord', provisional: 'Note provisoire, en attendant vos réponses', pick: 'Cochez ce que vous voulez faire, puis envoyez la liste à votre agent.', none: 'Rien de coché pour l’instant', some: 'Coché : *', copy: 'Copier mon choix', copied: 'Copié', select: 'Sélectionnez le texte pour le copier', ask: 'Fais ces corrections de la critique' },
}
const isText = (v) => typeof v === 'string' && v.trim() !== ''

/** The mark of one principle, from the problems attached to it. */
export function mark(problems) {
  const n = (harm) => problems.filter((p) => p.harm === harm).length
  return n('blocked') ? 0 : n('misled') || n('slowed') > 2 ? 1 : n('slowed') ? 2 : n('polish') ? 3 : 4
}

/** Ten marks, their total with its ceiling, and for each one the problems to repair to raise it. */
export function score(c) {
  const marks = Array.from({ length: 10 }, (_, i) => {
    const n = i + 1, looked = c.principles[n], own = c.problems.filter((p) => p.principle === n)
    if (looked?.out) return { n, out: looked.out, why: looked.why }
    const worst = HARMS.find((h) => own.some((p) => p.harm === h)), rest = own.filter((p) => p.harm !== worst)
    return { n, mark: mark(own), ...(worst && { repair: own.filter((p) => p.harm === worst).map((p) => p.id), then: mark(rest) }) }
  }), scored = marks.filter((m) => !m.out)
  // Ten good habits do not make up for a task that fails: one serious problem limits the whole.
  const sum = scored.reduce((s, m) => s + m.mark, 0), max = scored.length * 4, has = (harm) => c.problems.some((p) => p.harm === harm)
  const limit = has('blocked') ? max / 2 : has('misled') ? max * 3 / 4 : max
  return { marks, total: Math.min(sum, limit), max, ...(sum > limit && { capped: has('blocked') ? 'blocked' : 'misled', sum }) }
}

/** What is missing or contradictory, in plain words. */
export function problems(c, old) {
  const out = [], obj = (x) => x && typeof x === 'object' && !Array.isArray(x)
  if (!obj(c)) return ['the file must hold one object']
  const need = (o, keys, at) => { for (const k of keys) if (!isText(o[k])) out.push(`${at}: "${k}" must be a text`) }
  const maybe = (o, keys, at) => need(o, keys.filter((k) => o[k] !== undefined), at)
  const list = (k) => { const l = c[k] ?? []; if (Array.isArray(l) && l.every((x) => obj(x) || typeof x === 'string')) return l; out.push(`"${k}" must be a list`); return [] }
  const unique = (l, at) => { const ids = l.map((x) => x.id); for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) out.push(`${at}: "${id}" appears twice`); return new Set(ids) }
  if (!WORDS[c.lang]) out.push('"lang" must be en or fr')
  need(c, ['name', 'page', 'date', 'verdict', 'read'], 'critique')
  if (!Array.isArray(c.problems)) out.push('"problems" must be a list, empty if the page is healthy')
  const found = list('problems'), ids = unique(found, 'problems')
  found.forEach((p, i) => {
    const at = `problem ${i + 1}`
    need(p, ['id', 'title', 'where', 'effect', 'repair', 'done'], at); maybe(p, ['decide'], at)
    if (!HARMS.includes(p.harm)) out.push(`${at}: "harm" must be ${HARMS.join(', ')}`)
    if (!WORDS.en.work[p.work]) out.push(`${at}: "work" must be small, medium or large`)
    if (!Number.isInteger(p.principle) || p.principle < 1 || p.principle > 10) out.push(`${at}: "principle" is a number from 1 to 10`)
    else if (c.principles?.[p.principle]?.out) out.push(`${at}: principle ${p.principle} is left out of the score, yet this problem belongs to it`)
    if (p.picture !== undefined && !(isText(p.picture?.file) && isText(p.picture?.alt))) out.push(`${at}: "picture" needs "file" and "alt"`)
  })
  for (let n = 1; n <= 10; n++) { const v = c.principles?.[n]; if (!isText(v) && !(['na', 'unseen'].includes(v?.out) && isText(v.why))) out.push(`principle ${n}: say what was looked at, or give "out" (na or unseen) and "why"`) }
  list('decisions').forEach((d, i) => { const at = `decision ${i + 1}`; need(d, ['step'], at); maybe(d, ['note'], at); if (!Number.isInteger(d.choices) || d.choices < 0) out.push(`${at}: "choices" is a whole number`) })
  list('visitors').forEach((v, i) => { const at = `visitor ${i + 1}`; need(v, ['who', 'why'], at); if (!Array.isArray(v.steps) || !v.steps.length || !v.steps.every(isText)) out.push(`${at}: "steps" is a list of texts`); else if (v.stops !== undefined && !(Number.isInteger(v.stops) && v.stops >= 1 && v.stops <= v.steps.length)) out.push(`${at}: "stops" is the number of a step`) })
  if (c.moments !== undefined) obj(c.moments) ? maybe(c.moments, ['best', 'worst', 'ending'], 'moments') : out.push('"moments" must be an object')
  for (const k of ['keep', 'limits', 'questions']) if (!list(k).every(isText)) out.push(`"${k}" is a list of texts`)
  const accepted = list('accepted'); accepted.forEach((a, i) => need(a, ['id', 'title', 'reason', 'date'], `accepted ${i + 1}`))
  const spared = unique(accepted, 'accepted')
  for (const id of ids) if (spared.has(id)) out.push(`"${id}" was accepted by the user and must not be raised again`)
  const since = list('since'), answered = unique(since, 'since')
  if (!old) { if (since.length) out.push('"since" needs the earlier file: add --since'); return out }
  const before = new Map(old.problems.map((p) => [p.id, p])), sparedBefore = new Set((old.accepted ?? []).map((a) => a.id))
  since.forEach((s, i) => {
    const at = `since ${i + 1}`
    need(s, ['id', 'saw'], at)
    if (!STATUS.includes(s.status)) return out.push(`${at}: "status" must be ${STATUS.join(', ')}`)
    if (!(s.status === 'reopened' ? sparedBefore : before).has(s.id)) out.push(`${at}: "${s.id}" is not in the earlier critique`)
    if (['partly', 'still', 'reopened'].includes(s.status) && !ids.has(s.id)) out.push(`${at}: "${s.id}" is still a problem, so it must also be in "problems"`)
    if (['solved', 'unchecked'].includes(s.status) && ids.has(s.id)) out.push(`${at}: "${s.id}" is ${s.status}, yet it is in "problems"`)
  })
  for (const id of before.keys()) if (!answered.has(id) && !spared.has(id)) out.push(`earlier problem "${id}" has no answer in "since"`)
  for (const id of sparedBefore) if (!spared.has(id) && !answered.has(id)) out.push(`"${id}" was accepted last time: keep it in "accepted"`)
  return out
}

const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`)
const rich = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>')
const ordered = (c) => Object.entries(GROUPS).map(([k, harms]) => [k, c.problems.filter((p) => harms.includes(p.harm)).sort((x, y) => HARMS.indexOf(x.harm) - HARMS.indexOf(y.harm))]).filter(([, l]) => l.length)

export function page(c, old, picture = () => '') {
  const w = WORDS[c.lang], s = score(c), groups = ordered(c), order = groups.flatMap(([, l]) => l), rank = (id) => order.findIndex((p) => p.id === id) + 1
  const block = (title, body) => body ? `<div class="block"><h3>${title}</h3>${body}</div>` : '', dl = (pairs) => `<dl>${pairs.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${rich(v)}</dd>`).join('')}</dl>`
  const column = (...blocks) => blocks.some(Boolean) ? `<div class="column">${blocks.join('')}</div>` : ''
  const bar = (n, max) => `<span class="bar" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`
  const marks = `<ol class="marks">${s.marks.map((m, i) => `<li><span>${w.principles[i]}${m.out ? `<small>${rich(m.why)}</small>` : m.repair ? `<small>${w.raise(m.repair.map((id) => `n°\u00a0${rank(id)}`).join(', '), m.then)}</small>` : ''}</span>${m.out ? `<b class="quiet">${w[m.out]}</b>` : `<b>${bar(m.mark, 4)}${w.of(m.mark, 4)}</b>`}</li>`).join('')}</ol>`
  const visitors = (c.visitors ?? []).map((v) => `<div class="visitor"><h4>${rich(v.who)}</h4><ol class="path">${v.steps.map((t, i) => `<li class="${v.stops && i + 1 >= v.stops ? i + 1 === v.stops ? 'stop' : 'never' : ''}">${rich(t)}${i + 1 === v.stops ? ` <b>${w.stop}</b>` : ''}</li>`).join('')}</ol><p>${v.stops ? '' : `<b>${w.end}.</b> `}${rich(v.why)}</p></div>`).join('')
  const most = Math.max(1, ...(c.decisions ?? []).map((d) => d.choices))
  const choices = c.decisions?.length ? `<ul class="choices">${c.decisions.map((d) => `<li><span>${rich(d.step)}${d.note ? `<small>${rich(d.note)}</small>` : ''}</span><b>${d.choices}</b><i aria-hidden="true" style="width:${Math.round(d.choices / most * 100)}%"></i></li>`).join('')}</ul>` : ''
  const moments = ['best', 'worst', 'ending'].map((k) => [w[k], c.moments?.[k]]).filter(([, v]) => v)
  const title = (id) => [...c.problems, ...(old?.problems ?? []), ...(old?.accepted ?? [])].find((p) => p.id === id)?.title ?? id
  const known = new Set((c.since ?? []).map((x) => x.id)), news = old ? order.filter((p) => !known.has(p.id)).map((p) => `n°\u00a0${rank(p.id)}`) : []
  const since = old ? `<section><h2>${w.since}</h2><ul class="since">${(c.since ?? []).map((x) => `<li><b class="${x.status}">${w.status[x.status]}</b><span>${rich(title(x.id))}<small>${rich(x.saw)}</small></span></li>`).join('')}</ul>${news.length ? `<p class="news">${w.news(news.join(', '), news.length)}</p>` : ''}</section>` : ''
  const item = (p) => `<li><div><label class="do"><input type="checkbox" data-n="${rank(p.id)}" data-do="${esc(p.repair)}"><b>${rank(p.id)}. ${rich(p.title)}</b><span>${rich(p.effect)}</span></label><p class="work">${w.work[p.work]}</p></div><div>${dl([[w.repair, p.repair], [w.where, p.where], [w.done, p.done], [w.decide, p.decide]])}${p.picture ? `<img src="${picture(p.picture.file)}" alt="${esc(p.picture.alt)}">` : ''}</div></li>`
  const say = JSON.stringify({ none: w.none, some: w.some, copy: w.copy, copied: w.copied, select: w.select, ask: `${w.ask} « ${c.name} »` }).replace(/</g, '\\u003c')
  return `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.name)}</title>
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0f1a15);--ink:light-dark(#14231c,#eef4ef);--soft:light-dark(#4c5c53,#a9b9af);--line:light-dark(#d5ddd7,#2c3d34);--tile:light-dark(#f1f5f1,#18261f);--top:#12372a;--lime:#c9f26b;--stop:light-dark(#a3271a,#ff9d8f);--on:light-dark(#12372a,#c9f26b)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-bottom:140px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Avenir Next","Segoe UI",system-ui,sans-serif;overflow-x:clip;overflow-wrap:break-word}
header,section,footer{padding:clamp(28px,4vw,56px) max(5vw,20px)}header>*,section>*,footer>*{max-width:1160px;margin-inline:auto!important}.news{margin-top:20px}.news,.lead{color:var(--soft)}
header{background:var(--top);color:#fff}.head{display:grid;gap:24px 48px;align-items:end}
.score{margin:0;line-height:1.35}.score span{display:block}.score b{display:block;color:var(--lime);font-size:clamp(64px,9vw,104px);line-height:1;letter-spacing:-.04em;font-weight:500}.score small{font-size:.4em;letter-spacing:0;margin-left:.2em;display:inline;color:inherit}.score span{max-width:24ch}.score .alert{font-weight:600;margin-top:6px}
h1{margin:0;font-size:clamp(26px,3vw,38px);line-height:1.25;font-weight:500;letter-spacing:-.015em;max-width:30ch;text-wrap:balance}header p{margin:14px 0 0;color:#cfe0d6;max-width:70ch}
h2{margin-block:0 24px;font-size:26px;line-height:1.2;font-weight:600}h3{margin:0 0 12px;font-size:19px;font-weight:600}h4{margin:0 0 8px;font-size:16px;font-weight:600}
p{margin:0}small{display:block;font-size:14px;color:var(--soft)}code{font:.88em ui-monospace,Menlo,monospace;overflow-wrap:anywhere}ul,ol{list-style:none;padding:0;margin:0}
.board,.column{display:grid;gap:40px 48px;align-content:start}.lead{margin-bottom:20px}
.marks li,.since li{display:grid;grid-template-columns:minmax(0,1fr) max-content;gap:4px 16px;padding:10px 0;border-top:1px solid var(--line)}
.marks b{font-weight:600;font-size:15px;display:flex;gap:10px;align-items:center;align-self:start}.marks .quiet{font-weight:400;color:var(--soft)}
.bar{display:flex;gap:3px}.bar i{width:14px;height:14px;border-radius:3px;box-shadow:inset 0 0 0 1.5px var(--soft)}.bar .on{background:var(--on);box-shadow:none}
.choices li{display:grid;grid-template-columns:minmax(0,1fr) max-content;gap:6px 16px;padding:10px 0}.choices i{grid-column:1/-1;height:8px;border-radius:4px;background:var(--on)}
.visitor+.visitor{margin-top:24px}.visitor p{color:var(--soft);font-size:15px;margin-top:6px}.visitor p b{color:var(--ink)}
.path li{position:relative;padding:0 0 8px 26px}.path li::before{content:"";position:absolute;left:3px;top:7px;width:11px;height:11px;border-radius:50%;background:var(--on)}.path li:not(:last-child)::after{content:"";position:absolute;left:8px;top:18px;bottom:-7px;width:1px;background:var(--soft)}
.path .stop b{color:var(--stop)}.path .stop::before{background:var(--stop);border-radius:2px}.path .never{color:var(--soft)}.path .never::before{background:var(--bg);box-shadow:inset 0 0 0 1.5px var(--soft)}
.keep li,footer li{padding-left:18px;position:relative;margin-bottom:8px;max-width:80ch}.keep li::before,footer li::before{content:"";position:absolute;left:0;top:.65em;width:7px;height:7px;border-radius:50%;background:var(--on)}
.since li{grid-template-columns:minmax(0,1fr)}.since .still,.since .partly,.since .reopened{color:var(--stop)}
dl{margin:0;display:grid;grid-template-columns:minmax(84px,max-content) minmax(0,1fr);gap:6px 16px;font-size:15px;align-content:start}dt{color:var(--soft)}dd{margin:0}
.group{margin-top:32px}.plan>li{border-top:1px solid var(--line);padding:22px 0;display:grid;gap:14px 40px}.plan img{display:block;max-width:100%;max-height:360px;margin-top:14px;border:1px solid var(--line);border-radius:8px}
.do{display:grid;grid-template-columns:28px minmax(0,1fr);gap:4px 14px;cursor:pointer;align-content:start}.do input{width:24px;height:24px;margin:2px 0 0;accent-color:var(--on)}.do b{font-size:19px;line-height:1.3;font-weight:600}.do span{grid-column:2;color:var(--soft)}
.work{margin:4px 0 0 42px;font-size:15px;font-weight:600}input:focus-visible,button:focus-visible{outline:3px solid var(--on);outline-offset:3px}
.pick{position:sticky;bottom:0;background:var(--top);color:#fff;padding:14px max(5vw,20px)}.pick>div{max-width:1160px;margin-inline:auto;display:flex;flex-wrap:wrap;gap:10px 24px;align-items:center;justify-content:space-between}
.pick button{font:inherit;font-weight:600;min-height:44px;padding:0 20px;border:0;border-radius:10px;background:var(--lime);color:#14231c;cursor:pointer}.pick button:focus-visible{outline-color:#fff}.pick button:disabled{background:#3f5f51;color:#dce8e1;cursor:default}.pick textarea{width:100%;font:15px/1.5 ui-monospace,Menlo,monospace;padding:10px;border-radius:8px;border:0}
footer>*+h2{margin-top:36px}
@media(min-width:760px){.head.scored{grid-template-columns:max-content minmax(0,1fr)}.board{grid-template-columns:repeat(2,minmax(0,1fr))}.plan>li{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.since li{grid-template-columns:170px minmax(0,1fr)}}
@media print{.pick{display:none}}
</style>
</head>
<body>
<header><div class="head${s.max ? ' scored' : ''}">${s.max ? `<p class="score"><b>${s.total}<small>/${s.max}</small></b><span>${w.score(s.max / 4)}</span>${c.problems.some((p) => p.harm === 'blocked') ? `<span class="alert">${w.blocked}</span>` : ''}${s.capped ? `<span>${w.cap[s.capped](s.sum)}</span>` : ''}${c.questions?.length ? `<span class="alert">${w.provisional}</span>` : ''}</p>` : ''}<div><h1>${rich(c.verdict)}</h1><p>${rich(c.read)}</p></div></div></header>
<main>
${c.questions?.length ? `<section><h2>${w.questions}</h2><ul class="keep">${c.questions.map((x) => `<li>${rich(x)}</li>`).join('')}</ul></section>` : ''}${since}
<section><h2>${w.board}</h2><div class="board">${column(block(w.marks, marks), block(w.moments, moments.length ? dl(moments) : ''), block(w.keep, c.keep?.length ? `<ul class="keep">${c.keep.map((x) => `<li>${rich(x)}</li>`).join('')}</ul>` : ''))}${column(block(w.visitors, visitors), block(w.choices, choices))}</div></section>
${order.length ? `<div><section><h2>${w.plan}</h2>${groups.map(([k, l]) => `<div class="group"><h3>${w[k]} (${l.length})</h3><ol class="plan">${l.map(item).join('')}</ol></div>`).join('')}</section>
<div class="pick"><div><p id="ticked" role="status">${w.pick}</p><button id="copy" type="button" disabled>${w.copy}</button></div></div></div>` : `<section><p>${w.healthy}</p></section>`}
</main>
${c.accepted?.length || c.limits?.length ? `<footer>${c.accepted?.length ? `<h2>${w.accepted}</h2><ul>${c.accepted.map((a) => `<li>${rich(a.title)}<small>${rich(a.reason)} (${esc(a.date)})</small></li>`).join('')}</ul>` : ''}${c.limits?.length ? `<h2>${w.limits}</h2><ul>${c.limits.map((l) => `<li>${rich(l)}</li>`).join('')}</ul>` : ''}</footer>` : ''}
${order.length ? `<script>
{
  const words = ${say}, boxes = [...document.querySelectorAll('[data-do]')], said = document.getElementById('ticked'), copy = document.getElementById('copy')
  const chosen = () => boxes.filter((x) => x.checked)
  const tell = () => { const l = chosen(); said.textContent = l.length ? words.some.replace('*', l.map((x) => x.dataset.n).join(', ')) : words.none; copy.disabled = !l.length; copy.textContent = words.copy; document.getElementById('text')?.remove() }
  boxes.forEach((x) => x.addEventListener('change', tell))
  copy.addEventListener('click', async () => {
    const text = [words.ask + ':', ...chosen().map((x) => x.dataset.n + '. ' + x.dataset.do)].join('\\n')
    try { await navigator.clipboard.writeText(text); copy.textContent = words.copied } catch {
      const t = document.getElementById('text') ?? Object.assign(document.createElement('textarea'), { id: 'text', readOnly: true, rows: 4 })
      t.value = text; t.setAttribute('aria-label', words.select); copy.parentNode.append(t); t.select(); said.textContent = words.select
    }
  })
  if (chosen().length) tell()
}
</script>` : ''}
</body>
</html>
`
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), stop = (m) => { console.error(m); process.exit(2) }
  if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0) }
  if (args[0] === '--accepted') { try { console.log(JSON.stringify(JSON.parse(readFileSync(args[1], 'utf8')).accepted ?? [], null, 2)) } catch (e) { stop(`Cannot read ${args[1]}: ${e.message}`) } process.exit(0) }
  const at = args.indexOf('--since'), earlier = at < 0 ? undefined : args.splice(at, 2)[1] ?? stop('--since needs a file')
  const force = args.includes('--force'), [from, to] = args.filter((a) => a !== '--force')
  if (!from || (to && !/\.html?$/i.test(to))) stop(HELP)
  const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')) } catch (e) { stop(`Cannot read ${f}: ${e.message}`) } }
  const refuse = (f, l) => l.length && stop(`${f} cannot be used:\n${l.map((x) => `  · ${x}`).join('\n')}`)
  const c = read(from), old = earlier && read(earlier)
  if (old) refuse(earlier, problems({ ...old, since: [] }))
  refuse(from, problems(c, old))
  const picture = (file) => {
    const type = { '.png': 'png', '.jpg': 'jpeg', '.jpeg': 'jpeg', '.webp': 'webp' }[extname(file).toLowerCase()] ?? stop(`${file}: a picture is a PNG, JPEG or WebP file`)
    try { return `data:image/${type};base64,${readFileSync(resolve(dirname(from), file), 'base64')}` } catch (e) { stop(`Cannot read the picture ${file}: ${e.message}`) }
  }
  const html = to && page(c, old, picture)
  if (to && existsSync(to) && !force) stop(`${to} exists already. Choose another name, or add --force to replace it.`)
  if (to) writeFileSync(to, html)
  const s = score(c), count = (k) => c.problems.filter((p) => GROUPS[k].includes(p.harm)).length
  console.log(`${to ? `Written: ${to}\n` : ''}Score: ${s.total} out of ${s.max}${s.capped ? ` (the marks add up to ${s.sum}, limited because of a problem that is "${s.capped}")` : ''}\nFix first: ${count('first')}, worth fixing: ${count('worth')}, polish: ${count('polish')}`)
  for (const m of s.marks) if (m.repair) console.log(`  ${m.n}. ${WORDS[c.lang].principles[m.n - 1]}: ${m.mark}, then ${m.then} after ${m.repair.join(', ')}`)
  const looks = leaks(readFileSync(from, 'utf8')).map((l) => `${from}, ${l}`)
  if (old && old.page !== c.page) looks.push(`the earlier critique was about ${old.page}, this one is about ${c.page}`)
  for (const l of looks) console.log(`· ${l}`)
  process.exit(looks.length ? 1 : 0)
}
