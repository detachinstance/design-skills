#!/usr/bin/env node
// Turns a spring into code for the project's technique. The physics live in assets/motion.js.
// Exit codes: 0 fine, 2 could not run.
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const source = readFileSync(new URL('../assets/motion.js', import.meta.url), 'utf8')
const { springCurve, feels } = await import('data:text/javascript,' + encodeURIComponent(source))

const USE = { tick: 'switch, tab marker, small control', settle: 'panel, card, fold', stage: 'large surface', lively: 'small things only: badge, heart, tick' }
const n = (x, d = 1) => +x.toFixed(d), bez = (f) => f.easing.match(/[\d.]+/g).map(Number)
const ends = [['arrive', feels.arrive], ['leave', feels.leave]]
const js = (name, value) => [`export const feels = {`, value, `}`, name].flat().filter(Boolean).join('\n')

// Each format gives the line for one spring, and optionally how to wrap the whole set.
const FORMATS = {
  css: { one: (k, s) => `--${k}: ${s.easing};\n  --${k}-time: ${s.duration}ms;`, all: (l) => `:root {\n  ${[...l, ...ends.map(([k, f]) => `--${k}: ${f.easing};\n  --${k}-time: ${f.duration}ms;`)].join('\n  ')}\n}` },
  tailwind: { one: (k, s) => `--ease-${k}: ${s.easing}; /* with duration-[${s.duration}ms] */`, all: (l) => `/* Tailwind 4. In version 3, put the same values in theme.extend.transitionTimingFunction. */\n@theme {\n  ${[...l, ...ends.map(([k, f]) => `--ease-${k}: ${f.easing}; /* with duration-[${f.duration}ms] */`)].join('\n  ')}\n}` },
  motion: { one: (k, s) => `${k}: { type: 'spring', stiffness: ${n(s.stiffness)}, damping: ${n(s.damping)}, mass: 1 },`, all: (l) => js('', [...l, ...ends.map(([k, f]) => `${k}: { ease: [${bez(f)}], duration: ${f.duration / 1000} },`)].map((x) => '  ' + x)) },
  'react-spring': { one: (k, s) => `${k}: { tension: ${n(s.stiffness)}, friction: ${n(s.damping)}, mass: 1 },`, all: (l) => js('', l.map((x) => '  ' + x)) },
  reanimated: { one: (k, s) => `${k}: { stiffness: ${n(s.stiffness)}, damping: ${n(s.damping)}, mass: 1 }, // withSpring(value, feels.${k})`, all: (l) => js('', l.map((x) => '  ' + x)) },
  gsap: { one: (k, s) => `CustomEase.create('${k}', '${s.stops.map((y, i) => `${i ? 'L' : 'M'}${n(i / (s.stops.length - 1), 4)},${y}`).join(' ')}') // duration: ${s.duration / 1000}`, all: (l) => `gsap.registerPlugin(CustomEase)\n${l.join('\n')}` },
  swiftui: { one: (k, s) => `static let ${k} = Animation.spring(duration: ${n(s.period, 3)}, bounce: ${n(s.bounce, 3)})`, all: (l) => `extension Animation {\n  ${l.join('\n  ')}\n}` },
  uikit: { one: (k, s) => `static let ${k} = UISpringTimingParameters(mass: 1, stiffness: ${n(s.stiffness)}, damping: ${n(s.damping)}, initialVelocity: .zero)`, all: (l) => `// UIViewPropertyAnimator(duration: 0, timingParameters: Feels.settle) works out its own duration.\nenum Feels {\n  ${l.join('\n  ')}\n}` },
  compose: { one: (k, s) => `fun <T> ${k}() = spring<T>(dampingRatio = ${n(1 - s.bounce, 3)}f, stiffness = ${n(s.stiffness)}f)`, all: (l) => `object Feels {\n  ${l.join('\n  ')}\n}` },
  flutter: { one: (k, s) => `static const ${k} = SpringDescription(mass: 1, stiffness: ${n(s.stiffness)}, damping: ${n(s.damping)});`, all: (l) => `// controller.animateWith(SpringSimulation(Feels.settle, 0, 1, velocity))\nabstract final class Feels {\n  ${l.join('\n  ')}\n}` },
}

const HELP = `Usage: node spring.mjs <${Object.keys(USE).join(' | ')}> [options]
       node spring.mjs --period 0.4 --bounce 0.1
       node spring.mjs --stiffness 300 --damping 30 --mass 1
       node spring.mjs --all
  --period <s>     time of one swing without a brake: smaller is faster
  --bounce <0-0.9> 0 stops without passing the end, 0.3 visibly bounces
  --speed <n>      speed at the start, in whole journeys per second (after a drag)
  --format <name>  ${Object.keys(FORMATS).join(', ')}
  --all            the four springs and the two curves of the kit
  --json           figures for another program
  --test           check the calculations`
const stop = (m) => { console.error(m); process.exit(2) }

function test() {
  const checks = [], ok = (name, good) => checks.push([name, good])
  const free = springCurve({ period: 0.4 }), w = 2 * Math.PI / 0.4
  const exact = (t) => 1 - Math.exp(-w * t) * (1 + w * t)
  ok('matches the formula without bounce', free.stops.every((y, i) => Math.abs(y - exact(i / (free.stops.length - 1) * free.duration / 1000)) < 0.006))
  ok('no overshoot without bounce', free.overshoot < 1e-3)
  const b = 0.3, z = 1 - b
  ok('expected overshoot', Math.abs(springCurve({ bounce: b }).overshoot - Math.exp(-Math.PI * z / Math.sqrt(1 - z * z))) < 0.003)
  ok('ends exactly at 1', free.stops.at(-1) === 1 && free.stops[0] === 0)
  ok('a push at the start is felt', springCurve({ period: 0.4, speed: 8 }).stops[1] > free.stops[1] * 2)
  ok('slow spring with a strong brake', springCurve({ period: 0.4, bounce: -1 }).duration > free.duration)
  for (const [k, f] of Object.entries(FORMATS)) { const s = f.all(Object.keys(USE).map((name) => f.one(name, feels[name]))); ok(`format ${k}`, !/NaN|undefined/.test(s) && Object.keys(USE).every((name) => s.includes(name))) }
  for (const [name, good] of checks) console.log(good ? 'OK  ' : 'FAIL', name)
  return checks.every(([, good]) => good) ? 0 : 1
}

let o, name
try {
  const text = { type: 'string' }, flag = { type: 'boolean' }
  const r = parseArgs({ allowPositionals: true, options: { period: text, bounce: text, speed: text, stiffness: text, damping: text, mass: text, format: { ...text, default: 'css' }, all: flag, json: flag, test: flag, help: { ...flag, short: 'h' } } })
  o = r.values; name = r.positionals[0]
} catch (e) { stop(`${e.message}\n\n${HELP}`) }
if (o.help) { console.log(HELP); process.exit(0) }
if (o.test) process.exit(test())
const f = FORMATS[o.format] ?? stop(`Unknown format: ${o.format}. Choose from ${Object.keys(FORMATS).join(', ')}.`)
const num = (k, other) => { if (o[k] === undefined) return other; const v = Number(o[k]); return Number.isFinite(v) && o[k].trim() ? v : stop(`--${k} needs a number.`) }
if (o.all) console.log(o.json ? JSON.stringify(feels, null, 2) : f.all(Object.keys(USE).map((k) => f.one(k, feels[k]))))
else {
  let period = num('period'), bounce = num('bounce', 0)
  const k = num('stiffness'), c = num('damping'), m = num('mass', 1)
  if (name) { const known = USE[name] ? feels[name] : stop(`Unknown spring: ${name}. Choose from ${Object.keys(USE).join(', ')}.`); period = known.period; bounce = known.bounce }
  else if (k !== undefined && c !== undefined) { if (!(k > 0 && c > 0 && m > 0)) stop('Stiffness, damping and mass must be above 0.'); period = 2 * Math.PI * Math.sqrt(m / k); bounce = 1 - c / (2 * Math.sqrt(k * m)) }
  else if (period === undefined) stop(HELP)
  if (!(period > 0 && period <= 5) || !(bounce > -10 && bounce <= 0.9)) stop('Period goes up to 5 seconds and bounce up to 0.9. A looser spring never seems to stop.')
  const s = { period, bounce, ...springCurve({ period, bounce, speed: num('speed', 0) }) }
  if (o.json) console.log(JSON.stringify(s, null, 2))
  else {
    console.log(`${name ? USE[name] + '. ' : ''}${s.duration} ms, goes ${n(s.overshoot * 100)} % past the end, stiffness ${n(s.stiffness)}, damping ${n(s.damping)}\n`)
    if (o.speed && !['css', 'tailwind', 'gsap'].includes(o.format)) console.log('Give the starting speed to the library itself: it is not in the lines below.\n')
    console.log(f.one(name ?? 'mine', s))
  }
}
