// Tries the scripts on cases with a known answer: faults that must be found, and sound files that must stay quiet.
// Usage: node test.mjs [--playwright <folder>]. Without Playwright, the three trials in a browser are left out, and it says so.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { check, leaks } from './check-journey.mjs'
import { mark, page, problems, score } from './critique.mjs'

let failed = 0
const verdict = (ok, name, detail) => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ': ' + JSON.stringify(detail)}`) }
const folder = mkdtempSync(join(tmpdir(), 'detach-ux-')), here = (f) => fileURLToPath(new URL(f, import.meta.url))
const run = (script, ...args) => spawnSync(process.execPath, [here(script), ...args], { encoding: 'utf8' })
const save = (name, value) => { const f = join(folder, name); writeFileSync(f, typeof value === 'string' ? value : JSON.stringify(value)); return f }

/* Saved journeys */
const journey = `# Borrow a drill

- Start: https://tools.example.com
- Visitor: somebody new, on a phone
- Goal: borrow a drill for Saturday
- Success: the loan appears in "My loans" with its date
- Limits: test account, asked from the user each time. Stop before the request is sent.

## Known steps

1. Search "drill"
2. Choose the first result
3. Press "Ask to borrow" [ask]

## Tries

| Date | Version | Result | Screens | What was seen |
| --- | --- | --- | --- | --- |
| 2027-01-15 | 4f2a91c | not verified beyond step 3 | 3 | order number 1234 5678 9012 3456 |
`
const french = '# Emprunter une perceuse\n\n- **Départ :** https://outils.example.com\n- **Visiteur :** une personne qui découvre\n- **But :** emprunter une perceuse\n- **Réussite :** le prêt apparaît\n- **Limites :** compte d’essai\n\n## Étapes connues\n\n1. Chercher « perceuse »\n2. Envoyer la demande [demander]\n'
for (const [name, text] of [['English', journey], ['French', french]]) { const r = check(text); verdict(!r.faults.length && !r.looks.length, `quiet: a complete journey in ${name}`, r) }
verdict(check(journey.replace(/- Success.*\n/, '- Success:\n')).faults.join().includes('Success'), 'a journey without a success sign')
verdict(check(journey.replace(' [ask]', '')).looks.length === 1 && check(french.replace(' [demander]', '')).looks.length === 1, 'a step that commits somebody without [ask], in both languages')
// The secrets are put together here, so that no scanner takes this file for a leak.
const secrets = { password: `Password${': '}sesame`, 'strong password': `mot de passe : Tr0ub4dor, à changer`, key: `sk_live${'_'}51HxAbCdEfGhIj`, 'signed address': `https://x.fr/go?token${'='}abc123`, 'e-mail': ['lina.m', 'gmail.com'].join('@'), card: '4242 4242 4242 4242', bank: 'FR76 3000 6000 0112 3456 7890 189', 'French phone': '06 12 34 56 78', 'foreign phone': '+44 7700 900123' }
for (const [name, text] of Object.entries(secrets)) verdict(leaks(`- Limits: ${text}`).length, `found: ${name}`, leaks(text))
const harmless = ['password: [ask the user]', 'Password: kept in the vault of the team', 'lina@example.com', 'test+1@shop.test', '01 99 00 12 34', '2027-01-15 10:30', 'version 12.4.1, 1 250 000 rows', 'https://x.fr/list?page=2&key=[ask]', 'commit 4f2a91c', 'the password field comes too late']
verdict(!leaks(harmless.join('\n')).length, 'quiet: placeholders, example addresses, dates, numbers', leaks(harmless.join('\n')))
{
  const bad = run('check-journey.mjs', save('bad.md', `${journey}${secrets.password}\n`)), good = run('check-journey.mjs', save('good.md', journey))
  verdict(bad.status === 1 && !bad.stdout.includes('sesame') && good.status === 0 && run('check-journey.mjs', join(folder, 'none.md')).status === 2, 'exit codes, and the secret is not printed', [bad.stdout, good.stdout])
}

/* Critique */
const P = (id, harm, principle, more) => ({ id, title: `Title ${id}`, harm, principle, where: '`a.html:1`', effect: 'People stop.', repair: `Repair ${id}`, done: 'It can be seen.', work: 'small', ...more })
const all = (out = {}) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, out[i + 1] ?? 'looked at']))
const base = { lang: 'en', name: 'Loan <b>', page: 'https://a.example/', date: '2027-01-01', verdict: 'It works.', read: 'Used on a phone.', problems: [], principles: all() }
verdict(['blocked', 'misled', 'slowed', 'polish'].map((h) => mark([{ harm: h }])).join() === '0,1,2,3' && mark([]) === 4 && mark(Array(3).fill({ harm: 'slowed' })) === 1 && mark(Array(5).fill({ harm: 'polish' })) === 3, 'one mark for each kind of harm')
const old = { ...base, problems: [P('a', 'misled', 5), P('b', 'slowed', 5), P('c', 'polish', 1), P('d', 'slowed', 2)], accepted: [{ id: 'z', title: 'Z', reason: 'Wanted', date: '2026-12-01' }], principles: all({ 7: { out: 'na', why: 'Used once.' } }) }
{
  const s = score(old), five = s.marks[4]
  verdict(s.total === 27 && s.sum === 30 && s.max === 36 && five.mark === 1 && five.repair.join() === 'a' && five.then === 2, 'total without the principle left out, and what raises a mark', s)
  const stuck = score({ ...base, problems: [P('a', 'blocked', 7)] }), fine = score({ ...base, problems: [P('a', 'slowed', 7)] })
  verdict(stuck.total === 20 && stuck.sum === 36 && fine.total === 38 && !fine.capped, 'a blocked task limits the score to half', [stuck.total, fine.total])
  verdict(!problems(base).length && !problems(old).length, 'quiet: a healthy page, and a full critique', [problems(base), problems(old)])
  const healthy = page(base)
  verdict(healthy.includes('No problem was found') && !healthy.includes('<script') && !healthy.includes('Fix first') && healthy.includes('40<small>/40'), 'a healthy page gets a short critique, without empty groups')
}
const has = (c, words, before) => { const l = problems(c, before); return l.length === 1 && l[0].includes(words) ? true : (console.log('     got:', l), false) }
verdict(page({ ...base, problems: [P('a', 'blocked', 7)] }).includes('The task is blocked') && !page(old).includes('The task is blocked'), 'a good score does not hide a blocked task')
verdict(has({ ...base, problems: [P('a', 'slowed', 7)], principles: all({ 7: { out: 'na', why: 'x' } }) }, 'left out of the score'), 'refused: a problem on a principle left out')
verdict(has({ ...base, principles: { ...all(), 3: undefined } }, 'principle 3'), 'refused: a principle forgotten')
verdict(has({ ...base, problems: [P('a', 'slowed', 1), P('a', 'slowed', 1)] }, 'appears twice'), 'refused: the same name twice')
verdict(has({ ...base, visitors: [{ who: 'x', steps: ['one'], stops: 2, why: 'y' }] }, '"stops"'), 'refused: a stop beyond the steps')
verdict(problems({ lang: 'de' }).length > 8 && problems(null).length === 1, 'refused: an empty file')
const now = { ...old, problems: [P('b', 'slowed', 5), P('e', 'polish', 3)], since: [{ id: 'a', status: 'solved', saw: 'Tried again.' }, { id: 'b', status: 'partly', saw: 'One left.' }, { id: 'c', status: 'unchecked', saw: 'Needs an account.' }], accepted: [...old.accepted, { id: 'd', title: 'D', reason: 'The trade uses this word', date: '2027-01-01' }] }
verdict(!problems(now, old).length, 'quiet: every earlier problem has an answer', problems(now, old))
verdict(has({ ...now, since: now.since.slice(1) }, '"a" has no answer', old), 'refused: an earlier problem forgotten')
verdict(has({ ...now, problems: [...now.problems, P('z', 'slowed', 1)] }, 'must not be raised again', old), 'refused: an accepted remark raised again')
verdict(has({ ...now, accepted: now.accepted.slice(1) }, 'accepted last time', old), 'refused: an accepted remark lost on the way')
verdict(has({ ...now, problems: [...now.problems, P('a', 'misled', 5)] }, 'is solved, yet', old), 'refused: solved and still listed')
verdict(has(now, 'add --since'), 'refused: a comparison without the earlier file')
{
  const html = page({ ...now, name: '</script><b>', lang: 'fr' }, old)
  verdict(html.split('</script>').length === 2 && !html.includes('</script><b>') && html.includes('Résolu') && html.includes('ne prouve pas que la page') && html.includes('Title a') && !/https?:\/\/(?!a\.example)/.test(html), 'the page, in French, with its texts escaped and nothing from the network')
}
{
  const a = save('old.json', old), b = save('now.json', now), out = join(folder, 'now.html'), spare = run('critique.mjs', '--accepted', a), first = run('critique.mjs', b, out, '--since', a), again = run('critique.mjs', b, out, '--since', a)
  verdict(first.status === 0 && !/, then \d+, out of/.test(first.stdout) && again.status === 2 && again.stderr.includes('--force'), 'written once, never replaced without --force', [first.stdout, first.stderr, again.stderr])
  const asks = page({ ...base, questions: ['Is <b>this</b> real?'] }, undefined)
  verdict(asks.includes('Is &#60;b&#62;this') && asks.includes(base.lang === 'fr' ? 'Note provisoire' : 'Provisional until') && !page(base, undefined).includes(base.lang === 'fr' ? 'Note provisoire' : 'Provisional until'), 'a question is shown first and makes the score provisional')
  verdict(spare.status === 0 && JSON.stringify(JSON.parse(spare.stdout)) === JSON.stringify(old.accepted) && run('critique.mjs', '--accepted', join(folder, 'none.json')).status === 2, 'accepted remarks can be read alone', spare.stdout)
  const only = run('critique.mjs', a)
  verdict(only.status === 0 && only.stdout.startsWith('Score: 27 out of 36') && !only.stdout.includes('Written'), 'the score alone, without a page', only.stdout + only.stderr)
  const leak = run('critique.mjs', save('leak.json', { ...base, read: `Signed in as ${secrets['e-mail']}` }), join(folder, 'leak.html'))
  verdict(leak.status === 1 && leak.stdout.includes('e-mail') && !leak.stdout.includes('gmail'), 'a personal detail in a critique is pointed out', leak.stdout)
  verdict(run('critique.mjs', save('pic.json', { ...base, problems: [P('a', 'slowed', 1, { picture: { file: 'none.png', alt: 'x' } })] }), join(folder, 'pic.html')).status === 2, 'a missing picture stops everything')
}

/* In a browser */
const at = process.argv.indexOf('--playwright'), names = at > 0 ? [resolve(process.argv[at + 1] ?? '')] : ['playwright', 'playwright-core']
let pw
for (const n of names) try { pw ??= createRequire(import.meta.url)(n) } catch { /* next */ }
if (!pw) { console.log(at > 0 ? 'FAIL Playwright not found in that folder' : 'NOT RUN: three trials need Playwright. Give its folder with --playwright'); if (at > 0) failed++ } else {
  const browser = await pw.chromium.launch({ channel: 'chrome' }).catch(() => pw.chromium.launch())
  try {
    const measure = readFileSync(here('measure.js'), 'utf8'), tab = await browser.newPage({ viewport: { width: 390, height: 800 } })
    const body = (x) => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>t</title><body style="margin:0">${x}`
    await tab.setContent(body('<h1>Hello</h1><nav aria-label="Main"><a href="#a">A word</a> <a href="#b">Another</a></nav><p>Read <a href="#c">the rules</a> first.</p><button style="height:44px">Borrow</button><label>Name <input required style="height:44px"></label><button hidden>No</button>'))
    const good = await tab.evaluate(measure)
    verdict(!good.scrollsSideways && !good.fields.withoutName.length && !good.actionsWithoutName.length && !good.smallTargets.length && good.actions === 4 && good.fields.required === 1 && good.groups[0].choices === 2 && good.headings.length === 1, 'measure.js stays quiet on a sound page', good)
    await tab.setContent(body('<div style="width:900px">wide</div><button id="x" style="width:16px;height:44px;padding:0"></button><input id="who" placeholder="Name"><fieldset><legend>Size</legend><input type="radio" name="s" aria-label="S"><input type="radio" name="s" aria-label="M"></fieldset><select aria-label="Day"><option>1<option>2<option>3</select><p style="margin-top:2000px"><button style="height:30px">Far</button>'))
    const bad = await tab.evaluate(measure)
    verdict(bad.scrollsSideways && bad.fields.withoutName.join() === 'input#who' && bad.actionsWithoutName.join() === 'button#x' && bad.smallTargets.includes('button#x') && bad.groups.map((g) => g.choices).join() === '2,3' && bad.firstScreen.actions.length === 1 && bad.actions === 2, 'measure.js finds what has no name, is too small, or is too wide', bad)
    await tab.setContent(page({ ...now, name: 'x' }, old))
    await tab.locator('input[data-n="2"]').focus(); await tab.keyboard.press('Space')
    verdict(await tab.locator('#ticked').textContent() === 'Ticked: 2' && await tab.locator('#copy').isEnabled() && !(await tab.evaluate(measure)).scrollsSideways, 'the page works with a keyboard and fits a phone')
  } finally { await browser.close() }
}
rmSync(folder, { recursive: true, force: true })
console.log(failed ? `${failed} failed` : 'All passed')
process.exitCode = failed ? 1 : 0
