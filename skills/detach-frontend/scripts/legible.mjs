// Runs inside the page, for check.mjs --access. Returns { faults, unjudged, background }.
// Contrast follows WCAG 1.4.3. A text on a picture or a gradient is counted in "unjudged": only eyes can tell.
export function legible({ ignore = '' } = {}) {
  const css = (e) => getComputedStyle(e), px = (v) => parseFloat(v) || 0, faults = []
  const words = (e) => (e.innerText ?? '').trim().replace(/\s+/g, ' ')
  const name = (e) => { const t = words(e); return e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : '') + (t ? ` "${t.slice(0, 40)}"` : '') }
  const say = (type, e, detail) => { if (!(ignore && e.closest(ignore)) && !faults.some((f) => f.type === type && f.element === name(e))) faults.push({ type, element: name(e), detail }) }
  const up = function* (e) { for (; e; e = e.parentElement) yield e }
  const all = [...document.body.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return !e.closest('script,style,noscript,template') && !e.parentElement?.closest('svg') && r.width > 2 && r.height > 2 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) })

  // Any CSS colour as [r, g, b, a], read back from a canvas.
  const dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), known = new Map()
  const rgba = (c) => {
    if (!known.has(c)) { dot.clearRect(0, 0, 1, 1); dot.fillStyle = c; dot.fillRect(0, 0, 1, 1); const d = dot.getImageData(0, 0, 1, 1).data; known.set(c, [d[0], d[1], d[2], d[3] / 255]) }
    return known.get(c)
  }
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1)
  const light = (c) => [0.2126, 0.7152, 0.0722].reduce((s, k, i) => { const v = c[i] / 255; return s + k * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) }, 0)
  // The bare page is white, or nearly black when it accepts the dark mode of the browser.
  const probe = document.createElement('i'); probe.style.cssText = 'color:Canvas;color-scheme:inherit'; document.documentElement.append(probe)
  const bare = rgba(css(probe).color); probe.remove()
  const behind = (e) => {
    const layers = []
    for (const p of up(e)) {
      const s = css(p), c = rgba(s.backgroundColor)
      if (s.backgroundImage !== 'none') return null
      if (c[3]) layers.push(c)
      if (c[3] === 1) break
      if (/absolute|fixed/.test(s.position)) return null
    }
    return layers.reduceRight((b, c) => over(c, b), bare)
  }

  let unjudged = 0
  for (const e of all) {
    const empty = e.matches('input,textarea') && e.placeholder && !e.value
    if (!empty && (e.tagName === 'OPTION' || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()))) continue
    if (e.closest('[disabled],[aria-disabled=true]')) continue
    const back = behind(e), s = css(e), size = px(s.fontSize)
    if (!back) { unjudged++; continue }
    const c = rgba(empty ? getComputedStyle(e, '::placeholder').color : s.color), seen = [...up(e)].reduce((o, p) => o * css(p).opacity, 1)
    const [a, b] = [light(over([c[0], c[1], c[2], c[3] * seen], back)), light(back)].sort((x, y) => y - x)
    const ratio = (a + 0.05) / (b + 0.05), need = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5
    if (ratio < need) say('weak contrast', e, `${(Math.floor(ratio * 100) / 100).toFixed(2)} to 1, needs ${need}`)
  }
  for (const i of all.filter((e) => e.tagName === 'IMG' && !e.hasAttribute('alt') && !e.closest('[aria-hidden=true]') && !/^(none|presentation)$/.test(e.getAttribute('role')))) say('image without a description', i, `${(i.getAttribute('src') ?? '').split(/[?#]/)[0].slice(-60)}: add alt, empty if the image is decoration`)
  const native = 'a[href],button,input,select,textarea,summary,label,option,[tabindex],[contenteditable=true]'
  for (const e of all) if (e.hasAttribute('onclick') && !e.closest(native) && !e.querySelector(native)) say('click without keyboard', e, 'use a button or a link')
  return { faults, unjudged, background: (behind(document.body) ?? bare).slice(0, 3).map(Math.round).join() }
}
