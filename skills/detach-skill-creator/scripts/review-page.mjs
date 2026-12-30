// Used by skill-tool.mjs report. Builds one HTML file where a person compares two sides without their names.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'

const WORDS = {
  en: { lead: 'Look at both results and choose before opening the figures. The letters keep the same meaning on the whole page.', asked: 'Request', side: 'Result', time: 'run', none: 'No file was produced.', cut: 'Shortened. The whole file is in the result folder.', big: 'Not shown here. Open it from the result folder.', which: 'Which one would you use?', equal: 'About equal', neither: 'Neither', why: 'Why? What should change?', checks: 'Automatic checks', figures: 'Figures', cols: ['Result', 'Runs', 'Checks passed', 'Seconds', 'Tokens'], save: 'Download my answers', saved: 'feedback.json downloaded. Give it to your agent.', left: 'requests without a choice', yes: 'Yes', no: 'No', drawn: 'Preview without its scripts', missing: 'Runs missing from this page:' },
  fr: { lead: 'Regardez les deux résultats et choisissez avant d’ouvrir les mesures. Les lettres gardent le même sens sur toute la page.', asked: 'Demande', side: 'Résultat', time: 'essai', none: 'Aucun fichier produit.', cut: 'Texte raccourci. Le fichier entier est dans le dossier du résultat.', big: 'Fichier non affiché ici. Ouvrez-le depuis le dossier du résultat.', which: 'Lequel utiliseriez-vous ?', equal: 'À peu près égaux', neither: 'Aucun', why: 'Pourquoi ? Que faut-il changer ?', checks: 'Contrôles automatiques', figures: 'Mesures', cols: ['Résultat', 'Essais', 'Contrôles réussis', 'Secondes', 'Tokens'], save: 'Télécharger mes réponses', saved: 'feedback.json est téléchargé. Donnez-le à votre agent.', left: 'demandes sans choix', yes: 'Oui', no: 'Non', drawn: 'Aperçu sans ses scripts', missing: 'Essais absents de cette page :' },
}
const MEDIA = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' }
const READ = /\.(md|txt|json|csv|ya?ml|css|m?js|ts|py|sh|html?)$/i
const LONG = 12_000, HEAVY = 8 * 1024 * 1024
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

function files(folder, at = folder) {
  if (!existsSync(at)) return []
  return readdirSync(at, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).flatMap((e) =>
    e.isDirectory() ? files(folder, join(at, e.name)) : e.isFile() ? [join(at, e.name)] : [])
}

function showFile(folder, file, w) {
  const name = esc(relative(folder, file)), kind = MEDIA[extname(file).toLowerCase()], size = statSync(file).size
  let body
  if (size > HEAVY || (!kind && !READ.test(file))) body = `<p class="quiet">${w.big}</p>`
  else if (kind) {
    const url = `data:${kind};base64,${readFileSync(file).toString('base64')}`
    body = kind.startsWith('image') ? `<img src="${url}" alt="${name}">` : `<${kind.slice(0, 5)} controls src="${url}"></${kind.slice(0, 5)}>`
  } else {
    const text = readFileSync(file, 'utf8')
    body = `<pre tabindex="0">${esc(text.slice(0, LONG))}</pre>${text.length > LONG ? `<p class="quiet">${w.cut}</p>` : ''}`
    if (/\.html?$/i.test(file)) body = `<p class="quiet">${w.drawn}</p><iframe sandbox title="${name}" srcdoc="${esc(text)}"></iframe><details><summary>Code</summary>${body}</details>`
  }
  return `<figure><figcaption>${name}</figcaption>${body}</figure>`
}

export function reviewPage({ plan, runs, sides, missing }, letters, { lang, show }) {
  const w = WORDS[lang], order = [...plan.sides].sort((a, b) => (letters[a] < letters[b] ? -1 : 1))
  const title = `${plan.skill} · ${plan.round}`
  const blocks = plan.requests.map((r) => {
    const cards = order.flatMap((s) => runs.filter((x) => x.request === r.name && x.side === s).map((x) => {
      const found = files(join(x.folder, 'result'))
      return `<article><h3>${w.side} ${esc(letters[s])}${plan.times > 1 ? ` · ${w.time} ${x.n}` : ''}</h3>${found.map((f) => showFile(join(x.folder, 'result'), f, w)).join('') || `<p class="quiet">${w.none}</p>`}${
        x.checks.length ? `<details><summary>${w.checks}</summary><ul>${x.checks.map((c) => `<li><b>${c.ok ? w.yes : w.no}.</b> ${esc(c.text)} <span class="quiet">${esc(c.proof)}</span></li>`).join('')}</ul></details>` : ''}</article>`
    })).join('')
    const picks = [...order.map((s) => [letters[s], `${w.side} ${letters[s]}`]), ['equal', w.equal], ['neither', w.neither]]
    return `<section data-request="${esc(r.name)}"><h2>${esc(r.name)}</h2><p class="quiet">${w.asked}</p><blockquote>${esc(r.request)}</blockquote><div class="pair">${cards}</div>
<fieldset><legend>${w.which}</legend>${picks.map(([v, t]) => `<label><input type="radio" name="${esc(r.name)}" value="${esc(v)}"> ${esc(t)}</label>`).join('')}</fieldset>
${[...r.ask, w.why].map((q, i) => `<label class="ask" for="${esc(r.name)}-${i}">${esc(q)}</label><textarea id="${esc(r.name)}-${i}" data-ask="${esc(q)}" rows="3"></textarea>`).join('')}</section>`
  }).join('\n')
  const rows = order.map((s) => `<tr><th scope="row">${esc(letters[s])}</th><td>${sides[s].runs}</td><td>${show(sides[s].passed, true)}</td><td>${show(sides[s].seconds)}</td><td>${show(sides[s].tokens)}</td></tr>`).join('')
  return `<!doctype html>
<html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title>
<style>
:root { color-scheme: light dark; --line: light-dark(#d5d5d2, #45454a); --soft: light-dark(#f4f4f1, #242427) }
body { font: 1rem/1.5 system-ui, sans-serif; max-width: 80rem; margin: auto; padding: 2rem 1.25rem 4rem; background: light-dark(#fff, #18181a) }
h1, h2, h3 { line-height: 1.2; text-wrap: balance } h2 { margin-top: 0 }
section { border-top: 1px solid var(--line); padding: 2rem 0 }
.pair { display: grid; gap: 2rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr)); margin: 1.5rem 0 }
article { min-width: 0 } figure { margin: 0 0 1.25rem } figcaption { font-weight: 600; margin-bottom: .5rem; overflow-wrap: anywhere }
blockquote { margin: 0; white-space: pre-wrap; max-width: 70ch }
img, video { max-width: 100%; height: auto } iframe { box-sizing: border-box; width: 100%; height: 32rem; border: 1px solid var(--line); background: #fff }
pre { background: var(--soft); padding: 1rem; max-height: 32rem; overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; margin: 0 }
fieldset { border: 0; padding: 0; margin: 0 0 1rem; display: flex; flex-wrap: wrap; gap: .25rem 1.5rem } legend { font-weight: 600; padding: 0 }
fieldset label { padding: .6rem 0; cursor: pointer } .ask { display: block; margin: 1rem 0 .25rem }
textarea { width: 100%; box-sizing: border-box; font: inherit; padding: .6rem } button { font: inherit; padding: .7rem 1.2rem; cursor: pointer }
summary { cursor: pointer; padding: .5rem 0 } .quiet { color: light-dark(#5d5d62, #a9a9b0) } .scroll { overflow-x: auto }
table { border-collapse: collapse } th, td { text-align: start; padding: .5rem 1.5rem .5rem 0; border-bottom: 1px solid var(--line); font-variant-numeric: tabular-nums }
:focus-visible { outline: 3px solid Highlight; outline-offset: 2px }
</style>
<main><h1>${esc(title)}</h1><p>${w.lead}</p>${missing.length ? `<p><b>${w.missing}</b> ${missing.length}</p>` : ''}
${blocks}
<p><button type="button" id="save">${w.save}</button></p><p id="state" role="status"></p>
<details><summary>${w.figures}</summary><div class="scroll"><table><thead><tr>${w.cols.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></details></main>
<script>
const place = ${JSON.stringify(`skill-review ${plan.skill} ${plan.round} ${plan.model} ${plan.agent}`).replace(/</g, '\\u003c')}
const read = () => [...document.querySelectorAll('section')].map((s) => ({
  request: s.dataset.request, choice: s.querySelector('input:checked')?.value ?? null,
  answers: [...s.querySelectorAll('textarea')].map((t) => ({ question: t.dataset.ask, answer: t.value })) }))
try { // drafts survive a reload when the browser allows it
  for (const old of JSON.parse(localStorage.getItem(place) ?? '[]')) for (const s of document.querySelectorAll('section')) if (s.dataset.request === old.request) {
    for (const i of s.querySelectorAll('input')) i.checked = i.value === old.choice
    s.querySelectorAll('textarea').forEach((t, i) => { t.value = old.answers[i]?.answer ?? '' })
  }
} catch {}
document.addEventListener('input', () => { try { localStorage.setItem(place, JSON.stringify(read())) } catch {} })
document.querySelector('#save').onclick = () => {
  const reviews = read(), open = reviews.filter((r) => !r.choice).length, a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ round: ${Number(plan.round)}, reviews }, null, 2)], { type: 'application/json' }))
  a.download = 'feedback.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  document.querySelector('#state').textContent = ${JSON.stringify(w.saved)} + (open ? ' ' + open + ' ' + ${JSON.stringify(w.left)} + '.' : '')
}
</script></html>
`
}
