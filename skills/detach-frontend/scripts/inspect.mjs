// Runs inside the page. Returns { problems, notes }: measured facts, not a judgement of taste.
export function inspect({ ignore = '', align = true } = {}) {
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

  if (align) measureAlignment()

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

  // A field on top of the next one: often width 100% plus its own padding.
  const fields = controls.filter((e) => e.matches('input,select,textarea') && !pinned(e)).map((e) => [e, e.getBoundingClientRect()])
  fields.forEach(([e, a], i) => {
    for (const [f, b] of fields.slice(i + 1)) if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) { report('problem', 'overlapping fields', e, `with ${name(f)}${f.name ? ` ${f.name}` : ''}, by ${Math.round(Math.min(a.right, b.right) - Math.max(a.left, b.left))} px. Look at box-sizing`); break }
  })

  // A grid or flex child, or a field, that leaves its parent, even when it stays inside the page.
  for (const e of all) {
    const p = e.parentElement, s = style(e)
    if (!(/grid|flex/.test(style(p).display) || (e.matches('input,select,textarea') && style(p).display === 'block')) || !/static|relative/.test(s.position) || s.transform !== 'none' || parseFloat(s.marginRight) < 0 || parseFloat(s.marginLeft) < 0 || style(p).overflowX !== 'visible') continue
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

  // Alignment, spacing, corners and weights. Always notes: each may be a choice.
  function measureAlignment() {
    const shown = new Set(all), px = (v) => parseFloat(v) || 0, round = (n) => Math.round(n * 10) / 10, box = (e) => e.getBoundingClientRect()
    const clear = (c) => c === 'transparent' || /[,/] ?0\)$/.test(c.replace(/^rgb\(.*/, ''))
    const backdrop = (e) => { for (const p of chain(e.parentElement)) if (!clear(style(p).backgroundColor)) return style(p).backgroundColor; return 'rgb(255, 255, 255)' }
    const memory = new Map()
    const drawn = (e) => { // its box can be seen, not only its content
      if (!memory.has(e)) {
        const s = style(e)
        memory.set(e, e.matches('img,video,canvas,svg,iframe,input,select,textarea,button') || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || (!clear(s.backgroundColor) && s.backgroundColor !== backdrop(e))
          || ['Left', 'Right', 'Top', 'Bottom'].some((k) => px(s[`border${k}Width`]) && !clear(s[`border${k}Color`])))
      }
      return memory.get(e)
    }
    const flow = (e) => [...e.children].filter((c) => { const s = style(c); return shown.has(c) && /static|relative/.test(s.position) && s.float === 'none' && !moved(c) && !/^(inline|contents)/.test(s.display) })
    const kin = (e) => e.tagName + '.' + (typeof e.className === 'string' ? e.className.trim().split(/\s+/)[0] : '')
    const below = (a, b) => box(b).top >= box(a).bottom - 1

    // Where the eye sees the left edge: the box if it is drawn, otherwise the first thing inside.
    const own = new Map()
    for (const l of lines) if (!own.has(l.e) || l.left < own.get(l.e)) own.set(l.e, l.left)
    const edges = new Map()
    const edge = (e) => {
      if (!edges.has(e)) {
        let best = drawn(e) ? { left: box(e).left, by: e } : own.has(e) ? { left: own.get(e), by: e } : null
        if (!drawn(e)) for (const c of e.children) { const x = shown.has(c) && edge(c); if (x && (!best || x.left < best.left)) best = x }
        edges.set(e, best)
      }
      return edges.get(e)
    }
    const placed = (e, top) => { // centred, pushed to the right or shifted on purpose
      if (/center|right|end/.test(style(e).textAlign) || style(e).direction === 'rtl' || e.matches('[type=checkbox],[type=radio]')) return true
      for (let q = e; q !== top; q = q.parentElement) {
        const p = q.parentElement, s = style(q), t = style(p), r = box(q), o = box(p)
        if (px(s.marginLeft) < 0 || px(s.textIndent) || moved(q) || !/static|relative/.test(s.position)) return true
        if (/flex|grid/.test(t.display) && /center|end|right|space/.test([t.justifyContent, t.alignItems, t.justifyItems, s.alignSelf, s.justifySelf].join())) return true
        const before = r.left - o.left - px(t.paddingLeft) - px(t.borderLeftWidth), after = o.right - r.right - px(t.paddingRight) - px(t.borderRightWidth)
        if (before > 0.5 && Math.abs(before - after) < 0.5) return true
      }
      return false
    }
    // The space between children stacked in one column, or null.
    const inner = (e) => { const k = flow(e); return k.length > 1 && k.every((c, i) => !i || below(k[i - 1], c)) ? { first: k[0], last: k.at(-1), least: Math.min(...k.slice(1).map((c, i) => box(c).top - box(k[i]).bottom)) } : null }

    for (const p of [document.body, ...all]) {
      if (p.closest('table,svg')) continue
      const kids = flow(p)
      for (let i = 1; i < kids.length; i++) {
        const a = kids[i - 1], b = kids[i]
        if (!below(a, b)) continue
        const x = edge(a), y = edge(b)
        const d = x && y ? y.left - x.left : 0
        if (Math.abs(d) > 0.95 && Math.abs(d) < 4.05 && !kids.slice(0, i).some((k) => Math.abs((edge(k)?.left ?? NaN) - y.left) < 0.5) && !placed(x.by, p) && !placed(y.by, p)) report('note', 'almost aligned', y.by, `left edge ${round(Math.abs(d))} px ${d > 0 ? 'right' : 'left'} of ${name(x.by)}`)
        const g = !drawn(a) && !drawn(b) && inner(a), h = g && inner(b)
        const outside = h && box(h.first).top - box(g.last).bottom
        if (h && outside >= 0 && Math.min(g.least, h.least) > outside + 2) report('note', 'groups too close', b, `${round(outside)} px before this group, ${round(Math.min(g.least, h.least))} px or more inside it`)
      }
      // Like siblings in one row or one column. A much larger gap separates groups: leave it alone.
      for (let i = 0, j; i < kids.length; i = j) {
        for (j = i + 1; j < kids.length && kin(kids[j]) === kin(kids[i]);) j++
        const run = kids.slice(i, j)
        if (run.length < 4) continue
        const r = run.map(box), next = r.slice(1)
        const gaps = next.every((q, n) => q.top >= r[n].bottom - 1) ? next.map((q, n) => q.top - r[n].bottom) : next.every((q, n) => q.left >= r[n].right - 1 && q.top < r[n].bottom) ? next.map((q, n) => q.left - r[n].right) : []
        const like = (g) => gaps.filter((q) => Math.abs(q - g) < 0.75).length
        const usual = [...gaps].sort((a, b) => like(b) - like(a))[0]
        if (like(usual) < 2 || like(usual) <= gaps.length / 2) continue
        gaps.forEach((g, n) => { const d = Math.abs(g - usual); if (d > 1.5 && d < usual * 0.6) report('note', 'uneven gaps', run[n + 1], `${round(g)} px before it, ${round(usual)} px between the others`) })
      }
    }

    // A rounded box close to the corner of another: the curves run parallel when inner = outer - distance.
    const radius = (e, k) => { const v = style(e)[`border${k}Radius`].split(' ')[0], r = box(e); return Math.min(/%$/.test(v) ? parseFloat(v) * r.width / 100 : px(v), r.width / 2, r.height / 2) }
    for (const e of all) {
      const s = style(e), filled = e.matches('img,video,iframe') || s.backgroundImage !== 'none' || !clear(s.backgroundColor) || ['Left', 'Right', 'Top', 'Bottom'].every((k) => px(s[`border${k}Width`]))
      if (!drawn(e) || !filled || pinned(e) || s.position === 'absolute' || moved(e)) continue
      let p = e.parentElement, clips = false
      for (; p && p !== document.body; p = p.parentElement) { clips ||= /hidden|clip|auto|scroll/.test(style(p).overflowX); if (drawn(p)) break }
      if (!p || p === document.body) continue
      const r = box(e), o = box(p)
      for (const k of ['TopLeft', 'TopRight', 'BottomLeft', 'BottomRight']) {
        const x = /Left/.test(k) ? r.left - o.left : o.right - r.right, y = /Top/.test(k) ? r.top - o.top : o.bottom - r.bottom
        const outer = radius(p, k), now = radius(e, k), best = outer - x
        if (x < -0.5 || Math.abs(x - y) > 1.5 || outer < 3 || x > outer * 0.6 || (clips && x < px(style(p).borderLeftWidth) + 1) || now >= Math.min(r.width, r.height) / 2 - 0.5) continue
        if (Math.abs(now - best) > Math.max(2, best * 0.25)) { report('note', 'nested corners', e, `radius ${round(now)} px, ${round(best)} would follow ${shortName(p)} (${round(outer)} less ${round(x)})`); break }
      }
    }

    // Weights asked but not declared in @font-face. Fonts installed on the computer are not listed there.
    const bare = (f) => f.trim().replace(/^["']|["']$/g, '')
    const faces = [...document.fonts].filter((f) => f.status !== 'error').map((f) => ({ family: bare(f.family), loaded: f.status === 'loaded', slanted: f.style !== 'normal', range: f.weight.split(' ').map((w) => ({ normal: 400, bold: 700 })[w] ?? +w) }))
    const told = new Set()
    for (const e of new Set(lines.map((l) => l.e))) {
      const s = style(e), w = +s.fontWeight, family = bare(s.fontFamily.split(',')[0]), same = faces.filter((f) => f.family === family)
      if (!same.some((f) => f.loaded) || told.has(family + w)) continue
      const slant = same.filter((f) => f.slanted === (s.fontStyle !== 'normal')), pool = slant.length ? slant : same
      if (pool.some((f) => w >= f.range[0] && w <= f.range.at(-1))) continue
      told.add(family + w)
      const heaviest = Math.max(...pool.map((f) => f.range.at(-1)))
      report('note', 'weight missing from the font', e, `${family} ${w} asked, ${[...new Set(pool.map((f) => f.range.join(' to ')))].join(', ')} declared: ${w >= 600 && heaviest < 600 && s.fontSynthesisWeight !== 'none' ? 'the browser imitates the bold' : 'another weight is shown'}`)
    }
  }

  scrollTo({ top: 0, behavior: 'instant' })
  const seen = new Set()
  const unique = found.filter((x) => { const k = x.type + x.element; return !seen.has(k) && seen.add(k) })
  return { problems: unique.filter((x) => x.level === 'problem'), notes: unique.filter((x) => x.level === 'note') }
}
