// Vérifie le contrôle sur des pages dont on connaît les défauts. Usage : node essai.mjs [--playwright <dossier>]
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const dossier = mkdtempSync(join(tmpdir(), 'detach-essai-'))
const page = (corps) => `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}body{margin:0;padding:16px;font:1rem/1.5 sans-serif}button,.b{min-height:44px;min-width:44px}</style><body>${corps}</body></html>`
// [nom, page, défauts attendus, avis attendus, options]
const cas = [
  ['bloc trop large', '<div style="width:600px;height:20px;background:red"></div>', ['déborde de la page']],
  ['mot trop long', '<p>reference_vraiment_tres_longue_qui_ne_se_coupe_jamais_nulle_part_sur_la_ligne</p>', ['déborde de la page', 'texte hors de l’écran']],
  ['texte coupé en hauteur', '<div style="height:30px;overflow:hidden;width:200px">Une phrase assez longue pour tenir sur plusieurs lignes dans cette boîte</div>', ['texte coupé']],
  ['lignes entièrement cachées', '<div style="height:24px;overflow:hidden;width:200px"><p style="margin:0">Titre</p><p style="margin:8px 0">Suite que personne ne verra</p></div>', ['texte coupé']],
  ['texte coupé en largeur', '<div style="width:90px;overflow:hidden;white-space:nowrap">Rejoindre la liste</div>', ['texte coupé']],
  ['bouton recouvert', '<div style="position:relative"><button>Payer</button><div style="position:absolute;inset:0;background:#fff8"></div></div>', ['contrôle recouvert']],
  ['textes superposés', '<div style="position:relative"><p>Premier texte ici</p><p style="position:absolute;top:0;margin:0">Second texte là</p></div>', ['textes superposés']],
  ['bouton sans nom', '<button><svg width="20" height="20"></svg></button>', ['contrôle sans nom']],
  ['champ avec placeholder seul', '<input class="b" placeholder="E-mail">', ['contrôle sans nom']],
  ['liste sans étiquette', '<select class="b"><option>Mars</option></select>', ['contrôle sans nom']],
  ['liste avec étiquette', '<label>Date <select class="b"><option>Mars</option></select></label>', []],
  ['carte hors de sa grille', '<div style="width:200px;display:grid"><div style="width:260px">Carte</div></div>', [], ['sort de sa boîte']],
  ['texte en px, grand texte', '<div style="height:28px;overflow:hidden;font-size:16px">Places</div>', ['texte coupé'], ['taille de texte figée'], ['--grand-texte']],
  ['donnée tardive', '<div id="x" style="width:60px;overflow:hidden;white-space:nowrap">…</div><script>setTimeout(()=>{x.textContent="Douze places"},900)</script>', ['texte coupé'], [], ['--pause', '1000']],
  ['image absente', '<img src="absente.png" width="50" height="50" alt="Photo">', ['image absente']],
  ['erreur de script', '<p>Bonjour</p><script>inconnu()</script>', ['erreur JavaScript']],
  ['texte abrégé', '<div style="width:90px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">Rejoindre la liste</div>', [], ['texte abrégé']],
  ['petite cible', '<button style="min-width:0;min-height:0;width:16px;height:16px;padding:0">x</button>', [], ['petite cible']],
  ['espace ordinaire', '<p>Prêt ?</p>', [], ['espace insécable manquante']],
  ['bouton juste assez large', '<button style="width:110px;white-space:nowrap;overflow:hidden">Rejoindre</button>', []],
  ['le même, textes longs', '<button style="width:110px;white-space:nowrap;overflow:hidden">Rejoindre</button>', ['texte coupé'], [], ['--textes-longs']],
  ['hauteur fixe, grand texte', '<div style="height:28px;overflow:hidden;font-size:1rem">Places</div>', ['texte coupé'], [], ['--grand-texte']],
  // Pages saines qui ressemblent à des défauts
  ['tableau qui défile', '<div style="overflow-x:auto"><table style="width:900px"><tr><td>Un</td><td>Deux</td></tr></table></div>', []],
  ['texte pour lecteur d’écran', '<button><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Fermer la fenêtre</span>×</button>', []],
  ['titre serré', '<h1 style="font-size:48px;line-height:1;overflow:hidden;margin:0">Été</h1>', []],
  ['fenêtre ouverte', '<button>Derrière</button><dialog id="d"><button>Fermer</button></dialog><script>d.showModal()</script>', []],
  ['volet replié', '<div style="height:0;overflow:hidden"><p>Réponse repliée</p></div>', []],
  ['panneaux empilés', '<div style="height:40px;overflow:hidden"><div style="height:40px">Un</div><div style="height:40px;transform:translateY(0px)">Deux</div></div>', []],
  ['barre fixe', '<div style="position:fixed;top:0;left:0;right:0;height:50px;background:#fff">Menu</div><div style="height:1500px;padding-top:60px"><p>Texte</p><button>Aller</button></div>', []],
  ['case avec étiquette', '<label><input type="checkbox"> J’accepte</label>', []],
  ['espaces justes', '<p>Prêt\u202f? «\u00a0Oui\u00a0» 45\u00a0€</p>', []],
]
let rates = 0
const lancer = (args) => new Promise((fini) => {
  const p = spawn(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'controler.mjs'), ...args, ...process.argv.slice(2)])
  const r = { stdout: '', stderr: '' }
  p.stdout.on('data', (d) => { r.stdout += d }); p.stderr.on('data', (d) => { r.stderr += d })
  p.on('close', (status) => fini({ ...r, status }))
})
const bilan = (ok, nom, detail = '') => { if (!ok) rates++; console.log(`${ok ? 'OK  ' : 'RATÉ'} ${nom}${ok ? '' : ' : ' + detail}`) }
try {
  const essayer = async ([i, [nom, corps, veut, avis = [], opt = []]]) => {
    const f = join(dossier, `${i}.html`); writeFileSync(f, page(corps))
    const r = await lancer([f, '--json', '--tailles', '360x640', ...opt])
    let eu = null
    try { eu = JSON.parse(r.stdout).resultats } catch { return bilan(false, nom, r.stderr.trim()) }
    const types = (c) => [...new Set(eu.flatMap((x) => x[c].map((p) => p.type)))].sort().join(' + ')
    const ok = types('problemes') === [...veut].sort().join(' + ') && types('avis') === [...avis].sort().join(' + ') && r.status === (veut.length ? 1 : 0)
    bilan(ok, nom, `[${types('problemes')}] avis [${types('avis')}] code ${r.status}`)
  }
  const file = [...cas.entries()]
  await Promise.all([1, 2, 3, 4].map(async () => { while (file.length) await essayer(file.shift()) })) // quatre navigateurs à la fois
  const rouge = join(dossier, '0.html'), envoi = join(dossier, 'envoi.html')
  writeFileSync(envoi, page('<p>Bonjour</p><script>fetch("http://127.0.0.1:9/inscription", { method: "POST" }).catch(() => {})</script>'))
  const [absente, taille, ignore, poste] = await Promise.all([lancer(['nulle-part.html']), lancer([rouge, '--tailles', 'grand']), lancer([rouge, '--tailles', '360x640', '--ignorer', 'body > div']), lancer([envoi, '--tailles', '360x640'])])
  bilan(absente.status === 2, 'page introuvable, code 2')
  bilan(taille.status === 2, 'taille illisible, code 2')
  bilan(ignore.status === 0, 'élément ignoré', ignore.stdout)
  bilan(/Envois bloqués.*POST http:\/\/127/.test(poste.stdout), 'envoi bloqué et signalé', poste.stdout)
} finally { rmSync(dossier, { recursive: true, force: true }) }
console.log(rates ? `\n${rates} essai(s) raté(s)` : '\nTout est bon')
process.exitCode = rates ? 1 : 0
