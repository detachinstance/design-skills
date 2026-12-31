// Tries the sound and the flash detector on made-up material. With --browser, also captures a made-up site, records small films and reviews them.
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { contrast, flashes, readingTime, strangers } from './review.mjs'
import { EFFECTS, measure, mix, writeEffects } from './sound.mjs'

const dir = mkdtempSync(join(tmpdir(), 'video-test-')), here = (f) => fileURLToPath(new URL(f, import.meta.url))
let failed = 0
const verdict = (ok, name, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : `: ${detail}`}`) }
const ff = (...a) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { maxBuffer: 1 << 28 }); if (r.status) throw new Error(String(r.stderr)); return r.stdout }
// Loudness of a passage, in dB, after keeping only what is around one frequency.
const level = (file, from, long, hz) => +String(spawnSync('ffmpeg', ['-hide_banner', '-ss', String(from), '-t', String(long), '-i', file, '-af', `bandpass=f=${hz}:w=40,volumedetect`, '-f', 'null', '-']).stderr).match(/mean_volume: (\S+)/)[1]
try {
  // Flashes
  const film = (fn, seconds = 2) => Buffer.concat(Array.from({ length: seconds * 30 }, (_, f) => Buffer.from(Array.from({ length: 576 }, (_, i) => fn(f, i % 32, Math.floor(i / 32))))))
  verdict(flashes(film((f) => (Math.floor(f / 3) % 2 ? 230 : 20)), 30).length > 0, 'five flashes a second are found')
  verdict(!flashes(film((f) => (Math.floor(f / 10) % 2 ? 230 : 20)), 30).length, 'one flash and a half a second is allowed')
  verdict(flashes(film((f, x, y) => (x < 8 && y < 6 && Math.floor(f / 3) % 2 ? 230 : 20)), 30).length > 0, 'flashes in one corner are found')
  verdict(!flashes(film((f, x) => ((x + f) % 8 < 4 ? 230 : 20)), 30).length, 'stripes that travel are not flashes')
  verdict(!flashes(film((f) => 100 + (f % 2) * 8), 30).length, 'grain is not a flash')
  verdict(readingTime(1) === 1 && readingTime(8) > 2.5, 'reading time')

  // One wrong picture: a square travels over a grey ground, and picture 30 or pictures 30 and 31 are something else.
  const walk = (odd = () => null, step = 1, count = 60) => Buffer.concat(Array.from({ length: count }, (_, f) => Buffer.from(Array.from({ length: 2304 * 3 }, (_, i) => { const x = Math.floor(i / 3) % 64, y = Math.floor(i / 192); return odd(f, i % 3, x) ?? (y > 8 && y < 28 && (x - f * step + 6400) % 64 < 16 ? 220 : 90) }))))
  verdict(JSON.stringify(strangers(walk((f) => (f === 30 ? 255 : null)))) === '[{"frame":30,"long":1}]', 'one white picture is found, with its number')
  verdict(strangers(walk((f) => (f === 30 || f === 31 ? 0 : null)))[0]?.long === 2, 'two wrong pictures in a row are found')
  verdict(strangers(walk((f, c, x) => (f === 30 && x < 20 && c === 0 ? 250 : null))).length === 1, 'a wrong colour in a part of the picture is found')
  verdict(!strangers(walk()).length && !strangers(walk(undefined, 5)).length, 'a square that travels, even fast, is not')
  verdict(!strangers(walk((f, c, x) => (f >= 30 ? (x * 4) % 256 : null))).length, 'a cut is not')
  const ink = (a, b) => Buffer.from(Array.from({ length: 3000 }, (_, i) => (Math.floor(i / 3) % 6 ? b : a)))
  verdict(contrast(ink(0, 255)) > 20 && contrast(ink(150, 190)) < 2, 'contrast in the picture')

  // Sound
  const files = writeEffects(join(dir, 'fx')); verdict(files.length === Object.keys(EFFECTS).length && files.every((f) => { const m = measure(f).peak; return m > -8 && m < -2 }), 'every effect is audible and does not clip')
  writeEffects(join(dir, 'fx2')); verdict(files.every((f) => readFileSync(f).equals(readFileSync(f.replace('/fx/', '/fx2/')))), 'effects are always the same')
  ff('-f', 'lavfi', '-i', 'sine=f=300:d=12', join(dir, 'music.wav')); ff('-f', 'lavfi', '-i', 'sine=f=1500:d=2', join(dir, 'voice.wav'))
  const out = join(dir, 'mix.wav'), m = mix({ seconds: 8, sounds: [{ name: 'click', at: 0.5, volume: 1 }], voices: [{ file: 'voice.wav', at: 3, volume: 1 }], music: { file: 'music.wav', volume: 0.5, from: 0, fadeIn: 0.5, fadeOut: 1.5 } }, dir, out)
  verdict(Math.abs(m.loudness + 14) < 1.5 && m.peak < -1, 'loudness near -14 LUFS, peak under -1', JSON.stringify(m))
  const before = level(out, 1.5, 1, 300), under = level(out, 3.5, 1, 300), after = level(out, 5.8, 0.6, 300), end = level(out, 7.8, 0.2, 300)
  verdict(before - under > 6 && before - after < 2, 'music goes down under the voice and comes back', `${before} ${under} ${after}`)
  verdict(before - end > 10, 'music fades at the end', `${before} ${end}`)
  verdict(mix({ seconds: 3 }, dir, out) === null, 'no sound asked, no sound track')
  let said = ''; try { mix({ seconds: 3, sounds: [{ name: 'nope', at: 0, volume: 1 }] }, dir, out) } catch (e) { said = e.message } verdict(/nope/.test(said), 'unknown effect is named')
  const run = (s, ...a) => spawnSync(process.execPath, [here(s), ...a], { encoding: 'utf8', cwd: dir })
  verdict(run('record.mjs').status === 2 && run('review.mjs', 'none.mp4').status === 2 && run('record.mjs', 'none', '--out', 'a.mp4').status === 2, 'missing files give code 2')

  // Review of a film that has no page
  ff('-f', 'lavfi', '-i', 'color=black:s=1920x1080:d=1:r=30', '-f', 'lavfi', '-i', 'color=red:s=1920x1080:d=4:r=30', '-f', 'lavfi', '-i', 'anullsrc=d=5', '-filter_complex', '[0][1]concat=n=2[v]', '-map', '[v]', '-map', '2', '-pix_fmt', 'yuv420p', join(dir, 'bad.mp4'))
  let r = run('review.mjs', 'bad.mp4', '--json'), types = JSON.parse(r.stdout).found.map((f) => f.type)
  verdict(r.status === 1 && ['black', 'nothing moves', 'silent sound track'].every((t) => types.includes(t)), 'black, still and silent passages are found', types.join())
  verdict(existsSync(join(dir, 'bad-review/sheet.jpg')) && existsSync(join(dir, 'bad-review/phone.jpg')) && run('review.mjs', 'bad.mp4').status === 2, 'pictures made, and not replaced without --force')

  if (process.argv.includes('--browser')) {
    const more = process.argv.includes('--playwright') ? ['--playwright', process.argv[process.argv.indexOf('--playwright') + 1]] : []
    const page = (name, body, script) => { mkdirSync(join(dir, name)); copyFileSync(here('../assets/film.js'), join(dir, name, 'film.js')); writeFileSync(join(dir, name, 'index.html'), `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#000}</style><div id="film"><div id="world" style="width:640px;height:360px">${body}</div></div><script src="film.js"></script><script>${script}</script>`) }
    const pixel = (file, t, x, y) => [...ff('-i', file, '-vf', `select=eq(n\\,${Math.round(t * 20)}),crop=2:2:${x}:${y},scale=1:1,format=rgb24`, '-frames:v', '1', '-f', 'rawvideo', '-').subarray(0, 3)]
    ff('-f', 'lavfi', '-i', 'color=red:s=64x64:d=1:r=20', '-f', 'lavfi', '-i', 'color=blue:s=64x64:d=1:r=20', '-filter_complex', '[0][1]concat=n=2', '-pix_fmt', 'yuv420p', join(dir, 'clip.mp4'))
    const story = (color) => [`<div id="a" style="position:absolute;left:0;top:0;width:40px;height:360px;background:${color}"></div><video src="../clip.mp4" muted data-at="1" style="position:absolute;left:500px;top:0;width:64px;height:64px"></video><p id="t" data-read style="position:absolute;left:100px;top:200px;margin:0;font:60px sans-serif;color:#fff">Read me now</p><p data-read id="s" style="position:absolute;left:100px;top:300px;margin:0;font:12px sans-serif;color:#fff">tiny words here</p>`,
      `const film = Film({ width: 640, height: 360, seconds: 3 }); film.scene('One', 0, 1.5); film.scene('Two', 1.5, 3); film.move('#a', { at: 0, for: 2, ease: 'linear', from: { x: 0 }, to: { x: 400 } }); film.move('#t', { at: 0.5, for: 0.01, to: { opacity: 0 } }); film.sound('pop', 1); film.start()`]
    page('one', ...story('#ffffff'))
    const beside = (out, ...a) => run('record.mjs', ...a, '--out', out, '--size', '360', '--fps', '20', ...more)
    r = run('record.mjs', 'one', '--out', 'one.mp4', '--size', '360', '--fps', '20', ...more)
    const info = existsSync(join(dir, 'one.mp4')) ? JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', join(dir, 'one.mp4')], { encoding: 'utf8' }).stdout).streams : []
    verdict(r.status === 0 && +info[0]?.nb_read_frames === 60 && info[1]?.codec_type === 'audio', '3 s at 20 per second give 60 pictures and sound', r.stdout + r.stderr)
    verdict(pixel(join(dir, 'one.mp4'), 1, 210, 100)[0] > 240 && pixel(join(dir, 'one.mp4'), 1, 190, 100)[0] < 15, 'the shape is where it must be at second 1')
    r = run('record.mjs', 'one', '--still', '1', '--out', 'still', '--size', '1440', ...more); const png = readFileSync(join(dir, 'still/at-1s.png')); verdict(png.readUInt32BE(16) === 2560 && png.readUInt32BE(20) === 1440, 'a larger size gives real pixels', `${png.readUInt32BE(16)} × ${png.readUInt32BE(20)}`)
    const early = pixel(join(dir, 'one.mp4'), 1.5, 530, 30), late = pixel(join(dir, 'one.mp4'), 2.6, 530, 30)
    verdict(early[0] > 200 && late[2] > 200, 'a real clip follows the film', `${early} ${late}`)
    verdict(run('record.mjs', 'one', '--out', 'one.mp4', '--size', '360', '--fps', '20', ...more).status === 2, 'an existing film is not replaced')
    const part0 = join(dir, 'one.parts/0000.mp4'), when = statSync(part0).mtimeMs
    writeFileSync(join(dir, 'one/index.html'), readFileSync(join(dir, 'one/index.html'), 'utf8').replace('#ffffff', '#00ff00'))
    r = run('record.mjs', 'one', '--out', 'one.mp4', '--size', '360', '--fps', '20', '--from', '1', '--to', '2', ...more)
    const kept = pixel(join(dir, 'one.mp4'), 0.5, 110, 100), redone = pixel(join(dir, 'one.mp4'), 1.2, 250, 100)
    verdict(r.status === 0 && kept[0] > 240 && redone[0] < 60 && redone[1] > 240 && statSync(part0).mtimeMs === when, 'only the passage asked is recorded again', `${kept} ${redone} ${r.stderr}`)
    verdict(run('record.mjs', 'one', '--out', 'one.mp4', '--size', '720', '--fps', '20', '--from', '1', '--to', '2', ...more).status === 2, 'a passage of another size is refused')
    r = run('record.mjs', 'one', '--board', '--out', 'board', ...more); verdict(r.status === 0 && existsSync(join(dir, 'board/02.png')) && /Two/.test(readFileSync(join(dir, 'board/board.html'), 'utf8')), 'storyboard', r.stderr)
    r = run('review.mjs', 'one.mp4', '--page', 'one', '--json', ...more); const list = JSON.parse(r.stdout).found.map((f) => `${f.type} ${f.detail}`)
    verdict(list.some((f) => /too short to read.*Read me now/.test(f)) && list.some((f) => /small on a phone.*tiny/.test(f)) && !list.some((f) => /small.*Read me/.test(f)), 'text too short and too small are found', list.join('\n'))
    page('two', '<p id="x" style="margin:0">a</p>', `const film = Film({ width: 640, height: 360, seconds: 1 }); film.each(() => { document.querySelector('#x').style.cssText = 'margin:0;font-size:200px;color:#fff;margin-left:' + Math.random() * 400 + 'px' }); film.start()`)
    r = run('record.mjs', 'two', '--out', 'two.mp4', '--size', '360', '--fps', '10', ...more); verdict(r.status === 1 && /Math\.random/.test(r.stdout), 'chance in the page is reported', r.stdout + r.stderr)
    page('three', '', `const film = Film({ seconds: 1 }); film.move('#gone', {}); film.start()`)
    r = run('record.mjs', 'three', '--out', 'three.mp4', ...more); verdict(r.status === 2 && /#gone/.test(r.stderr), 'an unknown target is named', r.stderr)
    page('four', '<p id="c" style="margin:0;font-size:200px;color:#fff">x</p><div id="b" style="position:absolute;left:0;top:300px;width:60px;height:60px;background:#fff"></div>', `const film = Film({ width: 640, height: 360, seconds: 2 }); film.captions('#c', '1\\r\\n00:00:00,500 --> 00:00:01,000\\r\\n███\\r\\n\\r\\n2\\n00:00:01,500 --> 00:00:01,800\\nB'); film.each((t) => { document.querySelector('#b').style.translate = 250 + 250 * Math.sin(Math.PI * t) + 'px' }); film.start()`)
    r = run('record.mjs', 'four', '--out', 'four.webp', '--size', '360', '--fps', '10', ...more); const loop = existsSync(join(dir, 'four.webp')) ? readFileSync(join(dir, 'four.webp')) : Buffer.alloc(0)
    verdict(r.status === 0 && loop.includes('ANIM') && loop.toString('latin1').split('ANMF').length > 10, 'a loop is one animated picture', r.stdout + r.stderr)
    run('record.mjs', 'four', '--still', '0.2,0.7,1.2', '--out', 'cap', '--size', '360', ...more); const lit = (t) => ff('-i', join(dir, `cap/at-${t}s.png`), '-vf', 'crop=300:200:0:20,scale=1:1,format=gray', '-f', 'rawvideo', '-')[0]
    verdict(lit(0.2) < 5 && lit(0.7) > 60 && lit(1.2) < 5, 'a subtitle shows during its time only', `${lit(0.2)} ${lit(0.7)} ${lit(1.2)}`)
    verdict(existsSync(join(dir, 'cap/sheet.jpg')) && !existsSync(join(dir, 'still/sheet.jpg')), 'several stills give one sheet')
    r = run('record.mjs', 'one', '--out', 'one.webp', '--size', '360', '--fps', '10', ...more); verdict(r.status === 1 && /will jump/.test(r.stdout), 'a loop that does not close is reported', r.stdout + r.stderr)
    verdict(!/nothing moves/.test(r.stdout), 'a loop that moves is not called still', r.stdout)
    page('frozen', '<p style="color:#fff">x</p>', 'Film({ width: 640, height: 360, seconds: 1 }).start()')
    r = run('record.mjs', 'frozen', '--out', 'frozen.webp', '--size', '360', '--fps', '10', ...more); verdict(r.status === 1 && /nothing moves in this loop/.test(r.stdout), 'a loop in which nothing moves is reported', r.stdout + r.stderr)

    // Fonts, covered texts, numbers, a white picture in a real film
    const p = 'position:absolute;margin:0;color:#fff;white-space:nowrap;', cover = (x, y, w) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:70px;background:#345"></div>`
    page('traps', `<p data-read style="${p}left:20px;top:10px;font:50px 'No Such Fontt',sans-serif">Behind a block</p>${cover(0, 5, 640)}<p data-read style="${p}left:20px;top:90px;font:50px sans-serif">Half of this one</p>${cover(0, 85, 200)}<p data-read style="${p}left:20px;top:170px;font:50px sans-serif">Seen 25 seats</p><p id="n" style="${p}left:20px;top:250px;font:50px sans-serif">0</p><i id="m" style="position:absolute;top:340px;width:20px;height:20px;background:#fff"></i>`,
      `const film = Film({ width: 640, height: 360, seconds: 3 }); film.count('#n', { at: 0, for: 1, to: 480 }); film.move('#m', { at: 0, for: 3, ease: 'linear', from: { x: 0 }, to: { x: 600 } }); film.each((t) => { document.body.style.background = document.querySelector('#film').style.background = Math.abs(t - 2) < 0.02 ? '#f0f' : '#000' }); film.start()`)
    r = beside('traps.mp4', 'traps'); verdict(r.status === 1 && /No Such Fontt/.test(r.stdout), 'a font that exists nowhere is named', r.stdout + r.stderr)
    const seen = JSON.parse(run('review.mjs', 'traps.mp4', '--page', 'traps', '--json', ...more).stdout), said = (type, words) => seen.found.some((f) => f.type === type && f.detail.includes(words))
    verdict(said('covered', 'Behind a block') && said('partly covered', 'Half of this') && !seen.found.some((f) => /covered/.test(f.type) && /Seen 25/.test(f.detail)), 'a text behind a block is found, a free one is not', JSON.stringify(seen.found))
    verdict(said('wrong picture', '2.00 s') && seen.found.filter((f) => f.type === 'wrong picture').length === 1, 'the wrong picture is found in a film, with its second', JSON.stringify(seen.found))
    verdict(seen.numbers.some((n) => n.text === 'Seen 25 seats') && seen.numbers.some((n) => n.text === '480') && seen.numbers.length === 2, 'the numbers are listed, not the steps of a counter', JSON.stringify(seen.numbers))
    page('stack', `<p style="font:40px 'Segoe Nowhere',Arial,'Liberation Sans','DejaVu Sans',sans-serif;color:#fff">a</p><p style="font:40px sans-serif">b</p>`, 'Film({ width: 640, height: 360, seconds: 1 }).start()')
    r = beside('stack.mp4', 'stack'); verdict(r.status === 0 && /Fonts: .*Segoe Nowhere/.test(r.stdout), 'a chosen list of system fonts is told, not refused', r.stdout + r.stderr)

    // Speed on both sides of a cut: pixels between two close moments
    page('cut', '<i id="a"></i><i id="b"></i>', `const film = Film({ width: 640, height: 360, seconds: 2 }); const speed = (from, to, ease, t) => (film.part(t + 0.0005, from, to, ease) - film.part(t - 0.0005, from, to, ease)) / 0.001; film.each(() => { document.title = [speed(0.4, 1, 'in', 0.999), speed(1, 1.6, 'out', 1.001), speed(1, 1.8, 'out', 1.001)].join() }); film.start()`)
    const { openBrowser, openFilm } = await import('./common.mjs'), own = await openBrowser(more[1])
    try {
      const v = (await (await openFilm(own, join(dir, 'cut/index.html'))).page.title()).split(',').map(Number)
      verdict(v[1] / v[0] > 1.3 && Math.abs(v[2] / v[0] - 1) < 0.02, 'speeds meet at a cut when "out" lasts a third longer than "in"', v.join(' '))
    } finally { await own.close() }

    // A filmed screen: a page with a sharp grid, one text, and a place to avoid
    ff('-f', 'lavfi', '-i', 'color=white:s=1600x1200', '-vf', "geq=lum='if(mod(floor(X/20)+floor(Y/20),2),255,0)':cb=128:cr=128", '-frames:v', '1', join(dir, 'grid.png'))
    const grid = `const SCREENS = { g: { src: 'data:image/png;base64,${readFileSync(join(dir, 'grid.png')).toString('base64')}', w: 800, h: 600, scale: 2, boxes: { left: { x: 200, y: 280, w: 40, h: 40, text: 'Left word', size: 30 }, right: { x: 560, y: 280, w: 40, h: 40, text: 'Right word', size: 30 } }, avoid: [{ x: 0, y: 0, w: 40, h: 40, why: 'secret' }] } };`
    const filmed = (name, shots) => { page(name, '', ''); copyFileSync(here('../assets/screen.js'), join(dir, name, 'screen.js')); writeFileSync(join(dir, name, 'index.html'), readFileSync(join(dir, name, 'index.html'), 'utf8').replace('<script></script>', `<script src="screen.js"></script><script>${grid} const film = Film({ width: 640, height: 360, seconds: 2 }), screen = Screen(film, SCREENS, { lens: 50, grain: 0 }); ${shots}; film.start()</script>`)) }
    filmed('lens', `screen.shot('g', { from: 0, to: 2, start: { aim: ['left', 'right'], fill: .72, turn: 20 }, focus: [{ on: 'left' }, { on: 'right', at: .8, for: .4 }], read: ['left', 'right'] })`)
    r = run('record.mjs', 'lens', '--still', '0.5,1.5', '--out', 'lens-out', '--size', '360', ...more)
    const detail = (t, x) => { const b = ff('-i', join(dir, `lens-out/at-${t}s.png`), '-vf', `crop=60:60:${x}:150,format=gray`, '-f', 'rawvideo', '-'); return Math.max(...b) - Math.min(...b) }
    verdict(r.status === 0 && detail(0.5, 60) > detail(0.5, 500) + 60 && detail(1.5, 500) > detail(1.5, 60) + 60, 'the focus goes from one element to the other, and blur comes from distance', `${r.stdout + r.stderr} ${[detail(0.5, 60), detail(0.5, 500), detail(1.5, 60), detail(1.5, 500)]}`)
    r = beside('lens.mp4', 'lens'); const read = JSON.parse(run('review.mjs', 'lens.mp4', '--page', 'lens', '--json', ...more).stdout).texts
    verdict(r.status === 0 && read?.length === 2 && read[0].from === 0 && read[0].seconds < 1.3 && read[1].from > 0.8, 'a filmed text counts as readable only while it is sharp', JSON.stringify(read) + r.stdout + r.stderr)
    filmed('edges', `screen.shot('g', { from: 0, to: 1, start: { aim: { x: 0, y: 0, w: 300, h: 200 }, fill: 1.4, turn: 30 } }); screen.shot('g', { from: 1, to: 2, start: { aim: 'left', fill: .9 } })`)
    r = run('record.mjs', 'edges', '--still', '0.5', '--out', 'edges-out', '--size', '360', ...more)
    verdict(r.status === 1 && /beyond the edge/.test(r.stdout) && /secret/.test(r.stdout) && /too close/.test(r.stdout), 'edge of the page, forbidden place and lack of points are reported', r.stdout + r.stderr)
    r = run('capture-site.mjs', '--test', ...more); verdict(r.status === 0, 'capture of a site', r.stdout + r.stderr)
    writeFileSync(join(dir, 'plain.html'), '<style>body{margin:0;background:#000}i{position:absolute;width:40px;height:1080px;background:#fff;animation:a 1s linear both}@keyframes a{to{transform:translateX(1000px)}}</style><i></i>')
    r = run('record.mjs', 'plain.html', '--seconds', '1', '--out', 'plain.mp4', '--fps', '20', ...more); verdict(r.status === 0 && pixel(join(dir, 'plain.mp4'), 0.5, 520, 100)[0] > 240, 'a page with CSS animations only', r.stderr)
  }
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `${failed} failed` : 'All good'); process.exitCode = failed ? 1 : 0
