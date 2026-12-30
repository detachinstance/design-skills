// Rings on a picture, as on water. The picture goes into a WebGL canvas; `touch(x, y)` drops a stone.
//   const pond = await ripples(canvas, 'pond.webp', { tilt: .4 }); pond.touch(120, 80); pond.stop()
// tilt: 1 seen from above, about .4 for a pond seen from its edge. Resolves to null without WebGL or without the picture: keep an <img> behind the canvas.
const MAX = 8, LIFE = 1.8
const PAINT = `precision highp float;
uniform sampler2D photo; uniform vec2 size, cover; uniform float tilt; uniform vec3 drops[${MAX}]; varying vec2 at;
void main() {
  vec2 px = at * size, push = vec2(0.); float shine = 0.;
  for (int i = 0; i < ${MAX}; i++) {
    float age = drops[i].z; if (age < 0. || age > ${LIFE.toFixed(1)}) continue;
    vec2 away = px - drops[i].xy; away.y /= tilt;
    float far = length(away), behind = age * 190. - far;          // distance behind the leading ring
    float ring = smoothstep(-12., 10., behind) * exp(-max(behind, 0.) / 32.);
    float force = ring * smoothstep(0., .12, age) * pow(1. - age / ${LIFE.toFixed(1)}, 2.) * smoothstep(0., 24., far);
    float wave = sin(behind * .29);
    push += away / max(far, 1.) * vec2(1., tilt) * wave * force * 9.;
    shine += wave * force * .1;
  }
  vec2 uv = ((px - push) / size - .5) * cover + .5;
  gl_FragColor = vec4(texture2D(photo, uv).rgb * (1. + shine), 1.);
}`

export async function ripples(canvas, src, { tilt = 1 } = {}) {
  const gl = canvas.getContext('webgl')
  if (!gl) return null
  const img = new Image(); img.crossOrigin = 'anonymous'; img.src = src
  if (!await img.decode().then(() => true, () => false)) return null
  const program = gl.createProgram()
  for (const [type, code] of [[gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 at; void main() { at = vec2(p.x, -p.y) * .5 + .5; gl_Position = vec4(p, 0., 1.); }'], [gl.FRAGMENT_SHADER, PAINT]]) {
    const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s)
  }
  gl.bindAttribLocation(program, 0, 'p'); gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const set = (name) => gl.getUniformLocation(program, name)
  gl.uniform1f(set('tilt'), tilt)

  let drops = [], frame = 0
  const paint = (now) => {
    drops = drops.filter((d) => now - d.born < LIFE * 1000)
    gl.uniform3fv(set('drops'), Array.from({ length: MAX }, (_, i) => drops[i] ? [drops[i].x, drops[i].y, Math.max(0, now - drops[i].born) / 1000] : [0, 0, -1]).flat())
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    frame = drops.length ? requestAnimationFrame(paint) : 0 // still water costs nothing
  }
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(2, devicePixelRatio)
    if (!w || !h) return
    canvas.width = w * d; canvas.height = h * d
    gl.viewport(0, 0, canvas.width, canvas.height)
    const zoom = Math.max(w / img.width, h / img.height)
    gl.uniform2f(set('size'), w, h); gl.uniform2f(set('cover'), w / img.width / zoom, h / img.height / zoom)
    if (!frame) paint(performance.now())
  }
  const watch = new ResizeObserver(fit); watch.observe(canvas); fit()
  return {
    /** x and y in CSS pixels, from the top left corner of the canvas. */
    touch(x, y) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      drops = [...drops, { x, y, born: performance.now() }].slice(-MAX)
      if (!frame) frame = requestAnimationFrame(paint)
    },
    stop() { cancelAnimationFrame(frame); watch.disconnect(); gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
