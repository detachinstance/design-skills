#!/usr/bin/env node
// Asks an outside image service for one sheet or one icon. Without --send it only shows what would be sent: nothing leaves, nothing is paid.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, extname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { parseArgs } from 'node:util'

const HELP = `Usage: node request-image.mjs --prompt-file prompt.txt --out raw/sheet.png --model NAME [options]

  --prompt-file   text file holding the whole request
  --out           PNG to write; an existing file is never replaced
  --model         name of the OpenAI image model, read in its current documentation
  --reference     approved image to follow, PNG, JPEG or WebP; repeat for several
  --size          default 1024x1024
  --send          really send it: this costs money, so only after the user agrees
  --test          run the tests, without the network

The key is read from OPENAI_API_KEY, then from the system keychain (entry "detach-icon-openai").
It is never printed. Exit codes: 0 fine, 2 could not run.`

const ADDRESS = 'https://api.openai.com/v1/images/'
const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }

export function findKey({ env = process.env, platform = process.platform, run = spawnSync } = {}) {
  if (env.OPENAI_API_KEY?.trim()) return env.OPENAI_API_KEY.trim()
  const ask = { darwin: ['security', ['find-generic-password', '-s', 'detach-icon-openai', '-w']], linux: ['secret-tool', ['lookup', 'service', 'detach-icon-openai']] }[platform]
  if (!ask) return null
  const answer = run(...ask, { encoding: 'utf8' })
  return (answer.status === 0 && answer.stdout.trim()) || null
}

export function buildRequest({ prompt, model, size, references }) {
  if (!references.length) return { url: ADDRESS + 'generations', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model, prompt, size }) }
  const body = new FormData() // fetch writes the multipart header itself
  for (const [name, value] of Object.entries({ model, prompt, size })) body.append(name, value)
  for (const r of references) body.append('image[]', new Blob([readFileSync(r)], { type: TYPES[extname(r).toLowerCase()] }), basename(r))
  return { url: ADDRESS + 'edits', headers: {}, body }
}

export async function main(argv, { key = findKey, send = fetch, log = console.log } = {}) {
  const stop = (message) => { log(message); return 2 }
  let o
  try {
    o = parseArgs({ args: argv, options: { 'prompt-file': { type: 'string' }, out: { type: 'string' }, model: { type: 'string' }, size: { type: 'string', default: '1024x1024' }, reference: { type: 'string', multiple: true, default: [] }, send: { type: 'boolean' }, help: { type: 'boolean' } } }).values
  } catch (e) { return stop(e.message) }
  if (o.help) { log(HELP); return 0 }
  if (!o['prompt-file'] || !o.out || !o.model) return stop(HELP)
  let prompt
  try { prompt = readFileSync(o['prompt-file'], 'utf8').trim() } catch { return stop(`Cannot read ${o['prompt-file']}`) }
  if (!prompt) return stop('The request is empty.')
  for (const r of o.reference) if (!existsSync(r) || !TYPES[extname(r).toLowerCase()]) return stop(`Not a readable PNG, JPEG or WebP image: ${r}`)
  if (existsSync(o.out)) return stop(`${o.out} already exists. Choose another name.`)
  log(`1 image, ${o.model}, ${o.size}, ${o.reference.length} reference(s), ${prompt.length} characters → ${o.out}`)
  if (!o.send) { log('Nothing was sent. Agree on the cost with the user, then add --send.'); return 0 }
  const secret = key()
  if (!secret) return stop('No key found in OPENAI_API_KEY or in the keychain. The user adds it, outside the conversation.')
  const hide = (text) => String(text).replaceAll(secret, '[key]').replace(/\bsk-[\w*-]+/g, '[key]').slice(0, 400)
  try {
    const { url, headers, body } = buildRequest({ prompt, model: o.model, size: o.size, references: o.reference })
    const answer = await send(url, { method: 'POST', headers: { ...headers, authorization: `Bearer ${secret}` }, body, redirect: 'error', signal: AbortSignal.timeout(300_000) })
    const result = await answer.json().catch(() => ({}))
    if (!answer.ok) return stop(`The service refused (${answer.status}): ${hide(result.error?.message ?? 'no explanation')}`)
    const data = result.data?.[0]?.b64_json
    if (!data) return stop('The service answered without an image. It may still have been charged: check before trying again.')
    mkdirSync(dirname(o.out), { recursive: true })
    writeFileSync(o.out, Buffer.from(data, 'base64'), { flag: 'wx' })
  } catch (e) { return stop(`Failed: ${hide(e.message)}. The image may still have been charged: check before trying again.`) }
  log(`Saved: ${o.out}`)
  return 0
}

async function test() {
  const folder = mkdtempSync(join(tmpdir(), 'detach-icon-')), at = (f) => join(folder, f), secret = 'pretend-key'
  let bad = 0, lines = [], calls = []
  const ok = (name, good) => { if (!good) bad++; console.log(good ? 'OK  ' : 'FAIL', name) }
  const answer = (status, body) => async (url, request) => { calls.push({ url, request }); return new Response(JSON.stringify(body), { status }) }
  const image = answer(200, { data: [{ b64_json: Buffer.from('picture').toString('base64') }] })
  const go = (args, send = image, key = () => secret) => { lines = []; calls = []; return main(args, { key, send, log: (l) => lines.push(l) }) }
  try {
    writeFileSync(at('p.txt'), 'sixteen icons'); writeFileSync(at('ref.png'), 'x')
    const base = ['--prompt-file', at('p.txt'), '--model', 'some-model', '--out']
    ok('shows, sends nothing by default', await go([...base, at('a.png')]) === 0 && !calls.length && !existsSync(at('a.png')))
    ok('sends and saves', await go([...base, at('new/a.png'), '--send']) === 0 && calls[0].url.endsWith('/generations') && readFileSync(at('new/a.png'), 'utf8') === 'picture')
    ok('never replaces a file', await go([...base, at('new/a.png'), '--send']) === 2 && !calls.length)
    ok('references go to edits', await go([...base, at('b.png'), '--send', '--reference', at('ref.png'), '--reference', at('ref.png')]) === 0 && calls[0].url.endsWith('/edits') && calls[0].request.body.getAll('image[]').length === 2)
    ok('missing reference', await go([...base, at('c.png'), '--send', '--reference', at('no.png')]) === 2 && !calls.length)
    ok('no key', await go([...base, at('c.png'), '--send'], image, () => null) === 2 && !calls.length)
    ok('key hidden in errors', await go([...base, at('c.png'), '--send'], answer(401, { error: { message: `bad ${secret} sk-ab**cd` } })) === 2 && !/pretend-key|sk-ab/.test(lines.join()))
    ok('answer without image', await go([...base, at('c.png'), '--send'], answer(200, {})) === 2 && !existsSync(at('c.png')))
    ok('network failure', await go([...base, at('c.png'), '--send'], async () => { throw new Error('offline') }) === 2)
    ok('unknown option and help', await go(['--key', 'x']) === 2 && await go(['--help']) === 0)
    const none = () => { throw new Error('should not be called') }
    ok('environment first', findKey({ env: { OPENAI_API_KEY: ' k ' }, run: none }) === 'k')
    ok('then the keychain', findKey({ env: {}, platform: 'darwin', run: () => ({ status: 0, stdout: 'k\n' }) }) === 'k' && findKey({ env: {}, platform: 'linux', run: () => ({ status: 1, stdout: '' }) }) === null && findKey({ env: {}, platform: 'win32', run: none }) === null)
  } finally { rmSync(folder, { recursive: true }) }
  console.log(bad ? `\n${bad} failed` : '\nAll good')
  return bad ? 1 : 0
}

if (process.argv[1]?.endsWith('request-image.mjs')) process.exitCode = process.argv[2] === '--test' ? await test() : await main(process.argv.slice(2))
