#!/usr/bin/env node
// Makes one page that shows how an atlas becomes an animation. Exit codes: 0 done, 2 could not.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import * as m from './media.mjs'

const HELP = `Usage: node explain.mjs <film.json of an atlas> <page.html> [options]
       node explain.mjs --atlas atlas.webp --images 96 --columns 12 <page.html> [options]
  --driver angle|x|drag|scroll|time   what moves the film, angle for a loop, drag otherwise
  --mode loop|back|once               with --driver time
  --screens 4                         window heights, with --driver scroll
  --film source.mp4                   shows the original film in a second tab
  --title "…"   --lang en|fr`

m.main(() => {
  const text = { type: 'string' }
  let r
  try { r = parseArgs({ allowPositionals: true, options: { atlas: text, images: text, columns: text, driver: text, mode: { ...text, default: 'loop' }, screens: { ...text, default: '4' }, film: text, title: text, lang: { ...text, default: 'en' }, help: { type: 'boolean', short: 'h' } } }) } catch (e) { m.refuse(`${e.message}\n\n${HELP}`) }
  const o = r.values, out = r.positionals.at(-1), from = o.atlas ? null : r.positionals[0]
  if (o.help) return console.log(HELP)
  if (!out || r.positionals.length !== (o.atlas ? 1 : 2)) m.refuse(HELP)
  if (existsSync(out)) m.refuse(`${out} exists already. Choose another name.`)
  const page = dirname(resolve(out)), address = (f) => { if (!existsSync(f)) m.refuse(`Not found: ${f}`); return relative(page, resolve(f)).split(sep).map(encodeURIComponent).join('/') }
  let film
  if (from) {
    if (!existsSync(from)) m.refuse(`Not found: ${from}`)
    film = JSON.parse(readFileSync(from, 'utf8'))
    if (film.kind !== 'atlas') m.refuse(`${from} describes a film. This page explains an atlas: prepare one with --use atlas.`)
    for (const k of ['file', 'poster', 'last']) if (film[k]) film[k] = address(resolve(dirname(from), film[k]))
  } else {
    const s = m.source(o.atlas), frames = m.number('images', o.images ?? '', 1), columns = m.number('columns', o.columns ?? '', 1), rows = Math.ceil(frames / columns)
    if (s.width % columns || s.height % rows) m.refuse(`${s.width} × ${s.height} pixels cannot be cut into ${columns} × ${rows} equal cells.`)
    film = { version: 1, kind: 'atlas', file: address(o.atlas), width: s.width / columns, height: s.height / rows, columns, rows, frames, fps: 24, loop: o.driver === 'angle' }
  }
  const driver = o.driver ?? (film.loop ? 'angle' : 'drag'), title = o.title ?? (o.lang === 'fr' ? 'Une planche d’images devient une animation' : 'A sheet of images becomes an animation')
  if (!['angle', 'x', 'drag', 'scroll', 'time'].includes(driver)) m.refuse(`Unknown driver: ${driver}`)
  if (!['loop', 'back', 'once'].includes(o.mode)) m.refuse(`Unknown mode: ${o.mode}`)
  if (!['en', 'fr'].includes(o.lang)) m.refuse('--lang expects en or fr')
  const screens = m.number('screens', o.screens, 1), asset = (f) => readFileSync(fileURLToPath(new URL(`../assets/${f}`, import.meta.url)), 'utf8')
  if (driver === 'scroll' && film.frames / screens < 24) console.log(`Note: ${(film.frames / screens).toFixed(1)} images per window height. Under 24, the scroll looks like steps.`)
  const plain = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const parts = { LANG: o.lang, TITLE: plain(title), DATA: JSON.stringify({ film, driver, mode: o.mode, screens, source: o.film && address(o.film), lang: o.lang }).replace(/</g, '\\u003c'), PLAYER: asset('player.js').replace(/^export /gm, '') }
  writeFileSync(out, asset('explainer.html').replace(/\{\{([A-Z]+)\}\}/g, (_, k) => parts[k]))
  console.log(`${out}: ${film.frames} images, driver ${driver}`)
})
