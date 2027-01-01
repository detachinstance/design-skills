#!/usr/bin/env node
// Prepares, measures and joins images with the browser already installed. Originals are never changed.
// Exit codes: 0 done, 1 done with something to look at, 2 could not run.
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'
import { dataUrl, openBrowser, stop } from './browser.mjs'

const HELP = `Usage: node image.mjs <prepare | measure | join> <image…> [options]

prepare   lighter copies for a page, with the <img> tag to paste
  --widths 480,960,1600   never enlarged (default 1600)
  --crop 16:9  --focus 50%,30%   which part to keep (default 50%,50%)
  --trim                  remove the fully transparent border
  --format webp|jpeg|png  --quality 82
  --sizes "<value>"       for the tag (100vw)
  --out <folder>          default web-images. A taken name gets a number.

measure   read colours and proportions from a reference image
  --colour name=x,y,w,h   middle colour of a zone. Repeatable
  --box name=x,y,w,h      its share of the image. Repeatable
  --css-width 1440        also in the pixels of a page this wide
  --cut name=x,y,w,h      save the zone as PNG in --out. Repeatable
  --clear "#ffffff"       with --cut: make this background transparent

join      before and after, or several versions, on one image
  --label <text>          one per image, in order
  --shared 240,300        width of the same element in each image, to give all the same scale
  --zone x,y,w,h          same part of each, after scaling to the first image
  --out <file>            default joined.png

--playwright <folder>   --json   --help`

let o, command, files
try {
  const many = { type: 'string', multiple: true, default: [] }
  const read = parseArgs({ allowPositionals: true, options: { widths: { type: 'string', default: '1600' }, crop: { type: 'string' }, focus: { type: 'string', default: '50%,50%' }, trim: { type: 'boolean' }, format: { type: 'string', default: 'webp' }, quality: { type: 'string', default: '82' }, sizes: { type: 'string', default: '100vw' }, out: { type: 'string' }, colour: many, box: many, cut: many, 'css-width': { type: 'string' }, clear: { type: 'string' }, label: many, shared: { type: 'string' }, zone: { type: 'string' }, playwright: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  o = read.values; [command, ...files] = read.positionals
} catch (e) { stop(`${e.message}\nSee --help.`) }
if (o.help) { console.log(HELP); process.exit(0) }
if (!/^(prepare|measure|join)$/.test(command ?? '') || !files.length) stop(HELP)

const numbers = (text, count, what) => {
  const n = text.split(',').map((s) => Number(s.trim().replace(/px$/, '')))
  return n.every((x) => Number.isFinite(x) && x >= 0) && (!count || n.length === count) && (count !== 4 || (n[2] > 0 && n[3] > 0)) ? n : stop(`Cannot read ${what} "${text}"`)
}
const zones = (list, what) => list.map((z) => { const m = z.match(/^([\w-]+)=(.+)$/) ?? stop(`Write --${what} like header=0,0,400,80`); return { name: m[1], area: numbers(m[2], 4, '--' + what) } })
files = files.flatMap((f) => !existsSync(f) ? stop(`Not found: ${f}`) : statSync(f).isDirectory() ? readdirSync(f).filter((n) => /\.(png|jpe?g|webp)$/i.test(n)).sort().map((n) => join(f, n)) : [f])
const free = (file) => { const e = extname(file), stem = file.slice(0, file.length - e.length); for (let n = 2; existsSync(file); n++) file = `${stem}-${n}${e}`; return file }
const hex = (c) => /^#[\da-f]{6}$/i.test(c) ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : stop(`Write the colour like #ffffff, not "${c}"`)

// Everything is checked before a browser starts.
const widths = [...new Set(numbers(o.widths, 0, '--widths'))].sort((a, b) => a - b)
if (widths.some((w) => w < 1)) stop('--widths needs positive numbers')
const ratio = o.crop ? (() => { const m = o.crop.match(/^(\d+(?:\.\d+)?)[:/](\d+(?:\.\d+)?)$/); return m && +m[1] && +m[2] ? m[1] / m[2] : stop('Write --crop like 16:9') })() : 0
const focus = numbers(o.focus.replaceAll('%', ''), 2, '--focus').map((n) => Math.min(100, n) / 100)
if (!/^(webp|jpeg|png)$/.test(o.format)) stop('--format is webp, jpeg or png')
const quality = numbers(o.quality, 1, '--quality')[0]
if (quality < 1 || quality > 100) stop('--quality goes from 1 to 100')
const colours = zones(o.colour, 'colour'), boxes = zones(o.box, 'box'), cuts = zones(o.cut, 'cut'), clear = o.clear && hex(o.clear)
const cssWidth = o['css-width'] ? numbers(o['css-width'], 1, '--css-width')[0] : 0
const shared = o.shared && numbers(o.shared, files.length, '--shared'), zone = o.zone && numbers(o.zone, 4, '--zone')
if (shared?.some((n) => !n)) stop('--shared needs positive numbers')
if (command === 'measure' && files.length > 1) stop('measure reads one image at a time')

const browser = await openBrowser(o.playwright)
const results = []; let odd = 0
try {
  const page = await browser.newPage()
  await page.evaluate(() => {
    window.open_ = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i }
    window.canvas = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) }); return [c, c.getContext('2d', { willReadFrequently: true })] }
  })
  if (command === 'prepare') {
    const folder = resolve(o.out ?? 'web-images'); mkdirSync(folder, { recursive: true })
    for (const f of files) {
      const r = await page.evaluate(async ({ src, widths, ratio, focus, trim, format, quality }) => {
        const image = await open_(src), [all, g] = canvas(image.width, image.height); g.drawImage(image, 0, 0)
        const px = g.getImageData(0, 0, all.width, all.height).data
        let clear = false, x0 = all.width, y0 = all.height, x1 = -1, y1 = -1
        for (let i = 3, n = 0; i < px.length; i += 4, n++) { if (px[i] < 255) clear = true; if (px[i]) { const x = n % all.width, y = (n / all.width) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } }
        if (clear && format === 'jpeg') return { error: 'it is transparent, use webp or png' }
        let [x, y, w, h] = trim && x1 >= 0 ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : [0, 0, all.width, all.height]
        if (ratio) { const nw = Math.min(w, h * ratio), nh = nw / ratio; x += (w - nw) * focus[0]; y += (h - nh) * focus[1]; w = nw; h = nh }
        const made = []
        for (const width of new Set(widths.map((v) => Math.min(v, Math.round(w))))) {
          const [c, k] = canvas(width, width * h / w); k.imageSmoothingQuality = 'high'
          k.drawImage(all, x, y, w, h, 0, 0, c.width, c.height)
          made.push({ width: c.width, height: c.height, data: c.toDataURL('image/' + format, quality).split(',')[1] })
        }
        return { made }
      }, { src: dataUrl(f), widths, ratio, focus, trim: o.trim, format: o.format, quality: quality / 100 }).catch((e) => ({ error: e.message.split('\n')[0] }))
      if (r.error) { odd++; results.push({ from: f, problem: r.error }); continue }
      const before = statSync(f).size, made = r.made.map((m) => {
        const file = free(join(folder, `${basename(f, extname(f))}-${m.width}.${o.format === 'jpeg' ? 'jpg' : o.format}`)), bytes = Buffer.from(m.data, 'base64')
        writeFileSync(file, bytes); return { file, width: m.width, height: m.height, kb: Math.ceil(bytes.length / 1024), heavier: bytes.length > before }
      })
      const web = (p) => relative(process.cwd(), p).split(sep).map(encodeURIComponent).join('/'), big = made.at(-1)
      if (made.some((m) => m.heavier || m.kb > 500)) odd++
      results.push({ from: f, kb: Math.ceil(before / 1024), made, tag: `<img src="${web(big.file)}"${made.length > 1 ? ` srcset="${made.map((m) => `${web(m.file)} ${m.width}w`).join(', ')}" sizes="${o.sizes.replaceAll('"', '&quot;')}"` : ''} width="${big.width}" height="${big.height}" alt="">` })
    }
  } else if (command === 'measure') {
    const r = await page.evaluate(async ({ src, colours, cuts, clear }) => {
      const image = await open_(src), [all, g] = canvas(image.width, image.height); g.drawImage(image, 0, 0)
      const inside = (a) => a[0] + a[2] <= all.width && a[1] + a[3] <= all.height
      const middle = (a) => { const d = g.getImageData(...a).data, c = [[], [], []]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) c[k].push(d[i + k]); return '#' + c.map((v) => v.sort((p, q) => p - q)[v.length >> 1].toString(16).padStart(2, '0')).join('') }
      return { width: all.width, height: all.height, colours: colours.map((z) => ({ name: z.name, colour: inside(z.area) ? middle(z.area) : null })), cuts: cuts.map((z) => {
        if (!inside(z.area)) return { name: z.name }
        const [c, k] = canvas(z.area[2], z.area[3]), d = g.getImageData(...z.area)
        // Distance to the background gives the transparency, so edges stay soft.
        if (clear) for (let i = 0; i < d.data.length; i += 4) { const far = Math.max(...clear.map((v, j) => Math.abs(d.data[i + j] - v))); if (far < 48) d.data[i + 3] = Math.max(0, (far - 8) / 40) * 255 }
        k.putImageData(d, 0, 0); return { name: z.name, data: c.toDataURL().split(',')[1] }
      }) }
    }, { src: dataUrl(files[0]), colours, cuts, clear })
    const share = (n, of) => +(n / of * 100).toFixed(1)
    results.push({ image: files[0], width: r.width, height: r.height, colours: r.colours,
      boxes: boxes.map(({ name, area: [x, y, w, h] }) => ({ name, 'percent of image': [share(x, r.width), share(y, r.height), share(w, r.width), share(h, r.height)], ...(cssWidth && { 'page pixels': [x, y, w, h].map((v) => Math.round(v * cssWidth / r.width)) }) })),
      cut: r.cuts.map((c) => { if (!c.data) return { name: c.name, problem: 'outside the image' }; const folder = resolve(o.out ?? 'cut'); mkdirSync(folder, { recursive: true }); const file = free(join(folder, c.name + '.png')); writeFileSync(file, Buffer.from(c.data, 'base64')); return { name: c.name, file } }) })
    odd += r.colours.filter((c) => !c.colour).length + r.cuts.filter((c) => !c.data).length
  } else {
    const data = await page.evaluate(async ({ srcs, labels, shared, zone }) => {
      const images = await Promise.all(srcs.map(open_)), k = images.map((_, i) => shared ? shared[0] / shared[i] : 1)
      if (zone && images.some((m, i) => zone[0] + zone[2] > m.width * k[i] + 1 || zone[1] + zone[3] > m.height * k[i] + 1)) return null
      const size = images.map((m, i) => zone ? [zone[2], zone[3]] : [m.width * k[i], m.height * k[i]]), gap = 24, band = labels.length ? 56 : 0
      const [c, g] = canvas(size.reduce((s, [w]) => s + w + gap, gap), Math.max(...size.map(([, h]) => h)) + band + gap * 2)
      g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#111'; g.font = '28px system-ui'
      let x = gap
      images.forEach((m, i) => { const [w, h] = size[i]; if (labels[i]) g.fillText(labels[i], x, gap + 28, w); g.drawImage(m, zone ? zone[0] / k[i] : 0, zone ? zone[1] / k[i] : 0, w / k[i], h / k[i], x, gap + band, w, h); x += w + gap })
      return c.toDataURL().split(',')[1]
    }, { srcs: files.map(dataUrl), labels: o.label, shared, zone })
    if (!data) throw new Error('--zone leaves at least one of the images')
    const to = resolve(o.out ?? 'joined.png'), file = free(extname(to) ? to : join(to, 'joined.png')); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, Buffer.from(data, 'base64')); results.push({ file })
  }
} catch (e) { await browser.close(); stop(`Could not finish: ${e.message.split('\n')[0]}`) }
await browser.close()

if (o.json || command === 'measure') console.log(JSON.stringify(results, null, 2))
else for (const r of results) {
  if (r.file) console.log(r.file)
  else if (r.problem) console.log(`✗ ${r.from}: ${r.problem}`)
  else { console.log(`${r.from} (${r.kb} KB)`); for (const m of r.made) console.log(`  ${m.file}  ${m.width}x${m.height}  ${m.kb} KB${m.heavier ? '  · heavier than the original' : m.kb > 500 ? '  · heavy for a page' : ''}`); console.log(`  ${r.tag}`) }
}
process.exitCode = odd ? 1 : 0
