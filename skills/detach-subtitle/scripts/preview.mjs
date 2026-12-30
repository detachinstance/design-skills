#!/usr/bin/env node
// Opens a page, on this computer only, where a person corrects subtitles while watching. Stops when they finish.
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { createReadStream, existsSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { basename, extname, resolve } from 'node:path'
import { pipeline } from 'node:stream'
import { parseArgs } from 'node:util'
import { guess, limitsFor, parse, toSrt, toVtt } from './cues.mjs'

const HELP = `Usage: node preview.mjs <video or audio> <subtitles> [options]
  --out <file>       where corrections are saved (default: <subtitles>.corrected.srt). The original is never replaced
  --open             open the page in the default browser; otherwise the address is only printed
  --vertical         limits for a video taller than wide
  --chars 42  --speed 17  --language fr|en
  --force            replace an existing --out file
It answers only to this computer, at an address nobody can guess, until "Finish" is pressed. If the page is
closed without finishing, it stops by itself after ten minutes.
Exit codes: 0 finished by the person, 1 stopped before, 2 could not run.`
const TYPES = { '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.mov': 'video/mp4', '.webm': 'video/webm', '.mkv': 'video/x-matroska', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.flac': 'audio/flac' }

// What arrives from the page is checked again here.
export function accept(body) {
  if (!Array.isArray(body?.cues) || !body.cues.length || body.cues.length > 50000) throw new Error('No subtitles received.')
  return body.cues.map((c, i) => {
    if (typeof c?.text !== 'string' || c.text.length > 5000 || !c.text.trim()) throw new Error(`Subtitle ${i + 1} is empty or too long.`)
    if (!Number.isFinite(c.start) || !Number.isFinite(c.end) || c.start < 0 || c.end <= c.start || c.end > 360000) throw new Error(`Subtitle ${i + 1} has impossible times.`)
    return { start: c.start, end: c.end, text: c.text }
  })
}

export function serve({ media, cues, language, limits, out }, { patience = 20, tick = 30000 } = {}) {
  const token = randomBytes(24).toString('hex'), nonce = randomBytes(16).toString('hex'), size = statSync(media).size
  const page = readFileSync(new URL('../assets/preview.html', import.meta.url), 'utf8').replaceAll('NONCE', nonce), shared = readFileSync(new URL('cues.mjs', import.meta.url))
  let host, silent = 0, saved = false, done
  const finished = new Promise((ok) => { done = ok })
  const send = (res, status, type, content) => res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'cross-origin-resource-policy': 'same-origin',
    'content-security-policy': `default-src 'none'; script-src 'self' 'nonce-${nonce}'; style-src 'unsafe-inline'; media-src 'self'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'` }).end(content)
  const server = createServer((req, res) => {
    // The Host check stops a website that would point its own name at this computer.
    const path = req.url.split('?')[0]
    if (req.headers.host !== host || !path.startsWith(`/${token}/`)) return send(res, 404, 'text/plain', 'Not found')
    const what = path.slice(token.length + 2)
    silent = 0
    if (req.method === 'GET') {
      if (what === '') return send(res, 200, 'text/html; charset=utf-8', page)
      if (what === 'cues.mjs') return send(res, 200, 'text/javascript; charset=utf-8', shared)
      if (what === 'data') return send(res, 200, 'application/json', JSON.stringify({ cues, language, limits, name: basename(media), out: basename(out) }))
      if (what === 'media') return stream(req, res)
      return send(res, 404, 'text/plain', 'Not found')
    }
    if (req.method !== 'POST' || req.headers.origin !== `http://${host}` || !['save', 'finish', 'here'].includes(what)) return send(res, 403, 'text/plain', 'Refused')
    const parts = []
    let length = 0
    req.on('data', (d) => { length += d.length; if (length > 20e6) { send(res, 413, 'text/plain', 'Too large'); req.destroy() } else parts.push(d) })
    req.on('end', () => {
      if (what === 'here') return send(res, 204, 'text/plain')
      try {
        const next = accept(JSON.parse(Buffer.concat(parts).toString('utf8')))
        // Written beside, then renamed: a stop in the middle never leaves half a file.
        writeFileSync(`${out}.part`, extname(out) === '.vtt' ? toVtt(next) : toSrt(next)); renameSync(`${out}.part`, out)
        cues = next; saved = true
        send(res, 200, 'application/json', '{}')
        if (what === 'finish') res.on('close', () => close('finished'))
      } catch (e) { send(res, 400, 'text/plain; charset=utf-8', e.message) }
    })
  })
  function stream(req, res) {
    const head = { 'content-type': TYPES[extname(media).toLowerCase()] ?? 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }, m = req.headers.range?.match(/^bytes=(\d*)-(\d*)$/)
    let from = 0, to = size - 1
    if (m && (m[1] || m[2])) {
      if (m[1]) { from = +m[1]; if (m[2]) to = Math.min(to, +m[2]) } else from = Math.max(0, size - +m[2])
      if (from > to) return res.writeHead(416, { 'content-range': `bytes */${size}` }).end()
      res.writeHead(206, { ...head, 'content-range': `bytes ${from}-${to}/${size}`, 'content-length': to - from + 1 })
    } else res.writeHead(200, { ...head, 'content-length': size })
    pipeline(createReadStream(media, { start: from, end: to }), res, () => {})
  }
  // Counting ticks rather than time: a computer that slept does not end the session on waking.
  const watch = setInterval(() => { if (++silent > patience) close('left') }, tick)
  function close(why) { clearInterval(watch); server.close(); server.closeAllConnections(); done({ why, saved }) }
  return new Promise((ok, no) => {
    server.once('error', no)
    server.listen(0, '127.0.0.1', () => { host = `127.0.0.1:${server.address().port}`; ok({ url: `http://${host}/${token}/`, finished, close }) })
  })
}

if (process.argv[1] && basename(process.argv[1]) === 'preview.mjs') {
  const stop = (m) => { console.error(m); process.exit(2) }
  try {
    const s = { type: 'string' }, b = { type: 'boolean' }, { values: o, positionals: [media, file, extra] } = parseArgs({ allowPositionals: true, options: { out: s, open: b, vertical: b, chars: s, speed: s, language: s, force: b, help: { ...b, short: 'h' } } })
    if (o.help) { console.log(HELP); process.exit(0) }
    if (!media || !file || extra) stop(HELP)
    for (const f of [media, file]) if (!existsSync(f) || !statSync(f).isFile()) stop(`Cannot read this file: ${f}`)
    const out = resolve(o.out ?? file.replace(/\.\w+$/, '') + '.corrected.srt'), amount = (v, name) => { if (v === undefined) return undefined; if (!(+v >= 5 && +v <= 100)) stop(`${name} takes a number from 5 to 100.`); return +v }
    if (!['.srt', '.vtt'].includes(extname(out))) stop('--out should end in .srt or .vtt.')
    if (existsSync(out) && [media, file].some((f) => realpathSync(f) === realpathSync(out))) stop('--out names the original. Choose another name.')
    if (existsSync(out) && !o.force) stop(`${out} already exists. Open it instead of the original to continue, with another --out, or add --force.`)
    const cues = parse(readFileSync(file, 'utf8')), language = o.language ?? guess(cues.map((c) => c.text).join(' '))
    const session = await serve({ media: resolve(media), cues, language, limits: limitsFor(language, { chars: amount(o.chars, '--chars') ?? (o.vertical ? 24 : undefined), speed: amount(o.speed, '--speed') }), out })
    console.log(`Page: ${session.url}\nCorrections go to ${out}. Waiting for "Finish"…`)
    if (o.open) { const [name, ...args] = process.platform === 'darwin' ? ['open'] : process.platform === 'win32' ? ['explorer'] : ['xdg-open']; spawn(name, [...args, session.url], { stdio: 'ignore', detached: true }).on('error', () => console.error('Could not open the browser: open the address by hand.')).unref() }
    for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => session.close('stopped'))
    const { why, saved } = await session.finished
    console.log(why === 'finished' ? `Finished. Corrected subtitles: ${out}` : saved ? `Stopped before "Finish". The last save is in ${out}` : 'Stopped before "Finish", and nothing was saved.')
    process.exitCode = why === 'finished' ? 0 : 1
  } catch (e) { stop(e.message) }
}
