// Tries the sound and the flash detector on made-up material. With --browser, also records small films and reviews them.
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { flashes, readingTime } from './review.mjs'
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
    writeFileSync(join(dir, 'plain.html'), '<style>body{margin:0;background:#000}i{position:absolute;width:40px;height:1080px;background:#fff;animation:a 1s linear both}@keyframes a{to{transform:translateX(1000px)}}</style><i></i>')
    r = run('record.mjs', 'plain.html', '--seconds', '1', '--out', 'plain.mp4', '--fps', '20', ...more); verdict(r.status === 0 && pixel(join(dir, 'plain.mp4'), 0.5, 520, 100)[0] > 240, 'a page with CSS animations only', r.stderr)
  }
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `${failed} failed` : 'All good'); process.exitCode = failed ? 1 : 0
