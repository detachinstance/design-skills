// S’exécute dans la page. Renvoie { problemes, avis } : des faits mesurés, pas un jugement de goût.
export function examiner({ ignorer = '' } = {}) {
  const W = document.documentElement.clientWidth
  const trouve = []
  const ignore = (e) => ignorer && e.closest(ignorer)
  const nom = (e) => {
    const t = (e.innerText || e.getAttribute('aria-label') || e.getAttribute('alt') || '').trim().replace(/\s+/g, ' ')
    const cl = typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''
    return e.tagName.toLowerCase() + (e.id ? '#' + e.id : cl) + (t ? ` « ${t.length > 45 ? t.slice(0, 44) + '…' : t} »` : '')
  }
  const noter = (niveau, type, e, detail) => {
    if (!ignore(e)) trouve.push({ niveau, type, element: nom(e), detail })
  }
  const visible = (e) => {
    const r = e.getBoundingClientRect()
    return r.width > 2 && r.height > 2 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  }
  const style = (e) => getComputedStyle(e)
  const parents = function* (e) { for (; e && e !== document.documentElement; e = e.parentElement) yield e }
  const defile = (e, axe) => [...parents(e)].some((p) => p !== document.body && /auto|scroll/.test(style(p)['overflow' + axe]))
  const fixe = (e) => [...parents(e)].some((p) => /fixed|sticky/.test(style(p).position))
  const tous = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script,style,noscript,template,svg *') && visible(e))

  // Lignes de texte réellement dessinées, en coordonnées de document.
  const lignes = []
  const marche = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (marche.nextNode()) {
    const n = marche.currentNode, e = n.parentElement
    if (!n.data.trim() || !e || e.closest('script,style,noscript,template,svg,option') || !visible(e)) continue
    const plage = document.createRange()
    plage.selectNodeContents(n)
    for (const r of plage.getClientRects()) {
      if (r.width > 1 && r.height > 1) lignes.push({ e, g: r.left, d: r.right, h: r.top + scrollY, b: r.bottom + scrollY })
    }
  }

  // 1. La page glisse sur le côté : garder l’élément le plus haut qui dépasse.
  if (document.documentElement.scrollWidth > W + 1) {
    const depasse = (e) => e.getBoundingClientRect().right > W + 1 && !defile(e, 'X') && !coupeur(e.parentElement, 'X')
    const fautifs = tous.filter((e) => depasse(e) && !(e.parentElement !== document.body && depasse(e.parentElement)))
    const large = document.documentElement.scrollWidth - W
    if (fautifs.length) for (const e of fautifs) noter('probleme', 'déborde de la page', e, `${Math.round(e.getBoundingClientRect().right - W)} px à droite`)
    else {
      const t = lignes.filter((l) => l.d > W + 1 && !defile(l.e, 'X'))
      if (t.length) for (const l of t) noter('probleme', 'déborde de la page', l.e, `texte trop long de ${Math.round(l.d - W)} px`)
      else noter('probleme', 'déborde de la page', document.body, `${large} px, élément non trouvé`)
    }
  }

  // 2. Texte coupé par une boîte qui cache ce qui dépasse.
  function coupeur(e, axe) {
    for (const p of parents(e)) {
      const v = style(p)['overflow' + axe]
      if (/auto|scroll/.test(v)) return null
      if (/hidden|clip/.test(v) && p !== document.body) return p
    }
    return null
  }
  for (const l of lignes) {
    const marge = parseFloat(style(l.e).fontSize) * 0.25 // la boîte de police dépasse souvent la ligne sans rien couper
    for (const axe of ['X', 'Y']) {
      const c = coupeur(l.e, axe)
      if (!c) continue
      const r = c.getBoundingClientRect(), s = style(c)
      if (r.width <= 2 || r.height <= 2) continue // texte réservé à la lecture d’écran
      const [debut, fin, a, z] = axe === 'X' ? [r.left, r.right, l.g, l.d] : [r.top + scrollY, r.bottom + scrollY, l.h, l.b]
      const tol = axe === 'X' ? 2 : marge
      const abrege = s.textOverflow === 'ellipsis' || (s.webkitLineClamp && s.webkitLineClamp !== 'none')
      if (abrege && (z > fin + tol)) { noter('avis', 'texte abrégé', l.e, 'le texte complet doit rester accessible'); continue }
      // Entièrement caché : normal sur le côté (carrousel) ou dans un panneau déplacé, suspect sous le bord d’une boîte.
      const deplace = [...parents(l.e)].some((p) => c !== p && c.contains(p) && (style(p).transform !== 'none' || style(p).translate !== 'none'))
      if (z <= debut || (a >= fin && (axe === 'X' || deplace))) continue
      if (z > fin + tol || a < debut - tol) noter('probleme', 'texte coupé', l.e, `${Math.round(Math.max(z - fin, debut - a))} px cachés par ${nom(c).split(' «')[0]}`)
    }
    if ((l.d > W + 2 || l.g < -2) && l.d > 0 && l.g < W && !defile(l.e, 'X') && !coupeur(l.e, 'X')) noter('probleme', 'texte hors de l’écran', l.e, `de ${Math.round(l.g)} à ${Math.round(l.d)} px, écran de ${W} px`)
  }

  // 3. Textes l’un sur l’autre.
  const opaque = (e) => { const c = style(e).backgroundColor.match(/[\d.]+/g) || []; return c.length === 3 || +c[3] === 1 }
  const tri = lignes.slice(0, 3000).map((l) => ({ ...l, h: l.h + (l.b - l.h) * 0.22, b: l.b - (l.b - l.h) * 0.22 })).sort((a, b) => a.h - b.h)
  for (let i = 0; i < tri.length; i++) {
    for (let j = i + 1; j < tri.length && tri[j].h < tri[i].b; j++) {
      const a = tri[i], b = tri[j]
      if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue
      const x = Math.min(a.d, b.d) - Math.max(a.g, b.g), y = Math.min(a.b, b.b) - Math.max(a.h, b.h)
      const aire = (l) => (l.d - l.g) * (l.b - l.h)
      if (x < 3 || y < 3 || x * y < Math.min(aire(a), aire(b)) * 0.15 || fixe(a.e) || fixe(b.e)) continue
      const px = Math.max(a.g, b.g) + x / 2, py = Math.max(a.h, b.h) + y / 2
      scrollTo({ top: py - innerHeight / 2, behavior: 'instant' })
      const pile = document.elementsFromPoint(px, py - scrollY)
      const ia = pile.indexOf(a.e), ib = pile.indexOf(b.e)
      if (ia < 0 || ib < 0) continue
      if (pile.slice(0, Math.max(ia, ib)).some(opaque)) continue // le texte du dessous est masqué
      noter('probleme', 'textes superposés', a.e, `avec ${nom(b.e)}`)
    }
  }

  // 4. Contrôles : atteignables, nommés, assez grands.
  const fenetre = document.querySelector(':modal')
  const controles = tous.filter((e) => e.matches('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=menuitem]') && !e.closest('[inert]') && (!fenetre || fenetre.contains(e)))
  for (const e of controles) {
    const etiquette = e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title || (e.tagName !== 'SELECT' && e.innerText?.trim()) || [...(e.labels || [])].some((l) => l.innerText.trim()) || e.querySelector('img[alt]:not([alt=""]),svg title,[aria-label]') || (/^(submit|reset|button|image)$/.test(e.type) && (e.value || e.alt)) || /^(submit|reset)$/.test(e.type) && e.tagName === 'INPUT'
    if (!etiquette) noter('probleme', 'contrôle sans nom', e, e.placeholder ? 'un placeholder ne remplace pas une étiquette' : 'ajouter un texte ou aria-label')
    const enLigne = style(e).display === 'inline'
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
    const r = [...e.getClientRects()].find((q) => q.width > 2 && q.height > 2)
    if (!r) continue
    const boite = e.getBoundingClientRect()
    if (!enLigne && !(e.labels?.length && /checkbox|radio/.test(e.type)) && (boite.width < 24 || boite.height < 24)) noter('avis', 'petite cible', e, `${Math.round(boite.width)} × ${Math.round(boite.height)} px, viser 44 au doigt et jamais moins de 24`)
    if (e.disabled || style(e).pointerEvents === 'none') continue
    const dessus = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    if (!dessus || e.contains(dessus) || dessus.contains(e) || dessus.closest('label')?.control === e) continue
    noter('probleme', 'contrôle recouvert', e, `par ${nom(dessus)}`)
  }

  // Un enfant de grille ou de flex qui sort de son parent, même sans sortir de la page.
  for (const e of tous) {
    const p = e.parentElement, s = style(e)
    if (!/grid|flex/.test(style(p).display) || !/static|relative/.test(s.position) || s.transform !== 'none' || parseFloat(s.marginRight) < 0 || parseFloat(s.marginLeft) < 0 || style(p).overflowX !== 'visible') continue
    const trop = e.getBoundingClientRect().right - p.getBoundingClientRect().right
    if (trop > 4) noter('avis', 'sort de sa boîte', e, `${Math.round(trop)} px à droite de ${nom(p).split(' «')[0]}`)
  }

  // Marque posée par --grand-texte : ce texte ne suit pas le réglage du navigateur.
  for (const e of document.querySelectorAll('[data-detach-fige]')) noter('avis', 'taille de texte figée', e, 'écrire en rem pour suivre le réglage du navigateur')

  // 5. Images absentes.
  for (const i of tous.filter((e) => e.tagName === 'IMG')) if (i.complete && !i.naturalWidth && i.getAttribute('src')) noter('probleme', 'image absente', i, i.getAttribute('src').slice(0, 80))

  // 6. Espaces françaises : une espace ordinaire laisse le signe passer seul à la ligne.
  for (const e of new Set(lignes.map((l) => l.e))) {
    if (!(e.closest('[lang]')?.lang || '').toLowerCase().startsWith('fr') || e.closest('code,pre,kbd,samp,textarea')) continue
    const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join('')
    const m = t.match(/\S{0,12}(?: [:;!?»€%](?=\s|$|[.,)])|« )\S{0,8}/)
    if (m) noter('avis', 'espace insécable manquante', e, `« ${m[0].trim()} »`)
  }

  scrollTo({ top: 0, behavior: 'instant' })
  const vus = new Set()
  const uniques = trouve.filter((x) => { const k = x.type + x.element; return !vus.has(k) && vus.add(k) })
  return { problemes: uniques.filter((x) => x.niveau === 'probleme'), avis: uniques.filter((x) => x.niveau === 'avis') }
}
