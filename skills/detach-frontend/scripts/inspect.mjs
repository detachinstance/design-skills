// Runs inside the page. Returns { problems, notes }: measured facts, not a judgement of taste.
export function inspect({ ignore = '' } = {}) {
  const W = document.documentElement.clientWidth
  const found = []
  const name = (e) => {
    const t = (e.innerText || e.getAttribute('aria-label') || e.getAttribute('alt') || '').trim().replace(/\s+/g, ' ')
    const cl = typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : ''
    return e.tagName.toLowerCase() + (e.id ? '#' + e.id : cl) + (t ? ` "${t.length > 45 ? t.slice(0, 44) + '…' : t}"` : '')
  }
  const shortName = (e) => name(e).split(' "')[0]
  const report = (level, type, e, detail) => {
    if (!(ignore && e.closest(ignore))) found.push({ level, type, element: name(e), detail })
  }
  const visible = (e) => {
    const r = e.getBoundingClientRect()
    return r.width > 2 && r.height > 2 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  }
  const style = (e) => getComputedStyle(e)
  const chain = function* (e) { for (; e && e !== document.documentElement; e = e.parentElement) yield e }
  const scrolls = (e, axis) => [...chain(e)].some((p) => p !== document.body && /auto|scroll/.test(style(p)['overflow' + axis]))
  const pinned = (e) => [...chain(e)].some((p) => /fixed|sticky/.test(style(p).position))
  const moved = (p) => style(p).transform !== 'none' || style(p).translate !== 'none'
  const clipper = (e, axis) => {
    for (const p of chain(e)) {
      const v = style(p)['overflow' + axis]
      if (/auto|scroll/.test(v)) return null
      if (/hidden|clip/.test(v) && p !== document.body) return p
    }
    return null
  }
  const all = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script,style,noscript,template,svg *') && visible(e))

  // Lines of text as drawn, in document coordinates.
  const lines = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const n = walker.currentNode, e = n.parentElement
    if (!n.data.trim() || !e || e.closest('script,style,noscript,template,svg,option') || !visible(e)) continue
    const range = document.createRange()
    range.selectNodeContents(n)
    for (const r of range.getClientRects()) {
      if (r.width > 1 && r.height > 1) lines.push({ e, left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY })
    }
  }

  // 1. The page slides sideways: keep the highest element that sticks out.
  const sideways = document.documentElement.scrollWidth - W
  if (sideways > 1) {
    const sticksOut = (e) => e.getBoundingClientRect().right > W + 1 && !scrolls(e, 'X') && !clipper(e.parentElement, 'X')
    const culprits = all.filter((e) => sticksOut(e) && !(e.parentElement !== document.body && sticksOut(e.parentElement)))
    const texts = lines.filter((l) => l.right > W + 1 && !scrolls(l.e, 'X'))
    if (culprits.length) for (const e of culprits) report('problem', 'wider than the page', e, `${Math.round(e.getBoundingClientRect().right - W)} px past the right edge`)
    else if (texts.length) for (const l of texts) report('problem', 'wider than the page', l.e, `text is ${Math.round(l.right - W)} px too long`)
    else report('problem', 'wider than the page', document.body, `${sideways} px, element not found`)
  }

  // 2. Text cut by a box that hides what does not fit.
  for (const l of lines) {
    const slack = parseFloat(style(l.e).fontSize) * 0.25 // the font box often exceeds the line without cutting anything
    for (const axis of ['X', 'Y']) {
      const c = clipper(l.e, axis)
      if (!c) continue
      const r = c.getBoundingClientRect(), s = style(c)
      if (r.width <= 2 || r.height <= 2) continue // text meant for screen readers
      const [start, end, a, z] = axis === 'X' ? [r.left, r.right, l.left, l.right] : [r.top + scrollY, r.bottom + scrollY, l.top, l.bottom]
      const tolerance = axis === 'X' ? 2 : slack
      const shortened = s.textOverflow === 'ellipsis' || (s.webkitLineClamp && s.webkitLineClamp !== 'none')
      if (shortened && z > end + tolerance) { report('note', 'shortened text', l.e, 'the full text must stay reachable'); continue }
      // Fully hidden: normal sideways (carousel) or in a moved panel, suspicious below the edge of a box.
      const inMovedPanel = [...chain(l.e)].some((p) => c !== p && c.contains(p) && moved(p))
      if (z <= start || (a >= end && (axis === 'X' || inMovedPanel))) continue
      if (z > end + tolerance || a < start - tolerance) report('problem', 'cut text', l.e, `${Math.round(Math.max(z - end, start - a))} px hidden by ${shortName(c)}`)
    }
    if ((l.right > W + 2 || l.left < -2) && l.right > 0 && l.left < W && !scrolls(l.e, 'X') && !clipper(l.e, 'X')) report('problem', 'text off screen', l.e, `from ${Math.round(l.left)} to ${Math.round(l.right)} px on a ${W} px screen`)
  }

  // 3. Text on top of other text.
  const opaque = (e) => { const c = style(e).backgroundColor.match(/[\d.]+/g) || []; return c.length === 3 || +c[3] === 1 }
  const sorted = lines.slice(0, 3000).map((l) => ({ ...l, top: l.top + (l.bottom - l.top) * 0.22, bottom: l.bottom - (l.bottom - l.top) * 0.22 })).sort((a, b) => a.top - b.top)
  const area = (l) => (l.right - l.left) * (l.bottom - l.top)
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length && sorted[j].top < sorted[i].bottom; j++) {
      const a = sorted[i], b = sorted[j]
      if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue
      const left = Math.max(a.left, b.left), top = Math.max(a.top, b.top)
      const x = Math.min(a.right, b.right) - left, y = Math.min(a.bottom, b.bottom) - top
      if (x < 3 || y < 3 || x * y < Math.min(area(a), area(b)) * 0.15 || pinned(a.e) || pinned(b.e)) continue
      scrollTo({ top: top + y / 2 - innerHeight / 2, behavior: 'instant' })
      const stack = document.elementsFromPoint(left + x / 2, top + y / 2 - scrollY)
      const ia = stack.indexOf(a.e), ib = stack.indexOf(b.e)
      if (ia < 0 || ib < 0 || stack.slice(0, Math.max(ia, ib)).some(opaque)) continue // the lower text is covered
      report('problem', 'overlapping text', a.e, `with ${name(b.e)}`)
    }
  }

  // 4. Controls: named, large enough, reachable.
  const modal = document.querySelector(':modal')
  const controls = all.filter((e) => e.matches('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=menuitem]') && !e.closest('[inert]') && (!modal || modal.contains(e)))
  for (const e of controls) {
    const label = e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title || (e.tagName !== 'SELECT' && e.innerText?.trim()) || [...(e.labels || [])].some((l) => l.innerText.trim()) || e.querySelector('img[alt]:not([alt=""]),svg title,[aria-label]') || (/^(submit|reset|button|image)$/.test(e.type) && (e.value || e.alt)) || (/^(submit|reset)$/.test(e.type) && e.tagName === 'INPUT')
    if (!label) report('problem', 'control without a name', e, e.placeholder ? 'a placeholder does not replace a label' : 'add text or aria-label')
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' })
    const r = [...e.getClientRects()].find((q) => q.width > 2 && q.height > 2)
    if (!r) continue
    const box = e.getBoundingClientRect()
    if (style(e).display !== 'inline' && !(e.labels?.length && /checkbox|radio/.test(e.type)) && (box.width < 24 || box.height < 24)) report('note', 'small target', e, `${Math.round(box.width)} × ${Math.round(box.height)} px, aim for 44 on touch screens and never go below 24`)
    if (e.disabled || style(e).pointerEvents === 'none') continue
    const above = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    if (!above || e.contains(above) || above.contains(e) || above.closest('label')?.control === e) continue
    report('problem', 'covered control', e, `by ${name(above)}`)
  }

  // A grid or flex child that leaves its parent, even when it stays inside the page.
  for (const e of all) {
    const p = e.parentElement, s = style(e)
    if (!/grid|flex/.test(style(p).display) || !/static|relative/.test(s.position) || s.transform !== 'none' || parseFloat(s.marginRight) < 0 || parseFloat(s.marginLeft) < 0 || style(p).overflowX !== 'visible') continue
    const extra = e.getBoundingClientRect().right - p.getBoundingClientRect().right
    if (extra > 4) report('note', 'leaves its container', e, `${Math.round(extra)} px to the right of ${shortName(p)}`)
  }

  // Mark set by --large-text: this text ignores the browser setting.
  for (const e of document.querySelectorAll('[data-detach-fixed]')) report('note', 'fixed text size', e, 'use rem to follow the browser setting')

  // 5. Missing images.
  for (const i of all.filter((e) => e.tagName === 'IMG')) if (i.complete && !i.naturalWidth && i.getAttribute('src')) report('problem', 'missing image', i, i.getAttribute('src').slice(0, 80))

  // 6. French spacing: an ordinary space lets the sign move alone to the next line.
  for (const e of new Set(lines.map((l) => l.e))) {
    if (!(e.closest('[lang]')?.lang || '').toLowerCase().startsWith('fr') || e.closest('code,pre,kbd,samp,textarea')) continue
    const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join('')
    const m = t.match(/\S{0,12}(?: [:;!?»€%](?=\s|$|[.,)])|« )\S{0,8}/)
    if (m) report('note', 'French non-breaking space missing', e, `"${m[0].trim()}"`)
  }

  scrollTo({ top: 0, behavior: 'instant' })
  const seen = new Set()
  const unique = found.filter((x) => { const k = x.type + x.element; return !seen.has(k) && seen.add(k) })
  return { problems: unique.filter((x) => x.level === 'problem'), notes: unique.filter((x) => x.level === 'note') }
}
