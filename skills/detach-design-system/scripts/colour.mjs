#!/usr/bin/env node
// Colours as text: reading, distance and contrast. Formulas: CSS Color 4 (OKLab) and WCAG 2.2 (relative luminance).
// Run by itself, it says which status or chart colours look alike to colour-blind people. Usage: see HELP.
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const NAMED = { white: 'fff', black: '000', red: 'f00', blue: '00f', green: '008000', yellow: 'ff0', orange: 'ffa500', purple: '800080', gray: '808080', grey: '808080', silver: 'c0c0c0', navy: '000080', teal: '008080', maroon: '800000', olive: '808000', lime: '0f0', aqua: '0ff', cyan: '0ff', fuchsia: 'f0f', magenta: 'f0f', pink: 'ffc0cb', gold: 'ffd700', tomato: 'ff6347', coral: 'ff7f50', crimson: 'dc143c', indigo: '4b0082', beige: 'f5f5dc', ivory: 'fffff0', whitesmoke: 'f5f5f5', lightgray: 'd3d3d3', lightgrey: 'd3d3d3', darkgray: 'a9a9a9', darkgrey: 'a9a9a9', dimgray: '696969', rebeccapurple: '663399' }
const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
const toLinear = (c) => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
const toByte = (l) => clamp(255 * (l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055), 0, 255)
const part = (t, whole) => t === 'none' ? 0 : t.endsWith('%') ? parseFloat(t) / 100 * whole : parseFloat(t)
const turn = (t) => t === 'none' ? 0 : parseFloat(t) * (t.endsWith('turn') ? 360 : t.endsWith('rad') ? 180 / Math.PI : 1)

/** One plain sRGB colour { r, g, b, a } or null. Colours outside sRGB are clipped. */
export function parseColour(text) {
  const t = text.trim().toLowerCase().replace(/\s*!important$/, '')
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(t)?.[1] ?? NAMED[t]
  if (hex) {
    const h = hex.length < 5 ? [...hex].map((c) => c + c).join('') : hex, n = (i) => parseInt(h.slice(i, i + 2), 16)
    return { r: n(0), g: n(2), b: n(4), a: h.length > 6 ? Math.round(n(6) / 2.55) / 100 : 1 }
  }
  const m = /^(rgba?|hsla?|oklch|oklab)\(([^()]*)\)$/.exec(t)
  if (!m) return null
  const p = m[2].split(/[\s,/]+/).filter(Boolean)
  if (p.length < 3 || p.length > 4 || p.some((x) => !/^(none|[-+]?\d*\.?\d+(e-?\d+)?(%|deg|turn|rad)?)$/.test(x))) return null
  const a = p[3] === undefined ? 1 : clamp(part(p[3], 1), 0, 1)
  if (m[1].startsWith('rgb')) { const [r, g, b] = p.map((x) => clamp(part(x, 255), 0, 255)); return { r, g, b, a } }
  if (m[1].startsWith('hsl')) {
    const h = ((turn(p[0]) % 360) + 360) % 360 / 30, s = parseFloat(p[1]) / 100, l = parseFloat(p[2]) / 100
    const f = (n) => { const k = (n + h) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) }
    return { r: f(0), g: f(8), b: f(4), a }
  }
  const L = part(p[0], 1), x = part(p[1], 0.4), angle = m[1] === 'oklch' ? turn(p[2]) * Math.PI / 180 : 0
  const A = m[1] === 'oklch' ? x * Math.cos(angle) : x, B = m[1] === 'oklch' ? x * Math.sin(angle) : part(p[2], 0.4)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, n = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return { r: toByte(4.0767416621 * l - 3.3077115913 * n + 0.2309699292 * s), g: toByte(-1.2684380046 * l + 2.6097574011 * n - 0.3413193965 * s), b: toByte(-0.0041960863 * l - 0.7034186147 * n + 1.707614701 * s), a }
}

function lab(c) {
  const [r, g, b] = [c.r, c.g, c.b].map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
export function distance(x, y) { const a = lab(x), b = lab(y); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }

const luminance = (c) => 0.2126 * toLinear(c.r) + 0.7152 * toLinear(c.g) + 0.0722 * toLinear(c.b)
export const contrast = (x, y) => { const [a, b] = [luminance(x), luminance(y)].sort((p, q) => q - p); return (a + 0.05) / (b + 0.05) }
export const composite = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 })
export const readable = (c) => '#' + [c.r, c.g, c.b].map((n) => Math.round(n).toString(16).padStart(2, '0')).join('') + (c.a < 1 ? ` at ${Math.round(c.a * 100)}%` : '')

/** The text colour moved towards black or white until it can be read on b, or null. */
export function nearestReadable(f, b, need) {
  const end = contrast({ r: 0, g: 0, b: 0 }, b) > contrast({ r: 255, g: 255, b: 255 }, b) ? 0 : 255
  for (let i = 1; i <= 50; i++) {
    const c = { a: 1 }
    for (const k of 'rgb') c[k] = Math.round(f[k] + (end - f[k]) * i / 50)
    if (contrast(c, b) >= need) return readable(c)
  }
  return null
}

/** The colours written in a value, once var() is removed. */
const LITERAL = new RegExp(`#[0-9a-f]{3,8}(?![\\w-])|\\b(?:rgba?|hsla?|oklch|oklab)\\([^()]*\\)|(?<![\\w.#$-])(?:${Object.keys(NAMED).join('|')})(?![\\w(-])`, 'gi')
export const literals = (value) => [...value.matchAll(LITERAL)].map((m) => ({ ...parseColour(m[0]), text: m[0] })).filter((c) => c.a > 0)

// Machado, Oliveira and Fernandes, "A Physiologically-based Model for Simulation of Color Vision Deficiency", IEEE TVCG 15(6), 2009.
// Their table at severity 1.0, the complete form, applied to linear sRGB: https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html
export const VISIONS = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
}
export function simulate(c, vision) {
  const from = [c.r, c.g, c.b].map(toLinear), [r, g, b] = VISIONS[vision].map((row) => toByte(row.reduce((n, k, i) => n + k * from[i], 0)))
  return { r, g, b, a: c.a }
}
/** Every pair of { name, colour }, with its OKLab distance for usual sight and for each vision, the closest pair first. */
export function comparePairs(list) {
  const out = []
  for (const [i, x] of list.entries()) for (const y of list.slice(i + 1)) {
    const seen = { usual: distance(x.colour, y.colour), ...Object.fromEntries(Object.keys(VISIONS).map((v) => [v, distance(simulate(x.colour, v), simulate(y.colour, v))])) }
    out.push({ pair: [x.name, y.name], colours: [x.colour, y.colour], seen, least: Math.min(...Object.values(seen)) })
  }
  return out.sort((a, b) => a.least - b.least)
}

const APART = 0.07 // the seven colours of Okabe and Ito, chosen for colour-blind readers, stay 0.076 apart or more; a usual red and green fall to 0.028
const HELP = `Usage: node colour.mjs name=colour name=colour [more] [--apart ${APART}] [--json]
  Example: node colour.mjs success=#388e3c error=#d32f2f "warning=oklch(80% 0.16 80)"
  --apart   distance in OKLab under which a pair is named. ${APART} is a hint, not a rule of a standard
Exit codes: 0 no close pair, 1 pairs to look at, 2 could not compare.`
function main(argv) {
  const list = []
  let apart = APART, json = false
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--help' || a === '-h') { console.log(HELP); return 0 }
    if (a === '--json') json = true
    else if (a === '--apart') { apart = Number(argv[++i]); if (!(apart > 0 && apart < 1)) throw new Error('--apart needs a number between 0 and 1.') }
    else if (a.startsWith('--')) throw new Error(`Unknown option: ${a}\n${HELP}`)
    else {
      const at = a.indexOf('='), text = a.slice(at + 1), colour = parseColour(text)
      if (!colour) throw new Error(`Cannot read this colour: ${text}`)
      if (colour.a < 1) throw new Error(`${text} lets the background through. Give the colour people see, once laid on it.`)
      list.push({ name: at > 0 ? a.slice(0, at) : text, colour })
    }
  }
  if (list.length < 2) throw new Error(HELP)
  const all = comparePairs(list), close = all.filter((p) => p.least < apart)
  if (json) console.log(JSON.stringify({ method: 'Machado, Oliveira, Fernandes 2009, severity 1.0', apart, pairs: all }, null, 2))
  else {
    for (const { pair, colours, seen } of close) console.log(`· ${pair.join(' and ')} are close: ${Object.entries(seen).filter(([, d]) => d < apart).map(([v, d]) => `${d.toFixed(3)} ${v === 'usual' ? 'with usual sight' : `in ${v} vision (${colours.map((c) => readable(simulate(c, v))).join(', ')})`}`).join('; ')}`)
    console.log(close.length ? `\n${close.length} of ${all.length} pairs under ${apart}, a hint. Add a word, a shape or a direct label, or move the lightness of one colour.` : `No pair under ${apart}, a hint. A colour alone still tells nothing to some people.`)
  }
  return close.length ? 1 : 0
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (e) { console.error(e.message); process.exitCode = 2 }
}
