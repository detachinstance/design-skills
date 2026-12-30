// Tries the cuts, checks, formats and page server on small cases; burns a real clip if ffmpeg is there. Usage: node test.mjs
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join as path } from 'node:path'
import { fileURLToPath } from 'node:url'
import { correct, cut, guess, join, layOut, limitsFor, lint, parse, readChapters, readCorrections, retime, suggest, tidy, toSrt, toVtt, wordsOf } from './cues.mjs'
import { accept, serve } from './preview.mjs'

let failed = 0
const ok = (yes, name, detail = '') => { if (!yes) failed++; console.log(`${yes ? 'OK  ' : 'FAIL'} ${name}${yes ? '' : `: ${JSON.stringify(detail)}`}`) }
const same = (a, b, name) => ok(JSON.stringify(a) === JSON.stringify(b), name, a)
const throws = (f, name) => { try { f(); ok(false, name) } catch { ok(true, name) } }
const NB = '\u00a0', fr = limitsFor('fr'), en = limitsFor('en')
const spoken = (text, pace = 0.3) => text.split(' ').map((t, i) => ({ text: t, start: i * pace, end: i * pace + pace - 0.02 }))

same(tidy('Vraiment ? « Oui » : 1 200 € !', 'fr'), `Vraiment${NB}? «${NB}Oui${NB}»${NB}: 1${NB}200${NB}€${NB}!`, 'French spaces')
same(tidy('à 14:30 sur https://a.fr/b?c', 'fr'), 'à 14:30 sur https://a.fr/b?c', 'times and addresses left alone')
same(tidy('Really ?', 'en'), 'Really?', 'English spaces')
same(join([{ text: ' l', start: 0, end: 1 }, { text: "'heure", start: 1, end: 2 }, { text: ' ?', start: 2, end: 3 }], 'fr').map((w) => [w.text, w.end]), [[`l'heure${NB}?`, 3]], 'pieces of words joined')
ok(guess('le chat est sur la table') === 'fr' && guess('the cat is on the table') === 'en', 'language recognised')

const srt = '\ufeff1\r\n00:00:01,000 --> 00:00:02,500\r\nUn & <i>deux</i>\r\n\r\n2\r\n01:00:03,000 --> 01:00:04,000\r\nTrois\r\nquatre\r\n'
same(parse(srt), [{ start: 1, end: 2.5, text: 'Un & <i>deux</i>' }, { start: 3603, end: 3604, text: 'Trois\nquatre' }], 'SRT read')
same(parse(toVtt(parse(srt))), parse(srt), 'SRT to WebVTT and back')
same(parse('WEBVTT\n\nNOTE hello\n\nid\n00:01.000 --> 00:02.000 line:0\nA &lt; B'), [{ start: 1, end: 2, text: 'A < B' }], 'WebVTT with a note, an id and settings')
throws(() => parse(srt + '\r\nlost words\r\n'), 'a block without a time is refused, not dropped')
ok(toSrt([{ start: 59.9996, end: 61, text: 'a\n\nb' }]).includes('00:01:00,000') && !/a\n\nb/.test(toSrt([{ start: 0, end: 1, text: 'a\n\nb' }])), 'rounding, and no empty line inside a subtitle')

const w = spoken('un modele appele wisp ecoute')
same(retime(w, 'Un modèle appelé Whisper écoute', 'fr').map((x) => x.start), w.map((x) => x.start), 'corrected words keep their times')
for (const t of ['bien un modele appele wisp ecoute', 'un modele appele wisp ecoute bien', 'un modele tres joli appele wisp ecoute', 'modele appele wisp', 'un modele appele wispecoute', 'oh un oh modele oh appele oh wisp oh ecoute oh']) {
  const r = retime(w, t, 'fr')
  ok(r.map((x) => x.text).join(' ') === t && r.every((x, i) => x.end > x.start && (!i || x.start >= r[i - 1].start)), `text kept, times in order: ${t}`, r)
}
throws(() => retime(spoken('a b c d e f g h i j k l m n o p q r s t u v w x y z'), '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26', 'fr'), 'a different text is refused')

same(layOut('Le deuxième atelier aura lieu le 14 mars à Villeurbanne', fr, 'fr').text, 'Le deuxième atelier aura lieu\nle 14 mars à Villeurbanne', 'French line break')
const long = 'Nous allons relire le texte ensemble, puis corriger les erreurs que le modèle a laissées. Il ne connaît pas les noms propres, et il en invente parfois. Ensuite, vous ouvrez la page pour vérifier chaque ligne avec le son. '.repeat(3).trim()
for (const [name, limits] of [['wide', fr], ['vertical', limitsFor('fr', { chars: 24 })]]) {
  const cues = cut(spoken(long, 0.4), 'fr', limits), found = lint(cues, 'fr', limits)
  ok(cues.map((c) => c.text).join(' ').replace(/\n/g, ' ') === long && !found.some((f) => f.serious || f.type === 'ending'), `cut, ${name}: no word lost, every line fits, no hanging word`, found)
}
const slow = [...spoken('Un premier mot.'), ...spoken('Puis la suite.').map((x) => ({ ...x, start: x.start + 10, end: x.end + 10 }))]
ok(cut(slow, 'fr', fr).length === 2 && cut(slow, 'fr', fr)[0].end < 4, 'a silence ends the subtitle')
ok(cut([{ text: 'Anticonstitutionnellement'.repeat(3), start: 0, end: 1 }], 'fr', fr).length === 1, 'a word longer than a line does not block')
const hour = spoken(long.concat(' ').repeat(Math.ceil(9000 / long.split(' ').length)).trim(), 0.4), began = Date.now()
cut(retime(hour, hour.map((x, i) => i % 12 ? x.text : 'autre').join(' '), 'fr'), 'fr', fr)
ok(Date.now() - began < 20000, `an hour of speech in ${Date.now() - began} ms`)

const bad = (cues, l = 'fr') => lint(cues, l, limitsFor(l)).map((f) => f.type)
same(bad([{ start: 0, end: 3, text: 'Nous parlons de la\nsuite du projet.' }]), ['ending'], 'line ending on an article')
same(bad([{ start: 0, end: 3, text: 'Est-ce fini ?' }]), ['space'], 'ordinary space before ?')
same(bad([{ start: 0, end: 1, text: 'Beaucoup trop de mots en une seule seconde.' }]), ['chars', 'speed'], 'long and fast')
same(bad([{ start: 0, end: 3, text: 'Bonjour.' }, { start: 2, end: 4, text: 'Merci.' }]), ['overlap'], 'overlap')
same(bad([{ start: 0, end: 3, text: 'It is what I came for.' }], 'en'), [], 'English, nothing to say')
same(cut(wordsOf(parse(srt)), 'fr', fr).map((c) => c.start), [1, 3603], 'an SRT can be cut again')

const list = readCorrections('# mine\nwisp = Whisper\nde tâche-instance = Detach Instance\n')
const fixed = correct('Le wisp, de tâche-instance et la wispe.', list)
ok(fixed.text === 'Le Whisper, Detach Instance et la wispe.' && fixed.done.size === 2, 'corrections on whole words only', fixed.text)
same(correct('a b', [{ wrong: 'a', right: 'b' }, { wrong: 'b', right: 'c' }]).text, 'b c', 'a correction is not corrected again')
throws(() => readCorrections('wisp Whisper'), 'unreadable correction refused')
const props = suggest([{ start: 0, end: 1, text: 'Avec superbase, a demain' }], [{ start: 0, end: 1, text: 'Avec Supabase, à demain' }])
same(props.map((p) => [p.wrong, p.right, p.risky]), [['superbase', 'Supabase', false], ['a', 'à', true]], 'corrections proposed, common words marked')
same(readChapters('0:00 Début\n1:02:03 Fin', 4000).map((c) => [c.start, c.end]), [[0, 3723], [3723, 4000]], 'chapters')
throws(() => readChapters('0:10 Début'), 'chapters must start at zero')

const folder = mkdtempSync(path(tmpdir(), 'subtitle-test-')), at = (f) => path(folder, f), tool = fileURLToPath(new URL('subtitles.mjs', import.meta.url))
const run = (...args) => spawnSync(process.execPath, [tool, ...args], { encoding: 'utf8' })
try {
  writeFileSync(at('a.words.json'), JSON.stringify({ language: 'en', duration: 5, words: spoken('Hello and welcome to this lesson about subtitles.').map((x) => ({ ...x, text: ` ${x.text}`, sure: 1 })) }))
  same([run('text', at('a.words.json'), '--out', at('a.txt')).status, readFileSync(at('a.txt'), 'utf8')], [0, 'Hello and welcome to this lesson about subtitles.\n'], 'text')
  ok(run('cut', at('a.words.json'), '--text', at('a.txt'), '--out', at('a.srt')).status !== 2 && existsSync(at('a.srt')), 'cut')
  ok(run('cut', at('a.words.json'), '--out', at('a.srt')).status === 2, 'no silent overwrite')
  ok(run('convert', at('a.srt'), '--out', at('a.srt'), '--force').status === 2, 'an original is never replaced, even with --force')
  ok(run('convert', at('a.srt'), '--out', at('a.vtt')).status === 0 && readFileSync(at('a.vtt'), 'utf8').startsWith('WEBVTT'), 'convert')
  writeFileSync(at('fr.srt'), readFileSync(at('a.srt'), 'utf8').replace(/Hello[\s\S]*subtitles\./, 'Bonjour et bienvenue\ndans ce cours.'))
  ok(run('compare', at('a.srt'), at('fr.srt')).status === 0, 'compare: matching translation', run('compare', at('a.srt'), at('fr.srt')).stdout)
  ok(/not translated/.test(run('compare', at('a.srt'), at('a.srt')).stdout), 'compare: untranslated text')
  writeFileSync(at('m1.srt'), toSrt([{ start: 0, end: 4, text: 'Il coûte 1 200,50 euros.' }])); writeFileSync(at('m2.srt'), toSrt([{ start: 0, end: 4, text: 'It costs 1,200.50 euros.' }])); writeFileSync(at('m3.srt'), toSrt([{ start: 0, end: 4, text: 'It costs 1,300 euros.' }]))
  ok(run('compare', at('m1.srt'), at('m2.srt')).status === 0 && /figures/.test(run('compare', at('m1.srt'), at('m3.srt')).stdout), 'compare: figures')
  ok(run('check', at('none.srt')).status === 2 && run('--help').status === 0 && run('cut', at('a.words.json')).status === 2, 'exit codes')

  const media = at('sound.mp3'); writeFileSync(media, '0123456789')
  const open = () => serve({ media, cues: parse(srt), language: 'fr', limits: fr, out: at('person.srt') })
  const ask = (url, o = {}, body) => new Promise((yes, no) => { const u = new URL(url), r = request({ host: u.hostname, port: u.port, path: u.pathname, agent: false, ...o }, (res) => { let t = ''; res.on('data', (d) => { t += d }); res.on('end', () => yes({ status: res.statusCode, text: t, head: res.headers })) }); r.on('error', no); r.end(body) })
  const s = await open(), origin = new URL(s.url).origin
  ok(new URL(s.url).hostname === '127.0.0.1' && new URL(s.url).pathname.length > 40, 'address: this computer only, long secret')
  ok((await ask(s.url)).text.includes('<textarea') || (await ask(s.url)).status === 200, 'page served')
  ok((await ask(`${origin}/`)).status === 404 && (await ask(`${origin}/data`)).status === 404, 'nothing without the secret')
  ok((await ask(s.url, { headers: { host: 'evil.example' } })).status === 404, 'another host name refused')
  const part = await ask(`${s.url}media`, { headers: { range: 'bytes=2-4' } })
  ok(part.status === 206 && part.text === '234' && (await ask(`${s.url}media`, { headers: { range: 'bytes=-2' } })).text === '89' && (await ask(`${s.url}media`, { headers: { range: 'bytes=50-' } })).status === 416, 'sound served by parts')
  const post = (where, data, from = origin) => ask(`${s.url}${where}`, { method: 'POST', headers: { origin: from } }, JSON.stringify(data)), mine = { cues: [{ start: 1, end: 2, text: 'Corrigé' }] }
  ok((await post('save', mine, 'https://evil.example')).status === 403 && !existsSync(at('person.srt')), 'another site cannot save')
  ok((await post('save', { cues: [{ start: 2, end: 1, text: 'x' }] })).status === 400 && (await post('save', { cues: [] })).status === 400 && !existsSync(at('person.srt')), 'impossible subtitles refused')
  ok((await post('finish', mine)).status === 200 && (await s.finished).why === 'finished' && readFileSync(at('person.srt'), 'utf8').includes('Corrigé'), 'finish saves and stops')
  ok(await ask(s.url).then(() => false, () => true), 'the server is gone')
  const left = await serve({ media, cues: parse(srt), language: 'fr', limits: fr, out: at('left.srt') }, { patience: 1, tick: 20 })
  ok((await left.finished).why === 'left', 'stops by itself when the page is closed')
  throws(() => accept({ cues: [{ start: 0, end: 1, text: ' ' }] }), 'empty subtitle refused')

  if (spawnSync('ffmpeg', ['-version']).error) console.log('SKIP burning: ffmpeg is not installed')
  else {
    const ff = (...a) => spawnSync('ffmpeg', ['-v', 'error', '-nostdin', ...a], { encoding: 'buffer' }), hash = (f) => ff('-i', f, '-map', '0:a', '-c', 'copy', '-f', 'md5', '-').stdout.toString()
    ff('-f', 'lavfi', '-i', 'color=white:s=360x640:r=10:d=3', '-f', 'lavfi', '-i', 'sine=d=3', '-shortest', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', at('tall.mp4'))
    writeFileSync(at('t.srt'), toSrt([{ start: 0, end: 1.5, text: 'Bonjour {ici}\\N' }])); writeFileSync(at('ch.txt'), '0:00 Un\n0:01 Deux = deux\n')
    const r = run('burn', at('tall.mp4'), at('t.srt'), '--out', at('out.mp4'), '--chapters', at('ch.txt'))
    ok(r.status === 0 && hash(at('tall.mp4')) === hash(at('out.mp4')) && hash(at('out.mp4')).startsWith('MD5='), 'burned, sound identical', r.stderr)
    const dark = (t) => ff('-ss', String(t), '-i', at('out.mp4'), '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'gray', '-').stdout.filter((v) => v < 90).length
    ok(dark(0.5) > 500 && dark(2) === 0, 'text on screen at its time, and only then', [dark(0.5), dark(2)])
    ok(/Deux = deux/.test(spawnSync('ffprobe', ['-v', 'error', '-show_chapters', at('out.mp4')], { encoding: 'utf8' }).stdout), 'chapters in the file')
    ok(run('burn', at('tall.mp4'), at('t.srt'), '--out', at('tall.mp4'), '--force').status === 2, 'the original video is never replaced')
    ok(run('burn', at('tall.mp4'), at('t.srt'), '--still', '1', '--out', at('s.png')).status === 0 && existsSync(at('s.png')), 'one picture to look at')
  }
} finally { rmSync(folder, { recursive: true, force: true }) }
console.log(failed ? `\n${failed} failed` : '\nAll good'); process.exitCode = failed ? 1 : 0
