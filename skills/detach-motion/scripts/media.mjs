// Shared by the other scripts: ffmpeg, raw images, background removal, measures. Not a command.
import { spawnSync } from 'node:child_process'
import { closeSync, copyFileSync, existsSync, openSync, readSync, readdirSync, statSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'

export const refuse = (message) => { throw new Error(message) }
export const main = (work) => Promise.resolve().then(work).catch((e) => { console.error(e.message); process.exitCode = 2 })
export const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const number = (name, text, min = 0, max = Infinity) => {
  const n = Number(text)
  return text !== '' && n >= min && n <= max ? n : refuse(`--${name} expects a number${max < Infinity ? ` from ${min} to ${max}` : min ? ` of ${min} or more` : ''}`)
}
export const pair = (name, text) => {
  const m = String(text).match(/^(\d+)[x×](\d+)$/i)
  return m && +m[1] && +m[2] ? [+m[1], +m[2]] : refuse(`--${name} expects a size such as 640x360`)
}
export const colour = (text) => {
  const m = String(text).match(/^#?([0-9a-f]{6})$/i)
  return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : refuse(`"${text}" is not a colour such as #00FF00`)
}

export function run(tool, args, { input, binary } = {}) {
  const r = spawnSync(tool, args, { input, encoding: binary ? 'buffer' : 'utf8', maxBuffer: 2 ** 31 - 1 })
  if (r.error?.code === 'ENOENT') refuse(`${tool} is missing. Install ffmpeg, which contains it.`)
  if (r.error) refuse(`${tool} could not run: ${r.error.message}`)
  if (r.status) refuse(`${tool} failed: ${String(r.stderr).trim().split('\n').slice(-3).join('\n')}`)
  return r.stdout
}

const PICTURE = /\.(png|webp|jpe?g)$/i
export const pictures = (folder) => readdirSync(folder).filter((f) => PICTURE.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map((f) => join(folder, f))

// A video, one image, or a folder of images. For a folder, numbered copies go to `work`.
export function source(path, { work, fps } = {}) {
  if (!existsSync(path)) refuse(`Not found: ${path}`)
  let input = ['-i', resolve(path)], probed = resolve(path), count
  if (statSync(path).isDirectory()) {
    const list = pictures(path), ext = extname(list[0] ?? '').toLowerCase()
    if (!list.length) refuse(`No image in ${path}`)
    if (list.some((f) => extname(f).toLowerCase() !== ext)) refuse(`${path} mixes image types. Use one.`)
    list.forEach((f, i) => copyFileSync(f, join(work, `${String(i + 1).padStart(5, '0')}${ext}`)))
    count = list.length; fps ??= 24; probed = join(work, `00001${ext}`)
    input = ['-framerate', String(fps), '-i', join(work, `%05d${ext}`)]
  }
  const data = JSON.parse(run('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height,avg_frame_rate,pix_fmt,codec_name,color_space,color_transfer:stream_tags=alpha_mode:format=duration', '-of', 'json', probed]))
  const s = data.streams?.find((x) => x.codec_type === 'video') ?? refuse(`No picture in ${path}`)
  const [a, b] = s.avg_frame_rate.split('/').map(Number), alpha = /^(yuva|rgba|bgra|argb|abgr|gbrap|ya|pal8)/.test(s.pix_fmt) || s.tags?.alpha_mode === '1'
  if (alpha && /^vp[89]$/.test(s.codec_name)) input = ['-c:v', `libvpx${s.codec_name === 'vp9' ? '-vp9' : ''}`, ...input]
  const rate = count ? fps : a / b || 25
  return {
    path, input, alpha, count, width: s.width, height: s.height, fps: rate, length: count ? count / rate : +data.format.duration || 1 / rate,
    sound: data.streams.some((x) => x.codec_type === 'audio'), hdr: /^(smpte2084|arib-std-b67)$/.test(s.color_transfer),
    // Without a label, a video is read as browsers do, by its height.
    matrix: /^yuv/.test(s.pix_fmt) ? { bt709: 'bt709', smpte170m: 'bt601', bt470bg: 'bt601', bt2020nc: 'bt2020', bt2020c: 'bt2020' }[s.color_space] ?? (/^(mjpeg|webp)$/.test(s.codec_name) || s.height < 720 ? 'bt601' : 'bt709') : null,
  }
}
// Transparent images are resized with their colours weighted, or hidden pixels would show at the edges.
export const scale = (s, w, h) => {
  const read = s.matrix ? `:in_color_matrix=${s.matrix}` : ''
  return s.alpha ? `scale=iw:ih${read},format=gbrap,premultiply=inplace=1,scale=${w}:${h}:flags=lanczos,unpremultiply=inplace=1` : `scale=${w}:${h}:flags=lanczos${read}`
}
// [0,1,2,5,6] → an ffmpeg expression that keeps these images.
export const only = (list) => {
  const parts = []
  for (const n of list) { const p = parts.at(-1); if (p && p[1] === n - 1) p[1] = n; else parts.push([n, n]) }
  return `select='${parts.map(([a, b]) => `between(n\\,${a}\\,${b})`).join('+')}'`
}

// Decoded images in memory, for small sizes: [Buffer rgba, …]
export function decode(s, w, h, { filter = '' } = {}) {
  const all = run('ffmpeg', ['-v', 'error', ...s.input, '-an', '-vf', `${filter ? filter + ',' : ''}${scale(s, w, h)},format=rgba`, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { binary: true })
  return Array.from({ length: Math.floor(all.length / (w * h * 4)) }, (_, i) => all.subarray(i * w * h * 4, (i + 1) * w * h * 4))
}
// The same from a raw file, one image at a time, for large sizes.
export function* stored(file, w, h) {
  const f = openSync(file, 'r'), size = w * h * 4
  try { for (let i = 0; ; i++) { const image = Buffer.alloc(size); if (readSync(f, image, 0, size, i * size) < size) return; yield image } } finally { closeSync(f) }
}
export const raw = (w, h, fps = 1) => ['-f', 'rawvideo', '-pix_fmt', 'rgba', '-video_size', `${w}x${h}`, '-framerate', String(fps)]
export const save = (image, w, h, file, args = []) => run('ffmpeg', ['-v', 'error', '-y', ...raw(w, h), '-i', '-', '-frames:v', '1', ...args, '-update', '1', file], { input: image })
export const webp = (quality) => ['-c:v', 'libwebp', '-pix_fmt', 'bgra', '-quality', String(Math.round(50 + quality * 4)), '-compression_level', '6']

// ---- A background of one colour. The same calculation is in assets/player.js: change both together.
export const LIMITS = { solid: 0.06, clear: 0.86 }
const excess = (r, g, b, green) => green ? g - Math.max(r, b) : Math.min(r, b) - g
const median = (a) => a.sort((x, y) => x - y)[a.length >> 1]
function border(image, w, h) {
  const out = [], band = Math.max(1, Math.min(6, Math.round(h / 60)))
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < band || y < band || x >= w - band || y >= h - band) out.push((y * w + x) * 4)
  return out
}
export function findKey(images, w, h) {
  const at = border(images[0], w, h), [r, g, b] = [0, 1, 2].map((c) => median(images.map((m) => median(at.map((i) => m[i + c])))))
  if (Math.max(excess(r, g, b, true), excess(r, g, b, false)) < 40) refuse(`The edge of the picture is rgb(${r}, ${g}, ${b}): neither green nor magenta. Only these two backgrounds can be removed.`)
  const spread = images.map((m) => { const d = at.map((i) => Math.max(Math.abs(m[i] - r), Math.abs(m[i + 1] - g), Math.abs(m[i + 2] - b))).sort((x, y) => x - y); return d[Math.floor(d.length * 0.95)] })
  return { colour: [r, g, b], ...LIMITS, uneven: Math.max(...spread) }
}
// Takes the background's share out of each pixel. What is left has its own colour, even on a soft edge.
export function cutOut(image, { colour: [R, G, B], solid, clear }) {
  const green = G > R, full = excess(R, G, B, green)
  for (let i = 0; i < image.length; i += 4) {
    const share = (excess(image[i], image[i + 1], image[i + 2], green) / full - solid) / (clear - solid), a = 1 - clamp(share)
    let r = Math.max(0, image[i] - (1 - a) * R), g = Math.max(0, image[i + 1] - (1 - a) * G), b = Math.max(0, image[i + 2] - (1 - a) * B)
    const tint = Math.max(0, excess(r, g, b, green))
    if (green) g -= tint; else { r -= tint; b -= tint }
    const k = a > 0.02 ? 1 / a : 0
    image[i] = Math.min(255, r * k); image[i + 1] = Math.min(255, g * k); image[i + 2] = Math.min(255, b * k); image[i + 3] = k ? Math.round(a * image[i + 3]) : 0
  }
  return image
}
// After removal: is the edge of the picture empty, and is the subject solid inside?
export function cutFaults(image, w, h) {
  const at = border(image, w, h), left = at.filter((i) => image[i + 3] > 8).length / at.length, d = Math.max(3, Math.round(w / 120))
  let visible = 0, holes = 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = image[(y * w + x) * 4 + 3]
    if (a < 13) continue
    visible++
    if (a > 242) continue
    let edge = false // a half-transparent pixel is normal only beside empty ones
    for (let j = -1; j < 2 && !edge; j++) for (let i = -1; i < 2 && !edge; i++) edge = image[(clamp(y + j * d, 0, h - 1) * w + clamp(x + i * d, 0, w - 1)) * 4 + 3] < 13
    if (!edge) holes++
  }
  return { left, holes: visible ? holes / visible : 0, empty: !visible }
}

// ---- Measures
export function box(image, w, h, least = 16) {
  let l = w, t = h, r = -1, b = -1
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (image[(y * w + x) * 4 + 3] >= least) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; b = y }
  return r < 0 ? null : { left: l, top: t, right: r + 1, bottom: b + 1, width: r + 1 - l, height: b + 1 - t, x: (l + r + 1) / 2, y: (t + b + 1) / 2 }
}
const over = (image, i, c) => (image[i + c] * image[i + 3] + 255 * (255 - image[i + 3])) / 255
// Mean difference between two images on white, from 0 to 1.
export function gap(a, b) {
  let n = 0
  for (let i = 0; i < a.length; i += 4) for (let c = 0; c < 3; c++) n += Math.abs(over(a, i, c) - over(b, i, c))
  return n / (a.length / 4) / 765
}
// The largest difference in one tile of 8 × 8: a small part that moves is lost in the average of the whole image.
export function busiest(a, b, w, h) {
  let most = 0
  for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) {
    let n = 0, count = 0
    for (let j = y; j < Math.min(h, y + 8); j++) for (let i = x; i < Math.min(w, x + 8); i++, count++) for (let c = 0, k = (j * w + i) * 4; c < 3; c++) n += Math.abs(over(a, k, c) - over(b, k, c))
    most = Math.max(most, n / count / 765)
  }
  return most
}
export const alike = (a, b, w, h, limit) => busiest(a, b, w, h) < limit
// Structure compared window by window, on an 8 × 8 grid. 1 means identical.
export function likeness(a, b, w, h) {
  const grey = (m, i) => 0.299 * over(m, i, 0) + 0.587 * over(m, i, 1) + 0.114 * over(m, i, 2)
  let total = 0
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    let n = 0, sa = 0, sb = 0, aa = 0, bb = 0, ab = 0
    for (let y = Math.floor(j * h / 8); y < Math.floor((j + 1) * h / 8); y++) for (let x = Math.floor(i * w / 8); x < Math.floor((i + 1) * w / 8); x++) {
      const k = (y * w + x) * 4, p = grey(a, k), q = grey(b, k)
      n++; sa += p; sb += q; aa += p * p; bb += q * q; ab += p * q
    }
    const ma = sa / n, mb = sb / n
    total += (2 * ma * mb + 6.5) * (2 * (ab / n - ma * mb) + 58.5) / ((ma * ma + mb * mb + 6.5) * (aa / n - ma * ma + bb / n - mb * mb + 58.5))
  }
  return { ssim: total / 64, gap: gap(a, b) }
}
export const JOIN = { ssim: 0.97, gap: 0.04 }
export const joined = (r) => r.ssim >= JOIN.ssim && r.gap <= JOIN.gap

export function examine(images, w, h) {
  const seen = images.map((m) => {
    let light = 0, weight = 0
    for (let i = 0; i < m.length; i += 4) { light += (0.299 * m[i] + 0.587 * m[i + 1] + 0.114 * m[i + 2]) * m[i + 3]; weight += m[i + 3] }
    return { light: weight ? light / weight / 255 : 0, box: box(m, w, h) }
  }), faults = []
  const add = (image, fault, value) => faults.push({ image, fault, ...(value !== undefined && { value: +value.toFixed(3) }) })
  seen.forEach((s, i) => {
    if (!s.box) return add(i, 'empty')
    const p = seen[i - 1]
    if (!p?.box) return
    const move = Math.hypot((s.box.x - p.box.x) / w, (s.box.y - p.box.y) / h), size = Math.abs(s.box.height - p.box.height) / h, same = alike(images[i - 1], images[i], w, h, 0.004)
    if (same) add(i, 'same as the one before', gap(images[i - 1], images[i]))
    if (Math.abs(s.light - p.light) > 0.12) add(i, 'flash', Math.abs(s.light - p.light))
    if (size > 0.08) add(i, 'size jumps', size)
    if (move > 0.08) add(i, 'position jumps', move)
  })
  return faults
}

// ---- A sheet of numbered images, to look at in one go
const DIGITS = [[7, 5, 5, 5, 7], [2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 3, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 1, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]]
export function sheet(images, w, h, file, { columns = 8, labels, backs = [null] } = {}) {
  const cols = Math.min(columns, images.length), rows = Math.ceil(images.length / cols), band = 14, W = cols * w + 1 & ~1, H = rows * backs.length * (h + band) + 1 & ~1
  const out = Buffer.alloc(W * H * 4, 255)
  backs.forEach((back, s) => images.forEach((m, n) => {
    const X = n % cols * w, Y = (s * rows + Math.floor(n / cols)) * (h + band)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, o = ((Y + y) * W + X + x) * 4, a = m[i + 3] / 255, square = (x >> 3) + (y >> 3) & 1 ? 214 : 245
      for (let c = 0; c < 3; c++) out[o + c] = m[i + c] * a + (back ? back[c] : square) * (1 - a)
    }
    for (let y = h; y < h + band; y++) out.fill(0, ((Y + y) * W + X) * 4, ((Y + y) * W + X + w) * 4)
    ;[...String(labels?.[n] ?? n)].forEach((d, p) => DIGITS[d].forEach((bits, y) => { for (let x = 0; x < 3; x++) if (bits >> 2 - x & 1) for (let q = 0; q < 4; q++) out.fill(255, ((Y + h + 2 + y * 2 + (q >> 1)) * W + X + 4 + p * 8 + x * 2 + (q & 1)) * 4, ((Y + h + 2 + y * 2 + (q >> 1)) * W + X + 5 + p * 8 + x * 2 + (q & 1)) * 4) }))
  }))
  save(out, W, H, file, ['-q:v', '3'])
}
export const spread = (list, most) => list.length <= most ? list : Array.from({ length: most }, (_, i) => list[Math.round(i * (list.length - 1) / (most - 1))])
