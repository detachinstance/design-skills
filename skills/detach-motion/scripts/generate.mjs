#!/usr/bin/env node
// Asks a paid service for one key image or one shot. By default it only shows the request: nothing leaves the computer, nothing is paid.
import { spawnSync } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { request } from 'node:https'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import * as m from './media.mjs'

const HELP = `Usage:
  node generate.mjs image prompt.txt images/K0.png --with SERVICE [--clear] [--ref K0.png …]
  node generate.mjs video prompt.txt shots/1.mp4   --with SERVICE --first K0.png --last K1.png
  node generate.mjs fetch shots/1.mp4.job.json     collects a result already ordered

SERVICE  magnific, higgsfield, gemini: images and shots.  openai: images only.

Three steps, in this order:
  (nothing)            shows the request and checks it here; nothing is sent
  --price              gives the price; Magnific and Higgsfield receive the request to price it, without making it
  --send --most 0.60   makes it, if the price is not above this amount agreed with the user
                       (credits for Magnific, US dollars for the others)
  --unpriced           with --send, instead of --most: the user accepts that no price is known

Image   --ratio 16:9   --size 1k, 2k or 4k (default 2k)   --clear  transparent background, not with Higgsfield
        --ref  image to follow, repeat for several        --quality  OpenAI only, default high
Video   --first, --last   first and last image            --loop  the first image is also the last
        --ref  images to follow, instead of first and last
        --seconds 5   --size  definition (768p Magnific, 720p Gemini, 2k Higgsfield)   --ratio  read from the image
        --seed        Magnific only
        --shot 2 --pilot pilot.json --after shots/1-ends/last.png
                      from the second shot on: the approval, and the image that really ended the one before
Both    --model NAME  another model of the same service, except Higgsfield

Keys: MAGNIFIC_API_KEY, HIGGSFIELD_API_KEY ("id:secret"), GEMINI_API_KEY or OPENAI_API_KEY,
or the system keychain (references/generating.md).
Exit codes: 0 done, 1 done but look at the lines with ·, 2 not done.`

// Prices published by the services, read on 30 December 2026. Magnific and Higgsfield give their own for each request.
const OPENAI = { '1024x1024': { low: .0247, medium: .0435, high: .0527, xhigh: .0937, max: .2107 }, '1536x1024': { low: .0199, medium: .034, high: .0412, xhigh: .0738, max: .1646 } }
const GEMINI_IMAGE = { '1k': .0336, '2k': .0504, '4k': .113 }, GEMINI_SECOND = { '360p': .023, '720p': .07, '1080p': .104, '4k': .209 }
const HOST = { magnific: 'https://api.magnific.com', higgsfield: 'https://api.higgsfield.ai', openai: 'https://api.openai.com', gemini: 'https://generativelanguage.googleapis.com' }
const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }
const VIDEO_RATIOS = { magnific: ['21:9', '16:9', '4:3', '1:1', '3:4', '9:16'], gemini: ['16:9', '9:16'] }
VIDEO_RATIOS.higgsfield = VIDEO_RATIOS.magnific
const DEFINITION = { magnific: '768p', gemini: '720p', higgsfield: '2k' }
const { refuse } = m, value = (ratio) => { const [a, b] = ratio.split(':').map(Number); return a > 0 && b > 0 ? a / b : refuse(`--ratio is written like 16:9, not ${ratio}`) }
const far = (a, b) => Math.abs(a / b - 1) > .02
const tool = (name, ...args) => spawnSync(process.execPath, [fileURLToPath(new URL(`./${name}.mjs`, import.meta.url)), ...args], { encoding: 'utf8' })
const base64 = (file) => readFileSync(file).toString('base64'), mime = (file) => TYPES[extname(file).toLowerCase()]

export function findKey(service, { env = process.env, platform = process.platform, run = spawnSync } = {}) {
  const own = (env[`${service.toUpperCase()}_API_KEY`] ?? (service === 'higgsfield' ? env.HF_CREDENTIALS : undefined))?.trim(), entry = `detach-motion-${service}`
  if (own) return own
  const ask = { darwin: ['security', ['find-generic-password', '-s', entry, '-w']], linux: ['secret-tool', ['lookup', 'service', entry]] }[platform]
  const answer = ask && run(...ask, { encoding: 'utf8' })
  return (answer?.status === 0 && answer.stdout.trim()) || null
}

// A video may take ten minutes to answer, longer than fetch allows. Redirections are returned, never followed.
const overHttps = (url, { method = 'GET', headers = {}, body, wait = 60 } = {}) => new Promise((good, bad) => {
  const r = request(url, { method, headers }, (a) => { const parts = []; a.on('data', (d) => parts.push(d)); a.on('error', bad); a.on('end', () => good({ status: a.statusCode, headers: a.headers, data: Buffer.concat(parts) })) })
  r.setTimeout(wait * 1000, () => r.destroy(new Error(`no answer after ${wait} seconds`))); r.on('error', bad); r.end(body)
})

// Width and height accepted by OpenAI: multiples of 16, 655 360 to 8 294 400 pixels.
export function openaiSize(ratio, size) {
  const r = value(ratio)
  if (r > 3 || r < 1 / 3) refuse('OpenAI does not go beyond 3:1.')
  let long = { '1k': r === 1 ? 1024 : 1536, '2k': 2048, '4k': 3840 }[size]
  const sides = () => [r >= 1 ? long : long * r, r >= 1 ? long / r : long].map((n) => Math.round(n / 16) * 16)
  while (sides()[0] * sides()[1] > 8294400) long -= 16
  while (sides()[0] * sides()[1] < 655360) long += 16
  return sides().join('x')
}

// What will be sent, and the price when it is published.
export function plan(o) {
  const { service, kind, prompt, model, size, ratio, clear, refs, first, last, seconds, seed, quality, link = String } = o
  if (service === 'magnific') {
    const image = (f) => ({ type: 'image', base64: base64(f) }), name = model ?? (kind === 'image' ? 'imagen-nano-banana-3' : 'minimax-video-3_0-max')
    const common = { prompt, aspect_ratio: ratio, resolution: size, ...(refs.length && { references: refs.map(image) }) }
    return { model: name, url: `${HOST.magnific}/v2/${kind}s/generate/${encodeURIComponent(name)}`, body: kind === 'image' ? { ...common, count: 1, ...(clear && { transparent_background: true }) } : { ...common, duration: seconds, with_sound_effects: false, ...(seed !== undefined && { seed }), ...(first && { keyframes: { start: image(first), ...(last && { end: image(last) }) } }) } }
  }
  if (service === 'higgsfield') { // takes links to images, sent beforehand; each of its models names its fields in its own way
    const name = kind === 'image' ? `meta/muse-image-2.0/${refs.length ? 'edit' : 'text-to-image'}` : `minimax/h3/${first ? 'image' : 'reference'}-to-video`
    return { model: name, url: `${HOST.higgsfield}/${name}`, body: { prompt, aspect_ratio: ratio, resolution: kind === 'image' ? size : size.toUpperCase(), ...(refs.length && { image_urls: refs.map(link) }), ...(kind === 'video' && { duration: seconds }), ...(first && { image_url: link(first) }), ...(last && { end_image_url: link(last) }) } }
  }
  if (service === 'openai') {
    const name = model ?? 'gpt-image-2.6-sunburst', pixels = openaiSize(ratio, size), [w, h] = pixels.split('x')
    return { model: name, pixels, price: model ? undefined : OPENAI[+w < +h ? `${h}x${w}` : pixels]?.[quality], url: `${HOST.openai}/v1/images/${refs.length ? 'edits' : 'generations'}`,
      body: { model: name, prompt, size: pixels, quality, background: clear ? 'transparent' : 'opaque', output_format: 'png', n: 1, ...(refs.length && { images: refs.map((f) => ({ image_url: `data:${mime(f)};base64,${base64(f)}` })), store: false }) } }
  }
  const name = model ?? (kind === 'image' ? 'gemini-nano-banana-3' : 'gemini-omni-1.2-flash'), shown = [first, last, ...refs].filter(Boolean)
  const format = kind === 'image' ? { type: 'image', mime_type: 'image/png', background: clear ? 'transparent' : 'opaque', aspect_ratio: ratio, image_size: size.toUpperCase() } : { type: 'video', delivery: 'uri', aspect_ratio: ratio, resolution: size, duration: `${seconds}s` }
  return { model: name, price: model ? undefined : kind === 'image' ? GEMINI_IMAGE[size] : GEMINI_SECOND[size] * seconds, url: `${HOST.gemini}/v1beta/interactions`,
    body: { model: name, input: [...shown.map((f) => ({ type: 'image', data: base64(f), mime_type: mime(f) })), { type: 'text', text: prompt }], response_format: format } }
}

export async function main(argv, { key = findKey, send = overHttps, log = console.log, sleep = (s) => new Promise((r) => setTimeout(r, s * 1000)), patience = 1500 } = {}) {
  const text = { type: 'string' }, flag = { type: 'boolean' }
  let r
  try { r = parseArgs({ args: argv, allowPositionals: true, options: { with: text, model: text, ratio: text, size: text, quality: text, ref: { ...text, multiple: true, default: [] }, first: text, last: text, loop: flag, clear: flag, seconds: text, seed: text, shot: { ...text, default: '1' }, pilot: text, after: text, price: flag, send: flag, most: text, unpriced: flag, help: { ...flag, short: 'h' } } }) } catch (e) { refuse(`${e.message}\n\n${HELP}`) }
  const o = r.values, [kind, input, out] = r.positionals
  if (o.help) { log(HELP); return 0 }

  let secret, service = o.with
  const hide = (t) => (secret ? [secret, ...secret.split(':')] : []).reduce((all, part) => part ? all.replaceAll(part, '[key]') : all, String(t)).replace(/\b(sk-|AIza|FPSX)[\w*-]+/g, '[key]').slice(0, 500)
  const unlock = () => { secret = key(service) ?? refuse(`No key for ${service}: neither ${service.toUpperCase()}_API_KEY nor the keychain entry detach-motion-${service}. The user adds it, outside the conversation.`) }
  const headers = () => ({ 'content-type': 'application/json', accept: 'application/json', ...{ magnific: { 'x-magnific-api-key': secret }, openai: { authorization: `Bearer ${secret}` }, higgsfield: { authorization: `Key ${secret}` }, gemini: { 'x-goog-api-key': secret } }[service] })
  const json = (a) => { try { return [JSON.parse(a.data)].flat()[0] ?? {} } catch { return {} } } // Gemini wraps its refusals in a list
  const why = (a) => { const j = json(a), errors = j.details?.errors; return hide(`${a.status}: ${j.error?.message ?? j.message ?? (j.detail ? [j.detail].flat().map((d) => d.msg ?? d).join('; ') : 'no explanation')}${errors ? ` ${JSON.stringify(errors)}` : ''}`) }
  const keep = (file, job) => writeFileSync(file, JSON.stringify(job, null, 2) + '\n')

  // Reading a result costs nothing, so a cut or a busy service is tried again.
  const ask = async (url, end) => {
    for (;;) {
      let a
      try { a = await send(url, { headers: headers() }) } catch (e) { if (Date.now() > end) throw e }
      if (a?.status === 200) return json(a)
      if (a && a.status !== 429 && a.status < 500) refuse(`The service refused to give the result (${why(a)}).`)
      if (Date.now() > end) refuse('The service does not answer any more.')
      await sleep(Math.min(60, +a?.headers?.['retry-after'] || 10))
    }
  }
  const download = async (url) => {
    for (let hop = 0; hop < 4; hop++) {
      const to = new URL(url)
      if (to.protocol !== 'https:') refuse('The address of the result is not secure.')
      const a = await send(url, { wait: 300, headers: to.origin === HOST[service] ? headers() : {} }) // the key only goes to the service itself
      if (a.status === 200) return a.data
      if (a.status < 300 || a.status > 399 || !a.headers.location) refuse(`Download refused (${a.status}).`)
      url = new URL(a.headers.location, url).href
    }
    refuse('Too many redirections.')
  }

  const upload = async (f) => {
    const a = await send(`${HOST.higgsfield}/files/generate-upload-url`, { method: 'POST', headers: headers(), body: JSON.stringify({ content_type: mime(f) }) }), to = json(a)
    if (a.status !== 200 || !/^https:/.test(to.upload_url) || !/^https:/.test(to.public_url)) refuse(`${f} could not be sent (${why(a)}). Nothing was ordered.`)
    const b = await send(to.upload_url, { method: 'PUT', headers: to.upload_headers ?? { 'content-type': mime(f) }, body: readFileSync(f), wait: 300 }) // this address carries its own permission, not the key
    return b.status < 300 ? to.public_url : refuse(`${f} could not be sent (${b.status}). Nothing was ordered.`)
  }

  // Waits for a job that has a number, then saves and examines the result.
  const collect = async (file, job) => {
    const target = resolve(dirname(resolve(file)), job.output), end = Date.now() + patience * 1000
    if (existsSync(target)) refuse(`${target} exists already.`)
    let data, url
    try {
      for (let before; ;) {
        const id = encodeURIComponent(job.id), reply = await ask({ magnific: `${HOST.magnific}/v2/creations/${id}`, higgsfield: `${HOST.higgsfield}/requests/${id}/status`, gemini: `${HOST.gemini}/v1beta/files/${id}` }[service], end)
        const answer = service === 'magnific' ? reply.data ?? {} : reply
        const state = String(answer.status ?? answer.state ?? 'unknown').toLowerCase()
        if (state !== before) log(`  ${before = state}`)
        if (['nsfw', 'canceled'].includes(state)) { keep(file, { ...job, state: 'failed' }); refuse(state === 'nsfw' ? 'Rejected by the moderation of the service. Not charged.' : 'Cancelled by the service. Not charged.') }
        if (state === 'failed') { keep(file, { ...job, state: 'failed' }); refuse(`The service failed to make it. ${service === 'higgsfield' ? 'Not charged.' : 'Look at the account to see whether it was charged.'}`) }
        if (state === 'completed' || state === 'active') { url = job.kind === 'video' ? answer.video?.url : answer.images?.[0]?.url; break }
        if (Date.now() > end) refuse('Still being made.')
        await sleep(8)
      }
      if (service === 'magnific') { const d = (await ask(`${HOST.magnific}/v2/creations/${encodeURIComponent(job.id)}/download`, end)).data ?? {}; data = await download(d.download_url ?? d.url ?? refuse('The service gave no file.')) }
      else if (service === 'higgsfield') data = await download(url ?? refuse('The service gave no file.'))
      else data = await download(`${HOST.gemini}/v1beta/files/${encodeURIComponent(job.id)}:download?alt=media`)
    } catch (e) { if (existsSync(file) && JSON.parse(readFileSync(file, 'utf8')).state === 'failed') throw e; refuse(`${hide(e.message)}\nThe order is kept. To collect it later without paying again: node generate.mjs fetch ${file}`) }
    return finish(file, job, target, data)
  }
  const finish = (file, job, target, data) => {
    mkdirSync(dirname(target), { recursive: true })
    const problems = [], real = data.subarray(0, 4).toString('latin1') === '\x89PNG' ? '.png' : data[0] === 0xff && data[1] === 0xd8 ? '.jpg' : data.subarray(8, 12).toString('latin1') === 'WEBP' ? '.webp' : data.subarray(4, 8).toString('latin1') === 'ftyp' ? '.mp4' : null
    if (!real || (real === '.mp4') !== (job.kind === 'video')) { const odd = `${target}.unreadable`; writeFileSync(odd, data); keep(file, { ...job, state: 'done', file: basename(odd) }); refuse(`What arrived is not the expected kind of file. It is kept in ${odd}.`) }
    if (job.kind === 'image' && real !== '.png') m.run('ffmpeg', ['-v', 'error', '-n', '-i', '-', '-frames:v', '1', '-update', '1', target], { input: data })
    else writeFileSync(target, data, { flag: 'wx' })
    keep(file, { ...job, state: 'done', sha256: createHash('sha256').update(readFileSync(target)).digest('hex') })
    log(`Saved: ${target}`)
    try {
      const s = m.source(target)
      log(`${s.width} × ${s.height}`)
      if (far(s.width / s.height, value(job.ratio))) problems.push(`Asked for ${job.ratio}, received ${s.width} × ${s.height}.`)
      const look = job.kind === 'image' ? tool('images', 'check', target, ...(job.clear ? [] : ['--opaque'])) : tool('look', 'ends', target, target.replace(/\.mp4$/i, '') + '-ends')
      if (look.status) problems.push(...(look.stdout.match(/^· .*$/gm) ?? [look.stderr.trim().split('\n')[0]]).map((l) => l.replace(/^· /, '')))
      else if (job.kind === 'video') log(`First and last images: ${target.replace(/\.mp4$/i, '')}-ends`)
    } catch (e) { problems.push(`It could not be examined: ${e.message.split('\n')[0]}`) }
    for (const p of problems) log(`· ${p}`)
    return problems.length ? 1 : 0
  }

  // Sends the order. With Higgsfield the same one can leave twice: its number makes it count once.
  const order = async (file, job, { url, body }) => {
    const unsure = job.intent ? `To ask again without paying twice: node generate.mjs fetch ${file}` : 'It may have been charged: look at the account before trying again.'
    let a
    try { a = await send(url, { method: 'POST', headers: { ...headers(), ...(job.intent && { 'idempotency-key': job.intent }) }, body: JSON.stringify(body), wait: 900 }) } catch (e) { refuse(`Cut before the answer: ${hide(e.message)}. ${unsure}`) }
    if (a.status >= 400 && a.status < 500) { keep(file, { ...job, again: undefined, state: 'refused' }); refuse(`The service refused (${why(a)}).`) }
    if (a.status >= 300) refuse(`The service answered with an error (${why(a)}). ${unsure}`)
    const j = json(a), nothing = () => refuse(`The service answered without a result. ${unsure}`)
    if (service === 'magnific') job.id = j.data?.[0]?.creation_id ?? nothing()
    else if (service === 'higgsfield') job.id = j.request_id ?? nothing()
    else {
      job.usage = j.usage
      const made = service === 'openai' ? { data: j.data?.[0]?.b64_json } : (j.steps ?? []).filter((s) => s.type === 'model_output').flatMap((s) => s.content ?? []).findLast((c) => c.type === job.kind) ?? {}
      if (made.data) return finish(file, job, resolve(dirname(resolve(file)), job.output), Buffer.from(made.data, 'base64'))
      job.id = made.uri?.match(/files\/([^/:?]+)/)?.[1] ?? nothing()
    }
    job.state = 'working'; delete job.again; keep(file, job)
    log(`Ordered: ${file}`)
    return collect(file, job)
  }

  if (kind === 'fetch' && input && !out) {
    if (!existsSync(input)) refuse(`Not found: ${input}`)
    const job = JSON.parse(readFileSync(input, 'utf8')); service = job.service
    if (!HOST[service] || !job.output) refuse(`${input} is not an order made by this script.`)
    if (!job.id && job.again?.url?.startsWith(`${HOST.higgsfield}/`)) { unlock(); return order(input, job, job.again) }
    if (!job.id) refuse(job.state === 'sending' ? 'The service never gave a number for this order. Look at the account: it may have been charged.' : 'There is nothing to collect.')
    unlock()
    return collect(input, job)
  }

  // ---- The request, checked here
  if (!['image', 'video'].includes(kind) || !input || !out) refuse(HELP)
  if (!HOST[service]) refuse('--with is missing: magnific, higgsfield, gemini or openai. The user chooses, since they pay.')
  if (kind === 'video' && service === 'openai') refuse('OpenAI closed its video service on 24 September 2026. Use magnific, higgsfield or gemini for the shot; the images can still come from OpenAI.')
  const film = kind === 'video', no = (names, reason) => { for (const n of names) if (o[n] !== undefined) refuse(`--${n}: ${reason}`) }
  no(film ? ['clear', 'quality'] : ['first', 'last', 'loop', 'seconds', 'seed', 'pilot', 'after'], film ? 'for images only.' : 'for videos only.')
  if (service !== 'openai') no(['quality'], 'OpenAI only.')
  if (service !== 'magnific') no(['seed'], 'Magnific only.')
  if (service === 'higgsfield') { no(['model'], 'each Higgsfield model has its own fields; this script knows Muse Image 2.0 and MiniMax H3.'); no(['clear'], 'this service gives no transparent background. Use another one for this image.') }
  if (extname(out).toLowerCase() !== (film ? '.mp4' : '.png')) refuse(`The result is a ${film ? '.mp4' : '.png'} file.`)
  let prompt
  try { prompt = readFileSync(input, 'utf8').trim() } catch { refuse(`Cannot read ${input}`) }
  if (!prompt) refuse('The prompt is empty.')
  if (film && service === 'higgsfield' && prompt.length > 7000) refuse('Higgsfield reads only the first 7000 characters. Shorten the prompt.')
  if (o.loop && o.last) refuse('--loop and --last exclude each other.')
  if (o.loop) o.last = o.first
  if (o.last && !o.first) refuse('--last needs --first.')
  if (film && !!o.first === !!o.ref.length) refuse('Give either --first (and --last), or --ref. The first and last images already carry the identity.')
  const most = { openai: 16, gemini: film ? 6 : 14, magnific: 6, higgsfield: film ? 9 : 10 }[service]
  if (o.ref.length > most) refuse(`No more than ${most} images with --ref.`)
  const shown = [...new Set([o.first, o.last, ...o.ref].filter(Boolean))]
  for (const f of shown) { if (!existsSync(f) || !mime(f)) refuse(`Not a readable PNG, JPEG or WebP image: ${f}`); if (readFileSync(f).length > 10 * 1024 * 1024) refuse(`${f} is over 10 MB.`) }

  const size = o.size?.toLowerCase() ?? (film ? DEFINITION[service] : '2k'), sizes = film ? { gemini: Object.keys(GEMINI_SECOND), higgsfield: ['2k'], magnific: o.model ? null : ['480p', '768p'] }[service] : service === 'higgsfield' ? ['1k', '2k'] : Object.keys(GEMINI_IMAGE)
  if (sizes && !sizes.includes(size)) refuse(`--size: ${sizes.join(', ')} here. Nothing is replaced by another value without your knowledge.`)
  const seconds = film ? m.number('seconds', o.seconds ?? '5', 1, 60) : undefined, [least, longest] = service === 'gemini' ? [3, o.last ? 10 : 15] : o.model ? [1, 60] : [5, 15]
  if (film && (!Number.isInteger(seconds) || seconds < least || seconds > longest)) refuse(`--seconds: a whole number from ${least} to ${longest} here.`)
  const quality = o.quality ?? 'high'
  if (!OPENAI['1024x1024'][quality]) refuse(`--quality: ${Object.keys(OPENAI['1024x1024']).join(', ')}.`)

  let ratio = o.ratio ?? '16:9'
  value(ratio)
  if (film && o.first) {
    const sides = [...new Set([o.first, o.last].filter(Boolean))].map((f) => { const s = m.source(f); if (tool('images', 'check', f, '--opaque').status) refuse(`${f} has transparent parts. Give the copy on a flat colour: images.mjs back.`); return s.width / s.height })
    if (sides[1] && far(sides[0], sides[1])) refuse('The first and last images do not have the same shape.')
    const near = VIDEO_RATIOS[service].find((x) => !far(sides[0], value(x)))
    if (!o.ratio) ratio = near ?? refuse(`The images are ${sides[0].toFixed(2)} wide for 1 high; ${service} makes ${VIDEO_RATIOS[service].join(', ')}. Crop them first, or accept a different shape with --ratio.`)
  }
  if (film && !VIDEO_RATIOS[service].includes(ratio)) refuse(`--ratio: ${VIDEO_RATIOS[service].join(', ')} here.`)

  // From the second shot on, the first one must have been accepted, and the film must really continue.
  const shot = m.number('shot', o.shot, 1, 999)
  if (film && shot > 1) {
    if (!o.pilot) refuse('From the second shot on, --pilot pilot.json is needed: the first one must be seen and accepted on the page.')
    const valid = tool('pilot', 'check', o.pilot)
    if (valid.status) refuse((valid.stdout + valid.stderr).trim())
    if (JSON.parse(readFileSync(o.pilot, 'utf8')).joined && (!o.after || !o.first || tool('pilot', 'relay', o.after, o.first).status)) refuse('These shots follow without a cut: --after must be the last image extracted from the previous film, and --first the same file.')
  }

  const file = `${out}.job.json`, wish = { service, kind, prompt, model: o.model, size, ratio, clear: o.clear, refs: o.ref, first: o.first, last: o.last, seconds, seed: o.seed === undefined ? undefined : m.number('seed', o.seed, 0, 4294967295), quality }
  let asked = plan(wish)
  if (existsSync(out)) refuse(`${out} exists already. Choose another name.`)
  if (existsSync(file)) {
    const { state } = JSON.parse(readFileSync(file, 'utf8'))
    if (state === 'working') refuse(`Already ordered. Collect it: node generate.mjs fetch ${file}`)
    if (state === 'sending' && service === 'higgsfield') refuse(`The answer to this order never came. Ask again, without paying twice: node generate.mjs fetch ${file}`)
    if (state === 'sending') refuse(`A request left and its answer never came, so it may have been charged. Look at the ${service} account, then delete ${file} to try again.`)
    if (state === 'done') refuse(`${file} describes a result already received. Choose another name.`)
  }
  const quotes = ['magnific', 'higgsfield'].includes(service), unit = service === 'magnific' ? 'credits' : 'US dollars', money = (n) => service === 'magnific' ? `${n} credits` : quotes ? `$${n}` : `about $${n.toFixed(3)}, without the text and images sent`
  log(`1 ${kind}, ${service}, ${asked.model}, ${asked.pixels ?? size}, ${ratio}${film ? `, ${seconds} s` : o.clear ? ', transparent' : ''} → ${out}`)
  log(`Leaves for ${new URL(asked.url).host}: the prompt (${prompt.length} characters)${shown.length ? ` and ${shown.join(', ')}` : ''}`)

  let price = asked.price
  if (o.price || o.send) {
    const limit = o.send && !o.unpriced ? m.number('most', o.most ?? refuse(`--most is missing: the largest amount the user agreed to, in ${unit}.`)) : Infinity
    if (quotes) {
      unlock()
      if (service === 'higgsfield' && shown.length) { const links = {}; for (const f of shown) links[f] = await upload(f); asked = plan({ ...wish, link: (f) => links[f] }) }
      const a = await send(service === 'magnific' ? `${asked.url}?dry_run=true` : asked.url.replace(HOST.higgsfield, `${HOST.higgsfield}/estimate`), { method: 'POST', headers: headers(), body: JSON.stringify(asked.body) }).catch((e) => refuse(`No price: ${hide(e.message)}. Nothing was ordered.`))
      if (a.status !== 200) refuse(`Refused, nothing was ordered (${why(a)}).`)
      const j = json(a); price = j.meta?.credits ?? j.data?.credits ?? (j.usd > 0 ? +j.usd : undefined)
    }
    log(price === undefined ? 'Price: not published for this request.' : `Price: ${money(price)}`)
    if (!o.send) return 0
    if (price === undefined && !o.unpriced) refuse('Nothing was ordered. If the user accepts an unknown price, use --unpriced.')
    if (price > limit) refuse(`Above the ${limit} ${unit} agreed. Nothing was ordered.`)
  } else {
    if (!quotes) log(price === undefined ? 'Price: not published for this request.' : `Price: ${money(price)}`)
    log('Nothing was sent. Next: --price, then the agreement of the user, then --send --most.')
    return 0
  }
  if (!secret) unlock()

  // Written before the request leaves: whatever happens next, the same order cannot be paid twice by mistake.
  const mark = (f) => ({ file: f, sha256: createHash('sha256').update(readFileSync(f)).digest('hex') })
  const job = { state: 'sending', kind, service, model: asked.model, date: new Date().toISOString(), output: basename(out), prompt, ratio, size: asked.pixels ?? size, ...(film ? { seconds, shot, ...(o.seed && { seed: +o.seed }) } : { clear: !!o.clear, ...(service === 'openai' && { quality }) }), ...(o.first && { first: mark(o.first) }), ...(o.last && { last: mark(o.last) }), ...(o.ref.length && { refs: o.ref.map(mark) }), price: price ?? null, unit, ...(service === 'higgsfield' && { intent: randomUUID(), again: { url: asked.url, body: asked.body } }) }
  mkdirSync(dirname(resolve(out)), { recursive: true })
  if (existsSync(file)) rmSync(file)
  writeFileSync(file, JSON.stringify(job, null, 2) + '\n', { flag: 'wx' })
  return order(file, job, { url: asked.url, body: asked.body })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) m.main(async () => { process.exitCode = await main(process.argv.slice(2)) })
