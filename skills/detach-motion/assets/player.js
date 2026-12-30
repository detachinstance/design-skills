// Plays a video, a series of images or an atlas according to scrolling, dragging, the pointer, tilt, steps, time or a value.
// Every function returns an object with stop(). With reduced motion nothing moves by itself.
// Positions go from 0 (first image) to 1 (last image). For a loop, 1 is 0 again.
const clamp = (n) => Math.min(1, Math.max(0, n))
const turn = (n) => ((n % 1) + 1) % 1
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const imageAt = (p, count, loop) => loop ? Math.round(turn(p) * count) % count : Math.round(clamp(p) * (count - 1))

// Reads the film.json written by prepare.mjs. Its addresses become complete, and phones receive the small film.
export async function loadFilm(address, { phone = '(max-width: 640px)' } = {}) {
  const base = new URL(address, document.baseURI), answer = await fetch(base)
  if (!answer.ok) throw new Error(`${base.pathname}: ${answer.status}`)
  const film = await answer.json(), at = (f) => f && new URL(f, base).href
  return { ...film, file: at((film.phone && matchMedia(phone).matches && film.phone) || film.file), poster: at(film.poster), last: at(film.last) }
}

// ---- Screens: they show a position, and nothing else.

function videoScreen(video, film) {
  let wanted = null, stopped = false // null: somebody else moves the video
  const time = () => film
    ? (imageAt(wanted, film.frames, film.loop) + 0.5) / film.fps // the middle of an image: its border can show the one before
    : Math.max(0, Math.min(video.duration - 0.05, wanted * video.duration))
  const seek = () => {
    if (stopped || wanted === null || video.seeking || !(video.duration > 0)) return
    const t = time()
    if (Math.abs(video.currentTime - t) > 0.008) video.currentTime = t // one request at a time: "seeked" asks for the next
  }
  const failed = () => { video.dataset.film = 'failed' }, ready = () => { video.dataset.film = 'ready'; seek() }
  const events = { loadeddata: ready, seeked: seek, error: failed }
  for (const [n, f] of Object.entries(events)) video.addEventListener(n, f)
  if (film && !video.getAttribute('src')) { video.muted = video.playsInline = true; if (film.poster) video.poster = film.poster; video.preload = 'none'; video.src = film.file }
  return {
    video,
    load() { if (video.preload !== 'auto') { video.preload = 'auto'; if (video.readyState < 2) video.load() } },
    show(p) { wanted = p; seek() },
    stop() { stopped = true; for (const [n, f] of Object.entries(events)) video.removeEventListener(n, f) },
  }
}

// The still image stays behind the canvas until something is drawn, and comes back if the film fails.
function still(canvas, picture) {
  const fit = getComputedStyle(canvas).objectFit
  const show = (on) => { canvas.style.background = on && picture ? `url("${picture}") center / ${fit === 'cover' ? 'cover' : 'contain'} no-repeat` : '' }
  show(true)
  return { ready() { if (canvas.dataset.film !== 'ready') { canvas.dataset.film = 'ready'; show(false) } }, failed() { canvas.dataset.film = 'failed'; show(true) } }
}

function imageScreen(canvas, urls, { loop = false, poster } = {}) {
  const context = canvas.getContext('2d'), images = [], state = still(canvas, poster)
  let wanted = 0, drawn = -1, started = false, stopped = false
  const draw = () => {
    if (stopped) return
    const n = imageAt(wanted, urls.length, loop)
    // Not there yet? The nearest one that is.
    let best = -1
    for (let d = 0; d < urls.length && best < 0; d++) best = images[n - d]?.ready ? n - d : images[n + d]?.ready ? n + d : -1
    if (best < 0 || best === drawn) return
    const { picture } = images[best]
    if (canvas.width !== picture.naturalWidth || canvas.height !== picture.naturalHeight) { canvas.width = picture.naturalWidth; canvas.height = picture.naturalHeight }
    context.clearRect(0, 0, canvas.width, canvas.height); context.drawImage(picture, 0, 0); drawn = best; state.ready()
  }
  const fetchOne = (i) => {
    if (images[i]) return Promise.resolve()
    const picture = new Image(), item = images[i] = { picture, ready: false }
    picture.src = urls[i]
    return picture.decode().then(() => { item.ready = true; draw() }, () => {})
  }
  return {
    async load() {
      if (started) return
      started = true
      const order = [0, urls.length - 1] // both ends, then finer and finer
      for (let step = Math.ceil(urls.length / 2); ; step = Math.ceil(step / 2)) { for (let i = 0; i < urls.length; i += step) order.push(i); if (step <= 1) break }
      const queue = [...new Set(order)]
      await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length && !stopped) await fetchOne(queue.shift()) }))
      if (!stopped && drawn < 0) state.failed()
    },
    show(p) { wanted = p; draw() },
    stop() { stopped = true; images.length = 0 },
  }
}

function atlasScreen(canvas, film) {
  const context = canvas.getContext('2d'), picture = new Image(), state = still(canvas, film.poster), { width: w, height: h, columns, rows } = film
  let wanted = 0, drawn = -1, open = false
  canvas.width = w; canvas.height = h
  const draw = () => {
    if (!open || wanted === drawn) return
    context.clearRect(0, 0, w, h); context.drawImage(picture, wanted % columns * w, Math.floor(wanted / columns) * h, w, h, 0, 0, w, h)
    drawn = wanted; canvas.dataset.image = drawn; state.ready()
  }
  return {
    load() { if (!picture.src) { picture.src = film.file; picture.decode().then(() => { open = true; draw() }, state.failed) } },
    show(p, q = 0) { wanted = film.grid ? imageAt(q, rows) * columns + imageAt(p, columns) : imageAt(p, film.frames, film.loop); draw() },
    stop() { open = false },
  }
}

const POINT = 'attribute vec2 corner; varying vec2 at; void main() { at = corner * .5 + .5; gl_Position = vec4(corner, 0., 1.); }'
// The same calculation as cutOut in scripts/media.mjs: change both together.
const REMOVE = `precision mediump float; varying vec2 at; uniform sampler2D film; uniform vec3 back; uniform vec2 limits;
float tint(vec3 c) { return back.g > back.r ? c.g - max(c.r, c.b) : min(c.r, c.b) - c.g; }
void main() {
  vec3 seen = texture2D(film, at).rgb;
  float share = clamp((tint(seen) / tint(back) - limits.x) / (limits.y - limits.x), 0., 1.);
  vec3 left = max(vec3(0.), seen - share * back);
  float spill = max(0., tint(left)), solid = 1. - share;
  gl_FragColor = solid > .02 ? vec4(left - (back.g > back.r ? vec3(0., spill, 0.) : vec3(spill, 0., spill)), solid) : vec4(0.);
}`
function keyScreen(canvas, film) {
  const video = document.createElement('video'), state = still(canvas, film.poster), inner = videoScreen(video, { ...film, poster: null })
  let gl, frame = 0
  const prepare = () => {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
    if (!gl) return state.failed()
    const program = gl.createProgram()
    for (const [type, text] of [[gl.VERTEX_SHADER, POINT], [gl.FRAGMENT_SHADER, REMOVE]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s) }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl = null; return state.failed() }
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const corner = gl.getAttribLocation(program, 'corner'), set = (n) => gl.getUniformLocation(program, n)
    gl.enableVertexAttribArray(corner); gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}`], gl.CLAMP_TO_EDGE)
    for (const k of ['MIN_FILTER', 'MAG_FILTER']) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}`], gl.LINEAR)
    gl.uniform3fv(set('back'), film.key.colour.map((v) => v / 255)); gl.uniform2f(set('limits'), film.key.solid, film.key.clear)
  }
  const draw = () => {
    if (!gl || gl.isContextLost() || video.readyState < 2) return
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) { canvas.width = video.videoWidth; canvas.height = video.videoHeight }
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video); gl.drawArrays(gl.TRIANGLES, 0, 3); state.ready()
  }
  const next = () => { frame = video.requestVideoFrameCallback ? video.requestVideoFrameCallback(live) : requestAnimationFrame(live) }
  const live = () => { draw(); if (!video.paused) next() }
  const cancel = () => video.cancelVideoFrameCallback ? video.cancelVideoFrameCallback(frame) : cancelAnimationFrame(frame)
  const lost = (e) => e.preventDefault(), back = () => { prepare(); draw() }
  canvas.width = film.width; canvas.height = film.height
  for (const n of ['loadeddata', 'seeked']) video.addEventListener(n, draw)
  video.addEventListener('play', next); video.addEventListener('error', state.failed)
  canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', back)
  prepare()
  return { ...inner, stop() { cancel(); video.pause(); inner.stop(); video.removeAttribute('src'); canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', back); gl = null } }
}

const screenOf = (root, { frames, film, loop = false }) => {
  if (film) film = { ...film, loop } // a loop that is scrolled is read once, from its first image to its last
  const find = (tag) => root.matches(tag) ? root : root.querySelector(tag)
  if (frames) return imageScreen(find('canvas'), frames, { loop, poster: find('canvas').dataset.poster })
  if (film?.kind === 'atlas') return atlasScreen(find('canvas'), film)
  if (film?.key) return keyScreen(find('canvas'), film)
  return videoScreen(find('video'), film)
}
// Without movement, a canvas needs one picture and not the film.
const fixed = (root, film, picture) => { const canvas = root.matches('canvas') ? root : root.querySelector('canvas'); canvas.width = film.width; canvas.height = film.height; still(canvas, picture); canvas.dataset.film = 'still'; canvas.dataset.image = film.frames - 1; return { stop() {}, show() {}, load() {} } }

// Follows a target like a spring without rebound. follow: seconds to catch up, 0 for none. fastest: films per second.
function glide(apply, { follow = 0, loop = false, fastest = Infinity } = {}) {
  let at = null, to = 0, speed = 0, asked = 0, last = 0
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60), pull = 2 / follow, away = at - to, push = speed + pull * away, fade = Math.exp(-pull * dt)
    let next = to + (away + push * dt) * fade
    speed = (speed - pull * push * dt) * fade
    if (Math.abs(next - at) > fastest * dt) { const way = Math.sign(next - at); next = at + way * fastest * dt; speed = way * fastest }
    at = next; last = now; asked = 0
    if (Math.abs(at - to) < 0.0004 && Math.abs(speed) < 0.004) { at = to = loop ? turn(to) : to; speed = 0 } else asked = requestAnimationFrame(tick)
    apply(loop ? turn(at) : clamp(at))
  }
  return {
    set(p) {
      to = loop ? (at ?? 0) + turn(p - (at ?? 0) + 0.5) - 0.5 : clamp(p) // for a loop, the shorter way round
      if (at === null || !follow || reduced()) { at = to; apply(loop ? turn(at) : at) } else if (!asked) { last = 0; asked = requestAnimationFrame(tick) }
    },
    stop() { cancelAnimationFrame(asked) },
  }
}

// ---- Who drives

// The section must be taller than the window, with a sticky child that holds the video or the canvas.
export function scrollFilm(section, { frames, film, map = (p) => p, each, follow = 0 } = {}) {
  if (reduced() && film && (film.key || film.kind === 'atlas')) return fixed(section, film, film.last)
  const screen = screenOf(section, { frames, film })
  if (reduced()) {
    const video = section.querySelector('video'), last = video?.dataset.last ?? film?.last
    if (video && last) video.poster = last
    screen.load(); screen.show(1); return screen
  }
  const move = glide((p) => { screen.show(p); each?.(p) }, { follow })
  let asked = 0
  const update = () => {
    asked = 0
    const r = section.getBoundingClientRect(), distance = r.height - innerHeight
    move.set(clamp(map(distance > 0 ? clamp(-r.top / distance) : clamp(1 - r.bottom / (innerHeight + r.height)))))
  }
  const ask = () => { asked ||= requestAnimationFrame(update) }
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { screen.load(); near.disconnect() } }, { rootMargin: '100% 0px' })
  near.observe(section)
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); update()
  return { ...screen, stop() { near.disconnect(); cancelAnimationFrame(asked); move.stop(); removeEventListener('scroll', ask); removeEventListener('resize', ask); screen.stop() } }
}

// loop: true for an object seen all around. distance: pixels for the whole film.
export function dragFilm(element, { frames, film, loop = !!film?.loop, distance = 600, start = 0, label = 'Position', follow = 0, each } = {}) {
  const screen = screenOf(element, { frames, film, loop })
  const motion = glide((p) => { screen.show(p); each?.(p) }, { follow, loop })
  let position = start, from = null
  const put = (p) => {
    position = loop ? turn(p) : clamp(p)
    motion.set(position); element.setAttribute('aria-valuenow', Math.round(position * 100))
  }
  const down = (e) => { if (e.button) return; from = { x: e.clientX, position }; element.setPointerCapture(e.pointerId) }
  const move = (e) => { if (from) put(from.position + (e.clientX - from.x) / distance) }
  const up = () => { from = null }
  const key = (e) => {
    const step = { ArrowRight: .04, ArrowUp: .04, ArrowLeft: -.04, ArrowDown: -.04 }[e.key]
    if (step) { e.preventDefault(); put(position + step) } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); put(e.key === 'Home' ? 0 : loop ? .99 : 1) }
  }
  element.tabIndex = 0; element.style.touchAction = 'pan-y'; element.draggable = false
  for (const [k, v] of Object.entries({ role: 'slider', 'aria-valuemin': 0, 'aria-valuemax': 100 })) element.setAttribute(k, v)
  if (!element.hasAttribute('aria-label')) element.setAttribute('aria-label', label)
  const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, lostpointercapture: up, keydown: key }
  for (const [n, f] of Object.entries(events)) element.addEventListener(n, f)
  screen.load(); put(position)
  return { ...screen, stop() { for (const [n, f] of Object.entries(events)) element.removeEventListener(n, f); motion.stop(); screen.stop() } }
}

// Data, a state, a sound level: whatever the page knows. set(p), or set(x, y) for a grid.
export function valueFilm(element, { frames, film, loop = !!film?.loop, start = 0, follow = 0.11, fastest, each } = {}) {
  const [x0, y0] = [start].flat(), screen = screenOf(element, { frames, film, loop })
  let x = x0, y = y0 ?? 0.5
  const show = () => { screen.show(x, y); each?.(x, y) }
  const across = glide((p) => { x = p; show() }, { follow, loop, fastest }), down = glide((p) => { y = p; show() }, { follow, fastest })
  screen.load(); across.set(x); if (film?.grid) down.set(y)
  return { ...screen, set(p, q) { across.set(p); if (q !== undefined) down.set(q) }, stop() { across.stop(); down.stop(); screen.stop() } }
}

// from: 'angle' (a loop, image 0 looks up, then clockwise), 'x' (left to right) or 'grid' (both directions).
// zero: degrees, where image 0 looks if not up. reach: pixels from the centre to the extreme image. rest: position when the pointer leaves.
export function pointerFilm(element, { from = 'angle', zero = 0, reach, rest, area = window, ...options } = {}) {
  const loop = from === 'angle', first = rest ?? (from === 'angle' ? 0 : from === 'grid' ? [0.5, 0.5] : 0.5)
  const film = valueFilm(element, { ...options, loop, start: first })
  if (reduced()) return film
  const move = (e) => {
    const r = element.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, far = reach ?? Math.max(innerWidth, innerHeight) / 2
    if (loop) { if (Math.hypot(dx, dy) > Math.min(r.width, r.height) * 0.06) film.set(Math.atan2(dx, -dy) / Math.PI / 2 - zero / 360) } // too near the centre, the angle means nothing
    else film.set(clamp(0.5 + dx / far / 2), from === 'grid' ? clamp(0.5 + dy / far / 2) : undefined)
  }
  const leave = (e) => { if (rest !== undefined && !e.relatedTarget) film.set(...[rest].flat()) }
  area.addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerout', leave)
  return { ...film, stop() { area.removeEventListener('pointermove', move); document.removeEventListener('pointerout', leave); film.stop() } }
}

// Phones ask for permission: call start() from a click. It answers false if tilt is refused or absent; offer dragFilm then.
export function tiltFilm(element, { range = 25, ...options } = {}) {
  const grid = !!options.film?.grid, film = valueFilm(element, { ...options, start: grid ? [0.5, 0.5] : 0.5 })
  let origin = null, wake
  const read = (e) => {
    if (e.gamma === null || e.beta === null) return
    const angle = (screen.orientation?.angle ?? 0) * Math.PI / 180, x = e.gamma * Math.cos(angle) + e.beta * Math.sin(angle), y = e.beta * Math.cos(angle) - e.gamma * Math.sin(angle)
    origin ??= { x, y }; wake?.(true)
    film.set(clamp(0.5 + (x - origin.x) / range / 2), grid ? clamp(0.5 + (y - origin.y) / range / 2) : undefined)
  }
  return {
    ...film,
    async start() {
      if (reduced() || typeof DeviceOrientationEvent === 'undefined') return false
      try { if (await DeviceOrientationEvent.requestPermission?.() === 'denied') return false } catch { return false }
      origin = null; addEventListener('deviceorientation', read)
      const answer = await new Promise((done) => { wake = done; setTimeout(done, 1000, false) })
      if (!answer) removeEventListener('deviceorientation', read)
      return answer
    },
    stop() { removeEventListener('deviceorientation', read); film.stop() },
  }
}

// Gives the loudness of a microphone stream or of an <audio>, from 0 to 1. Call it from a click.
export function soundLevel(sound, tell, { gain = 4, fall = 0.25 } = {}) {
  const context = new AudioContext(), meter = context.createAnalyser(), stream = sound instanceof MediaStream
  const input = stream ? context.createMediaStreamSource(sound) : context.createMediaElementSource(sound), wave = new Float32Array(meter.fftSize = 1024)
  let level = 0, last = 0, asked = 0
  input.connect(meter); if (!stream) meter.connect(context.destination)
  const tick = (now) => {
    meter.getFloatTimeDomainData(wave)
    const loud = clamp(Math.sqrt(wave.reduce((n, v) => n + v * v, 0) / wave.length) * gain)
    level = Math.max(loud, level - (now - last) / 1000 / fall); last = now // rises at once, falls gently
    tell(clamp(level)); asked = requestAnimationFrame(tick)
  }
  context.resume(); asked = requestAnimationFrame((now) => { last = now; tick(now) })
  return { stop() { cancelAnimationFrame(asked); if (stream) sound.getTracks().forEach((t) => t.stop()); context.close(); tell(0) } }
}

// Plays by itself while it is visible. mode: 'loop', 'back' (there and back) or 'once'. speed: 1 for the film's own.
export function autoFilm(element, { frames, film, mode = 'loop', speed = 1, fps = film?.fps ?? 24, each } = {}) {
  const screen = screenOf(element, { frames, film, loop: mode === 'loop' && !!film?.loop }), { video } = screen
  let wanted = !reduced(), seen = false, asked = 0, last = 0, spent = 0
  const native = video && mode !== 'back', length = () => frames ? (frames.length - 1) / fps : film ? (film.frames - 1) / fps : video.duration || 0
  const tick = (now) => {
    asked = requestAnimationFrame(tick)
    if (native) return each?.(video.currentTime / video.duration || 0)
    spent += last ? Math.min(0.1, (now - last) / 1000) * speed : 0; last = now
    const total = length()
    if (!total) return
    const p = mode === 'loop' ? turn(spent / (total + 1 / fps)) * (film?.loop ? 1 : 1 + 1 / fps / total) : mode === 'once' ? clamp(spent / total) : 1 - Math.abs(1 - spent / total % 2)
    screen.show(p); each?.(clamp(p))
    if (mode === 'once' && p >= 1) { wanted = false; update() }
  }
  const update = () => {
    const run = wanted && seen && !document.hidden
    if (native) { if (run) { video.playbackRate = speed; video.play().catch(() => { wanted = false }) } else video.pause() }
    if (run && !asked) { last = 0; asked = requestAnimationFrame(tick) } else if (!run) { cancelAnimationFrame(asked); asked = 0 }
  }
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) screen.load(); update() })
  const ended = () => { wanted = false; update() }
  if (native) { video.loop = mode === 'loop'; video.muted = video.playsInline = true; video.addEventListener('ended', ended) }
  watch.observe(element); document.addEventListener('visibilitychange', update); if (!native) screen.show(0)
  const play = () => { if (mode === 'once' && spent && spent >= length()) spent = 0; wanted = true; update() }, pause = () => { wanted = false; update() }
  return { ...screen, get playing() { return wanted }, play, pause, toggle() { wanted ? pause() : play() }, stop() { wanted = false; update(); watch.disconnect(); document.removeEventListener('visibilitychange', update); video?.removeEventListener('ended', ended); screen.stop() } }
}

// stops: times in seconds, or a film.json with stops. go(n or name) plays to that stop, forwards or backwards, from the current image.
// Its promise gives the number of the stop, or null if another go() replaced it.
export function stepFilm(target, stops, { pace, start = 0, each, reached } = {}) {
  const film = Array.isArray(stops) ? null : stops, screen = film ? screenOf(target, { film }) : null, video = film ? screen.video : target
  const list = film ? film.stops : stops, names = film ? list.map((s) => s.name) : []
  if (!list?.length) throw new Error('No stops: prepare the film with --stops or --states')
  const times = film ? list.map((s) => (s.frame + 0.5) / film.fps) : stops, half = film ? 0.5 / film.fps : 0.01, speeds = pace ?? film?.pace ?? { ends: 1, middle: 1 }
  const find = (n) => { if (typeof n !== 'string') return Math.min(times.length - 1, Math.max(0, n)); const i = names.indexOf(n); if (i < 0) throw new Error(`Unknown stop: ${n}`); return i }
  let index = find(start), frame = 0, at = times[index], end = null
  const total = film ? film.frames / film.fps : 0
  const put = (t) => { at = t; if (video) video.currentTime = t; else screen.show(t * film.fps / film.frames); each?.(clamp(t / (total || video.duration || 1))) }
  const rate = (t) => { let i = times.length - 2; while (i > 0 && t < times[i]) i--; const u = clamp((t - times[i]) / (times[i + 1] - times[i])); return speeds.middle + (speeds.ends - speeds.middle) * (2 * u - 1) ** 2 }
  const halt = (answer) => { cancelAnimationFrame(frame); video?.pause(); const done = end; end = null; done?.(answer) }
  const go = (n) => new Promise((done) => {
    const wanted = find(n)
    halt(null); index = wanted; end = done
    const goal = times[index], way = Math.sign(goal - (video ? video.currentTime : at))
    const arrive = () => { put(goal); reached?.(index, names[index]); halt(index) } // stops first, then sets the exact image: no overshoot
    if (video && !video.error) at = video.currentTime
    if (reduced() || !way || video?.error) return arrive()
    let last = 0
    const follow = (now) => {
      const forward = video && way > 0, dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      if (forward) { at = video.currentTime; video.playbackRate = rate(at); each?.(clamp(at / (total || video.duration || 1))) }
      else { const next = at + way * rate(at) * dt; if (!video?.seeking) put(way > 0 ? Math.min(goal, next) : Math.max(goal, next)); else at = next } // browsers cannot play backwards: the images are asked for one by one
      if ((goal - at) * way <= half) { video?.pause(); return arrive() }
      frame = requestAnimationFrame(follow)
    }
    if (video && way > 0) video.play().then(() => { if (end === done) frame = requestAnimationFrame(follow) }, () => { if (end === done) arrive() })
    else frame = requestAnimationFrame(follow)
  })
  const set = () => { if (Math.abs(video.currentTime - times[index]) > half) video.currentTime = times[index] }, failed = () => { if (end) { reached?.(index, names[index]); halt(index) } }
  if (video) {
    if (!screen) video.preload = 'auto'
    video.addEventListener('error', failed)
    if (film || start) { if (video.readyState) set(); else video.addEventListener('loadedmetadata', set, { once: true }) }
  }
  screen?.load(); if (!video) put(at)
  return { go, next: () => go(index + 1), previous: () => go(index - 1), get index() { return index }, get name() { return names[index] }, stop() { halt(null); if (video) { video.removeEventListener('error', failed); video.removeEventListener('loadedmetadata', set) } screen?.stop() } }
}

// One movement of the wheel, trackpad or finger, one step: the inertia that follows is not counted.
// can(direction): false lets the page scroll normally, for example after the last step.
export function stepGestures(element, step, { can = () => true, threshold = 40, rest = 140 } = {}) {
  let sum = 0, locked = 0, timer = 0, quiet = false, finger = null
  const free = () => { sum = 0; locked = 0; timer = 0 }
  const later = () => { clearTimeout(timer); timer = setTimeout(free, rest) }
  const feed = (e, delta) => {
    const way = Math.sign(delta)
    if (!way) return
    if (quiet || locked === way) { e.preventDefault(); return later() }
    if (!can(way)) return
    e.preventDefault(); later()
    if (locked || Math.sign(sum) !== way) { sum = 0; locked = 0 }
    sum += delta
    if (Math.abs(sum) >= threshold) { sum = 0; locked = way; step(way) }
  }
  const wheel = (e) => { if (!e.ctrlKey) feed(e, e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)) } // ctrl: the person zooms
  const down = (e) => { finger = e.touches.length === 1 ? e.touches[0].clientY : null; free() }
  const slide = (e) => { if (finger === null) return; const y = e.touches[0].clientY; feed(e, finger - y); finger = y }
  const key = (e) => {
    const way = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key], r = element.getBoundingClientRect()
    if (!way || e.repeat || e.target.closest?.('input, textarea, select, [role=slider], [contenteditable]') || r.top > innerHeight / 2 || r.bottom < innerHeight / 2 || !can(way)) return
    e.preventDefault(); if (!quiet) step(way)
  }
  element.addEventListener('wheel', wheel, { passive: false }); element.addEventListener('touchstart', down, { passive: true }); element.addEventListener('touchmove', slide, { passive: false }); addEventListener('keydown', key)
  return {
    // While the page moves by itself, gestures must not start another step: quiet(promise).
    async quiet(until) { quiet = true; try { await until } finally { quiet = false; if (locked || sum) later() } },
    stop() { clearTimeout(timer); element.removeEventListener('wheel', wheel); element.removeEventListener('touchstart', down); element.removeEventListener('touchmove', slide); removeEventListener('keydown', key) },
  }
}
