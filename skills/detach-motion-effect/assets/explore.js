// Look closer: one finger moves, two fingers (or a trackpad pinch) enlarge, a double click zooms.
// For a photo in a viewer and for a board larger than the window. Needs motion.js beside it.
import { clamp, go } from './motion.js'

/** `view` clips, `plane` is inside it. `slack`: how far (px) the plane may leave the frame. Give buttons for the same actions. */
export function explore(view, plane, { low = 1, high = 2.5, near = 1.85, slack = 0, onMove } = {}) {
  const fingers = new Map(), off = new AbortController()
  let k = 1, x = 0, y = 0, held, track = []
  view.style.touchAction = 'none'; plane.style.transformOrigin = '0 0'

  const put = () => { plane.style.translate = `${x}px ${y}px`; plane.style.scale = String(k); onMove?.({ k, x, y }) }
  const local = (e) => { const r = view.getBoundingClientRect(); return { x: e.clientX - r.x, y: e.clientY - r.y } }
  const middle = () => {
    const [a, b = a] = fingers.values()
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.hypot(a.x - b.x, a.y - b.y) }
  }
  // Take over what is seen at this instant, even in the middle of a movement.
  const seize = () => {
    const seen = getComputedStyle(plane), [sx = 0, sy = 0] = seen.translate === 'none' ? [] : seen.translate.split(' ').map(parseFloat)
    x = sx; y = sy; k = seen.scale === 'none' ? 1 : parseFloat(seen.scale)
    plane.getAnimations().forEach((a) => a.cancel()); put()
  }
  // Remember which point of the plane lies under the fingers. Every later position follows from it.
  const pin = () => { const m = middle(); held = { px: (m.x - x) / k, py: (m.y - y) / k, gap: m.gap, k } }
  const hang = (m) => { x = m.x - held.px * k; y = m.y - held.py * k }
  const heavy = (n) => n > high ? high * (n / high) ** 0.3 : n < low ? low * (n / low) ** 0.3 : n
  const within = (at, size, room) => size <= room ? clamp(at, -slack, room - size + slack) : clamp(at, room - size - slack, slack)

  /** Goes to scale `next`, keeping the point `at` of the view where it is, or bringing `centre` of the plane to the middle. */
  const to = (next, { at, centre, push = [0, 0] } = {}) => {
    const w = view.clientWidth, h = view.clientHeight, size = clamp(next, low, high)
    const f = at ?? { x: w / 2, y: h / 2 }, p = centre ?? { x: (f.x - x) / k, y: (f.y - y) / k }
    x = within(f.x - p.x * size + push[0], plane.offsetWidth * size, w)
    y = within(f.y - p.y * size + push[1], plane.offsetHeight * size, h)
    k = size
    onMove?.({ k, x, y })
    return go(plane, { translate: `${x}px ${y}px`, scale: String(k) }, { feel: 'settle' })
  }

  const on = (names, fn, passive = true) => names.split(' ').forEach((n) => view.addEventListener(n, fn, { signal: off.signal, passive }))
  on('pointerdown', (e) => {
    if (e.button || fingers.size > 1 || e.target.closest('button, a, input')) return
    if (!fingers.size) seize()
    fingers.set(e.pointerId, local(e)); view.setPointerCapture(e.pointerId)
    pin(); track = [[e.timeStamp, x, y]]
  })
  on('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return
    fingers.set(e.pointerId, local(e))
    const m = middle()
    if (held.gap) k = heavy(held.k * m.gap / held.gap)
    hang(m); put()
    track = [...track.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, x, y]]
  })
  on('pointerup pointercancel', (e) => {
    if (!fingers.has(e.pointerId)) return
    const at = middle()
    fingers.delete(e.pointerId)
    if (fingers.size) { track = []; return pin() }
    const [a, z] = [track[0], track.at(-1)], ms = a ? z[0] - a[0] : 0
    const push = ms > 0 && e.timeStamp - z[0] < 70 && !held.gap ? [(z[1] - a[1]) / ms * 140, (z[2] - a[2]) / ms * 140] : [0, 0]
    if (track.length > 1 || k !== clamp(k, low, high)) to(k, { at, push })
  })
  on('dblclick', (e) => { seize(); to(k > (low + near) / 2 ? low : near, { at: local(e) }) })
  on('wheel', (e) => { // a trackpad pinch arrives as a wheel event with ctrlKey
    if (!e.ctrlKey) return
    e.preventDefault(); seize()
    const m = local(e), px = (m.x - x) / k, py = (m.y - y) / k
    k = clamp(k * Math.exp(-e.deltaY / 100), low, high)
    x = within(m.x - px * k, plane.offsetWidth * k, view.clientWidth); y = within(m.y - py * k, plane.offsetHeight * k, view.clientHeight)
    put()
  }, false)
  return { to, home: () => { seize(); return to(low, { centre: { x: plane.offsetWidth / 2, y: plane.offsetHeight / 2 } }) }, get at() { return { k, x, y } }, stop: () => off.abort() }
}
