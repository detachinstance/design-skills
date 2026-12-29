#!/usr/bin/env node
// Ouvre une page à plusieurs tailles et cherche ce qui casse. Codes de sortie : 0 rien, 1 problème, 2 contrôle impossible.
import { createRequire } from 'node:module'
import { existsSync, mkdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { examiner } from './examiner.mjs'

const AIDE = `Usage : node controler.mjs <adresse ou fichier.html> [options]
  --tailles 360x740,768x1024,1440x900   écrans à essayer
  --textes-longs      recommence avec des textes allongés de 40 %
  --grand-texte       recommence avec le texte à 200 %
  --attendre <css>    attend cet élément avant de contrôler
  --pause <ms>        attend encore, pour des données qui arrivent tard
  --ignorer <css>     laisse de côté ces éléments
  --captures <dossier>  enregistre une image de chaque écran
  --autoriser-envois  laisse passer les requêtes autres que GET
  --playwright <dossier>  où trouver Playwright
  --json              résultat pour un programme`
const arret = (m) => { console.error(m); process.exit(2) }

let o, adresse
try {
  const lu = parseArgs({ allowPositionals: true, options: {
    tailles: { type: 'string', default: '360x740,768x1024,1440x900' }, 'textes-longs': { type: 'boolean' }, 'grand-texte': { type: 'boolean' },
    attendre: { type: 'string' }, pause: { type: 'string', default: '0' }, ignorer: { type: 'string' }, captures: { type: 'string' }, 'autoriser-envois': { type: 'boolean' },
    playwright: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  o = lu.values; adresse = lu.positionals[0]
} catch (e) { arret(e.message + '\n\n' + AIDE) }
if (o.help) { console.log(AIDE); process.exit(0) }
if (!adresse) arret(AIDE)
const url = /^(https?|file):/.test(adresse) ? adresse : existsSync(adresse) ? pathToFileURL(resolve(adresse)).href : arret(`Page introuvable : ${adresse}`)
if (!/^\d{1,5}$/.test(o.pause)) arret(`Pause illisible : ${o.pause}. Écrire un nombre de millisecondes.`)
const tailles = o.tailles.split(',').map((t) => {
  const m = t.trim().match(/^(\d{2,5})x(\d{2,5})$/) || arret(`Taille illisible : ${t}. Écrire par exemple 390x844.`)
  return { width: +m[1], height: +m[2] }
})

function charger() {
  if (o.playwright) { try { return createRequire(import.meta.url)(resolve(o.playwright)) } catch { arret(`Playwright introuvable dans ${o.playwright}`) } }
  for (const base of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) {
    try { return createRequire(base)(n) } catch { /* essayer le suivant */ }
  }
  arret('Playwright est absent. L’installer dans le projet, ou donner son dossier avec --playwright.')
}
const pw = charger()
const { chromium } = pw.default ?? pw

function allonger() {
  for (const e of document.querySelectorAll('h1,h2,h3,h4,p,li,a,button,label,td,th,span,summary')) {
    if (e.children.length || !e.textContent.trim() || !e.checkVisibility()) continue
    const t = e.textContent.trim(), mots = t.split(/[ \n]+/)
    let plus = ''
    for (let i = 0; plus.length < t.length * 0.4; i++) plus += ' ' + mots[i % mots.length]
    e.textContent = t + plus
  }
}

function agrandir() {
  const textes = [...document.body.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || e.matches('input,select,textarea'))
  const taille = (e) => parseFloat(getComputedStyle(e).fontSize)
  const avant = textes.map(taille)
  document.documentElement.style.fontSize = taille(document.documentElement) * 2 + 'px'
  const figes = textes.filter((e, i) => taille(e) < avant[i] * 1.5)
  const cible = figes.map((e) => avant[textes.indexOf(e)] * 2)
  figes.forEach((e, i) => { e.style.setProperty('font-size', cible[i] + 'px', 'important'); if (!e.parentElement.closest('[data-detach-fige]')) e.dataset.detachFige = '' })
}

const passes = [['', null]]
if (o['textes-longs']) passes.push(['textes longs', allonger])
if (o['grand-texte']) passes.push(['texte à 200 %', agrandir])

let nav
const resultats = []
try {
  nav = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }))
  if (o.captures) mkdirSync(o.captures, { recursive: true })
  for (const viewport of tailles) for (const [passe, preparer] of passes) {
    const ctx = await nav.newContext({ viewport, reducedMotion: 'reduce', locale: 'fr-FR', serviceWorkers: 'block' })
    const bloquees = new Set()
    if (!o['autoriser-envois']) await ctx.route('**/*', (r) => {
      if (/^(GET|HEAD|OPTIONS)$/.test(r.request().method())) return r.fallback()
      bloquees.add(r.request().method() + ' ' + r.request().url().split('?')[0])
      return r.abort()
    })
    const page = await ctx.newPage()
    const erreurs = []
    page.on('pageerror', (e) => erreurs.push(e.message.split('\n')[0]))
    const rep = await page.goto(url, { waitUntil: 'load', timeout: 20000 })
    if (rep && rep.status() >= 400) throw new Error(`La page répond ${rep.status()}.`)
    if (o.attendre) await page.waitForSelector(o.attendre, { timeout: 10000 })
    await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {})
    await page.waitForTimeout(+o.pause)
    await page.evaluate(async () => { // descendre une fois pour charger les images différées
      for (let y = 0, n = 0; y < document.documentElement.scrollHeight && n < 60; y += innerHeight, n++) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)) }
      scrollTo({ top: 0, behavior: 'instant' }); await document.fonts.ready
    })
    if (preparer) { await page.evaluate(preparer); await page.waitForTimeout(100) }
    const ecran = `${viewport.width}x${viewport.height}`
    if (o.captures) await page.screenshot({ path: join(o.captures, `${ecran}${passe ? '-' + (passe === 'textes longs' ? 'textes-longs' : 'grand-texte') : ''}.png`), fullPage: true })
    const r = await page.evaluate(examiner, { ignorer: o.ignorer })
    for (const m of new Set(erreurs)) r.problemes.push({ type: 'erreur JavaScript', element: 'page', detail: m })
    resultats.push({ ecran, passe, ...r, bloquees: [...bloquees] })
    await ctx.close()
  }
} catch (e) {
  await nav?.close()
  arret(`Contrôle impossible : ${e.message.split('\n')[0]}`)
}
await nav.close()

const total = resultats.reduce((n, r) => n + r.problemes.length, 0)
if (o.json) console.log(JSON.stringify({ url, resultats }, null, 2))
else {
  for (const r of resultats) {
    console.log(`\n${r.ecran}${r.passe ? ', ' + r.passe : ''} : ${r.problemes.length} problème${r.problemes.length > 1 ? 's' : ''}, ${r.avis.length} avis`)
    for (const x of r.problemes.slice(0, 15)) console.log(`  ✗ ${x.type} : ${x.element}${x.detail ? ' (' + x.detail + ')' : ''}`)
    if (r.problemes.length > 15) console.log(`  … et ${r.problemes.length - 15} de plus, voir --json`)
    if (r.bloquees.length) console.log(`  Envois bloqués, la page peut être incomplète : ${r.bloquees.join(', ')}`)
  }
  const avis = new Map() // un avis revient à chaque taille : le dire une fois
  for (const x of resultats.flatMap((r) => r.avis)) avis.set(x.type, (avis.get(x.type) ?? new Map()).set(x.element, x.detail))
  for (const [type, ou] of avis) {
    console.log(`\nAvis, ${type} : ${ou.size} endroit${ou.size > 1 ? 's' : ''}`)
    for (const [e, d] of [...ou].slice(0, 3)) console.log(`  · ${e} (${d})`)
    if (ou.size > 3) console.log(`  … et ${ou.size - 3} de plus, voir --json`)
  }
  console.log(total ? '\nRegarder chaque problème à l’écran avant de corriger.' : '\nRien de cassé parmi les points contrôlés. Regarder quand même l’écran.')
}
process.exitCode = total ? 1 : 0
