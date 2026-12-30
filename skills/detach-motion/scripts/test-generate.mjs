// Tests generate.mjs with pretend services: no network, no key, nothing paid. Needs ffmpeg. Usage: node test-generate.mjs
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findKey, main, openaiSize } from './generate.mjs'

const dir = mkdtempSync(join(tmpdir(), 'detach-generate-')), at = (f) => join(dir, f), secret = 'number:pretend-secret'
let failed = 0, calls = [], lines = []
const verdict = (ok, name, d) => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ': ' + JSON.stringify(d ?? lines)}`) }
const make = (...a) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', ...a]); if (r.status !== 0) throw new Error(String(r.stderr ?? r.error)) }
const answer = (body, status = 200, headers = {}) => ({ status, headers, data: Buffer.isBuffer(body) ? body : Buffer.from(JSON.stringify(body)) })
const read = (f) => JSON.parse(readFileSync(at(f), 'utf8'))
// `replies`: pairs of a piece of the address and an answer, or a list of answers given one after the other.
const go = async (args, replies = [], extra = {}) => {
  calls = []; lines = []
  const left = replies.map(([k, v]) => [k, Array.isArray(v) ? [...v] : v])
  const send = async (url, o = {}) => {
    calls.push({ url, ...o, sent: typeof o.body === 'string' ? JSON.parse(o.body) : o.body })
    const hit = left.find(([k]) => url.includes(k)); if (!hit) throw new Error(`unexpected address ${url}`)
    const a = Array.isArray(hit[1]) ? (hit[1].length > 1 ? hit[1].shift() : hit[1][0]) : hit[1]
    if (a instanceof Error) throw a
    return a
  }
  try { return await main(args, { key: () => secret, send, log: (l) => lines.push(l), sleep: async () => {}, patience: 5, ...extra }) } catch (e) { lines.push(e.message); return 2 }
}
const said = (r) => r.test(lines.join('\n')), paid = () => calls.filter((c) => c.method === 'POST' && !/dry_run|estimate|generate-upload-url/.test(c.url)).length

try {
  writeFileSync(at('p.txt'), 'The lid opens.'); writeFileSync(at('c.json'), '{"joined": true}')
  for (const [n, c, s] of [['a', 'red', '1376x768'], ['b', 'blue', '1376x768'], ['tall', 'red', '768x1376'], ['odd', 'red', '900x500']]) make('-i', `color=${c}:s=${s}`, '-frames:v', '1', at(`${n}.png`))
  make('-i', 'color=black@0:s=640x360,format=rgba', '-vf', "geq=r=200:g=80:b=30:a='if(between(X,200,400)*between(Y,100,250),255,0)'", '-frames:v', '1', at('clear.png'))
  make('-i', 'testsrc=s=1376x768:r=24:d=1', '-pix_fmt', 'yuv420p', at('film.mp4')); make('-i', 'color=green:s=1376x768', '-frames:v', '1', at('photo.jpg'))
  const png = readFileSync(at('a.png')), clear = readFileSync(at('clear.png')), film = readFileSync(at('film.mp4')), jpg = readFileSync(at('photo.jpg'))
  const image = (out, service, ...more) => ['image', at('p.txt'), at(out), '--with', service, ...more], video = (out, service, ...more) => ['video', at('p.txt'), at(out), '--with', service, ...more], ends = ['--first', at('a.png'), '--last', at('b.png')]

  // ---- Money
  const PRICE = ['dry_run', answer({ data: [{}], meta: { credits: 90 } })], MADE = ['/v2/videos/generate', answer({ data: [{ creation_id: 'job1', status: 'queued' }] }, 202)]
  const READY = [['/download', answer({ data: { url: 'https://files.example/preview', download_url: 'https://files.example/film' } })], ['/v2/creations/job1', [answer({ data: { status: 'processing' } }), answer({}, 429, { 'retry-after': '1' }), answer({ data: { status: 'completed' } })]], ['files.example/film', answer(film)]]
  verdict(await go(video('v.mp4', 'magnific', ...ends)) === 0 && !calls.length && said(/Nothing was sent/) && !existsSync(at('v.mp4.job.json')), 'shows the request, sends nothing')
  verdict(await go([...video('v.mp4', 'magnific', ...ends), '--price'], [PRICE]) === 0 && calls.length === 1 && !paid() && said(/90 credits/), 'price asked, nothing made')
  verdict(await go([...video('v.mp4', 'magnific', ...ends), '--send'], [PRICE, MADE]) === 2 && !calls.length && said(/--most is missing/), 'no agreed amount, no order')
  verdict(await go([...video('v.mp4', 'magnific', ...ends), '--send', '--most', '89'], [PRICE, MADE]) === 2 && !paid() && said(/Above the 89/) && !existsSync(at('v.mp4.job.json')), 'dearer than agreed, no order')
  verdict(await go([...video('v.mp4', 'magnific', ...ends), '--send', '--most', '99'], [['dry_run', answer({ data: { credits: null } })], MADE]) === 2 && !paid() && said(/--unpriced/), 'unknown price, no order')
  const code = await go([...video('v.mp4', 'magnific', ...ends, '--seed', '7'), '--send', '--most', '90'], [PRICE, MADE, ...READY]), body = calls.find((c) => c.url.endsWith('-max') && c.method === 'POST')?.sent, job = read('v.mp4.job.json')
  verdict(code === 0 && paid() === 1 && existsSync(at('v.mp4')) && existsSync(at('v-ends/last.png')), 'Magnific: ordered once, waited for, saved, ends extracted')
  verdict(body?.keyframes.start.base64 === png.toString('base64') && body.keyframes.end && body.aspect_ratio === '16:9' && body.duration === 5 && body.with_sound_effects === false && body.seed === 7 && !body.references, 'both images, shape, length and silence asked for', body && Object.keys(body))
  verdict(job.state === 'done' && job.prompt === 'The lid opens.' && job.first.sha256.length === 64 && job.price === 90 && !/https:|pretend|base64/.test(JSON.stringify(job)), 'record kept: no link, no key, no image inside', job)
  verdict(calls.filter((c) => c.url.includes('files.example')).every((c) => !JSON.stringify(c.headers ?? {}).includes('pretend')) && calls[0].headers['x-magnific-api-key'] === secret, 'the key only goes to the service')
  verdict(await go([...video('v.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE, MADE]) === 2 && !calls.length, 'a film is never replaced')

  // ---- When something breaks
  verdict(await go([...video('w.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE, ['/v2/videos/generate', new Error(`cut ${secret}`)]]) === 2 && said(/may have been charged/) && !said(/pretend/) && read('w.mp4.job.json').state === 'sending', 'cut while ordering: said, recorded, key hidden')
  verdict(await go([...video('w.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE, MADE]) === 2 && !calls.length && said(/may have been charged/), 'and not ordered again by mistake')
  verdict(await go(['fetch', at('w.mp4.job.json')]) === 2 && !calls.length, 'nothing to collect without a number')
  verdict(await go([...video('x.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE, MADE, ['/v2/creations', answer({ message: 'not found' }, 404)]]) === 2 && said(/node generate\.mjs fetch/) && read('x.mp4.job.json').id === 'job1', 'cut while waiting: the order is kept')
  verdict(await go([...video('x.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE, MADE]) === 2 && !calls.length && said(/Already ordered/), 'an order under way is not paid again')
  verdict(await go(['fetch', at('x.mp4.job.json')], READY) === 0 && !paid() && existsSync(at('x.mp4')), 'collected later for free')
  verdict(await go([...video('y.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE, ['/v2/videos/generate', answer({ code: 'insufficient_credits', message: 'Not enough credits' }, 402)]]) === 2 && said(/Not enough credits/) && read('y.mp4.job.json').state === 'refused', 'refusal reported as it is')
  verdict(await go([...video('y.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE, MADE, ['/v2/creations', answer({ data: { status: 'failed' } })]]) === 2 && read('y.mp4.job.json').state === 'failed' && paid() === 1, 'may be tried again after a refusal; failure told')
  verdict(await go([...video('t.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE, MADE, ['/download', answer({ data: { url: 'https://files.example/film' } })], ['/v2/creations', answer({ data: { status: 'completed' } })], ['files.example', answer(Buffer.from('<html>sorry</html>'))]]) === 2 && !existsSync(at('t.mp4')) && existsSync(at('t.mp4.unreadable')), 'a page instead of a film is put aside')
  verdict(await go([...video('u.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE, MADE, ['/download', answer({ data: { url: 'http://files.example/film' } })], ['/v2/creations', answer({ data: { status: 'completed' } })]]) === 2 && said(/not secure/), 'unprotected link refused')
  verdict(await go([...video('u2.mp4', 'magnific', ...ends), '--send', '--most', '90'], [PRICE], { key: () => null }) === 2 && !calls.length && said(/outside the conversation/), 'no key')

  // ---- Requests refused before any price
  const refused = async (args, r, name) => verdict(await go(args) === 2 && !calls.length && said(r), name)
  await refused(['image', at('p.txt'), at('n.png')], /user chooses/, 'no service chosen in place of the user')
  await refused(video('n.mp4', 'openai', ...ends), /closed its video service/, 'OpenAI makes no video')
  await refused(video('n.mp4', 'gemini', '--first', at('a.png'), '--ref', at('b.png')), /either/, 'first image and reference together')
  await refused(video('n.mp4', 'gemini', '--first', at('a.png'), '--last', at('tall.png')), /same shape/, 'two shapes')
  await refused(video('n.mp4', 'magnific', '--first', at('clear.png')), /transparent parts/, 'transparent image for a film')
  await refused(video('n.mp4', 'gemini', ...ends, '--seconds', '12'), /3 to 10/, 'too long')
  await refused(video('n.mp4', 'gemini', ...ends, '--seed', '3'), /Magnific only/, 'setting the service does not have')
  await refused(video('n.mp4', 'magnific', ...ends, '--size', '4k'), /480p, 768p/, 'definition not replaced silently')
  await refused(image('n.png', 'higgsfield', '--clear'), /no transparent/, 'Higgsfield: no transparent background')
  await refused(image('n.png', 'higgsfield', '--model', 'other'), /its own fields/, 'Higgsfield: known models only')
  await refused(video('n.mp4', 'magnific', ...ends, '--shot', '2'), /--pilot/, 'second shot without approval')
  const pilot = (...a) => spawnSync(process.execPath, [fileURLToPath(new URL('./pilot.mjs', import.meta.url)), ...a], { encoding: 'utf8' })
  pilot('approve', at('pilot.json'), '--by', 'Test', '--contract', at('c.json'), '--first', at('a.png'), '--last', at('b.png'), '--video', at('film.mp4'), '--page', at('a.png'))
  await refused(video('n.mp4', 'magnific', ...ends, '--shot', '2', '--pilot', at('pilot.json'), '--after', at('b.png')), /same file/, 'second shot that does not start from the real end')
  verdict(await go(video('n.mp4', 'magnific', ...ends, '--shot', '2', '--pilot', at('pilot.json'), '--after', at('a.png'))) === 0, 'second shot accepted')

  // ---- OpenAI and Gemini
  verdict(openaiSize('16:9', '2k') === '2048x1152' && openaiSize('16:9', '4k') === '3840x2160' && openaiSize('1:1', '4k') === '2880x2880' && openaiSize('1:1', '1k') === '1024x1024' && openaiSize('3:1', '1k').split('x').every((n) => n % 16 === 0), 'sizes OpenAI accepts', openaiSize('3:1', '1k'))
  const B64 = (d) => ['/v1/images/', answer({ data: [{ b64_json: d.toString('base64') }], usage: { output_tokens: 1372 } })]
  verdict(await go([...image('o.png', 'openai', '--ratio', '3:2', '--size', '1k'), '--price']) === 0 && !calls.length && said(/\$0\.041/), 'OpenAI: published price, nothing sent')
  verdict(await go([...image('o.png', 'openai', '--clear', '--ratio', '16:9'), '--send', '--most', '5'], [B64(clear)]) === 2 && !calls.length && said(/--unpriced/), 'OpenAI: no published price for this size, said')
  verdict(await go([...image('o.png', 'openai', '--clear', '--ratio', '16:9'), '--send', '--unpriced'], [B64(clear)]) === 0 && calls[0].sent.background === 'transparent' && calls[0].headers.authorization === `Bearer ${secret}` && read('o.png.job.json').usage.output_tokens === 1372, 'OpenAI: transparent image, real use recorded')
  verdict(await go([...image('o2.png', 'openai', '--clear', '--ref', at('a.png')), '--send', '--unpriced'], [B64(png)]) === 1 && calls[0].url.endsWith('/edits') && calls[0].sent.images.length === 1 && calls[0].sent.store === false && said(/^· .*transparency/m), 'OpenAI: from a reference; painted background noticed')
  const steps = (c) => ['/interactions', answer({ steps: [{ type: 'thought' }, { type: 'model_output', content: [c] }], usage: {} })]
  verdict(await go([...image('g.png', 'gemini', '--size', '1k'), '--send', '--most', '0.04'], [steps({ type: 'image', data: jpg.toString('base64') })]) === 0 && readFileSync(at('g.png')).subarray(1, 4).toString() === 'PNG' && calls[0].sent.response_format.image_size === '1K', 'Gemini: image, turned into a real PNG')
  verdict(await go([...video('g.mp4', 'gemini', '--first', at('a.png'), '--loop'), '--send', '--most', '0.4'], [steps({ type: 'video', uri: 'https://generativelanguage.googleapis.com/v1beta/files/abc:download?alt=media' }), ['files/abc:download', answer('', 302, { location: 'https://store.example/f' })], ['files/abc', [answer({ state: 'PROCESSING' }), answer({ state: 'ACTIVE' })]], ['store.example', answer(film)]]) === 0, 'Gemini: shot collected through a redirection')
  verdict(calls[0].sent.input.length === 3 && calls[0].sent.input[0].data === calls[0].sent.input[1].data && calls[0].sent.input[2].type === 'text' && calls[0].sent.response_format.duration === '5s' && !JSON.stringify(calls.at(-1).headers).includes('pretend'), 'loop: the same image twice; key not carried elsewhere')

  verdict(await go([...image('g2.png', 'gemini'), '--send', '--most', '0.1'], [['/interactions', answer([{ error: { message: 'API key not valid' } }], 400)]]) === 2 && said(/key not valid/), 'Gemini: reason of a refusal shown')

  // ---- Higgsfield
  const link = (n) => answer({ public_url: `https://cdn.example/${n}.png`, upload_url: 'https://store.example/put', upload_headers: { 'Content-Type': 'image/png', 'x-amz-tagging': 'retention=temporary' } })
  const UP = [['generate-upload-url', [link(1), link(2)]], ['store.example/put', answer('')], ['/estimate/', answer({ usd: '0.52' })]], DONE = [['/requests/r1/status', [answer({ status: 'queued' }), answer({ status: 'completed', video: { url: 'https://cdn.example/out.mp4' } })]], ['cdn.example/out.mp4', answer(film)]]
  verdict(await go([...video('h.mp4', 'higgsfield', ...ends), '--price'], UP) === 0 && !paid() && said(/\$0\.52/) && calls.at(-1).url === 'https://api.higgsfield.ai/estimate/minimax/h3/image-to-video' && calls.filter((c) => c.method === 'PUT').every((c) => !JSON.stringify(c.headers).includes('pretend')), 'Higgsfield: exact price; the key does not go to the storage')
  verdict(await go([...video('h.mp4', 'higgsfield', ...ends), '--send', '--most', '0.6'], [...UP, ['/minimax/h3', new Error('cut')]]) === 2 && said(/without paying twice/), 'Higgsfield: cut while ordering')
  const first = calls.at(-1), again = await go(['fetch', at('h.mp4.job.json')], [['/minimax/h3', answer({ request_id: 'r1', status: 'queued' })], ...DONE]), h = read('h.mp4.job.json')
  verdict(again === 0 && calls[0].headers['idempotency-key'] === first.headers['idempotency-key'] && first.headers['idempotency-key'].length === 36 && calls[0].body === first.body && first.sent.resolution === '2K' && first.sent.end_image_url !== first.sent.image_url, 'Higgsfield: the same order again, counted once')
  verdict(h.state === 'done' && !h.again && !/https:/.test(JSON.stringify(h)), 'Higgsfield: links removed from the record', h)
  verdict(await go([...image('h.png', 'higgsfield', '--size', '1k'), '--send', '--most', '1'], [['/estimate/', answer({ usd: '0.05' })], ['/meta/muse-image-2.0/text-to-image', answer({ request_id: 'r2' })], ['/requests/r2/status', answer({ status: 'nsfw' })]]) === 2 && said(/moderation.*Not charged/), 'Higgsfield: rejected, not charged')

  // ---- Keys
  const none = () => { throw new Error('should not be called') }
  verdict(findKey('gemini', { env: { GEMINI_API_KEY: ' k ' }, run: none }) === 'k' && findKey('higgsfield', { env: { HF_CREDENTIALS: 'a:b' }, run: none }) === 'a:b', 'key from the environment first')
  verdict(findKey('magnific', { env: {}, platform: 'darwin', run: (_, a) => ({ status: a.includes('detach-motion-magnific') ? 0 : 1, stdout: 'k\n' }) }) === 'k' && findKey('openai', { env: {}, platform: 'linux', run: () => ({ status: 1, stdout: '' }) }) === null && findKey('openai', { env: {}, platform: 'win32', run: none }) === null, 'then the keychain')
} catch (e) { verdict(false, 'the test could run', e.stack) } finally { rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `\n${failed} failed` : '\nAll good'); process.exitCode = failed ? 1 : 0
