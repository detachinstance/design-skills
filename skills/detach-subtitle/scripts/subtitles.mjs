#!/usr/bin/env node
// From a transcript to subtitles: text to proofread, cuts, checks, formats, burning into the picture.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join as path, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { correct, cut, guess, join, limitsFor, lint, parse, plain, readChapters, readCorrections, retime, shortClock, suggest, tidy, toSrt, toVtt, wordsOf } from './cues.mjs'

const HELP = `Usage: node subtitles.mjs <verb> <files> [options]
  text <transcript> --out x.txt        the text to proofread, and the words that were hard to hear
       --corrections list.txt          first apply a list of "wrong = right" lines
  cut <transcript> --out x.srt         cut into subtitles. The transcript is a .words.json, .srt or .vtt
       --text x.txt                    use this proofread text, on the times of the transcript
       --vertical                      short lines, for a video taller than wide
  check <subtitles>                    lines, reading speed, durations, gaps, line ends
  convert <subtitles> --out x.vtt      SRT to WebVTT, or the reverse
  compare <original> <translation>     same number, same times, same figures, nothing left untranslated
  suggest <before> <after>             corrections the person made, to propose for the list
       --corrections list.txt          leave out those already in the list
  burn <video> <subtitles> --out x.mp4 write the subtitles into a copy of the picture; the sound is not touched
       --still 12.5                    only one picture, at this second: --out x.png
       --style box|outline  --font Arial  --size 6  --bottom 8     size and bottom in % of the picture
       --chapters list.txt             add chapters to the file ("1:30 Title" lines)
       --progress                      with --chapters: show a bar and the title of the chapter
Reading options: --language fr|en  --chars 42  --lines 2  --speed 17  --force (replace the file named by --out)
Exit codes: 0 fine, 1 something to look at, 2 could not run.`

class Stop extends Error {}
const stop = (m) => { throw new Stop(m) }
const read = (f) => { try { return readFileSync(f, 'utf8') } catch { return stop(`Cannot read this file: ${f}`) } }
const save = (f, content) => { const part = `${f}.part`; writeFileSync(part, content); renameSync(part, f) }

function transcript(file, language) {
  const source = read(file)
  if (extname(file) !== '.json') { const words = wordsOf(parse(source)); return { words, language: language ?? guess(words.map((w) => w.text).join(' ')) } }
  let data
  try { data = JSON.parse(source) } catch { stop(`This is not a readable transcript: ${file}`) }
  if (!Array.isArray(data.words) || !data.words.length || !data.words.every((w) => typeof w.text === 'string' && Number.isFinite(w.start) && Number.isFinite(w.end))) stop(`This transcript should hold "words", each with text, start and end: ${file}`)
  language ??= data.language
  return { words: join(data.words, language), raw: data.words, language, duration: data.duration }
}
const subtitles = (file, language) => { const cues = parse(read(file)); return { cues, language: language ?? guess(cues.map((c) => c.text).join(' ')) } }

const SAY = {
  empty: () => 'is empty', times: () => 'ends before it starts', overlap: (v) => `starts ${v} s before the previous one ends`, gap: (v, l) => `${v} s after the previous one, ${l} needed to notice the change`,
  lines: (v, l) => `${v} lines, ${l} at most`, chars: (v, l) => `a line of ${v} characters, ${l} at most`, speed: (v, l) => `${v} characters per second, ${l} at most to be read`,
  short: (v, l) => `on screen for ${v} s, at least ${l}`, long: (v, l) => `on screen for ${v} s, ${l} at most`, ending: (v) => `a line ends on "${v}", which belongs with what follows`, space: (v) => `non-breaking space missing near "${v.trim()}"`,
}
function report(cues, language, limits) {
  const found = lint(cues, language, limits)
  for (const f of found) console.log(`${f.serious ? '✗' : '·'} ${f.i + 1} (${shortClock(cues[f.i].start)}): ${SAY[f.type](f.value, f.limit)}`)
  console.log(`${cues.length} subtitles, language: ${language}. ${found.length ? `${found.filter((f) => f.serious).length} to correct (✗), ${found.filter((f) => !f.serious).length} to look at (·).` : 'Nothing to report.'}`)
  return found.length ? 1 : 0
}

function program(name, args, options = {}) {
  const r = spawnSync(name, args, { encoding: 'utf8', maxBuffer: 1 << 26, ...options })
  if (r.error?.code === 'ENOENT') stop(`${name} is missing. It comes with ffmpeg: https://ffmpeg.org`)
  if (r.status !== 0) stop(`${name} failed: ${(r.stderr || r.error?.message || '').trim().split('\n').slice(-4).join('\n')}`)
  return r
}
export function probe(file) {
  const data = JSON.parse(program('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]).stdout), video = data.streams.find((s) => s.codec_type === 'video' && !s.disposition?.attached_pic)
  if (!video) return { length: +data.format.duration }
  const turned = Math.abs(video.side_data_list?.find((s) => s.rotation !== undefined)?.rotation ?? 0) % 180 === 90
  const [a, b] = (video.sample_aspect_ratio ?? '1:1').split(':').map(Number), wide = Math.round(video.width * (a && b ? a / b : 1))
  return { length: +data.format.duration, width: turned ? video.height : wide, height: turned ? wide : video.height, hdr: /smpte2084|arib-std-b67/.test(video.color_transfer ?? '') }
}

const stamp = (s) => { const c = Math.max(0, Math.round(s * 100)); return `${Math.floor(c / 360000)}:${String(Math.floor(c / 6000) % 60).padStart(2, '0')}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}` }
// Only italics, bold and underline keep a meaning; braces and backslashes would be read as commands.
const assText = (t) => t.replace(/\\/g, '\\\u2060').replace(/\{/g, '\\{').replace(/\}/g, '\\}').replace(/<(\/?)([ibu])>/gi, (_, end, tag) => `{\\${tag.toLowerCase()}${end ? 0 : 1}}`).replace(/<\/?(?:c|v|font|lang)(?:[ .][^>]*)?>/gi, '').replace(/\n/g, '\\N')
export function toAss(cues, { width, height, length }, { font = 'Arial', style = 'box', size, bottom, chapters, progress } = {}) {
  const tall = height > width, unit = Math.min(width, height), px = Math.round(unit * (size ?? 6) / 100), side = Math.round(width * 0.05), low = Math.round(height * (bottom ?? (tall ? 25 : 7)) / 100)
  // BorderStyle 4 is one box behind the whole subtitle, with the shadow as its margin; 1 is an outline.
  const look = style === 'box' ? `4,0,${Math.round(px * 0.28)}` : `1,${(px * 0.09).toFixed(1)},${(px * 0.04).toFixed(1)}`
  const thin = Math.max(4, Math.round(unit * 0.009)), top = tall ? Math.round(height * 0.12) : 0, small = Math.round(px * 0.62), events = []
  if (progress) {
    const box = `m 0 0 l ${width} 0 ${width} ${thin} 0 ${thin}`
    events.push(`Dialogue: 0,0:00:00.00,${stamp(length)},Bar,,0,0,0,,{\\pos(0,${top})\\1c&H303030&\\p1}${box}`, `Dialogue: 1,0:00:00.00,${stamp(length)},Bar,,0,0,0,,{\\pos(0,${top})\\p1\\fscx0\\t(0,${Math.round(length * 1000)},\\fscx100)}${box}`)
    for (const c of chapters) {
      if (c.start) events.push(`Dialogue: 2,0:00:00.00,${stamp(length)},Bar,,0,0,0,,{\\pos(${Math.round(width * c.start / length)},${top})\\1c&H000000&\\p1}m 0 0 l ${Math.ceil(thin / 3)} 0 ${Math.ceil(thin / 3)} ${thin} 0 ${thin}`)
      events.push(`Dialogue: 2,${stamp(c.start)},${stamp(Math.min(c.end, length))},Chapter,,0,0,0,,{\\pos(${side},${top + thin + Math.round(small * 0.6)})}${assText(c.title)}`)
    }
  }
  for (const c of cues) events.push(`Dialogue: 5,${stamp(c.start)},${stamp(c.end)},Text,,0,0,0,,${assText(c.text)}`)
  return `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Text,${font},${px},&H00FFFFFF,&H00FFFFFF,&H00000000,&H30000000,-1,0,0,0,100,100,0,0,${look},2,${side},${side},${low},1
Style: Chapter,${font},${small},&H00FFFFFF,&H00FFFFFF,&H00000000,&H30000000,-1,0,0,0,100,100,0,0,4,0,${Math.round(small * 0.3)},7,${side},${side},0,1
Style: Bar,${font},20,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${events.join('\n')}
`
}

function burn(video, file, o) {
  if (!existsSync(video)) stop(`Cannot read this file: ${video}`)
  const cues = parse(read(file)), info = probe(video), still = number(o.still, '--still', 0)
  if (!info.width) stop('This file has no picture. Deliver the SRT or WebVTT file beside the sound.')
  if (o.progress && !o.chapters) stop('--progress needs --chapters.')
  if (o.style && !['box', 'outline'].includes(o.style)) stop('--style is box or outline.')
  if (o.font && !/^[\p{L}\p{N} _-]+$/u.test(o.font)) stop('--font takes the name of an installed font.')
  if (still !== undefined && still >= info.length) stop(`--still is after the end (${info.length} s).`)
  const kind = extname(o.out).toLowerCase()
  if (still === undefined ? !['.mp4', '.mov', '.mkv'].includes(kind) : kind !== '.png') stop(still === undefined ? 'The burned video is written as .mp4, .mov or .mkv.' : 'A still is written as .png.')
  const chapters = o.chapters && readChapters(read(o.chapters), info.length), folder = mkdtempSync(path(tmpdir(), 'subtitles-')), part = resolve(dirname(o.out), `.${basename(o.out, extname(o.out))}.part${kind}`)
  try {
    writeFileSync(path(folder, 'x.ass'), toAss(cues, info, { font: o.font, style: o.style, size: number(o.size, '--size', 1, 20), bottom: number(o.bottom, '--bottom', 0, 90), chapters, progress: o.progress }))
    // The square-pixel size is set first, so that letters are not stretched on old formats.
    const picture = `scale=${info.width}:${info.height},setsar=1,${still === undefined ? 'crop=trunc(iw/2)*2:trunc(ih/2)*2,' : ''}ass=x.ass`
    const head = ['-v', 'info', '-nostats', '-nostdin', '-y'], source = resolve(video)
    let args
    if (still !== undefined) args = [...head, '-ss', String(still), '-copyts', '-i', source, '-map', '0:V:0', '-vf', picture, '-frames:v', '1', '-update', '1', part]
    else {
      if (chapters) writeFileSync(path(folder, 'x.meta'), ';FFMETADATA1\n' + chapters.map((c) => `[CHAPTER]\nTIMEBASE=1/1000\nSTART=${c.start * 1000}\nEND=${Math.round(c.end * 1000)}\ntitle=${c.title.replace(/[=;#\\]/g, '\\$&')}\n`).join(''))
      args = [...head, '-i', source, ...(chapters ? ['-f', 'ffmetadata', '-i', 'x.meta'] : []), '-map', '0:V:0', '-map', '0:a?', '-map_metadata', '0', ...(chapters ? ['-map_chapters', '1'] : []),
        '-vf', picture, '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', ...(kind === '.mkv' ? [] : ['-movflags', '+faststart']), part]
    }
    const log = program('ffmpeg', args, { cwd: folder }).stderr, used = log.match(/fontselect: \([^)]*\) -> ([^,\n]+)/)?.[1]
    renameSync(part, resolve(o.out))
    console.log(`${o.out} written, ${info.width} × ${info.height}${used ? `, font: ${used}` : ''}.${still === undefined ? ' The sound was copied as it was.' : ''} Look at it before delivering.`)
    if (info.hdr) console.log('· The original is HDR and the copy holds fewer shades: compare the colours on a phone, or export the original as SDR first.')
    if (/Glyph .* not found/i.test(log)) console.log('· Some characters are missing from this font: look for empty squares, or choose another one with --font.')
    return info.hdr ? 1 : 0
  } finally { rmSync(folder, { recursive: true, force: true }); rmSync(part, { force: true }) }
}

function number(value, name, least = 1, most = Infinity) {
  if (value === undefined) return undefined
  const n = Number(value)
  if (value.trim() === '' || !Number.isFinite(n) || n < least || n > most) stop(`${name} takes a number from ${least}${most === Infinity ? '' : ` to ${most}`}.`)
  return n
}
const figures = (t) => (t.replace(/(\d)[ \u00a0\u202f,.](?=\d{3}(?!\d))/g, '$1').match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort().join(' ')

const VERBS = {
  text([file], o) {
    const { words, raw, language } = transcript(file, o.language)
    // One paragraph per breath, to read easily: `cut` ignores the line breaks.
    let text = ''
    words.forEach((w, i) => { const before = words[i - 1]; text += !before ? w.text : (/[.?!…]$/.test(before.text) ? '\n' : ' ') + w.text })
    const { text: fixed, done } = correct(tidyLines(text, language), o.corrections ? readCorrections(read(o.corrections)) : [])
    save(o.out, `${fixed}\n`)
    for (const [c, n] of done) console.log(`Corrected ${n} ×: ${c}`)
    const doubtful = (raw ?? []).filter((w) => w.sure < 0.5 && /[\p{L}\p{N}]/u.test(w.text))
    if (doubtful.length) console.log(`Hard to hear:\n${doubtful.map((w) => `  ${shortClock(w.start)} ${w.text.trim()} (${Math.round(w.sure * 100)} %)`).join('\n')}`)
    console.log(`${words.length} words, language: ${language}. Proofread ${o.out}, then: cut ${file} --text ${o.out}`)
    return 0
  },
  cut([file], o) {
    const { words, language, duration } = transcript(file, o.language), limits = { ...reading(language, o), duration }
    const cues = cut(o.text ? retime(words, read(o.text), language) : retime(words, words.map((w) => w.text).join(' '), language), language, limits)
    save(o.out, extname(o.out) === '.vtt' ? toVtt(cues) : toSrt(cues))
    return report(cues, language, limits)
  },
  check([file], o) { const { cues, language } = subtitles(file, o.language); return report(cues, language, reading(language, o)) },
  convert([file], o) {
    const cues = parse(read(file))
    save(o.out, extname(o.out) === '.vtt' ? toVtt(cues) : toSrt(cues))
    console.log(`${cues.length} subtitles written to ${o.out}. Position and colour settings, if there were any, are not kept.`)
    return 0
  },
  compare([one, two], o) {
    const a = parse(read(one)), b = subtitles(two, o.language), found = []
    if (a.length !== b.cues.length) found.push(`✗ ${a.length} subtitles in the original, ${b.cues.length} in the translation`)
    else a.forEach((c, i) => {
      const d = b.cues[i], x = plain(c.text).replace(/\s+/g, ' '), y = plain(d.text).replace(/\s+/g, ' '), at = `${i + 1} (${shortClock(c.start)})`
      if (Math.abs(c.start - d.start) > 0.002 || Math.abs(c.end - d.end) > 0.002) found.push(`✗ ${at}: the times differ`)
      if (x === y && x.split(' ').length > 3) found.push(`· ${at}: not translated? "${y}"`)
      if (figures(x) !== figures(y)) found.push(`· ${at}: figures differ, "${figures(x)}" and "${figures(y)}"`)
    })
    for (const f of found) console.log(f)
    return Math.max(report(b.cues, b.language, reading(b.language, o)), found.length ? 1 : 0)
  },
  suggest([one, two], o) {
    const known = new Set((o.corrections ? readCorrections(read(o.corrections)) : []).map((c) => `${c.wrong} = ${c.right}`)), list = suggest(parse(read(one)), parse(read(two))).filter((s) => !known.has(`${s.wrong} = ${s.right}`))
    for (const s of list) console.log(`${s.wrong} = ${s.right}   (${s.times.length} ×, ${s.times.slice(0, 3).map(shortClock).join(', ')})${s.risky ? '   risky: a common word, right elsewhere' : ''}`)
    console.log(list.length ? 'Nothing was saved. Show these to the person, and add only the lines they choose.' : 'No new correction to propose.')
    return 0
  },
  burn: ([video, file], o) => burn(video, file, o),
}
const tidyLines = (t, language) => t.split('\n').map((l) => tidy(l, language)).join('\n')
const reading = (language, o) => limitsFor(language, { chars: number(o.chars, '--chars', 10, 100) ?? (o.vertical ? 24 : undefined), lines: number(o.lines, '--lines', 1, 2), speed: number(o.speed, '--speed', 5, 40) })
const COUNT = { text: 1, cut: 1, check: 1, convert: 1, compare: 2, suggest: 2, burn: 2 }, WRITES = new Set(['text', 'cut', 'convert', 'burn'])

if (process.argv[1] && basename(process.argv[1]) === 'subtitles.mjs') {
  try {
    const s = { type: 'string' }, b = { type: 'boolean' }
    let r
    try { r = parseArgs({ allowPositionals: true, options: { out: s, text: s, corrections: s, language: s, chars: s, lines: s, speed: s, vertical: b, still: s, style: s, font: s, size: s, bottom: s, chapters: s, progress: b, force: b, help: { ...b, short: 'h' } } }) } catch (e) { stop(`${e.message}\n${HELP}`) }
    const [verb, ...files] = r.positionals, o = r.values
    if (o.help) { console.log(HELP); process.exit(0) }
    if (!COUNT[verb] || files.length !== COUNT[verb]) stop(HELP)
    if (WRITES.has(verb)) {
      if (!o.out) stop(`Say where to write with --out.`)
      const same = (f) => existsSync(f) && existsSync(o.out) && realpathSync(f) === realpathSync(o.out)
      if ([...files, o.text, o.corrections, o.chapters].some((f) => f && same(f))) stop('--out names one of the files being read. Originals are never replaced: choose another name.')
      if (existsSync(o.out) && !o.force) stop(`${o.out} already exists. Choose another name, or add --force.`)
      if (!existsSync(dirname(resolve(o.out)))) stop(`This folder does not exist: ${dirname(o.out)}`)
      if ((verb === 'cut' || verb === 'convert') && !['.srt', '.vtt'].includes(extname(o.out))) stop('--out should end in .srt or .vtt.')
    }
    process.exitCode = VERBS[verb](files, o)
  } catch (e) { console.error(e.message); process.exitCode = 2 }
}
