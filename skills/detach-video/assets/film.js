// Describes a film in time. Any moment t can be drawn alone, in any order: that is what makes the recording exact.
// Page: <div id="film"><div id="world">…</div></div>. All times are in seconds.
(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const EASE = {
    linear: (p) => p,
    out: (p) => 1 - (1 - p) ** 4,                                            // arrives: fast, then settles
    in: (p) => p ** 3,                                                       // leaves: slow, then goes
    both: (p) => (p < 0.5 ? 4 * p ** 3 : 1 - 4 * (1 - p) ** 3),              // travels: camera, cursor
    over: (p) => 1 + 2.6 * (p - 1) ** 3 + 1.6 * (p - 1) ** 2,                // goes a little too far, comes back
    spring: (p) => (p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(11 * p)), // light object, bounces
  }
  const REST = { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, blur: 0, draw: 1 }
  const part = (t, from, to, ease = 'both') => EASE[ease](to > from ? clamp((t - from) / (to - from)) : +(t >= to))

  window.Film = ({ width = 1920, height = 1080, seconds }) => {
    if (!(seconds > 0)) throw new Error('Film: give its length, for example Film({ seconds: 12 })')
    const stage = document.querySelector('#film'), world = document.querySelector('#world')
    if (!stage || !world) throw new Error('Film: the page needs <div id="film"><div id="world">…</div></div>')
    Object.assign(stage.style, { position: 'relative', width: `${width}px`, height: `${height}px`, overflow: 'hidden' })
    Object.assign(world.style, { position: 'absolute', left: 0, top: 0, transformOrigin: '0 0' })
    const tracks = new Map(), presses = new Map(), shots = [], every = [], pointers = [], css = new Set()
    const scenes = [], sounds = [], voices = []
    let music = null, ready = false

    const find = (target) => {
      const list = typeof target === 'string' ? [...document.querySelectorAll(target)] : target instanceof Element ? [target] : [...target]
      if (!list.length) throw new Error(`Film: nothing in the page matches ${target}`)
      return list
    }
    // Value of one property at t: each track starts from its own "from", or from where the one before had arrived.
    const value = (list, i, t, rest) => {
      const k = list[i], a = k.from ?? (i ? value(list, i - 1, k.start, rest) : rest)
      return a + (k.to - a) * part(t, k.start, k.start + k.for, k.ease)
    }
    const read = (list, t, rest) => { let i = 0; while (list[i + 1] && list[i + 1].start <= t) i++; return value(list, i, t, rest) }

    const move = (target, { at = 0, for: long = 0.7, ease = 'out', gap = 0, from = {}, to = {} } = {}) => {
      if (!EASE[ease]) throw new Error(`Film: unknown ease "${ease}". Choose from ${Object.keys(EASE).join(', ')}`)
      let end = at
      find(target).forEach((el, i) => {
        const start = at + (typeof gap === 'function' ? gap(i) : i * gap), props = tracks.get(el) ?? {}
        for (const p of new Set([...Object.keys(from), ...Object.keys(to)])) {
          if (!(p in REST) && !p.startsWith('--')) throw new Error(`Film: cannot move "${p}". Use ${Object.keys(REST).join(', ')} or a --variable`)
          const list = props[p] ??= []
          list.push({ start, for: long, ease, from: from[p], to: to[p] ?? REST[p] ?? 0 }); list.sort((a, b) => a.start - b.start)
        }
        tracks.set(el, props); end = Math.max(end, start + long)
      })
      return end
    }

    // A value with several stops: keys(t, [[0, 10], [1.5, 80, 'out'], [3, 40]]). Third: how it gets there. Lists of numbers work too.
    const keys = (t, list) => list.slice(1).reduce((v, [at, to, ease], i) => { const p = part(t, list[i][0], at, ease), go = (a, b) => a + (b - a) * p; return Array.isArray(to) ? to.map((n, k) => go(v[k], n)) : go(v, to) }, list[0][1])

    // Splits a text into words or letters without losing the tags inside it.
    const split = (el, by) => {
      const parts = [], walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []
      while (walker.nextNode()) nodes.push(walker.currentNode)
      for (const node of nodes) {
        const box = document.createDocumentFragment()
        for (const bit of node.data.split(/([ \t\n\r]+)/)) {
          if (!bit) continue
          if (!bit.trim()) { box.append(' '); continue }
          const word = Object.assign(document.createElement('span'), { className: 'film-word' })
          for (const piece of by === 'letter' ? [...bit] : [bit]) {
            const s = Object.assign(document.createElement('span'), { className: 'film-part', textContent: piece }); word.append(s); parts.push(s)
          }
          box.append(word)
        }
        node.replaceWith(box)
      }
      return parts
    }
    // how: 'rise' (comes up from behind a line), 'fade', 'type' (letter by letter, with a caret)
    const text = (target, { at = 0, how = 'rise', by = how === 'type' ? 'letter' : 'word', gap = how === 'type' ? 0.045 : 0.07, for: long = 0.7, until } = {}) => {
      let end = at
      for (const el of find(target)) {
        const parts = split(el, by)
        if (how === 'rise') { el.classList.add('film-rise'); end = move(parts, { at, for: long, gap, from: { '--rise': 140 } }) }
        else if (how === 'fade') end = move(parts, { at, for: long, gap, from: { opacity: 0, y: 14 } })
        else if (how === 'type') {
          end = at + parts.length * gap
          every.push((t) => parts.forEach((p, i) => {
            const n = Math.floor((t - at) / gap)
            p.style.visibility = i <= n ? 'inherit' : 'hidden'
            p.style.boxShadow = i === Math.min(n, parts.length - 1) && t < end + 0.6 ? '.07em 0 0 currentColor' : 'none'
          }))
        } else throw new Error(`Film: unknown text style "${how}". Choose from rise, fade, type`)
        if (until) move(el, { at: until, for: 0.35, ease: 'in', to: { opacity: 0, y: -20 } })
      }
      return end
    }
    const count = (target, { at = 0, for: long = 1.2, from = 0, to, ease = 'both', text: say = (v) => String(Math.round(v)) }) => {
      const list = find(target); every.push((t) => list.forEach((el) => { el.textContent = say(from + (to - from) * part(t, at, at + long, ease)) })); return at + long
    }

    // Subtitles: the text of an .srt or .vtt file, or [{ at, until, text }]. The element holds one at a time.
    const captions = (target, source) => {
      const secs = (s) => s.replace(',', '.').split(':').reduce((sum, n) => sum * 60 + +n, 0)
      const list = typeof source !== 'string' ? source : source.replace(/\r/g, '').split(/\n\s*\n/).flatMap((block) => {
        const m = block.match(/([\d:]+[.,]\d+) *--> *([\d:]+[.,]\d+).*\n([\s\S]+)/); return m ? [{ at: secs(m[1]), until: secs(m[2]), text: m[3].trim() }] : []
      })
      if (!list?.length || list.some((c) => !(c.until > c.at))) throw new Error('Film: no usable subtitle. Give the text of an .srt file, or [{ at, until, text }]')
      const els = find(target); for (const el of els) el.style.whiteSpace = 'pre-line'
      every.push((t) => { const c = list.find((q) => t >= q.at && t < q.until); for (const el of els) { el.textContent = c?.text ?? ''; el.style.visibility = c ? 'inherit' : 'hidden' } })
      return list.at(-1).until
    }

    // The camera goes to an element, a box { x, y, w, h } of the world, or a function of t that returns one.
    const look = (target, { at = 0, for: long = at ? 1.2 : 0, fill = 0.7, ease = 'both', lift = 0, drift = 0, shift = [0, 0] } = {}) => {
      shots.push({ target, start: at, for: long, fill, ease, lift, drift, shift }); shots.sort((a, b) => a.start - b.start); return at + long
    }
    const camera = (t) => {
      if (!shots.length) return { x: width / 2, y: height / 2, z: 1 }
      const state = (i, time) => {
        const s = shots[i], b = typeof s.target === 'function' ? s.target(time) : s.box, end = s.start + s.for
        const z = Math.min((s.fill * width) / b.w, (s.fill * height) / b.h) * (1 + s.drift * Math.max(0, time - end))
        const goal = { z, x: b.x + b.w / 2 - (s.shift[0] * width) / z, y: b.y + b.h / 2 - (s.shift[1] * height) / z }
        if (!i || time >= end) return goal
        const a = state(i - 1, Math.min(time, s.start)), p = part(time, s.start, end, s.ease), now = a.z * (goal.z / a.z) ** p
        // While zooming, one point of the picture stays still: otherwise the subject swings out of frame.
        const k = Math.abs(Math.log(goal.z / a.z)) < 0.02 || s.lift ? p : (1 - a.z / now) / (1 - a.z / goal.z)
        return { x: a.x + (goal.x - a.x) * k, y: a.y + (goal.y - a.y) * k, z: now * (1 - s.lift * Math.sin(Math.PI * p)) }
      }
      let i = 0; while (shots[i + 1] && shots[i + 1].start <= t) i++
      return state(i, t)
    }

    // steps: [{ at, to, for, shift, click, down, up }]. "at" is the arrival, which is also the moment of the click.
    const cursor = (steps, { touch = false, size = 1, hideAt = Infinity, sound = true } = {}) => {
      const el = Object.assign(document.createElement('div'), { className: `film-cursor${touch ? ' film-touch' : ''}`, ariaHidden: 'true' })
      el.innerHTML = `<i></i>${touch ? '<b></b>' : '<svg width="46" height="56" viewBox="0 0 23 28"><path d="M2 2v19.5l5-4.6 3.3 7.9 4-1.7-3.3-7.7h6.8z" fill="#111" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>'}`
      world.append(el); pointers.push({ el, steps, touch, size, hideAt })
      for (const s of steps) {
        if (s.click && sound) sounds.push({ name: touch ? 'tap' : 'click', at: s.at, volume: 0.8 })
        if (s.click && !(s.to instanceof Function) && !s.to.w) for (const b of find(s.to)) presses.set(b, [...(presses.get(b) ?? []), s.at])
      }
    }
    const pointer = (p, t, zoom) => {
      const place = (s, time) => { const b = typeof s.to === 'function' ? s.to(time) : s.box; return { x: b.x + (b.w ?? 0) / 2 + (s.shift?.[0] ?? 0), y: b.y + (b.h ?? 0) / 2 + (s.shift?.[1] ?? 0) } }
      let i = 0; while (p.steps[i + 1] && t > p.steps[i].at && t >= p.steps[i + 1].at - (p.steps[i + 1].for ?? 0.7)) i++
      const s = p.steps[i]; let here = place(s, t)
      if (i) {
        const before = p.steps[i - 1], start = Math.max(before.at, s.at - (s.for ?? 0.7)), a = place(before, Math.min(t, start)), k = part(t, start, s.at)
        const bend = Math.sin(Math.PI * k) * 0.09 // a hand never draws a straight line
        here = { x: a.x + (here.x - a.x) * k - (here.y - a.y) * bend, y: a.y + (here.y - a.y) * k + (here.x - a.x) * bend }
      }
      let held = false
      for (const q of p.steps) { if (q.down && t >= q.at) held = true; if (q.up && t >= q.at) held = false; if (q.click && t >= q.at - 0.06 && t < q.at + 0.12) held = true }
      const last = p.steps.findLast((q) => (q.click || q.down) && t >= q.at), ring = last ? clamp((t - last.at) / 0.5) : 1
      const shown = part(t, p.steps[0].at - 0.3, p.steps[0].at, 'out') * (1 - part(t, p.hideAt, p.hideAt + 0.25, 'in'))
      Object.assign(p.el.style, { translate: `${here.x}px ${here.y}px`, scale: p.size / zoom, opacity: shown })
      p.el.firstChild.style.cssText = `scale:${0.3 + ring * 1.3};opacity:${ring < 1 ? 0.55 * (1 - ring) : 0}`
      p.el.lastChild.style.scale = held ? 0.84 : 1
    }

    const place = (el) => { const a = world.getBoundingClientRect(), b = el.getBoundingClientRect(), z = a.width / world.offsetWidth || 1; return { x: (b.left - a.left) / z, y: (b.top - a.top) / z, w: b.width / z, h: b.height / z } }
    const animate = (t) => {
      for (const s of scenes) if (s.els) { const on = t >= s.from && (t < s.to || (s.to >= seconds && t >= seconds)); for (const el of s.els) el.style.visibility = on ? 'visible' : 'hidden' }
      for (const el of new Set([...tracks.keys(), ...presses.keys()])) {
        const props = tracks.get(el) ?? {}, v = {}
        for (const p in props) v[p] = read(props[p], t, REST[p] ?? 0)
        if (presses.has(el)) v.scale = (v.scale ?? 1) * (1 - 0.06 * Math.max(...presses.get(el).map((c) => (t < c ? part(t, c - 0.08, c) : 1 - part(t, c + 0.04, c + 0.3, 'out')))))
        if ('x' in v || 'y' in v) el.style.translate = `${v.x ?? 0}px ${v.y ?? 0}px`
        if ('scale' in v) el.style.scale = v.scale
        if ('rotate' in v) el.style.rotate = `${v.rotate}deg`
        if ('opacity' in v) el.style.opacity = clamp(v.opacity)
        if ('blur' in v) el.style.filter = v.blur > 0.05 ? `blur(${v.blur}px)` : 'none'
        if ('draw' in v) { el.setAttribute('pathLength', 1); el.style.strokeDasharray = '1 2'; el.style.strokeDashoffset = 1 - v.draw; el.style.strokeOpacity = v.draw < 0.002 ? 0 : 1 }
        for (const p in v) if (p.startsWith('--')) el.style.setProperty(p, v[p])
      }
      for (const a of document.getAnimations()) css.add(a)
      for (const a of css) { a.pause(); a.currentTime = t * 1000 }
      for (const fn of every) fn(t)
    }
    const draw = async (t) => {
      t = clamp(t, 0, seconds); animate(t)
      const c = camera(t)
      world.style.transform = `translate(${width / 2}px,${height / 2}px) scale(${c.z}) translate(${-c.x}px,${-c.y}px)`
      for (const p of pointers) pointer(p, t, c.z)
      // A real clip in the page: <video src="…" muted data-at="2"> starts at second 2 of the film.
      await Promise.all([...document.querySelectorAll('video[data-at]')].map((v) => new Promise((done) => {
        const to = clamp(t - v.dataset.at, 0, Math.max(0, v.duration - 0.05))
        if (Math.abs(v.currentTime - to) < 0.001) return done()
        // "seeked" comes before the new picture is on screen: wait for that picture, or a little if it is the same one.
        const shown = new Promise((ok) => v.requestVideoFrameCallback ? v.requestVideoFrameCallback(ok) : setTimeout(ok, 150))
        v.addEventListener('seeked', () => Promise.race([shown, new Promise((ok) => setTimeout(ok, 150))]).then(done), { once: true }); v.currentTime = to
      })))
    }

    const start = async () => {
      if (ready) return; ready = true
      document.head.append(Object.assign(document.createElement('style'), { textContent: `
        .film-word{display:inline-block;white-space:nowrap}.film-part{display:inline-block}
        .film-rise .film-word{overflow:clip;padding:.12em .06em .22em;margin:-.12em -.06em -.22em}.film-rise .film-part{transform:translateY(calc(var(--rise,0)*1%))}
        .film-cursor{position:absolute;left:0;top:0;width:0;height:0;z-index:999;pointer-events:none}.film-cursor>*{position:absolute}
        .film-cursor svg{left:-4px;top:-4px;transform-origin:4px 4px;filter:drop-shadow(0 4px 6px #0005)}
        .film-cursor i{left:-45px;top:-45px;width:90px;height:90px;border-radius:50%;background:currentColor}
        .film-touch b{left:-36px;top:-36px;width:72px;height:72px;border-radius:50%;background:#1116;border:4px solid #fffc;box-sizing:border-box}` }))
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode().catch(() => { throw new Error(`Film: this picture does not open: ${i.getAttribute('src')}`) })))
      await Promise.all([...document.querySelectorAll('video[data-at]')].map((v) => v.readyState > 1 || new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error(`Film: this clip does not open: ${v.src}`)); v.load() })))
      // Targets are measured where they will be when the camera or the cursor arrives.
      world.style.transform = 'none'
      for (const s of shots) if (typeof s.target !== 'function') { if (s.target.w) s.box = s.target; else { animate(s.start + s.for); s.box = place(find(s.target)[0]) } }
      for (const p of pointers) for (const s of p.steps) if (typeof s.to !== 'function') { if (s.to.x !== undefined && !(s.to instanceof Element)) s.box = s.to; else { animate(s.at); s.box = place(find(s.to)[0]) } }
      await draw(0)
      window.film = { width, height, seconds, scenes: scenes.map(({ els, ...s }) => s), sounds, voices, music, draw }
      if (location.hash !== '#record') preview()
    }
    // Opened by hand, the page plays by itself, without sound. Space stops it, the bar chooses the moment.
    const preview = () => {
      const bar = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: seconds, step: 0.01, value: 0, ariaLabel: 'Moment of the film' })
      bar.style.cssText = 'position:fixed;left:2vw;bottom:12px;width:96vw;z-index:9999'
      let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, last = 0
      const fit = () => { const z = Math.min(innerWidth / width, (innerHeight - 44) / height); stage.style.zoom = z; stage.style.margin = '0 auto' }
      addEventListener('resize', fit); fit(); document.body.append(bar)
      bar.oninput = () => { playing = false; draw(+bar.value) }
      addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); playing = !playing } })
      const tick = (now) => { if (playing) { bar.value = (+bar.value + (now - last) / 1000) % seconds; draw(+bar.value) } last = now; requestAnimationFrame(tick) }
      requestAnimationFrame((now) => { last = now; tick(now) })
    }

    return {
      move, text, count, captions, look, cursor, start, camera, place, part, keys,
      each: (fn) => every.push(fn),
      // look: the moment that sums up the scene in the storyboard. say: what is heard. note: what moves.
      scene: (title, from, to, { show, look: best = (from + to) / 2, say = '', note = '' } = {}) => { scenes.push({ title, from, to, look: best, say, note, els: show && find(show) }) },
      sound: (name, at, { volume = 1 } = {}) => { sounds.push({ name, at, volume }) },
      voice: (file, { at = 0, volume = 1 } = {}) => { voices.push({ file, at, volume }) },
      music: (file, { volume = 0.5, from = 0, fadeIn = 0.4, fadeOut = 1.5 } = {}) => { music = { file, volume, from, fadeIn, fadeOut } },
    }
  }
})()
