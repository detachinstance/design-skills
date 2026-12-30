#!/usr/bin/env node
// Chooses the kind of file and the player from the contract. Exit codes: 0 fits, 1 something to change, 2 contract incomplete or unreadable.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import * as m from './media.mjs'

const HELP = `Usage: node choose.mjs [contract.json] [options]
Values come from the contract; an option replaces the contract's value.
  --background film|page        who owns the background
  --control follow|steps|time   how the film advances
  --space line|circle|grid|states
  --driver scroll|pointer|drag|touch|tilt|sound|data|state|time
  --images 96                   number of images (or seconds × fps in the contract)
  --display 640x360             largest size on the page, in CSS pixels
  --dpr 2                       screen density to serve
  --screens 4                   window heights the scroll covers
  --source 1920x1080            real size of the footage, measured
  --texture 4096  --memory 192  largest atlas side in pixels, open atlas in MB
  --film-from 180               from this many images, a line read in order becomes a film
  --per-screen 24               images wanted per window height of scroll
  --out choice.json             writes the answer (never replaces a file)`
const CHOICES = {
  background: ['film', 'page'], control: ['follow', 'steps', 'time'], space: ['line', 'circle', 'grid', 'states'],
  driver: ['scroll', 'pointer', 'drag', 'touch', 'tilt', 'sound', 'data', 'state', 'time'],
}
const PLAYERS = { scroll: 'scrollFilm', pointer: 'pointerFilm', drag: 'dragFilm', touch: 'dragFilm', tilt: 'tiltFilm', sound: 'valueFilm with soundLevel', data: 'valueFilm', state: 'valueFilm', time: 'autoFilm' }

export function choose(c) {
  const [w, h] = c.display.map((v) => Math.ceil(v * c.dpr)), across = Math.floor(c.texture / w), down = Math.floor(c.texture / h), room = across * down
  const memory = w * h * 4 * c.images / 1048576, fits = c.images <= room && memory <= c.memory, inOrder = c.control !== 'follow' || (c.space === 'line' && ['scroll', 'sound'].includes(c.driver))
  const reasons = [], problems = []
  let delivery
  const take = (d, why) => { delivery = d; reasons.push(why) }
  if (c.background === 'film') {
    take('plain film', 'The background belongs to the film: nothing to remove.')
    if (['grid', 'states'].includes(c.space)) problems.push('A film is one line of images. Make one film per state or direction, and choose for each.')
  } else if (c.space === 'grid') {
    take('atlas', 'Two directions need direct access to any image.')
    if (!fits) problems.push('The grid does not fit in one atlas: fewer positions, one atlas per axis, or a smaller display agreed with the user.')
  } else if (c.space === 'states') {
    take('atlas', 'States are separate; they do not follow each other in a film.')
    if (!fits) problems.push('All the states do not fit together: choose again for each state or transition.')
  } else if (!inOrder && fits) take('atlas', 'Any image may be asked for at any moment, and one atlas holds them all.')
  else if (inOrder && c.space === 'line' && c.images >= c.filmFrom) take('green film', `${c.images} images read in order: a film weighs far less.`)
  else if (!fits) take('green film', `They do not fit in one atlas: ${room ? `${Math.ceil(c.images / room)} sheets` : 'one image is larger than a sheet'}, ${Math.round(memory)} MB open.`)
  else take('atlas', 'Few images, small display: one atlas is the simplest.')
  if (c.source && (c.source[0] < w || c.source[1] < h)) {
    const dpr = Math.floor(Math.min(c.source[0] / c.display[0], c.source[1] / c.display[1]) * 100) / 100
    problems.push(`The footage is ${c.source.join(' × ')}, the display needs ${w} × ${h}. Use a larger source, --dpr ${dpr}, or a display of ${Math.floor(c.source[0] / c.dpr)} × ${Math.floor(c.source[1] / c.dpr)}.`)
  }
  let scroll
  if (c.driver === 'scroll' && c.control === 'follow' && c.screens) {
    const wanted = Math.ceil(c.screens * c.perScreen)
    scroll = { perScreen: +(c.images / c.screens).toFixed(1), wanted }
    if (c.images < wanted) problems.push(`${scroll.perScreen} images per window height: the scroll will look like steps. ${wanted} images are needed, or ${Math.floor(c.images / c.perScreen * 10) / 10} window heights.`)
  }
  return {
    delivery, player: c.control === 'steps' ? 'stepFilm' : c.control === 'time' ? 'autoFilm' : PLAYERS[c.driver],
    prepare: `--use ${delivery === 'atlas' ? 'atlas' : c.control === 'follow' ? c.driver === 'scroll' ? 'scroll' : 'drag' : c.control === 'steps' ? 'scroll' : 'play'} --width ${w}${delivery !== 'plain film' ? ' --key auto (unless already transparent)' : ''}${c.space === 'circle' ? ' --loop' : ''}`,
    need: { width: w, height: h }, images: c.images, atlas: { across, down, room, megabytesOpen: Math.round(memory) }, ...(scroll && { scroll }), reasons, problems, passes: !problems.length,
  }
}

if (process.argv[1]?.endsWith('choose.mjs')) m.main(() => {
  const text = { type: 'string' }
  let r
  try { r = parseArgs({ allowPositionals: true, options: { ...Object.fromEntries(['background', 'control', 'space', 'driver', 'images', 'display', 'dpr', 'screens', 'source', 'texture', 'memory', 'film-from', 'per-screen', 'out'].map((k) => [k, text])), help: { type: 'boolean', short: 'h' } } }) } catch (e) { m.refuse(`${e.message}\n\n${HELP}`) }
  const o = r.values, file = r.positionals[0]
  if (o.help) return console.log(HELP)
  let contract = {}
  if (file) { if (!existsSync(file)) m.refuse(`Contract not found: ${file}`); try { contract = JSON.parse(readFileSync(file, 'utf8')) } catch (e) { m.refuse(`${file} is not valid JSON: ${e.message}`) } }
  const place = contract.place ?? {}, plan = contract.plan ?? {}, c = {}, missing = []
  for (const [k, list] of Object.entries(CHOICES)) { c[k] = o[k] ?? contract[k]; if (!list.includes(c[k])) missing.push(`${k}: ${list.join(', ')}`) }
  const value = (name, given, fallback, min) => given !== undefined && given !== null ? m.number(name, String(given), min) : fallback
  c.images = value('images', o.images, plan.seconds && plan.fps ? Math.round(plan.seconds * plan.fps) : plan.images, 1)
  if (!c.images) missing.push('images: their number, or plan.seconds and plan.fps')
  const display = o.display ?? place.display
  if (!display) missing.push('display: the largest size on the page, for example 640x360'); else c.display = m.pair('display', display)
  // Nothing is guessed here: a forgotten background would silently choose the wrong route.
  if (missing.length) m.refuse(`The contract does not say:\n${missing.map((x) => `  ${x}`).join('\n')}`)
  c.dpr = value('dpr', o.dpr ?? place.dpr, 2, 0.1); c.screens = value('screens', o.screens ?? place.screens, null, 0.1)
  c.source = o.source ? m.pair('source', o.source) : null
  c.texture = value('texture', o.texture, 4096, 1); c.memory = value('memory', o.memory, 192, 1); c.filmFrom = value('film-from', o['film-from'], 180, 1); c.perScreen = value('per-screen', o['per-screen'], 24, 1)
  const answer = choose(c)
  if (o.out) { if (existsSync(o.out)) m.refuse(`${o.out} exists already. Choose another name or remove it.`); writeFileSync(o.out, JSON.stringify(answer, null, 2) + '\n') }
  console.log(`${answer.delivery}, played by ${answer.player}\n${answer.reasons.map((x) => `  ${x}`).join('\n')}`)
  console.log(`Each image needs ${answer.need.width} × ${answer.need.height} pixels. One atlas holds ${answer.atlas.room} of them; here ${c.images}, ${answer.atlas.megabytesOpen} MB open.`)
  console.log(`prepare.mjs ${answer.prepare}`)
  for (const p of answer.problems) console.log(`· ${p}`)
  process.exitCode = answer.passes ? 0 : 1
})
