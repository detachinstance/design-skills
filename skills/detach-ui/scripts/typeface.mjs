#!/usr/bin/env node
// Which free typeface looks most like the lettering in a picture? Draws the same words in each candidate and compares the shapes.
// Exit codes: 0 a close one was found, 1 nothing close, 2 could not run.
import { existsSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { dataUrl, drawSheet, openBrowser, stop } from './browser.mjs'

const FAMILIES = ['Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Nunito', 'Work Sans', 'DM Sans', 'Manrope', 'Plus Jakarta Sans', 'Outfit', 'Sora', 'Space Grotesk', 'Archivo', 'Public Sans', 'IBM Plex Sans', 'Figtree', 'Raleway', 'Josefin Sans', 'Jost', 'League Spartan', 'Rubik', 'Karla', 'Oswald', 'Bebas Neue', 'Barlow Condensed', 'League Gothic', 'Anton', 'Playfair Display', 'Cormorant Garamond', 'EB Garamond', 'Lora', 'Merriweather', 'Libre Baskerville', 'Libre Caslon Text', 'Crimson Pro', 'Fraunces', 'DM Serif Display', 'Bodoni Moda', 'Instrument Serif', 'Roboto Slab', 'Zilla Slab', 'Abril Fatface', 'IBM Plex Mono', 'JetBrains Mono', 'Space Mono', 'Pacifico', 'Caveat', 'Comfortaa']
const HELP = `Usage: node typeface.mjs <picture> --text "<the words, exactly>" [options]
  --zone x,y,w,h      where the words are. One line of text, nothing else
  --try "A:700, B"    candidates, with a weight if you can tell. Default: ${FAMILIES.length} well-known families
  --weights 400,700   weights to try when a candidate gives none
  --installed         only fonts of this computer. Nothing is requested from the network
  --out <file>        the picture above the six closest (default typeface.png)
  --playwright <folder>   --json   --help
Without --installed, the names of the candidates are requested from Google Fonts. The picture and the words stay here.`

let o, file
try {
  const read = parseArgs({ allowPositionals: true, options: { text: { type: 'string' }, zone: { type: 'string' }, try: { type: 'string' }, weights: { type: 'string', default: '400,700' }, installed: { type: 'boolean' }, out: { type: 'string', default: 'typeface.png' }, playwright: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  o = read.values; [file] = read.positionals
} catch (e) { stop(`${e.message}\nSee --help.`) }
if (o.help) { console.log(HELP); process.exit(0) }
if (!file || !o.text?.trim()) stop(HELP)
if (!existsSync(file)) stop(`Not found: ${file}`)
const zone = o.zone?.split(',').map(Number)
if (zone && (zone.length !== 4 || zone.some((n) => !(n >= 0)) || !zone[2] || !zone[3])) stop('Write --zone like 40,60,500,120')
const weights = o.weights.split(',').map(Number)
if (weights.some((w) => !(w >= 1 && w <= 1000))) stop('--weights goes from 1 to 1000')
if (o.installed && !o.try) stop('--installed needs --try: this script does not list the fonts of the computer')
const wanted = (o.try ?? FAMILIES.join(',')).split(',').map((t) => t.trim()).filter(Boolean).flatMap((t) => { const [, family, w] = t.match(/^(.*?)(?::(\d+))?$/); if (!/^[\w .'-]+$/.test(family)) stop(`Cannot read the font name "${family}"`); return (w ? [+w] : weights).map((weight) => ({ family, weight })) })
const out = resolve(o.out)
if (extname(out) !== '.png') stop('--out is a .png file')
if (existsSync(out)) stop(`${out} exists already. Choose another name.`)

const browser = await openBrowser(o.playwright)
let found
try {
  const page = await browser.newPage()
  await page.setContent('<!doctype html><title>x</title><body></body>')
  found = await page.evaluate(async ({ src, zone, text, wanted, installed }) => {
    const canvas = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) }); return [c, c.getContext('2d', { willReadFrequently: true })] }
    const image = new Image(); image.src = src; await image.decode()
    const [x, y, w, h] = zone ?? [0, 0, image.width, image.height]
    if (x + w > image.width || y + h > image.height) return { error: 'The zone leaves the picture' }
    const [c, g] = canvas(w, h); g.drawImage(image, x, y, w, h, 0, 0, w, h)
    const d = g.getImageData(0, 0, c.width, c.height), edge = [[], [], []]
    // The ground is the middle colour of the border; ink is what differs from it.
    for (let i = 0; i < c.width * c.height; i++) { const px = i % c.width, py = (i / c.width) | 0; if (!px || !py || px === c.width - 1 || py === c.height - 1) for (let k = 0; k < 3; k++) edge[k].push(d.data[i * 4 + k]) }
    const ground = edge.map((e) => e.sort((a, b) => a - b)[e.length >> 1])
    const dist = Float32Array.from({ length: c.width * c.height }, (_, i) => Math.hypot(...ground.map((v, k) => d.data[i * 4 + k] - v))), most = dist.reduce((a, b) => Math.max(a, b), 0)
    if (most < 40) return { error: 'No lettering stands out from its ground in this zone' }
    for (let i = 0; i < dist.length; i++) d.data.set([0, 0, 0, Math.min(255, dist[i] / most * 255)], i * 4)
    g.putImageData(d, 0, 0)
    const box = (cv) => { const p = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let a = cv.width, b = cv.height, q = -1, r = -1; for (let i = 0; i < cv.width * cv.height; i++) if (p[i * 4 + 3] > 110) { const u = i % cv.width, v = (i / cv.width) | 0; a = Math.min(a, u); q = Math.max(q, u); b = Math.min(b, v); r = Math.max(r, v) } return q < 0 ? null : [a, b, q - a + 1, r - b + 1] }
    const cells = (cv, b, tw, th) => { const [k, kg] = canvas(tw, th); kg.imageSmoothingQuality = 'high'; kg.drawImage(cv, ...b, 0, 0, tw, th); const p = kg.getImageData(0, 0, tw, th).data; return Float32Array.from({ length: tw * th }, (_, i) => p[i * 4 + 3] / 255) }
    const rb = box(c), th = 56, tw = Math.max(8, Math.round(rb[2] / rb[3] * th)), ref = cells(c, rb, tw, th), results = [], absent = new Set()
    await Promise.all(wanted.map(({ family, weight }) => installed ? 0 : new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}`; l.onload = ok; l.onerror = ok; setTimeout(ok, 8000); document.head.append(l) })))
    const [probe, pg] = canvas(10, 10); const width = (font) => { pg.font = font; return pg.measureText(text + 'mwi1').width }
    for (const { family, weight } of wanted) {
      const font = `${weight} 120px "${family}"`
      if (!installed && !(await Promise.race([document.fonts.load(font, text), new Promise((r) => setTimeout(r, 8000, []))]).catch(() => [])).length) { absent.add(`${family} ${weight}`); continue }
      if (installed && ['serif', 'monospace'].every((f) => width(`${font}, ${f}`) === width(`${weight} 120px ${f}`))) { absent.add(`${family} ${weight}`); continue }
      pg.font = font
      const [cv, cg] = canvas(pg.measureText(text).width + 120, 260); cg.font = font; cg.fillText(text, 60, 170)
      const b = box(cv); if (!b) continue
      const now = cells(cv, b, tw, th); let both = 0, any = 0
      for (let i = 0; i < ref.length; i++) { both += Math.min(ref[i], now[i]); any += Math.max(ref[i], now[i]) }
      const wide = b[2] / b[3] / (rb[2] / rb[3])
      results.push({ family, weight, likeness: Math.round(both / any * Math.max(0, 1 - Math.abs(Math.log(wide))) * 100), 'width compared with the picture, %': Math.round(wide * 100), src: (() => { const [s, sg] = canvas(b[2] + 40, b[3] + 40); sg.fillStyle = '#fff'; sg.fillRect(0, 0, s.width, s.height); sg.drawImage(cv, ...b, 20, 20, b[2], b[3]); return s.toDataURL() })() })
    }
    const [s, sg] = canvas(rb[2] + rb[3] * 0.4, rb[3] * 1.4); sg.fillStyle = '#fff'; sg.fillRect(0, 0, s.width, s.height); sg.drawImage(c, ...rb, rb[3] * 0.2, rb[3] * 0.2, rb[2], rb[3])
    return { results: results.sort((a, b) => b.likeness - a.likeness), absent: [...absent], picture: s.toDataURL() }
  }, { src: dataUrl(file), zone, text: o.text.trim(), wanted, installed: o.installed })
  if (found.error) throw new Error(found.error)
  if (!found.results.length) throw new Error(o.installed ? 'None of these fonts is installed' : 'No candidate could be loaded. Is there a network?')
  await drawSheet(browser, [{ label: 'The picture', src: found.picture }, ...found.results.slice(0, 6).map((r) => ({ label: `${r.family} ${r.weight}, ${r.likeness} %`, src: r.src }))], out, { columns: 1, cell: 700 })
} catch (e) { await browser.close(); stop(`Could not finish: ${e.message.split('\n')[0]}`) }
await browser.close()
const top = found.results.slice(0, 6).map(({ src, ...r }) => r), close = top[0].likeness >= 70
if (o.json) console.log(JSON.stringify({ sheet: out, closest: top, absent: found.absent }, null, 2))
else {
  for (const r of top) console.log(`${String(r.likeness).padStart(3)} %  ${r.family} ${r.weight}, width ${r['width compared with the picture, %']} %`)
  if (found.absent.length) console.log(`Not available: ${found.absent.slice(0, 12).join(', ')}${found.absent.length > 12 ? ` and ${found.absent.length - 12} more` : ''}`)
  console.log(`${close ? '' : 'Nothing close among these. Try other candidates.\n'}Compare the letters yourself: ${out}`)
}
process.exitCode = close ? 0 : 1
