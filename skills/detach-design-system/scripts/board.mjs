#!/usr/bin/env node
// Turns the conclusions of a review into one page: a small board, then the plan. Reads one JSON file, writes one HTML file. See references/board.md.
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { composite, contrast, parseColour } from './colour.mjs'
import { LAWS, accessProblems, countries } from './laws.mjs'

const HELP = `Usage: node board.mjs <board.json> <page.html> [--force]
Writes the board and the plan of a review as one page that works without a network.
--force replaces a page that exists. The JSON file is described in references/board.md.
Exit codes: 0 written, 2 the file cannot be used.`
const WORDS = {
  en: { stops: 'Stops people', costs: 'Costs work', check: 'To check', holds: 'Holds well', board: 'What we found', plan: 'What we propose, in order', on: (c) => `out of 100, on ${c} points examined`, all: 'out of 100', now: 'Now', after: 'After', where: 'Where', done: 'Done when', decide: 'To decide', work: { small: 'Small job', medium: 'Medium job', large: 'Large job' }, back: (p) => `+${p} points`, limits: 'What this does not cover', pick: 'Tick what you want done, then send the list to your agent.', none: 'Nothing ticked yet', some: (l) => `Ticked: ${l}`, copy: 'Copy my choice', copied: 'Copied', select: 'Select the text and copy it', ask: 'Make these repairs from the plan', needs: 'needs', access: {
    title: 'Accessibility, country by country', none: 'No fault is certain in what was read. That does not prove compliance: pages still have to be tried with a keyboard and a screen reader.',
    intro: 'With the faults found here, a site that uses these parts cannot be fully compliant where a figure is given. It is the best rate still possible. The real one comes from an audit of pages, and can only be the same or lower.',
    best: 'At best', elsewhere: 'Elsewhere, at best', clear: 'No certain fault', of: (l, t) => `${l} of ${t} criteria`, country: 'Country', law: { private: 'Law for companies', public: 'Law for public bodies' }, who: 'Checked by', fine: 'Highest fine', upTo: 'Up to', unsure: 'Amount to confirm', many: (n) => `${n} countries`, more: (n) => `Show the law in ${n} other countries`,
    scope: { private: 'In the European Union, these laws cover online shops, banking, e-books and passenger transport, among others. Service companies with fewer than 10 people and at most €2 million of turnover or balance sheet are exempt.', public: 'These laws cover the sites and applications of public bodies, with exceptions.' }, note: (d) => `Laws read on ${d}. A reminder, not legal advice: check the official text, linked from each name, and whether it covers you.` } },
  fr: { stops: 'Bloque des utilisateurs', costs: 'Coûte du travail', check: 'À vérifier', holds: 'Tient bien', board: 'Ce que nous avons trouvé', plan: 'Ce que nous proposons, dans l’ordre', on: (c) => `sur 100, pour ${c} points examinés`, all: 'sur 100', now: 'Avant', after: 'Après', where: 'Où', done: 'C’est fait quand', decide: 'À décider', work: { small: 'Petit travail', medium: 'Travail moyen', large: 'Gros travail' }, back: (p) => `+${p} points`, limits: 'Ce que cette page ne couvre pas', pick: 'Cochez ce que vous voulez faire, puis envoyez la liste à votre agent.', none: 'Rien de coché pour l’instant', some: (l) => `Coché : ${l}`, copy: 'Copier mon choix', copied: 'Copié', select: 'Sélectionnez le texte pour le copier', ask: 'Fais ces réparations du plan', needs: 'il faut', access: {
    title: 'L’accessibilité, pays par pays', none: 'Aucun défaut n’est certain dans ce qui a été lu. Cela ne prouve pas la conformité : il reste à essayer les pages au clavier et avec un lecteur d’écran.',
    intro: 'Avec les défauts trouvés ici, un site qui utilise ces éléments ne peut pas être totalement conforme dans les pays où un chiffre est donné. C’est le meilleur taux encore possible. Le vrai taux vient d’un audit des pages, et ne peut être qu’égal ou inférieur.',
    best: 'Au mieux', elsewhere: 'Ailleurs, au mieux', clear: 'Pas de défaut certain', of: (l, t) => `${l} critères sur ${t}`, country: 'Pays', law: { private: 'Loi pour les entreprises', public: 'Loi pour le secteur public' }, who: 'Contrôle', fine: 'Amende maximale', upTo: 'Jusqu’à', unsure: 'Montant à confirmer', many: (n) => `${n} pays`, more: (n) => `Voir la loi dans ${n} autres pays`,
    scope: { private: 'Dans l’Union européenne, ces lois concernent entre autres les boutiques en ligne, les banques, les livres numériques et le transport de voyageurs. Les entreprises de services de moins de 10 personnes, avec au plus 2 millions d’euros de chiffre d’affaires ou de bilan, en sont exemptées.', public: 'Ces lois concernent les sites et les applications des organismes publics, avec des exceptions.' }, note: (d) => `Lois lues le ${d}. C’est un rappel, pas un avis juridique : vérifiez le texte officiel, en lien sur chaque nom, et s’il vous concerne.` } },
}
const STATES = ['stops', 'costs', 'check', 'holds']
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const rich = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>')

/** What is missing or wrong in the file, in plain words. */
export function problems(b) {
  const out = [], text = (o, k, at, need = true) => { if (o[k] === undefined ? need : typeof o[k] !== 'string' || !o[k].trim()) out.push(`${at}: "${k}" must be a text`) }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return ['the file must hold one object']
  if (!WORDS[b.lang]) out.push(`"lang" must be ${Object.keys(WORDS).join(' or ')}`)
  for (const k of ['name', 'verdict', 'read']) text(b, k, 'page')
  if (b.score !== undefined && !(typeof b.score === 'number' && b.score >= 0 && b.score <= 100 && typeof b.covered === 'number' && b.covered > 0 && b.covered <= 100)) out.push('"score" goes from 0 to 100, with "covered", the number of points examined')
  const list = (k, need) => { if (Array.isArray(b[k]) && (b[k].length || !need)) return b[k].map((x) => x ?? {}); if (need || b[k] !== undefined) out.push(`"${k}" must be a list${need ? ' with at least one entry' : ''}`); return [] }
  const sample = (s, at) => { if (s === undefined) return; for (const [n, p] of [['sample', s], ['sample.to', s?.to]]) { if (n === 'sample.to' && p === undefined) continue; const f = parseColour(String(p?.fg ?? '')), g = parseColour(String(p?.bg ?? '')); if (!f || !g || g.a < 1) out.push(`${at}: "${n}" needs two colours, "fg" and "bg", with an opaque "bg"`) } if (s?.need !== undefined && typeof s.need !== 'number') out.push(`${at}: "sample.need" is a number, such as 4.5`) }
  list('board', true).forEach((x, i) => { const at = `board, entry ${i + 1}`; text(x, 'title', at); text(x, 'text', at); text(x, 'figure', at, false); if (!STATES.includes(x.state)) out.push(`${at}: "state" must be ${STATES.join(', ')}`); sample(x.sample, at) })
  list('plan', b.board?.some?.((x) => x?.state && x.state !== 'holds')).forEach((x, i) => { const at = `plan, action ${i + 1}`; for (const k of ['do', 'why', 'where', 'done']) text(x, k, at); text(x, 'decide', at, false); if (!['small', 'medium', 'large'].includes(x.work)) out.push(`${at}: "work" must be small, medium or large`); if (x.points !== undefined && typeof x.points !== 'number') out.push(`${at}: "points" is a number`); sample(x.sample, at) })
  if (b.access !== undefined) out.push(...accessProblems(b.access))
  if (list('limits').some((l) => typeof l !== 'string')) out.push('"limits" is a list of texts')
  return out
}

const ratio = ({ fg, bg }) => { const b = parseColour(bg); let f = parseColour(fg); if (f.a < 1) f = composite(f, b); return Math.floor(contrast(f, b) * 100) / 100 }

export function page(b) {
  const w = WORDS[b.lang], number = (n) => String(n).replace('.', b.lang === 'fr' ? ',' : '.')
  const chip = (s, p, label) => `<span class="pair"><b class="chip" style="color:${esc(p.fg)};background:${esc(p.bg)}">${esc(s.text ?? 'Aa')}</b><span>${label ? `${label} ` : ''}${number(ratio(p))}${s.need && ratio(p) < s.need ? `, ${w.needs} ${number(s.need)}` : ''}</span></span>`
  const pair = (s) => s ? `<div class="pairs">${chip(s, s, s.to ? w.now : '')}${s.to ? chip(s, s.to, w.after) : ''}</div>` : ''
  const t = w.access, say = (x) => esc(x?.[b.lang] ?? x), name = new Intl.DisplayNames([b.lang], { type: 'region' }), money = ([n, cur]) => new Intl.NumberFormat(b.lang === 'fr' ? 'fr-FR' : 'en-GB', { style: 'currency', currency: cur, currencyDisplay: cur === 'EUR' ? 'symbol' : 'code', minimumFractionDigits: n % 1 ? 2 : 0 }).format(n)
  const cell = (label, body) => `<td data-label="${esc(label)}"><div>${body}</div></td>`, small = (x) => `<small>${x}</small>`
  const sector = b.access?.sector ?? 'private', row = (c) => `<tr><th scope="row">${esc(name.of(c.code))}${small(esc(c.text))}</th>${cell(t.best, c.left === c.total ? t.clear : `<b>${number(c.best)}${b.lang === 'fr' ? ' ' : ''}%</b>${small(t.of(c.left, c.total))}`)}${cell(t.law[sector], `<a href="${esc(c.law.source)}" rel="noreferrer">${esc(c.law.law)}</a>`)}${cell(t.who, say(c.law.who))}${cell(t.fine, `${c.law.max ? `${t.upTo} ${esc(money(c.law.max))}` : ''}${c.law.note ? (c.law.max ? small(say(c.law.note)) : say(c.law.note)) : ''}${c.law.unsure ? small(t.unsure) : ''}${c.also ? small(say(c.also)) : ''}`)}</tr>`
  const table = (l) => `<table><thead><tr>${[t.country, t.best, t.law[sector], t.who, t.fine].map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${l.map(row).join('')}</tbody></table>`
  const lands = b.access?.failed.length ? countries(b.access) : [], near = lands.some((c) => c.first) ? lands.filter((c) => c.first) : lands, far = lands.filter((c) => !near.includes(c)).sort((x, y) => name.of(x.code).localeCompare(name.of(y.code), b.lang))
  const byRate = new Map()
  for (const c of far) { const k = c.left === c.total ? t.clear : `${number(c.best)}${b.lang === 'fr' ? '\u00a0' : ''}%`; byRate.set(k, [...(byRate.get(k) ?? []), c]) }
  const rates = [...byRate].map(([k, l]) => `<span><b>${k}</b> ${l.length > 3 ? t.many(l.length) : l.map((c) => esc(name.of(c.code))).join(', ')}</span>`).join('')
  const access = !b.access ? '' : `<section class="access"><h2>${t.title}</h2>${lands.length ? `<p>${t.intro}</p>${table(near)}${far.length ? `<p class="rates">${t.elsewhere}${rates}</p><details><summary>${t.more(far.length)}</summary>${table(far)}</details>` : ''}<p>${t.scope[sector]}</p><p>${t.note(new Intl.DateTimeFormat(b.lang === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(LAWS.read)))}</p>` : `<p>${t.none}</p>`}</section>`
  const groups = STATES.map((k) => [k, b.board.filter((x) => x.state === k)]).filter(([, l]) => l.length)
  return `<!DOCTYPE html>
<html lang="${b.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(b.name)}</title>
<meta name="claude:search" content="${esc(`${w.board}. ${w.plan}. ${b.name}`)}">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0f1a15);--ink:light-dark(#14231c,#eef4ef);--soft:light-dark(#4c5c53,#a9b9af);--line:light-dark(#d5ddd7,#2c3d34);--tile:light-dark(#f1f5f1,#18261f);--top:#12372a;--lime:#c9f26b;--stop:light-dark(#a3271a,#ff9d8f)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-bottom:120px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Avenir Next","Segoe UI",system-ui,sans-serif;overflow-x:clip}
header,section,footer{padding:clamp(28px,4vw,56px) max(5vw,20px)}
header>*,section>*,footer>*{max-width:1160px;margin-inline:auto}
header{background:var(--top);color:#fff}
.head{display:grid;gap:24px 48px;align-items:end}
.score{margin:0;font-size:16px;line-height:1.35;width:min-content;min-width:max-content}.score span{display:block;max-width:18ch}.score b{display:block;color:var(--lime);font-size:clamp(64px,9vw,104px);line-height:.95;letter-spacing:-.04em;font-weight:500}
h1{margin:0;font-size:clamp(26px,3vw,38px);line-height:1.25;font-weight:500;letter-spacing:-.015em;max-width:30ch;text-wrap:balance}
header p{margin:14px 0 0;color:#cfe0d6;max-width:70ch}
h2{margin-bottom:24px;margin-top:0;font-size:26px;line-height:1.2;font-weight:600}
h3{margin:0;font-size:16px;font-weight:600}
code{font:.88em ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
.board{display:grid;gap:32px 32px}
.tiles{display:grid;gap:12px;margin-top:12px;align-content:start}
.tile{padding:16px 0 18px;border-top:1px solid var(--line)}
.tile p{margin:4px 0 0;color:var(--soft);font-size:15px}
.tile .fig{display:block;margin:0 0 6px;font-size:32px;line-height:1.1;font-weight:400;letter-spacing:-.02em;color:var(--ink)}
.stops{background:var(--tile);border-radius:14px;padding:16px 20px 0;margin-top:-16px;align-self:start}.stops .fig,.stops>h3{color:var(--stop)}
.pairs{display:flex;flex-wrap:wrap;gap:10px 20px;margin-top:12px;font-size:14px}
.pair{display:inline-flex;align-items:center;gap:10px}
.chip{border-radius:8px;padding:6px 12px;font-size:15px;box-shadow:0 0 0 1px var(--line)}
.access p{color:var(--soft);max-width:75ch;margin-block:0 16px;margin-inline:max(0px,(100% - 1160px)/2)}.access table{width:100%;border-collapse:collapse;font-size:15px;margin-bottom:24px}
.access th,.access td{text-align:left;vertical-align:top;font-weight:400;padding:14px 24px 14px 0;border-top:1px solid var(--line);overflow-wrap:anywhere}.access tbody th{font-weight:600}.access thead th{border:0;color:var(--soft);padding-block:0 8px}
.access small{display:block;font-size:14px;font-weight:400;color:var(--soft)}.access td b{font-size:19px;font-weight:600}.access a{color:inherit;text-underline-offset:3px}
.access small+small{margin-top:6px}.access .rates{display:flex;flex-wrap:wrap;gap:6px 28px;max-width:none;color:var(--ink)}.rates b{font-weight:600;font-size:19px;margin-right:4px}
summary{cursor:pointer;font-weight:600;padding:12px 0;margin-bottom:12px}summary:focus-visible,a:focus-visible{outline:3px solid light-dark(#12372a,#c9f26b);outline-offset:3px}
@media(min-width:760px){.access table{table-layout:fixed}.access th:nth-child(1){width:17%}.access th:nth-child(2){width:15%}.access th:nth-child(4){width:20%}.access th:nth-child(5){width:25%}}
@media(max-width:759px){.access thead{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}.access table,.access tbody,.access tr,.access th,.access td{display:block}.access tr{border-top:1px solid var(--line);padding:16px 0}.access tbody th,.access td{border:0;padding:0 0 8px}.access tbody th{font-size:19px}.access td{display:grid;grid-template-columns:110px minmax(0,1fr);gap:12px}.access td::before{content:attr(data-label);color:var(--soft)}}
.plan{list-style:none;padding:0;margin-block:0}
.plan>li{border-top:1px solid var(--line);padding:22px 0;display:grid;gap:14px 40px}
.do{display:grid;grid-template-columns:28px minmax(0,1fr);gap:4px 14px;cursor:pointer;align-content:start}
.do input{width:24px;height:24px;margin:2px 0 0;accent-color:light-dark(#12372a,#c9f26b)}
.do b{font-size:19px;line-height:1.3;font-weight:600}
.do span{grid-column:2;color:var(--soft)}
input:focus-visible,button:focus-visible{outline:3px solid light-dark(#12372a,#c9f26b);outline-offset:3px}
dl{margin:0;display:grid;grid-template-columns:max-content minmax(0,1fr);gap:6px 16px;font-size:15px;align-content:start}
dt{color:var(--soft)}dd{margin:0}
.work{margin:0 0 0 42px;font-size:15px;font-weight:600}
.pick{position:sticky;bottom:0;background:var(--top);color:#fff;padding:14px max(5vw,20px)}
.pick>div{max-width:1160px;margin-inline:auto;display:flex;flex-wrap:wrap;gap:10px 24px;align-items:center;justify-content:space-between}
.pick p{margin:0}
.pick button{font:600 16px/1 inherit;font-family:inherit;min-height:44px;padding:0 20px;border:0;border-radius:10px;background:var(--lime);color:#14231c;cursor:pointer}
.pick button:focus-visible{outline-color:#fff}
.pick button:disabled{background:#3f5f51;color:#dce8e1;cursor:default}
.pick textarea{width:100%;font:15px/1.5 ui-monospace,Menlo,monospace;padding:10px;border-radius:8px;border:0}
footer ul{margin-block:0;padding-left:20px;color:var(--soft)}footer li{margin-bottom:6px;max-width:80ch}
@media(min-width:760px){.head{grid-template-columns:max-content minmax(0,1fr)}.head.plain{grid-template-columns:1fr}.board{grid-template-columns:repeat(${Math.min(groups.length, 4)},minmax(0,1fr))}.plan>li{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
@media print{.pick{display:none}}
</style>
</head>
<body>
<header><div class="head${b.score === undefined ? ' plain' : ''}">${b.score === undefined ? '' : `<p class="score"><b>${number(b.score)}</b><span>${b.covered < 100 ? w.on(number(b.covered)) : w.all}</span></p>`}<div><h1>${rich(b.verdict)}</h1><p>${rich(b.read)}</p></div></div></header>
<main>
<section><h2>${w.board}</h2><div class="board">${groups.map(([k, l]) => `<div class="${k}"><h3>${w[k]}</h3><div class="tiles">${l.map((x) => `<div class="tile">${x.figure ? `<span class="fig">${esc(x.figure)}</span>` : ''}<h3>${rich(x.title)}</h3><p>${rich(x.text)}</p>${pair(x.sample)}</div>`).join('')}</div></div>`).join('')}</div></section>
${access}
${b.plan?.length ? `<div><section><h2>${w.plan}</h2><ol class="plan">${b.plan.map((x, i) => `<li><div><label class="do"><input type="checkbox" id="do-${i + 1}" data-do="${esc(x.do)}"><b>${i + 1}. ${rich(x.do)}</b><span>${rich(x.why)}</span></label><p class="work">${w.work[x.work]}${x.points ? `, ${w.back(number(x.points))}` : ''}</p></div><div><dl><dt>${w.where}</dt><dd>${rich(x.where)}</dd><dt>${w.done}</dt><dd>${rich(x.done)}</dd>${x.decide ? `<dt>${w.decide}</dt><dd>${rich(x.decide)}</dd>` : ''}</dl>${pair(x.sample)}</div></li>`).join('')}</ol></section>
<div class="pick"><div><p id="ticked" role="status">${w.pick}</p><button id="copy" type="button" disabled>${w.copy}</button></div></div></div>` : ''}
</main>
${b.limits?.length ? `<footer><h2>${w.limits}</h2><ul>${b.limits.map((l) => `<li>${rich(l)}</li>`).join('')}</ul></footer>` : ''}
${b.plan?.length ? `<script>
{
  const boxes = [...document.querySelectorAll('[data-do]')], said = document.getElementById('ticked'), copy = document.getElementById('copy')
  const words = ${JSON.stringify({ none: w.none, some: w.some('*'), copy: w.copy, copied: w.copied, select: w.select, ask: `${w.ask} « ${b.name} »` }).replace(/</g, '\\u003c')}
  const chosen = () => boxes.map((x, i) => [i + 1, x]).filter(([, x]) => x.checked)
  const tell = () => { const l = chosen(); said.textContent = l.length ? words.some.replace('*', l.map(([n]) => n).join(', ')) : words.none; copy.disabled = !l.length; copy.textContent = words.copy; document.getElementById('text')?.remove() }
  boxes.forEach((x) => x.addEventListener('change', tell))
  copy.addEventListener('click', async () => {
    const text = [words.ask + ':', ...chosen().map(([n, x]) => n + '. ' + x.dataset.do)].join('\\n')
    try { await navigator.clipboard.writeText(text); copy.textContent = words.copied } catch {
      const t = document.getElementById('text') ?? Object.assign(document.createElement('textarea'), { id: 'text', readOnly: true, rows: 4 })
      t.value = text; t.setAttribute('aria-label', words.select); copy.parentNode.append(t); t.select(); said.textContent = words.select
    }
  })
  if (boxes.some((x) => x.checked)) tell()
}
</script>` : ''}
</body>
</html>
`
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), force = args.includes('--force'), [from, to] = args.filter((a) => a !== '--force')
  const stop = (m) => { console.error(m); process.exit(2) }
  if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0) }
  if (!from || !to || !/\.html?$/i.test(to)) stop(HELP)
  let b
  try { b = JSON.parse(readFileSync(from, 'utf8')) } catch (e) { stop(`Cannot read ${from}: ${e.message}`) }
  const wrong = problems(b)
  if (wrong.length) stop(`${from} cannot be used:\n${wrong.map((x) => `  · ${x}`).join('\n')}`)
  if (existsSync(to) && !force) stop(`${to} exists already. Choose another name, or add --force to replace it.`)
  writeFileSync(to, page(b))
  console.log(`Written: ${to}`)
}
