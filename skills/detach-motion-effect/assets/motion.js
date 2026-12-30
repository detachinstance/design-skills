// Small movement kit for the browser. No dependency. Copy only the functions the page needs.
// Three promises: a new movement leaves from what is on screen, nothing stays attached to the
// element afterwards, and with reduced motion only opacity still changes.

// ---- Feel ----

/** Plays a unit spring in small steps. Returns the CSS curve, its duration and the overshoot. */
export function springCurve({ period = 0.4, bounce = 0, speed = 0 } = {}) {
  if (!(period > 0) || !(bounce > -10 && bounce < 1)) throw new RangeError('period must be above 0 and bounce between -10 and 1')
  const pull = (2 * Math.PI / period) ** 2, brake = 2 * (1 - bounce) * Math.sqrt(pull)
  const tick = Math.min(1 / 4000, 0.1 / brake), path = [0]
  let at = 0, v = speed, end = 0, peak = 0
  for (let i = 1; i * tick < 12; i++) {
    v += (pull * (1 - at) - brake * v) * tick
    at += v * tick
    path.push(at)
    peak = Math.max(peak, at)
    if (Math.abs(1 - at) > 0.004) end = i
    else if ((i - end) * tick > period) break
  }
  const count = Math.max(10, Math.min(36, Math.ceil(end * tick * 50)))
  const stops = Array.from({ length: count + 1 }, (_, i) => i === count ? 1 : +path[Math.round(end * i / count)].toFixed(3))
  return { easing: `linear(${stops.join(', ')})`, duration: Math.round(end * tick * 1000), overshoot: Math.max(0, peak - 1), stiffness: pull, damping: brake, stops }
}

const SPRINGS = {
  tick: { period: 0.26, bounce: 0.1 },    // switch, tab marker, small control
  settle: { period: 0.4, bounce: 0 },     // panel, card, fold
  stage: { period: 0.54, bounce: 0 },     // large surface
  lively: { period: 0.34, bounce: 0.3 },  // badge, heart, tick: small things only
}
export const feels = {
  ...Object.fromEntries(Object.entries(SPRINGS).map(([name, s]) => [name, { ...s, ...springCurve(s) }])),
  arrive: { easing: 'cubic-bezier(.2, .8, .2, 1)', duration: 220 },
  leave: { easing: 'cubic-bezier(.4, 0, 1, .6)', duration: 140 },
}
const feelOf = (f) => typeof f === 'string' ? feels[f] : { ...feels.arrive, ...f }

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// ---- One movement ----

const live = new WeakMap() // element -> { property: animation }

/** Takes `el` to the styles in `to`. `from` counts only when that property is at rest. Resolves to false when interrupted. */
export function go(el, to, { from = {}, feel = 'arrive', duration, delay = 0 } = {}) {
  const f = feelOf(feel), mine = live.get(el) ?? {}, seen = getComputedStyle(el), quiet = calm()
  live.set(el, mine)
  const start = Object.fromEntries(Object.keys(to).map((p) => [p, mine[p]?.playState === 'running' || !(p in from) ? seen[p] : from[p]]))
  const ends = Object.keys(to).map((p) => {
    mine[p]?.cancel()
    el.style[p] = to[p]
    if (quiet && p !== 'opacity') return true
    const a = mine[p] = el.animate({ [p]: [start[p], to[p]] }, { duration: quiet ? 150 : duration ?? f.duration, easing: quiet ? 'linear' : f.easing, delay: quiet ? 0 : delay, fill: 'backwards' })
    return a.finished.then(() => true, () => false)
  })
  return Promise.all(ends).then((all) => all.every(Boolean))
}
const clean = (el, props) => { for (const p of props) el.style[p] = '' }

// ---- Press ----

/** Shrinks while held, by pointer or by keyboard. Returns a function that undoes the binding. */
export function pressable(el, to = 0.97) {
  const off = new AbortController(), on = (names, fn) => names.split(' ').forEach((n) => el.addEventListener(n, fn, { signal: off.signal }))
  let held = false
  const set = (next) => {
    if (held === next || (next && el.matches(':disabled, [aria-disabled="true"]'))) return
    held = next
    go(el, { scale: next ? String(to) : 'none' }, next ? { duration: 90 } : { feel: 'tick' })
  }
  on('pointerdown', (e) => e.button === 0 && set(true))
  on('pointerup pointerleave pointercancel blur', () => set(false))
  on('keydown', (e) => (e.key === ' ' || e.key === 'Enter') && set(true))
  on('keyup', () => set(false))
  return () => { set(false); off.abort() }
}

// ---- Appear, leave ----

const AWAY = { opacity: '0', translate: '0 8px', scale: '1' }, HERE = { opacity: '1', translate: '0 0', scale: '1' }

/** Shows `el`. Called while `hide` is running, it turns around from the current position. */
export async function show(el, { from, origin, ...how } = {}) {
  el.inert = el.hidden = false
  el.style.transformOrigin = origin ?? el.style.transformOrigin
  const done = await go(el, HERE, { from: { ...AWAY, ...from }, ...how })
  if (done) clean(el, Object.keys(HERE))
  return done
}

/** Hides `el`: unreachable at once, hidden only if nobody reopened it. `remove`: taken out, and its neighbours close the gap. */
export async function hide(el, { to, focus, remove = false, ...how } = {}) {
  const inside = el.contains(document.activeElement)
  el.inert = true
  if (inside) focus?.focus({ preventScroll: true })
  const done = await go(el, { ...HERE, ...AWAY, ...to }, { feel: 'leave', ...how })
  if (!done || !el.inert) return false
  if (remove && el.parentElement) rearrange(el.parentElement, () => el.remove()); else el.hidden = true
  clean(el, Object.keys(HERE))
  return true
}

/** Shows several elements one after another. The last one starts before `limit`. */
export function cascade(items, { step = 45, limit = 320, delay = 0, ...how } = {}) {
  const list = [...items], gap = Math.min(step, limit / Math.max(1, list.length - 1))
  return Promise.all(list.map((el, i) => show(el, { ...how, delay: delay + gap * i })))
}

// ---- Change place without stretching ----

const box = (el) => {
  const { x, y, width, height } = el.getBoundingClientRect()
  return { x, y, width, height, radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 }
}

/** Notes where an element is seen, before the page changes. What a clip-path cuts at this instant does not count. */
export function place(el) {
  const b = box(el), cut = /^inset\(([-\d.px ]+)(?:round ([\d.]+)px.*)?\)$/.exec(getComputedStyle(el).clipPath), k = b.width / el.offsetWidth || 1
  if (!cut) return b
  const [t, r = t, d = t, l = r] = cut[1].trim().split(' ').map((n) => Math.max(0, parseFloat(n) * k))
  return { x: b.x + l, y: b.y + t, width: b.width - l - r, height: b.height - t - d, radius: (parseFloat(cut[2]) || 0) * k }
}

/**
 * Plays `el` from a former place, or from another element, to where it is now.
 * One scale for both axes; the surplus is cut by clip-path, so text and photos keep their proportions.
 */
export async function travel(el, before, { feel = 'settle' } = {}) {
  const a = before instanceof Element ? place(before) : before
  for (const p of ['translate', 'scale', 'clipPath']) { live.get(el)?.[p]?.cancel(); el.style[p] = '' } // the new place, without what was still moving
  const b = box(el)
  if (!a.width || !a.height || !b.width || !b.height) return true
  if (calm()) return go(el, { opacity: '1' }, { from: { opacity: '0' } }).then((ok) => { clean(el, ['opacity']); return ok })
  const s = Math.max(a.width / b.width, a.height / b.height)
  const dx = a.x + a.width / 2 - b.x - b.width / 2, dy = a.y + a.height / 2 - b.y - b.height / 2
  const cutX = Math.max(0, (b.width - a.width / s) / 2), cutY = Math.max(0, (b.height - a.height / s) / 2)
  const start = { translate: `${dx}px ${dy}px`, scale: String(s) }, end = { translate: '0 0', scale: '1' }
  if (cutX + cutY > 1) { start.clipPath = `inset(${cutY}px ${cutX}px round ${(a.radius ?? 0) / s}px)`; end.clipPath = `inset(0px 0px round ${b.radius}px)` }
  el.style.transformOrigin = '50% 50%'
  const done = await go(el, end, { from: start, feel })
  if (done) clean(el, [...Object.keys(end), 'transformOrigin'])
  return done
}

/** Runs `change`, then slides the children of `parent` that have moved. New ones fade in. */
export function rearrange(parent, change, how = {}) {
  const before = new Map([...parent.children].map((el) => [el, el.getBoundingClientRect()]))
  change()
  return Promise.all([...parent.children].map(async (el) => {
    const was = before.get(el)
    for (const a of el.getAnimations()) if (a.id === 'rearrange') a.cancel()
    const is = el.getBoundingClientRect()
    if (!is.width && !is.height) return true // hidden by the change
    if (!was?.width && !was?.height) return show(el, { from: { translate: '0 0' }, ...how })
    const x = was.x - is.x, y = was.y - is.y
    if (calm() || Math.hypot(x, y) < 1) return true
    const a = el.animate({ translate: [`${x}px ${y}px`, '0 0'] }, { ...feelOf(how.feel ?? 'settle'), id: 'rearrange' })
    return a.finished.then(() => true, () => false)
  }))
}

/** Opens `el` out of a smaller shape (a button, a rectangle), or closes it back with `back: true`. */
export async function unfold(el, source, { back = false, feel = 'settle', small = 999 } = {}) {
  const a = source instanceof Element ? place(source) : source, b = box(el)
  const closed = `inset(${a.y - b.y}px ${b.x + b.width - a.x - a.width}px ${b.y + b.height - a.y - a.height}px ${a.x - b.x}px round ${small}px)`
  const open = `inset(0px 0px 0px 0px round ${b.radius}px)`
  if (calm()) return go(el, { opacity: back ? '0' : '1' }, { from: { opacity: back ? '1' : '0' } })
  const done = await go(el, { clipPath: back ? closed : open }, { from: { clipPath: back ? open : closed }, feel, ...(back && { duration: feelOf(feel).duration * 0.6 }) })
  if (done && !back) clean(el, ['clipPath'])
  return done
}

// ---- Numbers ----

const shown = new WeakMap()

/** Runs a number up or down to `to`, from the value on screen. The accessible name is final at once. */
export function tally(el, to, { from, duration = 500, format = (n) => Math.round(n).toLocaleString() } = {}) {
  const start = shown.get(el)?.value ?? from ?? 0, state = { value: start }
  shown.set(el, state)
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', format(to))
  const write = (n) => { state.value = n; el.textContent = format(n) }
  if (calm() || start === to) { write(to); return Promise.resolve(true) }
  return new Promise((end) => {
    let t0
    const step = (t) => {
      if (shown.get(el) !== state) return end(false)
      const left = Math.max(0, 1 - (t - (t0 ??= t)) / duration)
      write(to + (start - to) * left ** 3)
      left ? requestAnimationFrame(step) : end(true)
    }
    requestAnimationFrame(step)
  })
}

// ---- Scroll ----

export const clamp = (n, low = 0, high = 1) => Math.min(high, Math.max(low, n))
/** Progress of `p` between `a` and `b`, as 0 to 1. */
export const part = (p, a, b) => clamp((p - a) / (b - a))
/** Gentle at both ends. */
export const soft = (t) => t * t * (3 - 2 * t)
export const mix = (a, b, t) => a + (b - a) * t
export const mixBox = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], t)]))

/** Calls `draw(p)` with the progress through a tall section whose stage is sticky. `lag` smooths a notched wheel (ms). */
export function follow(section, draw, { lag = 90, still = 1 } = {}) {
  if (calm()) { draw(still); return () => {} }
  let p, last = 0, frame = 0
  const goal = () => { const r = section.getBoundingClientRect(), run = r.height - innerHeight; return run > 0 ? clamp(-r.top / run) : 0 }
  const step = (t) => {
    const g = goal()
    p = lag && Math.abs(g - p) > 0.0004 ? mix(g, p, Math.exp(-clamp(t - last, 0, 64) / lag)) : g
    last = t; draw(p)
    frame = p === g ? 0 : requestAnimationFrame(step)
  }
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(step) } }
  p = goal(); draw(p) // arriving in the middle shows the right state straight away
  const off = new AbortController()
  addEventListener('scroll', wake, { passive: true, signal: off.signal })
  const size = new ResizeObserver(wake); size.observe(section)
  return () => { off.abort(); size.disconnect(); cancelAnimationFrame(frame) }
}

// ---- Drag ----

/** Past a limit, each pixel of finger moves the object less. Never goes further than `limit`. */
export const stretch = (over, limit = 110) => limit * (1 - Math.exp(-over / (limit * 1.8)))

/**
 * Drags `el` along one axis and lets it go with the speed of the finger.
 * stops: resting positions in px. Without them it glides, inside [min, max].
 */
export function grab(el, { axis = 'y', min = 0, max = 0, stops, handle = el, feel = 'settle', reach = 150, onMove, onRelease, onRest } = {}) {
  const { stiffness, damping } = feelOf(feel), off = new AbortController(), side = axis === 'x' ? 'clientX' : 'clientY'
  let at = 0, v = 0, goal = 0, frame = 0, finger = null, track = [], hold = 0, moved = false
  const put = (n) => { at = n; el.style.translate = axis === 'x' ? `${n}px 0` : `0 ${n}px`; onMove?.(n) }
  const rest = () => { frame = 0; v = 0; put(goal); onRest?.(goal) }
  const to = (n, speed = v, instant = calm()) => {
    goal = n; v = speed
    cancelAnimationFrame(frame)
    if (instant) return rest()
    let last
    const step = (t) => {
      let ms = Math.min(40, t - (last ?? t - 16)); last = t
      for (; ms > 0; ms -= 2) { v += (stiffness * (goal - at) - damping * v) * 0.002; at += v * 0.002 }
      if (Math.abs(goal - at) < 0.4 && Math.abs(v) < 12) return rest()
      put(at); frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }
  const on = (name, fn, to = window) => to.addEventListener(name, fn, { signal: off.signal }) // window: a quick hand leaves a small handle before its first move
  const keep = { x: 'pan-y', y: 'pan-x' }[axis]        // the direction left to the browser
  if (!handle.style.touchAction && getComputedStyle(handle).touchAction === 'auto') handle.style.touchAction = keep
  on('pointerdown', (e) => {
    if (finger !== null || e.button) return
    cancelAnimationFrame(frame); frame = 0; v = 0
    finger = e.pointerId; hold = e[side] - at; moved = false
    track = [[e.timeStamp, e[side]]]
  }, handle)
  on('pointermove', (e) => {
    if (e.pointerId !== finger) return
    if (!moved) { if (Math.abs(e[side] - track[0][1]) < 4) return; moved = true; handle.setPointerCapture(finger) }
    track.push([e.timeStamp, e[side]])
    track = track.filter(([t]) => e.timeStamp - t < 90)
    const raw = e[side] - hold
    put(raw < min ? min - stretch(min - raw) : raw > max ? max + stretch(raw - max) : raw)
  })
  const drop = (e) => {
    if (e.pointerId !== finger) return
    finger = null
    const [t0, p0] = track[0], [t1, p1] = track.at(-1), fresh = e.type === 'pointerup' && e.timeStamp - t1 < 70 && t1 > t0
    const speed = moved && fresh ? (p1 - p0) / (t1 - t0) * 1000 : 0
    const aim = clamp(at + speed * reach / 1000, min, max)
    const stop = moved ? stops?.length ? stops.reduce((a, b) => Math.abs(b - aim) < Math.abs(a - aim) ? b : a) : aim : goal
    to(onRelease?.({ at, speed, aim, stop }) ?? stop, speed)
  }
  on('pointerup', drop); on('pointercancel', drop)
  handle.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false } }, { capture: true, signal: off.signal })
  return { get at() { return at }, to: (n) => to(n), stop: () => { cancelAnimationFrame(frame); off.abort() } }
}
