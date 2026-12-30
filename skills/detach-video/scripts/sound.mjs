#!/usr/bin/env node
// Makes the short effects by calculation (nothing recorded, no rights to clear) and mixes the sound of a film.
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { run } from './common.mjs'

const RATE = 48000, TAU = Math.PI * 2
// Always the same noise, so that two recordings of a film are identical.
const noise = () => { let s = 1234567; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 1073741824 - 1 } }
const synth = (long, fn) => Float32Array.from({ length: Math.round(long * RATE) }, (_, i) => fn(i / RATE))
const fall = (t, speed) => Math.exp(-t * speed)
// A tone that slides from a to b (Hz) in "over" seconds.
const slide = (t, a, b, over) => { const k = Math.log(b / a) / over, m = Math.min(t, over); return Math.sin(TAU * ((a / k) * (Math.exp(k * m) - 1) + b * Math.max(0, t - over))) }
// Noise that is dull at first, bright in the middle and dull again.
const air = (long, low, high, shape) => { const n = noise(); let a = 0, b = 0; return synth(long, (t) => { const p = t / long, cut = low + (high - low) * Math.sin(Math.PI * p) ** 2, k = 1 - Math.exp((-TAU * cut) / RATE); a += k * (n() - a); b += k * (a - b); return (a - b * 0.6) * shape(p) }) }
const bell = (long, notes, gap) => synth(long, (t) => notes.reduce((s, f, i) => { const u = t - i * gap; return u < 0 ? s : s + Math.min(1, u * 300) * (Math.sin(TAU * f * u) * fall(u, 5) + 0.25 * Math.sin(TAU * f * 2.76 * u) * fall(u, 14)) }, 0))

export const EFFECTS = {
  click: ['mouse button', () => { const n = noise(); return synth(0.07, (t) => n() * 0.5 * fall(t, 420) + Math.sin(TAU * 1900 * t) * 0.4 * fall(t, 160)) }],
  tap: ['finger on a screen', () => synth(0.12, (t) => slide(t, 420, 170, 0.05) * Math.min(1, t * 900) * fall(t, 48))],
  key: ['one key of a keyboard', () => { const n = noise(); return synth(0.06, (t) => n() * 0.35 * fall(t, 190) + Math.sin(TAU * 260 * t) * 0.3 * fall(t, 90)) }],
  pop: ['something small appears', () => synth(0.16, (t) => slide(t, 260, 820, 0.06) * Math.min(1, t * 400) * fall(t, 30))],
  tick: ['a value changes', () => synth(0.04, (t) => Math.sin(TAU * 2600 * t) * 0.5 * fall(t, 210))],
  whoosh: ['camera or panel moves', () => air(0.7, 200, 2800, (p) => 3 * Math.sin(Math.PI * p) ** 2)],
  thud: ['something heavy lands', () => { const n = noise(); return synth(0.45, (t) => slide(t, 130, 46, 0.12) * Math.min(1, t * 500) * fall(t, 9) + n() * 0.12 * fall(t, 130)) }],
  rise: ['tension before the main moment', () => air(1.4, 120, 5200, (p) => 2.4 * p ** 2 * Math.min(1, (1 - p) * 25))],
  chime: ['it worked', () => bell(1.3, [659.3, 987.8], 0.09)],
  bell: ['the title or the end', () => bell(2.2, [392, 587.3, 784], 0.05)],
}

function wav(samples, peak = 0.6) {
  const top = samples.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9), tail = Math.min(480, samples.length), data = Buffer.alloc(44 + samples.length * 2)
  data.write('RIFF', 0); data.writeUInt32LE(36 + samples.length * 2, 4); data.write('WAVEfmt ', 8); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22)
  data.writeUInt32LE(RATE, 24); data.writeUInt32LE(RATE * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(samples.length * 2, 40)
  samples.forEach((v, i) => data.writeInt16LE(Math.round((v / top) * peak * Math.min(1, (samples.length - i) / tail) * 32767), 44 + i * 2))
  return data
}
export function writeEffects(folder, names = Object.keys(EFFECTS)) {
  mkdirSync(folder, { recursive: true })
  return names.map((n) => { const f = join(folder, `${n}.wav`); writeFileSync(f, wav(EFFECTS[n][1]())); return f })
}

export function measure(file) {
  const log = run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr, end = log.slice(log.lastIndexOf('Summary:'))
  const n = (r) => { const v = end.match(r)?.[1]; return v === undefined || /inf|nan/.test(v) ? -Infinity : +v }
  return { loudness: n(/I:\s+(\S+) LUFS/), peak: n(/Peak:\s+(\S+) dBFS/) }
}

// Mixes effects, music and voice into a WAV as long as the film. Returns null when the film has no sound.
export function mix({ seconds, sounds = [], voices = [], music }, base, out, { target = -14 } = {}) {
  if (!sounds.length && !voices.length && !music) return null
  const tmp = mkdtempSync(join(tmpdir(), 'detach-sound-'))
  try {
    const args = [], lines = [], fx = [], said = []; let n = 0
    const file = (name) => {
      if (EFFECTS[name]) { const f = join(tmp, `${name}.wav`); if (!existsSync(f)) writeEffects(tmp, [name]); return f }
      const f = resolve(base, name)
      if (!existsSync(f)) throw new Error(`Sound not found: ${name}. Give a file beside the page, or one of ${Object.keys(EFFECTS).join(', ')}.`)
      return f
    }
    const input = (f, chain, list, label) => { args.push('-i', f); lines.push(`[${n}:a:0]aresample=${RATE},aformat=channel_layouts=stereo,${chain}[${label}${n}]`); list.push(`[${label}${n}]`); n++ }
    const join_ = (list, name) => lines.push(`${list.join('')}amix=inputs=${list.length}:normalize=0:duration=longest,apad,atrim=0:${seconds}[${name}]`)
    const late = (at) => { if (!(at >= 0)) throw new Error(`A sound has no valid moment: ${at}`); return `adelay=${Math.round(at * 1000)}:all=1` }
    for (const s of sounds) input(file(s.name), `volume=${+s.volume},${late(s.at)}`, fx, 'f')
    for (const v of voices) input(file(v.file), `volume=${+v.volume},${late(v.at)}`, said, 'v')
    const all = []
    if (fx.length) { join_(fx, 'fx'); all.push('[fx]') }
    if (said.length) { join_(said, 'said'); if (music) lines.push('[said]asplit[voice][key]'); all.push(music ? '[voice]' : '[said]') }
    if (music) {
      const m = []; input(file(music.file), `atrim=start=${+music.from},asetpts=PTS-STARTPTS,volume=${+music.volume},apad,atrim=0:${seconds},afade=t=in:d=${+music.fadeIn},afade=t=out:st=${Math.max(0, seconds - music.fadeOut)}:d=${+music.fadeOut}`, m, 'm')
      // The voice itself lowers the music, and lets it come back when it stops.
      if (said.length) { lines.push(`${m[0]}[key]sidechaincompress=threshold=0.02:ratio=8:attack=60:release=500[low]`); all.push('[low]') } else all.push(m[0])
    }
    join_(all, 'all')
    const raw = join(tmp, 'raw.wav')
    run('ffmpeg', ['-v', 'error', '-y', ...args, '-filter_complex', lines.join(';'), '-map', '[all]', '-c:a', 'pcm_f32le', raw])
    // Brought to the usual loudness of online video, without letting a few clicks alone be pushed too far.
    const was = measure(raw), gain = Number.isFinite(was.loudness) ? Math.max(-24, Math.min(12, target - was.loudness)) : 0
    run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `volume=${gain}dB,aresample=192000,alimiter=limit=0.8:level=0:attack=2:release=60,aresample=${RATE}`, '-c:a', 'pcm_s16le', out])
    return measure(out)
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}

if (process.argv[1]?.endsWith('sound.mjs')) {
  const HELP = `Usage: node sound.mjs --list                      the effects and what they suit
       node sound.mjs --write <folder> [--force]   write them as WAV files, to listen or to use elsewhere
The sound of a film is mixed by record.mjs.`
  try {
    const { values: o } = parseArgs({ options: { list: { type: 'boolean' }, write: { type: 'string' }, force: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
    if (o.list) for (const [k, [what]] of Object.entries(EFFECTS)) console.log(`${k.padEnd(8)} ${what}`)
    else if (o.write) {
      for (const k of Object.keys(EFFECTS)) if (!o.force && existsSync(join(o.write, `${k}.wav`))) throw new Error(`${join(o.write, `${k}.wav`)} already exists. Choose another folder, or add --force.`)
      for (const f of writeEffects(o.write)) console.log(f)
    } else { console.log(HELP); process.exitCode = o.help ? 0 : 2 }
  } catch (e) { console.error(e.message); process.exitCode = 2 }
}
