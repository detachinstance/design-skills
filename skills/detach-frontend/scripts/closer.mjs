// Runs inside the page, after the main inspection. Three things the eye feels before it can name them.
// Returns [{ level, type, element, detail }]: 'fault' for an accident, 'habit' when it may be a choice.
// The same file serves detach-ui and detach-frontend: change both.
export function closer({ ignore = '' } = {}) {
  const found = [], css = (e) => getComputedStyle(e), box = (e) => e.getBoundingClientRect(), round = Math.round
  const words = (e) => (e.innerText ?? '').trim().replace(/\s+/g, ' ')
  const name = (e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '') + (words(e) ? ` "${words(e).slice(0, 40)}"` : '')
  const say = (level, type, e, detail) => { if (!(ignore && e.closest(ignore))) found.push({ level, type, element: name(e), detail }) }
  const shown = (e) => { const r = box(e); return r.width > 2 && r.height > 2 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) }
  const all = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script,style,noscript,template') && !e.parentElement?.closest('svg') && shown(e))
  const drawn = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r }

  // Lines too long for the eye to find the next one.
  for (const e of all.filter((x) => x.matches('p,li,dd,blockquote,figcaption') && !x.querySelector('p,li,div,ul,ol,table,br,img') && words(x).length > 120)) {
    const lines = new Map()
    for (const r of drawn(e).getClientRects()) { const k = round(r.bottom / 6); lines.set(k, (lines.get(k) ?? 0) + r.width) }
    if (lines.size < 2) continue
    const widths = [...lines.values()], signs = round(Math.max(...widths) / (widths.reduce((a, b) => a + b) / words(e).length))
    if (signs > 90) say('habit', 'lines too long', e, `about ${signs} characters a line, 45 to 75 read more easily`)
  }

  // A title nearer to the text above than to its own.
  const blocks = all.filter((e) => e.matches('img,video,canvas,svg,iframe') || [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).filter((e) => !/fixed|sticky|absolute/.test(css(e).position)).map((e) => ({ e, r: e.matches('img,video,canvas,svg,iframe') ? box(e) : drawn(e).getBoundingClientRect() }))
  const above = (r, not) => blocks.filter((b) => !not.some((n) => n.contains(b.e)) && b.r.bottom <= r.top + 2 && b.r.left < r.right && b.r.right > r.left).reduce((a, b) => !a || b.r.bottom > a.r.bottom ? b : a, null)
  for (const h of all.filter((e) => e.matches('h2,h3,h4') && !e.closest('table,nav'))) {
    let r = drawn(h).getBoundingClientRect(), up = above(r, [h])
    let last = h
    for (let i = 0; i < 2 && !last.nextElementSibling && last.parentElement !== document.body; i++) last = last.parentElement // a title alone in its wrapper
    const own = last.nextElementSibling // only its own running text: a card, a picture or a table has its own space
    const next = own?.matches('p,ul,ol,dl,blockquote') && shown(own) && !own.querySelector('h1,h2,h3,h4,img,svg,button') && words(own).length > 20 ? { r: drawn(own).getBoundingClientRect() } : null
    if (!up || !next) continue
    const size = parseFloat(css(h).fontSize), down = next.r.top - r.bottom
    if (!up.e.matches('img,video,canvas,svg,iframe') && words(up.e).length < 40 && parseFloat(css(up.e).fontSize) < size) { // a small label that belongs to the title
      const over = above(up.r, [h, up.e])
      if (!over) continue
      if (up.r.top - over.r.bottom > r.top - up.r.bottom) { r = up.r; up = over }
    }
    if (up.e.matches('img,video,canvas,svg,iframe')) continue // a picture and its title make one group
    const space = r.top - up.r.bottom
    if (down > space + 4 && down > size * 0.6) say('habit', 'title far from its text', h, `${round(down)} px below it, ${round(space)} px above`)
  }

  // Neighbours pushed when the pointer arrives. The hover rules are replayed with an attribute of the same weight.
  if (matchMedia('(hover: hover)').matches) {
    const moves = /^(width|height|(min|max)-|inline-size|block-size|padding|margin|border-.*width|font-(size|weight|family)|letter-spacing|word-spacing|line-height|display|flex|(row-|column-)?gap|grid)/
    const replay = [], bases = new Set()
    const read = (rules, parent = '') => {
      for (const r of rules) {
        if (r.media && !matchMedia(r.media.mediaText).matches) continue
        let here = parent
        if (r.selectorText) {
          const parts = r.selectorText.split(/,(?![^(]*\))/).map((s) => s.trim()).map((s) => !parent ? s : s.includes('&') ? s.replaceAll('&', `:is(${parent})`) : `:is(${parent}) ${s}`)
          here = parts.join(',')
          const rule = [...r.style].filter((k) => moves.test(k)).map((k) => `${k}:${r.style.getPropertyValue(k)}${r.style.getPropertyPriority(k) ? '!important' : ''}`).join(';')
          if (rule) for (const s of parts) if (s.includes(':hover') && !/:(not|has)\([^)]*:hover/.test(s)) { replay.push(`${s.replaceAll(':hover', '[data-detach-hover]')}{${rule}}`); bases.add(s.slice(0, s.lastIndexOf(':hover')).replaceAll(':hover', '') || '*') }
        }
        if (r.cssRules?.length) read(r.cssRules, here)
      }
    }
    for (const s of document.styleSheets) try { read(s.cssRules) } catch { /* a sheet from another address cannot be read */ }
    const sheet = document.createElement('style')
    sheet.textContent = '*,*::before,*::after{transition:none!important}' + replay.join('')
    document.head.append(sheet)
    const seen = new Set()
    for (const base of [...bases].slice(0, 40)) {
      let list = []; try { list = [...document.querySelectorAll(base)].filter((e) => shown(e) && !seen.has(e)).slice(0, 3) } catch { /* selector we cannot replay */ }
      for (const e of list) {
        seen.add(e)
        const around = [], line = []
        for (let p = e; p && p !== document.body; p = p.parentElement) { line.push(p); if (line.length < 5) around.push(...[...p.parentElement.children].filter((n) => n !== p && shown(n))) }
        const before = around.map(box)
        for (const p of line) p.dataset.detachHover = ''
        const far = Math.max(0, ...around.map((n, i) => { const r = box(n); return r.width ? Math.max(Math.abs(r.left - before[i].left), Math.abs(r.top - before[i].top)) : 0 }))
        for (const p of line) delete p.dataset.detachHover
        if (far <= 0.9) continue
        say(far <= 12 ? 'fault' : 'habit', 'neighbours jump on hover', e, `by ${round(far)} px: keep the size, change the colour, the shadow or a transparent border`)
        break // once per rule
      }
    }
    sheet.remove()
  }
  const once = new Set()
  return found.filter((f) => !once.has(f.type + f.element) && once.add(f.type + f.element))
}
