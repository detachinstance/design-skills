// Films captured pages as a flat screen seen through a lens. Load it after film.js; the captures come from capture-site.mjs.
// Everything is a function of t. Lengths of the page are in its own CSS pixels, angles in degrees, times in seconds of the film.
(() => {
  const SHADER = `#version 300 es
  precision highp float; precision highp int;
  uniform sampler2D page; uniform vec2 size, frame; uniform vec3 eye, right, down, ahead, around; uniform float ratio, focal, focus, lens, grain, gloss; uniform int tick;
  out vec4 result;
  const int COUNT = 64;
  vec2 meet(vec3 o, vec3 d) { return (o + d * (-o.z / d.z)).xy / size; }                        // where a ray touches the screen, the plane z = 0
  vec3 light(vec2 uv, vec2 gx, vec2 gy, bool hit) { vec2 e = step(vec2(0), uv) * step(uv, vec2(1)); return hit ? mix(around, textureGrad(page, uv, gx, gy).rgb, e.x * e.y) : around; }
  float chance(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; return float(v.x) / 4294967295.; }
  void main() {
    vec2 p = vec2(gl_FragCoord.x / ratio, frame.y - gl_FragCoord.y / ratio) - frame / 2.;
    vec3 d = (right * p.x + down * p.y) / focal + ahead, sharp = eye + d * focus, sum = vec3(0);
    vec2 uv = meet(eye, d), gx = dFdx(uv), gy = dFdy(uv);
    float depth = -eye.z / d.z, blur = lens * focal * abs(depth - focus) / (max(depth, 1.) * focus) * ratio;   // radius of the disc, in points of the picture
    // A real lens is a disc: each of its points sends a ray through the point in focus. Far from the focus, the rays part.
    int count = blur < .35 ? 1 : COUNT; float wide = max(1., 1.6 * blur / sqrt(float(COUNT)));
    for (int i = 0; i < count; i++) {
      float r = count == 1 ? 0. : sqrt((float(i) + .5) / float(COUNT)) * lens, a = float(i) * 2.399963;
      vec3 o = eye + (right * cos(a) + down * sin(a)) * r, way = sharp - o; sum += light(meet(o, way), gx * wide, gy * wide, way.z < 0.);
    }
    vec3 c = sum / float(count);
    c += gloss * pow(max(dot(reflect(normalize(d), vec3(0, 0, 1)), normalize(vec3(-.5, -.45, .74))), 0.), 5.);  // a lamp behind the viewer, on the glass
    c = mix(12.92 * c, 1.055 * pow(max(c, vec3(.0001)), vec3(1. / 2.4)) - .055, step(.0031308, c));
    result = vec4(c + (chance(uvec3(uvec2(gl_FragCoord.xy), uint(tick))) - .5) * grain, 1);
  }`
  const rad = (d) => d * Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix = (a, b, k) => a + (b - a) * k, along = (a, b, k) => a.map((v, i) => v + b[i] * k)

  // lens: radius of the opening, for the film or for one shot; 0 keeps everything sharp. quality: 2 when recording in 4K. around: what is seen beyond the page, from 0 to 1.
  window.Screen = (film, screens, { fov = 28, lens = 30, grain = 0.016, gloss = 0.006, quality = 1, around = [0.01, 0.01, 0.01] } = {}) => {
    const stage = document.querySelector('#film'), W = parseFloat(stage.style.width), H = parseFloat(stage.style.height), focal = H / 2 / Math.tan(rad(fov / 2)), shots = [], reads = []
    const canvas = Object.assign(document.createElement('canvas'), { width: W * quality, height: H * quality }); canvas.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; stage.prepend(canvas)
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('Screen: this browser has no WebGL2.')
    const program = gl.createProgram()
    for (const [type, text] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1); }'], [gl.FRAGMENT_SHADER, SHADER]]) {
      const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Screen: ${gl.getShaderInfoLog(s)}`); gl.attachShader(program, s)
    }
    gl.linkProgram(program); gl.useProgram(program)
    const put = (name, ...v) => { const at = gl.getUniformLocation(program, name); name === 'tick' ? gl.uniform1i(at, v[0]) : gl[`uniform${v.length}f`](at, ...v) }
    const smooth = gl.getExtension('EXT_texture_filter_anisotropic'), pictures = {}, textures = new Map()
    for (const [name, s] of Object.entries(screens)) { pictures[name] = Object.assign(new Image(), { src: s.src, hidden: true, alt: '' }); stage.append(pictures[name]) } // film.start() waits for them
    const texture = (name) => {
      if (textures.has(name)) return textures.get(name)
      if (textures.size > 2) { const [old] = textures.keys(); gl.deleteTexture(textures.get(old)); textures.delete(old) } // three large captures at a time are enough for a graphics card
      const t = gl.createTexture(), most = gl.getParameter(gl.MAX_TEXTURE_SIZE), i = pictures[name]
      if (i.naturalWidth > most || i.naturalHeight > most) throw new Error(`Screen: "${name}" is larger than the ${most} pixels this graphics card accepts`)
      gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D) // light is averaged as light, not as code values
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
      if (smooth) gl.texParameterf(gl.TEXTURE_2D, smooth.TEXTURE_MAX_ANISOTROPY_EXT, gl.getParameter(smooth.MAX_TEXTURE_MAX_ANISOTROPY_EXT))
      textures.set(name, t); return t
    }

    // The name of an element, a list of names to hold together, a share of one ({ of: 'photo', part: [x, y, w, h] } from 0 to 1), or a box { x, y, w, h }.
    const box = (name, target) => {
      if (target?.w) return target
      if (target?.of) { const b = box(name, target.of), [x, y, w, h] = target.part; return { x: b.x + x * b.w, y: b.y + y * b.h, w: w * b.w, h: h * b.h } }
      const all = [target].flat().map((n) => screens[name].boxes[n] ?? (() => { throw new Error(`Screen: "${name}" has no element "${n}". It has: ${Object.keys(screens[name].boxes).join(', ')}`) })())
      const x = Math.min(...all.map((b) => b.x)), y = Math.min(...all.map((b) => b.y)); return { x, y, w: Math.max(...all.map((b) => b.x + b.w)) - x, h: Math.max(...all.map((b) => b.y + b.h)) - y }
    }
    const shot = (name, { from, to, start, end = {}, focus, read = [], ease = 'linear', rest = 0, lens: opening = lens, title, note, look }) => {
      if (!screens[name]) throw new Error(`Screen: no capture "${name}". There are: ${Object.keys(screens).join(', ')}`)
      if (!(to - rest > from) || !start?.aim) throw new Error(`Screen: the shot of "${name}" at ${from} s needs from, to and start: { aim }`)
      const view = (v) => { const b = box(name, v.aim), { fill = 0.7, turn = 0, tilt = 0, roll = 0, shift = [0, 0] } = v, z = Math.min(fill * W / b.w, fill * H / b.h); return { x: b.x + b.w / 2 - shift[0] * W / z, y: b.y + b.h / 2 - shift[1] * H / z, z, turn, tilt, roll } }
      const s = { name, from, to, rest, ease, lens: opening, a: view(start), b: view({ ...start, ...end }), focus: focus && (Array.isArray(focus) && focus[0]?.on ? focus : [{ on: focus }]).map((f) => ({ ...f, box: box(name, f.on) })) }
      shots.push(s); shots.sort((p, q) => p.from - q.from)
      for (const n of [read].flat()) { // an invisible double of the text, so that review.mjs can measure it
        const b = { ...screens[name].boxes[n], ...box(name, n) }, el = Object.assign(document.createElement('div'), { ariaHidden: 'true' }), inner = Object.assign(document.createElement('div'), { textContent: b.text ?? '' })
        el.dataset.read = 'double'; el.style.cssText = 'position:absolute;pointer-events:none;color:transparent'; inner.style.cssText = 'font-size:0;overflow:hidden'; el.append(inner); stage.append(el); reads.push({ el, inner, b, s })
      }
      film.scene(title ?? name, from, to, { note, look })
      return to
    }
    const camera = (s, t) => {
      const k = film.part(t, s.from, s.to - s.rest, s.ease), v = Object.fromEntries(['x', 'y', 'turn', 'tilt', 'roll'].map((p) => [p, mix(s.a[p], s.b[p], k)])), z = s.a.z * (s.b.z / s.a.z) ** k
      const [a, b, r] = [v.turn, v.tilt, v.roll].map(rad), out = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], x = [Math.cos(a), 0, -Math.sin(a)], y = [-Math.sin(a) * Math.sin(b), Math.cos(b), -Math.cos(a) * Math.sin(b)]
      const c = { z, lens: s.lens, eye: along([v.x, v.y, 0], out, focal / z), ahead: out.map((n) => -n), right: x.map((n, i) => n * Math.cos(r) + y[i] * Math.sin(r)), down: y.map((n, i) => n * Math.cos(r) - x[i] * Math.sin(r)) }
      const far = (b) => dot([b.x + b.w / 2 - c.eye[0], b.y + b.h / 2 - c.eye[1], -c.eye[2]], c.ahead)
      c.focus = s.focus ? s.focus.slice(1).reduce((d, f) => mix(d, far(f.box), film.part(t, f.at, f.at + (f.for ?? 0.6))), far(s.focus[0].box)) : focal / z
      return c
    }
    const project = (c, x, y) => { const v = [x - c.eye[0], y - c.eye[1], -c.eye[2]], d = dot(v, c.ahead); return { d, x: W / 2 + focal * dot(v, c.right) / d, y: H / 2 + focal * dot(v, c.down) / d, blur: c.lens * focal * Math.abs(d - c.focus) / (d * c.focus) } }
    const seen = (c, b) => { const p = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]].map(([x, y]) => project(c, x, y)), xs = p.map((q) => q.x), ys = p.map((q) => q.y); return { front: p.every((q) => q.d > 0), x: Math.min(...xs), y: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys), d: p.reduce((m, q) => m + q.d / 4, 0), blur: Math.max(...p.map((q) => q.blur)) } }

    // What the eye would forgive at first and see at the tenth viewing. record.mjs prints these remarks.
    const check = () => { for (const s of shots) {
      const said = new Set(), page = screens[s.name], say = (kind, what, t) => { if (!said.has(kind)) { said.add(kind); reportError(new Error(`Screen: "${s.name}" at ${t.toFixed(1)} s ${what}`)) } }
      for (let i = 0; i <= 12; i++) {
        const t = mix(s.from, s.to, i / 12), c = camera(s, t)
        if (c.z > page.scale * 1.5) say('dense', `is too close for its capture: ${c.z.toFixed(1)} points of film for one of the page, captured at ${page.scale}. Capture it at a larger "scale"`, t)
        for (const [x, y] of [[-W / 2, -H / 2], [W / 2, -H / 2], [-W / 2, H / 2], [W / 2, H / 2]]) {
          const d = along(along(c.ahead, c.right, x / focal), c.down, y / focal), k = -c.eye[2] / d[2], px = c.eye[0] + d[0] * k, py = c.eye[1] + d[1] * k
          if (d[2] >= 0 || px < -1 || py < -1 || px > page.w + 1 || py > page.h + 1) say('edge', 'shows what is beyond the edge of the page', t)
        }
        for (const b of page.avoid ?? []) { const q = seen(c, b); if (q.front && q.r > 0 && q.b > 0 && q.x < W && q.y < H) say(b.why, `shows “${b.why}”, which had to stay out`, t) }
      }
    } }
    let checked = false
    film.each((t) => {
      if (!shots.length) throw new Error('Screen: no shot.')
      if (!checked) { checked = true; check() }
      const s = shots.findLast((q) => q.from <= t + 1e-6) ?? shots[0], c = camera(s, t), page = screens[s.name]
      gl.bindTexture(gl.TEXTURE_2D, texture(s.name)); gl.viewport(0, 0, canvas.width, canvas.height)
      put('size', page.w, page.h); put('frame', W, H); put('ratio', quality); put('focal', focal); put('lens', c.lens); put('grain', grain); put('gloss', gloss); put('around', ...around); put('tick', Math.round(t * 24))
      for (const v of ['eye', 'right', 'down', 'ahead']) put(v, ...c[v]); put('focus', c.focus)
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish()
      for (const r of reads) {
        const q = seen(c, r.b), size = (r.b.size ?? 16) * focal / q.d
        r.el.style.opacity = r.s === s && q.front && q.blur < Math.max(1.2, size * 0.03) ? 1 : 0
        Object.assign(r.el.style, { left: `${q.x}px`, top: `${q.y}px`, fontSize: `${size}px` }); Object.assign(r.inner.style, { width: `${q.r - q.x}px`, height: `${q.b - q.y}px` })
      }
    })
    return { shot }
  }
})()
