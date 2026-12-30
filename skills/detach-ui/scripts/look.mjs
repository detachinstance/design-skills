// Runs inside the page. Returns { faults, habits }: a fact somebody will trip on, and a pattern worth a second look.
export function look({ ignore = '' } = {}) {
  const W = innerWidth, H = innerHeight, phone = W <= 500
  const out = { faults: new Map(), habits: new Map() }
  const css = (e) => getComputedStyle(e)
  const px = (v) => parseFloat(v) || 0
  const words = (e) => (e.innerText ?? e.textContent ?? '').trim().replace(/\s+/g, ' ')
  const name = (e) => {
    const t = words(e) || e.getAttribute('aria-label') || ''
    return e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '') + (t ? ` "${t.slice(0, 40)}"` : '')
  }
  const say = (kind, type, e, detail) => {
    if (ignore && e.closest(ignore)) return
    const all = out[kind].get(type) ?? out[kind].set(type, []).get(type)
    if (!all.some((x) => x.element === name(e))) all.push({ element: name(e), detail })
  }
  const up = function* (e) { for (; e; e = e.parentElement) yield e }
  const box = (e) => e.getBoundingClientRect()
  const shown = (e) => { const r = box(e); return r.width > 2 && r.height > 2 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) }
  const onFirst = (e) => { const r = box(e); return r.top + scrollY < H && r.bottom + scrollY > 0 && r.left < W && r.right > 0 }
  const every = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script,style,noscript,template') && !e.parentElement?.closest('svg'))
  const all = every.filter(shown)
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())
  const texts = all.filter((e) => own(e) && e.tagName !== 'OPTION')

  // Any CSS colour as [r, g, b, a], read back from a canvas.
  const dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), known = new Map()
  const rgba = (c) => {
    if (!known.has(c)) { dot.clearRect(0, 0, 1, 1); dot.fillStyle = c; dot.fillRect(0, 0, 1, 1); const d = dot.getImageData(0, 0, 1, 1).data; known.set(c, [d[0], d[1], d[2], d[3] / 255]) }
    return known.get(c)
  }
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1)
  const light = (c) => [0.2126, 0.7152, 0.0722].reduce((s, k, i) => { const v = c[i] / 255; return s + k * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) }, 0)
  const lively = (c) => c[3] > 0.05 && Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) > 40
  const behind = (e) => { // null when a picture or a gradient is behind: only eyes can judge
    const layers = []
    for (const p of up(e)) {
      const s = css(p), c = rgba(s.backgroundColor)
      if (s.backgroundImage !== 'none') return null
      if (c[3]) layers.push(c)
      if (c[3] === 1) break
      if (/absolute|fixed/.test(s.position)) return null
    }
    return layers.reduceRight((b, c) => over(c, b), [255, 255, 255, 1])
  }

  // ---- Faults
  const extra = document.documentElement.scrollWidth - document.documentElement.clientWidth
  if (extra > 1) {
    const free = (e) => ![...up(e.parentElement)].some((p) => p !== document.body && p !== document.documentElement && css(p).overflowX !== 'visible')
    const wide = all.filter((e) => box(e).right > W + 1 && free(e)).sort((a, b) => box(b).right - box(a).right)
    say('faults', 'page slides sideways', wide[0] ?? document.body, `${extra} px too wide`)
  }
  for (const e of texts) {
    for (const p of up(e)) {
      if (p === document.body || p === document.documentElement) break
      const s = css(p), r = box(p)
      if (/auto|scroll/.test(s.overflowX + s.overflowY)) break
      if (!/hidden|clip/.test(s.overflowX + s.overflowY)) continue
      if (r.width < 3 || r.height < 3) break
      const range = document.createRange(); range.selectNodeContents(e)
      const t = range.getBoundingClientRect(), slack = px(css(e).fontSize) * 0.25
      const right = t.right - r.right, down = t.bottom - r.bottom
      const past = Math.max(/hidden|clip/.test(s.overflowX) && t.left < r.right ? right - 2 : 0, /hidden|clip/.test(s.overflowY) && t.top < r.bottom ? down - slack : 0)
      if (past > 0) say(s.textOverflow === 'ellipsis' || px(s.webkitLineClamp) ? 'habits' : 'faults', s.textOverflow === 'ellipsis' || px(s.webkitLineClamp) ? 'shortened text' : 'cut text', e, `${Math.round(past)} px hidden`)
      break
    }
  }
  for (const i of all.filter((e) => e.tagName === 'IMG')) if (i.complete && !i.naturalWidth && i.currentSrc) say('faults', 'missing image', i, i.currentSrc.slice(-60))
  let unjudged = 0
  for (const e of [...texts, ...all.filter((x) => x.matches('input,textarea') && x.placeholder && !x.value)]) {
    const s = css(e), size = px(s.fontSize)
    if (size < 11 && !e.closest('sup,sub')) say('faults', 'tiny text', e, `${size} px`)
    if (e.closest('[disabled],[aria-disabled=true]')) continue
    const back = behind(e)
    if (!back) { unjudged++; continue }
    const c = rgba(e.matches('input,textarea') ? getComputedStyle(e, '::placeholder').color : s.color)
    const seen = [...up(e)].reduce((o, p) => o * css(p).opacity, 1)
    const [a, b] = [light(over([c[0], c[1], c[2], c[3] * seen], back)), light(back)].sort((x, y) => y - x)
    const ratio = (a + 0.05) / (b + 0.05), need = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5
    if (ratio < need) say('faults', 'weak contrast', e, `${ratio.toFixed(2)} to 1, needs ${need}`)
  }
  for (const e of every.filter((x) => own(x) || x.tagName === 'IMG')) {
    if (e.closest('[aria-hidden=true],[inert]') || !onFirst(e) || !e.checkVisibility({ visibilityProperty: true })) continue
    if ([...up(e)].some((p) => +css(p).opacity < 0.05)) say('faults', 'still invisible', e, 'on the first screen, its entrance never finished')
  }
  // Several points of each text: is something on top of it, or does a picture stop in the middle of it?
  const picture = (n) => n.matches('img,video,canvas,svg *')
  for (const e of texts) {
    if (e.closest('svg,[aria-hidden=true]')) continue
    const range = document.createRange(); range.selectNodeContents(e)
    let points = 0, under = 0, over = 0, top
    for (const r of [...range.getClientRects()].slice(0, 12)) for (const k of [0.05, 0.28, 0.5, 0.72, 0.95]) {
      const x = r.left + r.width * k, y = r.top + r.height / 2, stack = document.elementsFromPoint(x, y), at = stack.findIndex((n) => e.contains(n))
      if (at < 0 || r.width < 3) continue
      const above = stack.slice(0, at).find((n) => !n.contains(e) && !/fixed|sticky/.test([...up(n)].map((p) => css(p).position).join()) && (n.matches('img,video,canvas') || (n.matches('svg *') ? css(n).fill !== 'none' || css(n).stroke !== 'none' : rgba(css(n).backgroundColor)[3] > 0.5)))
      points++
      if (above) { under++; top = above } else {
        const below = stack.slice(at), solid = below.findIndex((n) => rgba(css(n).backgroundColor)[3] > 0.9), n = below.findIndex((n) => picture(n) && !n.contains(e))
        if (n >= 0 && (solid < 0 || n < solid) && box(below[n].closest('svg') ?? below[n]).height > r.height * 2) over++ // not a small mark beside the words
      }
    }
    if (under > 1 || (under && points < 6)) say('faults', 'covered text', e, `by ${name(top)}`)
    else if (over && over < points && points > 2) say('habits', 'picture ends under a text', e, `${over} of ${points} points: look whether it can still be read`)
  }
  if (phone) for (const e of all.filter((x) => x.matches('input:not([type=checkbox],[type=radio],[type=range]),select,textarea'))) if (px(css(e).fontSize) < 16) say('faults', 'field that zooms', e, `${css(e).fontSize}, iOS enlarges the page under 16 px`)
  for (const d of all.filter((e) => e.matches('dialog[open],[role=dialog],[role=alertdialog]'))) for (const b of [...d.querySelectorAll('button,[type=submit]')].filter(shown)) {
    const r = box(b)
    if (r.bottom > H + 1 || r.top < -1 || r.right > W + 1 || r.left < -1) say('faults', 'dialog button off screen', b, `${Math.round(r.top)} px from the top of a ${H} px screen`)
  }
  const native = 'a[href],button,input,select,textarea,summary,label,option,[tabindex],[contenteditable=true]'
  for (const e of all) if ((e.hasAttribute('onclick') || css(e).cursor === 'pointer') && !e.closest(native) && !e.querySelector(native) && css(e.parentElement).cursor !== 'pointer') say('faults', 'click without keyboard', e, 'use a button or a link')

  // ---- Habits
  for (const e of texts) {
    const s = css(e), lines = px(s.lineHeight) / px(s.fontSize)
    if (words(e).length > 60 && lines && lines < 1.3 && e.matches('p,li,dd,blockquote')) say('habits', 'tight lines', e, lines.toFixed(2))
  }
  // How many of these fall on one same screen? Returns the fullest one.
  const together = (list) => list.map((e) => list.filter((o) => { const d = box(o).top - box(e).top; return d >= 0 && d < H })).reduce((a, b) => b.length > a.length ? b : a, [])
  const framed = all.filter((e) => {
    const s = css(e), r = box(e)
    if (r.width < 120 || r.height < 60 || r.width > W * 0.96 || e.matches('input,textarea,select,button,img,video,svg,iframe,table,td,th')) return false
    return ['Top', 'Right', 'Bottom', 'Left'].every((k) => px(s[`border${k}Width`]) && rgba(s[`border${k}Color`])[3] > 0.04) || s.boxShadow !== 'none'
  })
  const crowd = together(framed)
  if (crowd.length >= 3) say('habits', 'frames everywhere', crowd[0], `${crowd.length} framed or shadowed blocks on one screen`)
  for (const e of framed) if (framed.some((p) => p !== e && p.contains(e))) { say('habits', 'frame inside a frame', e, 'space or a soft surface may be enough'); break }
  const cards = together(all.filter((e) => {
    const r = box(e), c = rgba(css(e).backgroundColor), b = e.parentElement && behind(e.parentElement)
    return r.width > 120 && r.height > 70 && r.width < W * 0.7 && c[3] === 1 && light(c) > 0.85 && b && Math.abs(light(b) - light(c)) > 0.02 && !e.matches('button,input,textarea,select,a')
  }))
  if (cards.length >= 4) say('habits', 'wall of cards', cards[0], `${cards.length} pale cards on one screen`)
  const pills = together(texts.filter((e) => { const s = css(e), r = box(e); return words(e).length < 24 && r.height < 34 && r.width < 180 && px(s.borderTopLeftRadius) >= r.height / 3 && lively(rgba(s.backgroundColor)) && !e.closest('button,a,input') }))
  if (pills.length >= 4) say('habits', 'coloured pills repeated', pills[0], `${pills.length} on one screen, plain text for the ordinary state`)
  const discs = together(all.filter((e) => { const s = css(e), r = box(e); return r.width >= 24 && r.width <= 72 && Math.abs(r.width - r.height) < 3 && lively(rgba(s.backgroundColor)) && e.querySelector('svg,img,i') && !words(e) && !e.closest('button,a') }))
  if (discs.length >= 3) say('habits', 'icons in coloured shapes', discs[0], `${discs.length} on one screen`)
  const figures = together(texts.filter((e) => /^[\s\d.,%€$£+\-−–/hk]+$/i.test(words(e)) && /\d/.test(words(e)) && px(css(e).fontSize) >= 24 && +css(e).fontWeight >= 600))
  if (figures.length >= 3) say('habits', 'every figure shouts', figures[0], `${figures.length} large bold numbers on one screen`)
  let total = 0, bold = 0
  for (const e of texts) { if (e.closest('h1,h2,h3,h4,h5,h6,button,strong,b,th')) continue; const n = words(e).length; total += n; if (+css(e).fontWeight >= 600) bold += n }
  if (total > 200 && bold / total > 0.35) say('habits', 'too much bold', document.body, `${Math.round(bold / total * 100)} % of the running text`)
  for (const e of all) {
    const r = box(e)
    if (e.matches('progress,[role=progressbar]') && r.width >= 60 && r.height > 6) say('habits', 'thick track', e, `${Math.round(r.height)} px, 2 to 4 is usually enough`)
    if (phone && css(e).position === 'fixed' && r.bottom > H - 4 && r.width > W * 0.8) { const n = [...e.querySelectorAll('a,button')].filter(shown).length; if (n > 5) say('habits', 'crowded bottom bar', e, `${n} entries, five at most`) }
  }
  for (const t of all.filter((e) => e.tagName === 'TABLE')) {
    const cells = [...t.querySelectorAll('td')].filter((e) => /^[\s€$£+\-−]*\d[\d\s.,]*\s*[%€$£]?$/.test(words(e)))
    if (cells.length >= 4 && !/tabular/.test(css(cells[0]).fontVariantNumeric) && !/mono|courier|menlo|consolas/i.test(css(cells[0]).fontFamily)) say('habits', 'digits that do not line up', cells[0], 'font-variant-numeric: tabular-nums')
  }
  const lang = document.documentElement.lang.slice(0, 2), other = { fr: /\b(the|your|with|and|from|our|this)\b/gi, en: /\b(les|vos|avec|pour|nos|une|dans)\b/gi }[lang]
  if (other) for (const e of texts.filter((x) => x.matches('h1,h2,h3,button,a,label') && (x.closest('[lang]')?.lang || lang).startsWith(lang))) if ((words(e).match(other) ?? []).length >= 2) say('habits', 'two languages', e, `the page says it is in "${lang}"`)
  for (const sheet of document.styleSheets) {
    let rules = []; try { rules = [...sheet.cssRules] } catch { /* another site */ }
    for (const r of rules) for (const part of r.selectorText?.split(',') ?? []) {
      if (!/:hover/.test(part) || !(r.style.opacity === '1' || r.style.visibility === 'visible' || (r.style.display && r.style.display !== 'none'))) continue
      try { for (const e of document.querySelectorAll(part.replace(/:hover/g, ''))) if (!shown(e) && (e.matches('a,button') || e.querySelector('a,button'))) say('habits', 'only on hover', e, 'a finger or a keyboard cannot reach it') } catch { /* selector we cannot replay */ }
    }
  }
  const list = (m) => [...m].map(([type, places]) => ({ type, count: places.length, places: places.slice(0, 5) }))
  return { faults: list(out.faults), habits: list(out.habits), unjudged }
}
