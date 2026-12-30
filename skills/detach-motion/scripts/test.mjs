// Prepares artificial films and plays them in a browser. Needs ffmpeg and Playwright. Usage: node test.mjs --playwright <folder>
import { spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as media from './media.mjs'
const here = (p) => fileURLToPath(new URL(p, import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'detach-motion-'))
const i = process.argv.indexOf('--playwright'), pw = createRequire(import.meta.url)(i > 0 ? resolve(process.argv[i + 1]) : 'playwright')
let failed = 0
const verdict = (ok, name, d = '') => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ': ' + JSON.stringify(d)}`) }
const prepare = (...a) => spawnSync(process.execPath, [here('./prepare.mjs'), ...a], { encoding: 'utf8' })
const probe = (f, e) => spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', e, '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim()
let browser, server
try {
  // The picture goes from black to white in two seconds: its brightness tells the time.
  const src = join(dir, 'src.mp4')
  spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', "color=black:s=640x360:r=25:d=2,format=gray,geq=lum='255*T/2'", '-pix_fmt', 'yuv420p', src])
  const [s, p, f] = [prepare(src, join(dir, 's'), '--width', '320'), prepare(src, join(dir, 'p'), '--use', 'play', '--start', '1'), prepare(src, join(dir, 'f'), '--use', 'frames', '--fps', '10')]
  verdict(!s.status && !p.status && !f.status, 'three preparations', [s.stderr, p.stderr, f.stderr])
  verdict(probe(join(dir, 's/film.mp4'), 'frame=pict_type').split(/\s+/).every((x) => x.startsWith('I')), 'scroll: every image complete')
  verdict(probe(join(dir, 's/film.mp4'), 'stream=width,height') === '320,180', 'reduced width')
  verdict(probe(join(dir, 'p/film.mp4'), 'stream=width').startsWith('640') && Math.abs(+probe(join(dir, 'p/film.mp4'), 'stream=duration') - 1) < .1, 'part kept, never enlarged')
  verdict(readdirSync(join(dir, 'f')).length === 20, 'twenty images', readdirSync(join(dir, 'f')).length)
  verdict(prepare(src, join(dir, 's')).status === 2, 'does not overwrite')
  verdict(prepare('none.mp4', join(dir, 'x')).status === 2 && !existsSync(join(dir, 'x')), 'missing video')

  const orange = join(dir, 'orange.mp4')
  spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=0xC8501E:s=640x360:r=25:d=0.4,scale=out_color_matrix=bt601:out_range=tv', '-pix_fmt', 'yuv420p', '-colorspace', 'smpte170m', orange])
  const o = prepare(orange, join(dir, 'o'))
  verdict(!o.status && existsSync(join(dir, 'o/last.webp')), 'last image', o.stderr)
  const html = `<!doctype html><style>body{margin:0}section{height:400vh}section>*{position:sticky;top:0;width:320px;height:180px;display:block}</style><section id="a"><video src="/s/film.mp4" muted playsinline preload="none"></video></section><section id="b"><canvas></canvas></section><video id="c" src="/s/film.mp4" muted playsinline style="width:320px;height:180px"></video><video id="d" src="/s/film.mp4" muted playsinline></video><script type="module">import * as m from '/player.js';m.scrollFilm(a,{each:(p)=>{window.position=p}});m.scrollFilm(b,{frames:Array.from({length:20},(_,i)=>'/f/'+String(i+1).padStart(4,'0')+'.webp')});window.drag=m.dragFilm(c);window.step=m.stepFilm(d,[0,1,1.9]);window.ready=1</script>`
  const pages = {}
  server = createServer((q, r) => {
    if (pages[q.url]) return r.writeHead(200, { 'Content-Type': 'text/html' }).end(pages[q.url])
    if (q.url === '/') return r.writeHead(200, { 'Content-Type': 'text/html' }).end(html)
    let data
    try { data = readFileSync(q.url === '/player.js' ? here('../assets/player.js') : join(dir, q.url.replace(/\.\./g, ''))) } catch { return r.writeHead(404).end() }
    const type = q.url.endsWith('js') ? 'text/javascript' : q.url.endsWith('mp4') ? 'video/mp4' : q.url.endsWith('html') ? 'text/html' : q.url.endsWith('json') ? 'application/json' : 'image/webp', m = q.headers.range?.match(/(\d+)-(\d*)/)
    if (!m) return r.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes' }).end(data)
    const z = m[2] ? +m[2] : data.length - 1
    r.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${m[1]}-${z}/${data.length}`, 'Accept-Ranges': 'bytes' }).end(data.subarray(+m[1], z + 1))
  }).listen(0, '127.0.0.1')
  await new Promise((r) => server.once('listening', r))
  const { chromium } = pw.default ?? pw
  browser = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] }).catch(() => chromium.launch())
  const open = async (reducedMotion) => { const page = await browser.newPage({ viewport: { width: 800, height: 600 }, reducedMotion }); await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction('window.ready'); return page }
  const page = await open('no-preference')
  const light = (sel) => page.evaluate((q) => { const e = document.querySelector(q), k = document.createElement('canvas'); k.width = k.height = 1; const x = k.getContext('2d'); x.drawImage(e, 0, 0, 1, 1); return x.getImageData(0, 0, 1, 1).data[0] / 255 }, sel)
  const at = async (y, sel) => { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(700); return light(sel) }
  const near = (v, w) => Math.abs(v - w) < .09
  let v = [await at(900, '#a video'), await at(1700, '#a video'), await at(450, '#a video')]
  verdict(near(v[0], .5) && v[1] > .85 && near(v[2], .25), 'video follows the scroll both ways', v)
  v = [await at(3300, '#b canvas'), await at(2400, '#b canvas')]
  verdict(near(v[0], .5) && v[1] < .08, 'images follow the scroll both ways', v)
  verdict(near(await page.evaluate('position'), 1), 'position given to the page')
  const tints = await page.evaluate(async () => {
    const read = (e) => { const k = document.createElement('canvas'); k.width = k.height = 1; const x = k.getContext('2d'); x.drawImage(e, 0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3) }
    const v = document.createElement('video'), i = new Image()
    v.muted = true; v.src = '/o/film.mp4'; i.src = '/o/poster.webp'
    await Promise.all([new Promise((r) => { v.onloadeddata = () => { v.onseeked = r; v.currentTime = .2 } }), i.decode()])
    await new Promise((r) => setTimeout(r, 200))
    return [read(v), read(i)]
  })
  verdict(tints.every((t) => [200, 80, 30].every((n, i) => Math.abs(t[i] - n) < 6)), 'same colour in the film, the poster and the source', tints)
  await page.locator('#c').scrollIntoViewIfNeeded(); await page.waitForTimeout(300)
  const r = await page.locator('#c').boundingBox()
  await page.mouse.move(r.x + 5, r.y + 20); await page.mouse.down(); await page.mouse.move(r.x + 305, r.y + 20, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(400)
  verdict(near(await light('#c'), .5), 'drag', await light('#c'))
  await page.keyboard.press('Home'); await page.locator('#c').focus(); await page.keyboard.press('Home'); await page.waitForTimeout(400)
  verdict(await light('#c') < .08 && await page.locator('#c').getAttribute('aria-valuenow') === '0', 'keyboard')
  const t = () => page.evaluate('d.currentTime')
  await page.evaluate('step.next()'); const one = await t(); await page.evaluate('step.go(0)'); const zero = await t()
  verdict(Math.abs(one - 1) < .1 && zero < .05, 'steps forwards and backwards', [one, zero])
  const calm = await open('reduce'); await calm.waitForTimeout(700)
  verdict(await calm.evaluate("document.querySelector('#a video').currentTime") > 1.8, 'reduced motion shows the last image')
  { // ---- Transparent subjects, several shots, choices and approvals, on images whose every pixel is known
  const tool = (name, ...a) => { const r = spawnSync(process.execPath, [here(`./${name}.mjs`), ...a.map(String)], { encoding: 'utf8' }); return { ...r, all: r.stdout + r.stderr } }
  const json = (...p) => JSON.parse(readFileSync(join(dir, ...p), 'utf8')), at = (f) => join(dir, f)
  for (const t of ['prepare', 'choose', 'look', 'images', 'pilot', 'explain']) { const r = tool(t, '--help'), e = tool(t); verdict(!r.status && r.stdout.startsWith('Usage') && e.status === 2, `${t}: help, and a refusal without arguments`, [r.status, e.status]) }
  const W = 320, H = 180, GREEN = [0, 255, 0], MAGENTA = [255, 0, 255]
  // An orange disc with a soft edge and a white centre, on a flat background (or none).
  const disc = (x, y, back, radius = 30, hole) => {
    const p = Buffer.alloc(W * H * 4)
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const d = Math.hypot(i + .5 - x, j + .5 - y), a = Math.min(1, Math.max(0, radius + 1 - d)), c = d < 8 ? hole ?? [255, 255, 255] : [200, 80, 30], o = (j * W + i) * 4
      for (let k = 0; k < 3; k++) p[o + k] = back ? c[k] * a + back[k] * (1 - a) : c[k]
      p[o + 3] = back ? 255 : a * 255
    }
    return p
  }
  const film = (name, images, fps = 24) => spawnSync('ffmpeg', ['-v', 'error', ...media.raw(W, H, fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-c:v', 'libx264', '-crf', '8', '-pix_fmt', 'yuv420p', at(name)], { input: Buffer.concat(images) })
  const series = (n, f) => Array.from({ length: n }, (_, i) => f(i))

  for (const [name, back] of [['green', GREEN], ['magenta', MAGENTA]]) {
    const cut = media.cutOut(disc(100, 90, back), { colour: back, ...media.LIMITS }), truth = disc(100, 90, null)
    // The true softness of an edge cannot be known from one picture: it may come out thicker, never coloured.
    let wrong = 0, soft = 0, tint = 0
    for (let i = 0; i < cut.length; i += 4) {
      const [r, g, b, a] = cut.subarray(i, i + 4), t = truth[i + 3]
      if ((t === 0 && a) || (t === 255 && (a < 255 || Math.abs(r - truth[i]) > 2))) wrong++
      if (t > 60 && t < 200) { soft = Math.max(soft, Math.abs(a - t)); tint = Math.max(tint, back === GREEN ? g - Math.max(r, b) : Math.min(r, b) - g) }
    }
    verdict(!wrong && soft < 100 && tint < 3, `${name} removed: empty outside, solid inside, no coloured rim`, [wrong, soft, tint])
  }
  film('green.mp4', series(48, (i) => disc(50 + i * 4, 90, GREEN)))
  const g = prepare(at('green.mp4'), at('g'), '--key', 'auto', '--phone', '160', '--mark', 'half=24', '--stops', 'left=0,middle=20,right=47', '--pace', '1.5,1'), G = json('g/film.json')
  verdict(!g.status && G.key.colour[1] > 240 && G.key.colour[0] < 12 && json('g-check/report.json').cut.length === 2 && G.phone === 'film-phone.mp4', 'green film, computer and phone', g.stdout + g.stderr)
  verdict(G.frames === 48 && G.stops[1].frame === 20 && Math.abs(G.marks.half.p - 24 / 47) < .001 && G.pace.ends === 1.5, 'stops and marks', G)
  verdict(existsSync(at('g-check/images.jpg')) && existsSync(at('g-check/backgrounds.jpg')), 'images to look at')
  const poster = media.decode(media.source(at('g/poster.webp')), W, H)[0]
  verdict(poster[3] === 0 && poster[(90 * W + 50) * 4 + 3] === 255 && Math.abs(poster[(90 * W + 35) * 4] - 200) < 8, 'transparent poster')
  film('stained.mp4', series(12, (i) => disc(100 + i * 4, 90, GREEN, 30, [90, 200, 90])))
  const stained = prepare(at('stained.mp4'), at('st'), '--key', 'auto')
  verdict(stained.status === 1 && /see-through/.test(stained.stdout), 'a green part in the subject is reported', stained.stdout + stained.stderr)
  verdict(prepare(src, at('nokey'), '--key', 'auto').status === 2, 'a black background is refused as a key')
  film('uneven.mp4', series(8, (i) => { const p = disc(150, 90, GREEN); for (let o = 0; o < p.length / 2; o += 4) if (p[o + 1] === 255 && p[o] === 0) p[o + 1] = 170; return p }))
  verdict(/uneven/.test(prepare(at('uneven.mp4'), at('un'), '--key', 'auto').stdout), 'an uneven background is reported')

  // One turn, then six images almost still, as generators do. Image 0 is at the top.
  const round = (i, back) => { const a = Math.min(i, 48) / 48 * Math.PI * 2; return disc(160 + Math.sin(a) * 50, 90 - Math.cos(a) * 50, back) }
  film('turn.mp4', series(55, (i) => round(i, GREEN)))
  const c = prepare(at('turn.mp4'), at('c'), '--use', 'atlas', '--key', 'auto', '--loop', '--width', '160'), C = json('c/film.json')
  verdict(!c.status && C.kind === 'atlas' && C.frames === 48 && C.loop && C.columns * C.rows >= 48, 'atlas of a loop: still tail and repeated first image removed', [c.stdout + c.stderr, C.frames])
  const page0 = media.source(at('c/atlas.webp')), cell = media.decode(page0, page0.width, page0.height)[0], alphaAt = (n, x, y) => cell[((Math.floor(n / C.columns) * C.height + y) * page0.width + n % C.columns * C.width + x) * 4 + 3]
  verdict(page0.width === C.columns * C.width && alphaAt(0, 80, 20) === 255 && alphaAt(0, 80, 70) < 4 && alphaAt(12, 105, 45) === 255, 'every cell in its place')
  const light = prepare(at('turn.mp4'), at('light'), '--use', 'atlas', '--key', 'auto', '--loop', '--width', '160', '--quality', '10', '--max-mb', '0.03')
  verdict(json('light/film.json').quality < 10 && (light.status === 0) === (readFileSync(at('light/atlas.webp')).length <= .03 * 1048576), 'weight limit', light.stdout)
  const half = prepare(at('turn.mp4'), at('halfturn'), '--loop', '--end', '1'); verdict(half.status === 1 && /will jump/.test(half.stdout), 'a loop that does not close is reported', half.stdout)
  media.save(disc(50 + 30 * 4, 90, GREEN), W, H, at('end.png'))
  const until = prepare(at('green.mp4'), at('until'), '--until', at('end.png')); verdict(json('until/film.json').frames === 31, 'cut at a given image', until.stdout + until.stderr)
  const smooth = prepare(at('green.mp4'), at('smooth'), '--smooth', '48', '--key', 'auto'); verdict(json('smooth/film.json').fps === 48 && json('smooth/film.json').frames > 85 && json('smooth-check/report.json').smooth, 'images created in between', smooth.stdout + smooth.stderr)

  mkdirSync(at('grid')); for (const n of series(15, (n) => n)) media.save(disc(80 + n % 5 * 40, 50 + Math.floor(n / 5) * 40, null), W, H, at(`grid/look-${n + 1}.png`))
  const d2 = prepare(at('grid'), at('two'), '--use', 'atlas', '--grid', '5x3', '--width', '160'); verdict(!d2.status && json('two/film.json').grid && json('two/film.json').rows === 3, 'folder of images, two directions', d2.stdout + d2.stderr)
  mkdirSync(at('drift')); for (const i of series(9, (i) => i)) media.save(disc(160 + (i % 3 - 1) * 4, 90, null, 40 + i % 3), W, H, at(`drift/${i}.png`))
  prepare(at('drift'), at('steady'), '--use', 'atlas', '--steady', 'bottom', '--columns', '3')
  const S = json('steady/film.json'), sp = media.source(at('steady/atlas.webp')), sheet = media.decode(sp, sp.width, sp.height)[0]
  const boxes = series(9, (n) => media.box(Buffer.concat(series(S.height, (y) => { const o = ((Math.floor(n / 3) * S.height + y) * sp.width + n % 3 * S.width) * 4; return sheet.subarray(o, o + S.width * 4) })), S.width, S.height, 128))
  verdict(boxes.every((b) => Math.abs(b.x - boxes[0].x) <= 1 && Math.abs(b.bottom - boxes[0].bottom) <= 1 && Math.abs(b.height - boxes[0].height) <= 1), 'drift corrected', boxes.map((b) => [b.x, b.bottom, b.height]))

  film('a.mp4', series(24, (i) => disc(50 + i * 4, 90, [30, 40, 60]))); film('b.mp4', series(24, (i) => disc(142 + i * 4, 90, [30, 40, 60]))); film('far.mp4', series(24, (i) => disc(250 - i * 4, 60, [90, 40, 60])))
  const two = tool('prepare', at('a.mp4'), at('b.mp4'), at('ab'), '--states', 'closed,open,inside'), AB = json('ab/film.json')
  verdict(!two.status && AB.frames === 47 && AB.stops.map((s) => `${s.name}${s.frame}`).join() === 'closed0,open23,inside46', 'two shots in one film, without the repeated image', [two.all, AB.stops])
  const apart = tool('prepare', at('a.mp4'), at('far.mp4'), at('apart')); verdict(apart.status === 1 && /do not touch/.test(apart.stdout), 'shots that do not touch are reported', apart.all)
  verdict(tool('look', 'join', at('a.mp4'), at('b.mp4')).status === 0 && tool('look', 'join', at('a.mp4'), at('far.mp4')).status === 1, 'join compared before preparing')
  const blank = () => Buffer.alloc(160 * 90 * 4, 255), dot = blank(); for (let y = 40; y < 46; y++) for (let x = 40; x < 46; x++) dot.fill(0, (y * 160 + x) * 4, (y * 160 + x) * 4 + 3)
  verdict(media.alike(blank(), blank(), 160, 90, 0.004) && media.gap(blank(), dot) < 0.004 && !media.alike(blank(), dot, 160, 90, 0.004), 'a small moving part is not a repeated image')
  const seen = tool('look', 'footage', at('turn.mp4'), at('seen'), '--key', 'auto'); verdict(seen.status === 1 && /same as the one before/.test(seen.stdout) && json('seen/report.json').images === 55, 'footage examined', seen.all)
  tool('look', 'ends', at('green.mp4'), at('ends')); const lastOne = media.decode(media.source(at('ends/last.png')), W, H)[0]
  verdict(lastOne[(90 * W + 215) * 4] > 180 && lastOne[(90 * W + 60) * 4] < 20, 'real last image extracted')

  media.save(disc(100, 90, null), W, H, at('clear.png')); media.save(disc(100, 90, [255, 255, 255]), W, H, at('white.png'))
  verdict(!tool('images', 'check', at('clear.png')).status && tool('images', 'check', at('white.png')).status === 1 && tool('images', 'check', at('clear.png'), '--display', '640x360').status === 1, 'key image: transparency and size')
  verdict(!tool('images', 'back', at('clear.png'), at('ongreen.png')).status && tool('images', 'back', at('white.png'), at('no.png')).status === 2 && tool('images', 'back', at('clear.png'), at('ongreen.png')).status === 2, 'key image placed on green, never replaced')
  tool('images', 'move', at('clear.png'), at('m1.png'), at('m2.png'), '--size', '320x640', '--height', '.2', '--from', '.5,0', '--to', '.5,1', '--rail', '.5,.03,#B8B8B2')
  const [m1, m2] = ['m1.png', 'm2.png'].map((f) => media.decode(media.source(at(f)), 320, 640)[0]); verdict(m1[(64 * 320 + 130) * 4] > 180 && m2[(576 * 320 + 130) * 4] > 180 && Math.abs(m1[(400 * 320 + 160) * 4] - 184) < 4 && m1[1] === 255, 'same subject at two places')

  const contract = { background: 'page', control: 'follow', space: 'circle', driver: 'pointer', joined: true, place: { display: '320x320', dpr: 2 }, plan: { seconds: 1.5, fps: 24 } }, ask = (more = {}, ...a) => { writeFileSync(at('contract.json'), JSON.stringify({ ...contract, ...more })); return tool('choose', at('contract.json'), ...a) }
  const route = (r) => r.stdout.split(',')[0]
  verdict(route(ask()) === 'atlas' && route(ask({ plan: { images: 200 } })) === 'green film' && route(ask({ background: 'film' })) === 'plain film', 'choice: small circle, large circle, background in the film', ask().all)
  verdict(route(ask({ space: 'line', driver: 'scroll', plan: { images: 200 }, place: { display: '100x100' } })) === 'green film' && /stepFilm/.test(ask({ space: 'line', driver: 'scroll', control: 'steps' }).stdout), 'choice: long scroll, and steps kept apart from the file')
  verdict(ask({ space: 'grid', plan: { images: 400 } }).status === 1 && route(ask({ space: 'grid', plan: { images: 400 } })) === 'atlas' && ask({ background: 'film', space: 'states' }).status === 1, 'choice: two directions never become a film')
  verdict(ask({ space: 'line', driver: 'scroll', place: { display: '320x180', screens: 5 } }).status === 1 && ask({}, '--source', '320x320').status === 1 && ask({ background: undefined }).status === 2, 'choice: too few images, small source, forgotten background')
  ask({ plan: { images: 200 } }, '--out', at('choice.json')); verdict(prepare(at('turn.mp4'), at('wrong'), '--use', 'atlas', '--plan', at('choice.json')).status === 2 && !existsSync(at('wrong')), 'preparation refuses to contradict the choice')

  const files = ['--contract', at('contract.json'), '--first', at('m1.png'), '--last', at('m2.png'), '--video', at('a.mp4'), '--page', at('white.png')]
  verdict(tool('pilot', 'check', at('pilot.json')).status === 2 && tool('pilot', 'approve', at('pilot.json'), ...files).status === 2 && !tool('pilot', 'approve', at('pilot.json'), '--by', 'Lea', ...files).status && !tool('pilot', 'check', at('pilot.json')).status, 'approval written and valid')
  ask({ style: 'other' }); verdict(tool('pilot', 'check', at('pilot.json')).status === 1 && !tool('pilot', 'relay', at('m1.png'), at('m1.png')).status && tool('pilot', 'relay', at('m1.png'), at('m2.png')).status === 1, 'a changed contract cancels it; relay compared')

  // ---- The same films in a page
  pages['/two'] = `<!doctype html><style>body{margin:0;background:#1430c8}section{height:400vh}canvas{width:320px;height:180px;display:block;object-fit:contain}section>*{position:sticky;top:0}</style><section id="key"><canvas></canvas></section><canvas id="around"></canvas><canvas id="both"></canvas><canvas id="steps"></canvas><canvas id="auto"></canvas><canvas id="lost"></canvas><canvas id="tilt"></canvas><canvas id="set"></canvas><div id="wheel" style="height:100vh"></div><script type="module">
    const real=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){return real.call(this,t,{...o,preserveDrawingBuffer:true})}
    import('/player.js').then(async(m)=>{const q=(s)=>document.querySelector(s),F=await m.loadFilm('/g/film.json'),C=await m.loadFilm('/c/film.json'),T=await m.loadFilm('/two/film.json')
    window.F=F;window.path=[];window.key=m.scrollFilm(q('#key'),{film:F});window.around=m.pointerFilm(q('#around'),{film:C,follow:.05,each:p=>path.push(p)});window.both=m.pointerFilm(q('#both'),{film:T,from:'grid',follow:0,reach:100})
    window.steps=m.stepFilm(q('#steps'),F);window.auto=m.autoFilm(q('#auto'),{film:C});window.lost=m.dragFilm(q('#lost'),{film:{...F,file:'/none.mp4'}});window.tilt=m.tiltFilm(q('#tilt'),{film:T,follow:0});window.set=m.valueFilm(q('#set'),{film:C,follow:0})
    window.count=[];window.wheel=m.stepGestures(q('#wheel'),d=>count.push(d),{can:d=>d>0||count.length>0});window.m=m;window.ready=1})</script>`
  const loaded = async (reducedMotion) => { const page = await browser.newPage({ viewport: { width: 800, height: 600 }, reducedMotion }), asked = []; page.on('request', (x) => asked.push(new URL(x.url()).pathname)); await page.goto(`http://127.0.0.1:${server.address().port}/two`); await page.waitForFunction('window.ready'); await page.waitForTimeout(500); return { page, asked } }
  const { page: P } = await loaded('no-preference')
  // Colour at a point, and horizontal centre of what is visible, both in the 320 × 180 space of the source.
  const see = (sel, x, y) => P.evaluate(([q, x, y]) => { const e = document.querySelector(q), k = document.createElement('canvas'); k.width = 320; k.height = 180; const c = k.getContext('2d'); c.drawImage(e, 0, 0, 320, 180); const d = c.getImageData(0, 0, 320, 180).data; let n = 0, s = 0; for (let i = 0; i < 57600; i++) if (d[i * 4 + 3] > 128) { n++; s += i % 320 } return { point: [...d.slice((y * 320 + x) * 4, (y * 320 + x) * 4 + 4)], x: s / n } }, [sel, x ?? 0, y ?? 0])
  const to = async (y) => { await P.evaluate((v) => scrollTo(0, v), y); await P.waitForTimeout(600) }
  await to(900); const mid = await see('#key canvas', 5, 5); await to(0); const zero2 = await see('#key canvas', 35, 90)
  verdict(mid.point[3] === 0 && Math.abs(mid.x - 144) < 8 && Math.abs(zero2.x - 50) < 3, 'green film drawn transparent, both ways', [mid, zero2])
  verdict([200, 80, 30].every((n, i) => Math.abs(zero2.point[i] - n) < 14) && zero2.point[3] === 255, 'colour of the subject kept', zero2.point)
  verdict((await P.evaluate("getComputedStyle(document.querySelector('#key canvas')).backgroundImage")) === 'none', 'poster removed once the film is drawn')
  await P.locator('#around').scrollIntoViewIfNeeded(); await P.waitForTimeout(200)
  const near2 = async (sel, dx, dy) => { const b = await P.locator(sel).boundingBox(); await P.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy); await P.waitForTimeout(400); return +(await P.locator(sel).getAttribute('data-image')) }
  const compass = [await near2('#around', 0, -60), await near2('#around', 60, 0), await near2('#around', 0, 60), await near2('#around', -60, 0)]
  verdict([0, 12, 24, 36].every((n, i) => compass[i] === n), 'pointer all around: top, right, bottom, left', compass)
  await near2('#around', -40, -60); await P.evaluate('path.length = 0'); await near2('#around', 40, -60)
  verdict(await P.evaluate('path.length > 2 && path.every((p) => p > .85 || p < .15)'), 'a loop takes the shorter way')
  await P.locator('#both').scrollIntoViewIfNeeded(); await P.waitForTimeout(200)
  const grid = [await near2('#both', 0, 0), await near2('#both', 100, -80), await near2('#both', -100, 80)]
  verdict(grid.join() === '7,4,10', 'pointer in two directions', grid)
  const went = await P.evaluate("steps.go('middle').then((i) => [i, steps.name])"), there = await see('#steps')
  verdict(went.join() === '1,middle' && Math.abs(there.x - 130) < 4, 'step by name, drawn transparent', [went, there])
  const turned = await P.evaluate("(async () => { const first = steps.go('right'); await new Promise((r) => setTimeout(r, 350)); return [await Promise.all([first, steps.go('left')]), steps.index] })()"); await P.waitForTimeout(200); const home = await see('#steps')
  verdict(JSON.stringify(turned) === '[[null,0],0]' && Math.abs(home.x - 50) < 4, 'turned back on the way: the newest wish wins', [turned, home])
  verdict(await P.evaluate("steps.go('nowhere').catch((e) => /Unknown/.test(e.message))"), 'unknown stop refused')
  await P.locator('#auto').scrollIntoViewIfNeeded(); await P.waitForTimeout(300)
  const image = () => P.locator('#auto').getAttribute('data-image'), i1 = await image(); await P.waitForTimeout(300); const i2 = await image(); await P.evaluate('auto.toggle()'); await P.waitForTimeout(100); const i3 = await image(); await P.waitForTimeout(300)
  verdict(i1 !== i2 && i3 === await image() && !(await P.evaluate('auto.playing')), 'plays by itself, and can be paused', [i1, i2, i3])
  verdict(await P.evaluate("document.querySelector('#lost').dataset.film === 'failed' && /poster/.test(document.querySelector('#lost').style.background)"), 'missing film: the still image stays')
  verdict(await P.evaluate("(async () => { const lean = (g, b) => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { gamma: g, beta: b, alpha: 0 })), a = tilt.start(); await new Promise((r) => setTimeout(r, 50)); lean(0, 40); const ok = await a; lean(25, 40); return ok && +document.querySelector('#tilt').dataset.image })()") === 9, 'tilt')
  verdict(await P.evaluate('tilt.start()') === false, 'no tilt sensor: the page is told')
  verdict(await P.evaluate("set.set(.5), document.querySelector('#set').dataset.image") === '24', 'value given by the page')
  const loud = await P.evaluate("(async () => { const c = new AudioContext(), o = c.createOscillator(), d = c.createMediaStreamDestination(), all = []; o.connect(d); o.start(); const s = m.soundLevel(d.stream, (v) => all.push(v)); await new Promise((r) => setTimeout(r, 400)); s.stop(); return [Math.max(...all), all.at(-1)] })()")
  verdict(loud[0] > .5 && loud[1] === 0, 'sound level', loud)
  await to(99999); const y0 = await P.evaluate('scrollY')
  await P.evaluate("(async () => { const w = document.querySelector('#wheel'), roll = async (d, n) => { for (let i = 0; i < n; i++) { w.dispatchEvent(new WheelEvent('wheel', { deltaY: d, cancelable: true, bubbles: true })); await new Promise((r) => setTimeout(r, 12)) } }, wait = (n) => new Promise((r) => setTimeout(r, n)); await roll(25, 30); await wait(250); await roll(25, 30); await roll(-25, 10); await wait(250); await wheel.quiet(roll(30, 10)) })()")
  verdict(await P.evaluate('count.join()') === '1,1,-1' && await P.evaluate('scrollY') === y0, 'one gesture, one step; quiet during navigation', await P.evaluate('count.join()'))
  await P.keyboard.press('ArrowDown'); verdict(await P.evaluate('count.length') === 4, 'step with the keyboard')
  const { page: Q } = await loaded('reduce'); await Q.waitForTimeout(300)
  verdict(await Q.evaluate("document.querySelector('#key canvas').dataset.film") === 'still' && /last/.test(await Q.evaluate("document.querySelector('#key canvas').style.background")), 'reduced motion: the last image alone')
  const phone = await browser.newPage({ viewport: { width: 390, height: 800 } }); await phone.goto(`http://127.0.0.1:${server.address().port}/two`); await phone.waitForFunction('window.ready'); verdict(/phone/.test(await phone.evaluate('F.file')), 'small film on a phone')

  // ---- The page that explains
  verdict(!tool('explain', at('c/film.json'), at('how.html'), '--film', at('turn.mp4'), '--lang', 'fr').status && !tool('explain', at('c/film.json'), at('how2.html'), '--driver', 'scroll', '--screens', '2').status && tool('explain', at('g/film.json'), at('x.html')).status === 2, 'explaining pages made')
  const X = await browser.newPage({ viewport: { width: 1200, height: 800 } }), errors = []; X.on('pageerror', (e) => errors.push(e.message)); await X.goto(`http://127.0.0.1:${server.address().port}/how.html`); await X.waitForTimeout(500)
  const b = await X.locator('canvas').boundingBox(); await X.mouse.move(b.x + b.width - 5, b.y + b.height / 2); await X.waitForTimeout(600)
  const shown = await X.evaluate("[document.querySelector('canvas').dataset.image, document.querySelector('#now').textContent, document.querySelector('#where').textContent]")
  verdict(shown[1] === `Image ${shown[0]}` && +shown[0] === 12 && !errors.length, 'the marked cell is the image shown', [shown, errors])
  await X.locator('#t2').click(); verdict(await X.locator('#film video').isVisible() && await X.locator('#sheet').isHidden(), 'original film in its tab')
  if (process.argv.includes('--keep')) { await X.locator('#t1').click(); await X.screenshot({ path: process.argv[process.argv.indexOf('--keep') + 1] }) }
  await X.goto(`http://127.0.0.1:${server.address().port}/how2.html`); await X.waitForTimeout(400); const along = []
  for (const s of [0, .5, 1]) { await X.evaluate((s) => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * s), s); await X.waitForTimeout(700); along.push(+(await X.locator('canvas').getAttribute('data-image'))) }
  verdict(along[0] === 0 && Math.abs(along[1] - 24) < 2 && along[2] === 47, 'scroll covers the whole atlas', along)
  }
} catch (e) { verdict(false, 'the test could run', e.stack) } finally { await browser?.close(); server?.close(); rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `\n${failed} failed` : '\nAll good'); process.exitCode = failed ? 1 : 0
