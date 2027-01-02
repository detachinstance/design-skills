#!/usr/bin/env node
// Runs the real commands in a temporary folder. Usage: node test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deepCheck } from './deep-check.mjs'
import { digest, header, split, withVersion, zip } from './skill-tool.mjs'

if (process.argv.includes('--help')) { console.log('node test.mjs : tests skill-tool.mjs, mixed.mjs, review-page.mjs, deep-check.mjs and check-skill.mjs'); process.exit(0) }
const here = dirname(fileURLToPath(import.meta.url)), root = mkdtempSync(join(tmpdir(), 'skill-tool-'))
const run = (...a) => { const r = spawnSync(process.execPath, [join(here, 'skill-tool.mjs'), ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout, err: r.stderr } }
const ok = (...a) => { const r = run(...a); assert.equal(r.code, 0, `${a.join(' ')}\n${r.out}${r.err}`); return r.out }
const refuses = (why, ...a) => { const r = run(...a); assert.equal(r.code, 2, `${a.join(' ')} should stop\n${r.out}${r.err}`); assert.match(r.err, why) }
const put = (file, x) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, typeof x === 'string' ? x : JSON.stringify(x)) }
const json = (f) => JSON.parse(readFileSync(f, 'utf8'))
let count = 0, bad = 0, looks = 0
const test = (name, f) => { count++; try { f(); console.log('OK  ', name) } catch (e) { bad++; console.log('FAIL', name, '\n', e.message) } }

const skills = join(root, 'skills'), demo = join(skills, 'demo'), work = join(root, 'skill-work/demo')
const about = 'Sorts invoices by month. Use when someone gives a folder of invoices. Not for paying them.'
const wishes = ['plain', 'double', 'empty'].map((name) => ({ name, request: `Sort the ${name} folder </script><b>x`, expect: ['One folder per month'], ask: ['Is it easy to find an invoice?'] }))
const fill = (round, wish, side, print, more = {}) => {
  const d = join(round, wish, side, '1')
  put(join(d, 'result/page.html'), '<h1 onclick="x">Hello</h1>'); put(join(d, 'result/list.txt'), 'a & <b>')
  put(join(d, 'run.json'), { model: 'M', agent: 'A', digest: print, seconds: side === 'with' ? 8 : 10, tokens: 'unknown', checks: [{ text: 'One folder per month', ok: side === 'with', proof: 'ls result' }], ...more })
}

try {
  test('new: preview writes nothing, then creates, then refuses', () => {
    const a = ['new', 'demo', '--in', skills, '--description', about, '--parts', 'evals,references', '--public', '--version', '0.1.0']
    ok(...a, '--dry-run'); assert(!existsSync(demo))
    ok(...a); assert.deepEqual(header(demo), { name: 'demo', description: about, version: '0.1.0' }); assert(existsSync(join(demo, 'references'))); assert(!existsSync(join(demo, 'scripts')))
    refuses(/Already there/, ...a)
    refuses(/lowercase/, 'new', 'Demo', '--in', skills, '--description', about)
    refuses(/Unknown part/, 'new', 'x', '--in', skills, '--description', about, '--parts', 'junk')
  })
  test('works through a linked folder', () => {
    symlinkSync(here, join(root, 'linked'))
    assert.match(spawnSync(process.execPath, [join(root, 'linked/skill-tool.mjs'), '--help'], { encoding: 'utf8' }).stdout, /prepare SKILL/)
  })
  test('prepare: at least three requests, refuses bad ones', () => {
    put(join(demo, 'evals/requests.json'), wishes.slice(0, 2)); const a = ['prepare', demo, '--against', 'nothing', '--model', 'M', '--agent', 'A']
    refuses(/at least 3/, ...a)
    put(join(demo, 'evals/requests.json'), [{ ...wishes[0], name: '../out' }]); refuses(/name/, ...a)
    put(join(demo, 'evals/requests.json'), [{ ...wishes[0], files: ['no.pdf'] }]); refuses(/not found/, ...a)
    put(join(demo, 'evals/requests.json'), wishes)
    refuses(/--model/, 'prepare', demo, '--against', 'nothing'); refuses(/No old version/, 'prepare', demo, '--against', 'before', '--model', 'M', '--agent', 'A')
  })
  test('prepare works before the skill is written', () => {
    const early = join(skills, 'early'); put(join(early, 'evals/requests.json'), wishes)
    assert.match(ok('prepare', early, '--against', 'nothing', '--model', 'M', '--agent', 'A'), /does not exist yet/)
  })
  test('report: figures, blind page, no second write', () => {
    ok('prepare', demo, '--against', 'nothing', '--model', 'M', '--agent', 'A')
    const round = join(work, 'round-1'), print = digest(demo)
    refuses(/model and agent/, 'report', round)
    for (const w of wishes) { fill(round, w.name, 'with', print); fill(round, w.name, 'without', null) }
    ok('report', round, '--lang', 'fr')
    const s = json(join(round, 'summary.json')), page = readFileSync(join(round, 'review.html'), 'utf8')
    assert.deepEqual(s.difference, { passed: 1, seconds: -2, tokens: null })
    assert(!/without|round-1/.test(page), 'the page must not name the sides'); assert(!page.includes('</script><b>')); assert.match(page, /<iframe sandbox title/); assert.match(page, /lang="fr"/)
    assert.deepEqual(Object.values(json(join(round, 'key.json')).letters).sort(), ['A', 'B'])
    refuses(/Already there/, 'report', round); ok('report', round, '--replace')
    fill(round, 'plain', 'with', 'f'.repeat(64)); refuses(/another version/, 'report', round, '--replace')
    fill(round, 'plain', 'with', print, { checks: [{ text: 'One folder per month', ok: true, proof: '' }] }); refuses(/proof/, 'report', round, '--replace')
    assert.equal(run('report', round, '--replace', '--partial').code, 1)
    ok('prepare', demo, '--against', 'nothing', '--model', 'M2', '--agent', 'A'); assert.equal(json(join(work, 'round-2/plan.json')).model, 'M2')
  })
  test('snapshot: kept once, evals left out, tampering seen', () => {
    ok('snapshot', demo); assert(!existsSync(join(work, 'before/demo/evals'))); refuses(/already there/, 'snapshot', demo)
    const a = ['prepare', demo, '--against', 'before', '--model', 'M', '--agent', 'A']
    refuses(/identical/, ...a)
    put(join(demo, 'references/a.md'), '> Read when needed.\n'); ok(...a)
    assert(existsSync(join(work, 'round-3/plain/before/1/run.json')))
    put(join(work, 'before/demo/extra.md'), 'x'); refuses(/was modified/, ...a); rmSync(join(work, 'before/demo/extra.md'))
  })
  test('compare: says what changed and that the version did not', () => {
    const r = run('compare', join(work, 'before/demo'), demo); assert.equal(r.code, 1); assert.match(r.out, /\+ references\/a\.md/)
    ok('version', demo, '--bump', 'minor'); assert.equal(header(demo).version, '0.1.0')
    ok('version', demo, '--bump', 'minor', '--write'); assert.equal(header(demo).version, '0.2.0')
    ok('compare', join(work, 'before/demo'), demo); refuses(/already/, 'version', demo, '--set', '1.0.0')
  })
  test('version: rest of the file untouched', () => {
    assert.equal(withVersion('---\nname: a\n---\nversion: "9"\n', '1.0.0'), '---\nname: a\nmetadata:\n  version: "1.0.0"\n---\nversion: "9"\n')
    assert.equal(withVersion('---\r\nmetadata:\r\n    author: x\r\n    version: 1.0.0\r\nname: a\r\n---\r\n', '1.0.1'), '---\r\nmetadata:\r\n    author: x\r\n    version: "1.0.1"\r\nname: a\r\n---\r\n')
    assert.throws(() => withVersion('---\nmetadata: {version: 1.0.0}\n---\n', '1.0.1'), /one line/)
  })
  test('triggers: tune hides what is kept, choose compares', () => {
    const cases = Array.from({ length: 16 }, (_, i) => ({ query: `request ${i}`, should_trigger: i < 8 })), kept = split(cases)
    assert.equal(kept.size, 8); put(join(demo, 'evals/triggers.json'), cases)
    const results = (f, name, description = about) => { const p = join(root, name); put(p, { description, runs: cases.map((c) => ({ query: c.query, opened: Array(3).fill(f(c)) })) }); return p }
    const never = results(() => false, 'never.json'), right = results((c) => c.should_trigger, 'right.json'), always = results(() => true, 'always.json')
    const tune = run('triggers', demo, '--results', never, '--phase', 'tune', '--strict'); assert.equal(tune.code, 1)
    for (const q of kept) assert(!tune.out.includes(`"${q}"`), 'a kept request was shown')
    const old = join(root, 'old.json'); run('triggers', demo, '--results', never, '--phase', 'choose', '--out', old)
    assert.equal(json(old).scores.stays_closed, 1)
    const vs = (file) => JSON.parse(run('triggers', demo, '--results', file, '--phase', 'choose', '--against', old).out).compared.verdict
    assert.equal(vs(right), 'better'); assert.equal(vs(always), 'mixed'); assert.equal(vs(never), 'not better')
    refuses(/another description/, 'triggers', demo, '--results', results(() => true, 'other.json', 'else'), '--phase', 'tune')
    put(join(root, 'even.json'), { description: about, runs: cases.map((c) => ({ query: c.query, opened: [true, false] })) })
    assert.equal(JSON.parse(run('triggers', demo, '--results', join(root, 'even.json'), '--phase', 'tune').out).scores.all, 0)
    refuses(/odd/, 'triggers', demo, '--results', join(root, 'even.json'), '--phase', 'tune', '--strict')
  })
  test('mix and mark: the right skill among several', () => {
    const many = join(root, 'many'), at = join(root, 'exam')
    const skill = (name, description, cases) => { put(join(many, name, 'SKILL.md'), `---\nname: ${name}\ndescription: "${description}"\n---\nDo it.`); if (cases) put(join(many, name, 'evals/triggers.json'), cases) }
    const yes = (query, right) => ({ query, should_trigger: true, right }), no = (query, right) => ({ query, should_trigger: false, right })
    skill('sort', 'Sorts invoices by month and by supplier. Use for a folder of invoices. Not for paying them.', [yes('sort my invoices'), yes('Tidy this folder!', ['sort', 'clean']), no('pay this invoice', ['pay']), no('tell me a joke', []), no('scan this')])
    skill('pay', 'Pays invoices by bank transfer. Use for an invoice that is due. Not for sorting.', [yes('pay this invoice'), no('sort my invoices')])
    skill('clean', 'Deletes old files. Use for a full disk. Not for photos.', [yes('tidy this folder'), yes('empty the disk'), no('crop a photo', ['elsewhere'])])
    const good = ok('mix', many, '--to', at); assert(!good.includes('✗'), good); assert.match(good, /2 requests say which skill stays closed/); assert.match(good, /elsewhere, which is not in this folder/); assert.match(good, /pay and sort .*invoices/); assert(!/clean and/.test(good.split('Descriptions')[1]))
    refuses(/Already there/, 'mix', many, '--to', at)
    const page = readFileSync(join(at, 'for-the-agent/question.md'), 'utf8'), key = json(join(at, 'key.json'))
    assert(!/should_trigger|expected/.test(page)); assert.deepEqual(readdirSync(join(at, 'for-the-agent')), ['question.md']); for (const r of key.requests) assert(page.includes(`${r.id}. ${r.query}`))
    assert.equal(key.requests.length, 7)
    const answer = (name, by, round = key.round) => { const f = join(root, name); put(f, { round, opens: Object.fromEntries(key.requests.map((r) => [r.id, by[r.query.toLowerCase()] ?? 'none'])) }); return f }
    const right = { 'sort my invoices': 'sort', 'tidy this folder': 'clean', 'pay this invoice': 'pay', 'empty the disk': 'clean' }
    const a = answer('a.json', right), b = answer('b.json', { ...right, 'tidy this folder': 'sort' }), c = answer('c.json', { ...right, 'pay this invoice': 'sort', 'sort my invoices': 'pay', 'tell me a joke': 'sort', 'scan this': 'sort' })
    for (const f of [a, b]) assert(!/Expected → opened/.test(ok('mark', at, '--answers', f)), 'either of two right skills is accepted')
    const r = run('mark', at, '--answers', c, '--out', join(root, 'mark.json')); assert.equal(r.code, 1)
    for (const look of [/✗ pay → sort: 1, and 1 the other way\n +1\/1 {2}pay this invoice/, /✗ sort → pay: 1, and 1/, /✗ none → sort: 1/, /✗ another skill or none → sort: 1/, /a skill is expected +2 right of 4/, /none should open +0 right of 1/]) assert.match(r.out, look)
    assert.deepEqual(json(join(root, 'mark.json')).requests.find((x) => x.query === 'pay this invoice').opened, ['sort'])
    const most = ok('mark', at, '--answers', a, '--answers', b, '--answers', c); assert.match(most, /· pay → sort: 1/); assert.match(most, /1\/3/); assert.equal(run('mark', at, '--answers', a, '--answers', c).code, 1)
    refuses(/another question/, 'mark', at, '--answers', answer('old.json', right, 'x')); refuses(/not one of the skills/, 'mark', at, '--answers', answer('odd.json', { ...right, 'scan this': 'sorter' }))
    put(join(root, 'short.json'), { round: key.round, opens: { 1: 'none' } }); refuses(/without an answer/, 'mark', at, '--answers', join(root, 'short.json'))
    skill('pay', 'Pays anything.', [yes('pay this invoice'), yes('sort my invoices'), no('tidy this folder')]); skill('lazy', 'Does nothing at all.')
    assert.match(ok('mark', at, '--answers', a), /changed or moved .*: pay\./)
    const bad = run('mix', many, '--to', at, '--replace'); assert.equal(bad.code, 1)
    for (const look of [/✗ "sort my invoices": claimed by pay and sort/, /✗ lazy: no request that should open it/]) assert.match(bad.out, look)
    skill('pay', 'Pays anything.', [yes('pay this invoice'), yes('tell me a joke'), no('tidy this folder', ['pay'])])
    const worse = run('mix', many, '--to', at, '--replace').out; assert.match(worse, /✗ "tell me a joke": one skill says none/); assert.match(worse, /✗ "tidy this folder": pay says both/)
    const again = json(join(at, 'key.json')); put(join(root, 'd.json'), { round: again.round, opens: Object.fromEntries(again.requests.map((x) => [x.id, 'none'])) })
    assert.match(run('mark', at, '--answers', join(root, 'd.json')).out, /contradictory +2, not counted/)
  })
  test('package: same bytes twice, evals out, stops on a key', () => {
    ok('package', demo, '--out', join(root, 'a')); ok('package', demo, '--out', join(root, 'b'))
    const file = join(root, 'a/demo.skill'), data = readFileSync(file); assert(data.equals(readFileSync(join(root, 'b/demo.skill')))); assert(!data.includes('evals/'))
    const unzip = spawnSync('unzip', ['-t', file], { encoding: 'utf8' }); if (!unzip.error) assert.equal(unzip.status, 0, unzip.stdout)
    refuses(/Already there/, 'package', demo, '--out', join(root, 'a'))
    put(join(demo, 'scripts/x.py'), 'API_KEY = "a8f3k29dk3920dkw02k"\n'); const r = run('package', demo, '--out', join(root, 'c')); assert.equal(r.code, 1); assert(!r.err.includes('a8f3k29')); assert(!existsSync(join(root, 'c')))
    assert.match(ok('clues', demo), /access key: scripts\/x\.py:1/); rmSync(join(demo, 'scripts'), { recursive: true })
    assert.equal(zip([]).length, 22)
  })
  test('deep check: finds and stays quiet', () => {
    const look = (files, o) => { const d = join(root, 'deep', String(++looks), 'demo'); for (const [f, t] of Object.entries(files)) put(join(d, f), t); const r = deepCheck(d, o); return [...r.problems, ...r.notes].map((x) => x.detail).join('\n') }
    const head = `---\nname: demo\ndescription: "${about}"\n---\n`, long = 'Look at every invoice and put it in the folder of the month printed on it, never the month of the file. '
    assert.equal(look({ 'SKILL.md': head + 'See [a](references/a.md).', 'references/a.md': '[b](b.md)', 'references/b.md': 'Set API_KEY=your_api_key_goes_here first.\nSECRET = process.env.INVOICE_SECRET_NAME' }), '')
    const finds = (files, what, o) => assert.match(look(files, o), what)
    finds({ 'SKILL.md': head, 'references/a.md': 'x' }, /no path/)
    finds({ 'SKILL.md': head + long, 'references/a.md': long }, /same paragraph/)
    finds({ 'SKILL.md': head + long.repeat(3) + 'one', 'references/a.md': long.repeat(3) + 'two' }, /almost the same/)
    finds({ 'SKILL.md': head + 'x\n'.repeat(80) }, /section of/, { simple: true })
    finds({ 'SKILL.md': head + '## Changelog\n- fixed' }, /history/)
    finds({ 'SKILL.md': head + 'This only works in Codex.' }, /depends on one agent/)
    finds({ 'SKILL.md': head.replace('Not for paying them.', '') }, /leave the task/)
    finds({ 'SKILL.md': head.replace('name: demo', "name: demo\nmetadata:\n  version: '1.0'") }, /three numbers/)
    finds({ 'SKILL.md': head, '.npmrc': 'x' }, /holds keys/)
    finds({ 'SKILL.md': head, 'evals/triggers.json': '{}' }, /format/)
    finds({ 'SKILL.md': head, 'README.md': 'Hi' }, /install/, { pub: true })
  })
  test('check-skill', () => {
    const r = spawnSync(process.execPath, [join(here, 'check-skill.mjs'), '--test'], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout)
    assert.equal(spawnSync(process.execPath, [join(here, 'check-skill.mjs'), demo, '--deep']).status, 0); assert.equal(spawnSync(process.execPath, [join(here, 'check-skill.mjs'), demo, '--deep', '--strict']).status, 1)
  })
} finally { process.env.KEEP ? console.log(root) : rmSync(root, { recursive: true, force: true }) }
console.log(bad ? `\n${bad} of ${count} failed` : `\nAll ${count} good`); process.exitCode = bad ? 1 : 0
