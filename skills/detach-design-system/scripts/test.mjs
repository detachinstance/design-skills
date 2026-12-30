// Tries the audit on small projects with a known answer: faults that must be found, and correct code that must stay quiet. Usage: node test.mjs
import { spawnSync } from 'node:child_process'
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SCALE, added, audit, repairs } from './audit.mjs'
import { contrast, distance, parseColour, readable } from './colour.mjs'
import { checkJudged } from './check-system.mjs'

let failed = 0
const verdict = (ok, name, detail) => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ': ' + JSON.stringify(detail)}`) }
const project = (files) => new Map(Object.entries(files)), run = (files, options) => audit(project(files), options)
const found = (r, level = 'fault') => r.findings.filter((f) => f.level === level && !['guide', 'pull'].includes(f.check)).map((f) => f.subject)
// Every fault expected, and none besides.
const faults = (name, files, expected, options) => { const got = found(run(files, options)).sort(); verdict(got.join('\n') === [...expected].sort().join('\n'), name, got) }

/* Colours */
verdict(readable(parseColour('hsl(217 91% 60%)')) === '#3c83f6', 'hsl', readable(parseColour('hsl(217 91% 60%)')))
verdict(distance(parseColour('oklch(62.8% 0.2577 29.23)'), parseColour('#ff0000')) < 0.002, 'oklch', readable(parseColour('oklch(62.8% 0.2577 29.23)')))
verdict(contrast(parseColour('#000'), parseColour('white')) === 21 && parseColour('#12345') === null && parseColour('rgb(1 2)') === null, 'contrast, and values that are not colours')

/* Values */
const root = ':root{--ink:#1a2233;--card-surface:#ffffff;--space-m:16px;--radius:8px}.u{color:var(--ink);background:var(--card-surface);padding:var(--space-m);border-radius:var(--radius)}'
faults('a clean file', { 'a.css': root }, [])
faults('same value, almost the same value, other spelling', { 'a.css': root + '.a{color:#1A2233}.b{color:#1b2333}.c{padding:1rem 17px}.d{border-color:rgb(26,34,51)}' }, ['#1A2233 = --ink', '#1b2333 ~ --ink', '16px = --space-m', '17px ~ --space-m'])
faults('a value used twice is not a fault, three times it is', { 'a.css': root + '.a{color:#c02222}.b{color:#c02222}.c{gap:40px}.d{gap:40px}.e{gap:40px}' }, ['40px unnamed space'])
faults('white text is not the white of a surface', { 'a.css': root + '.a{color:#fff}' }, [])
faults('quiet: fallback, hairline, pill, percent, url, comment, print, calc', { 'a.css': root + '.a{color:var(--ink,#1a2233);border:1px solid;border-radius:999px;margin:-16px 5%;background:url(a#1a2233.png)}/* color:#1a2233 */@media print{.a{color:#1a2233}}.b{padding:calc(16px + 1vw)}' }, [])
faults('a drawing and an e-mail keep their colours', { 'a.css': root, 'a.html': '<svg><path fill="#1a2233" style="color:#1a2233"/></svg>', 'emails/hello.html': '<p style="color:#1a2233">' }, [])
faults('style attributes, style objects, tagged templates, class names', { 'a.css': root, 'a.html': '<p style="color:#1a2233">', 'B.jsx': '/** B */export const B = () => <p style={{ padding: 16, borderRadius: \'8px\' }} className="border-[#1b2333] text-[#1b2333]" />', 'c.js': 'const C = styled.div`padding: ${x}; margin: 17px;`' }, ['#1a2233 = --ink', '16px = --space-m', '8px = --radius', '#1b2333 ~ --ink', '17px ~ --space-m'])
faults('Sass: nesting, variables, line comments', { 'a.scss': '$ink: #1a2233; // #1a2233\n.a { color: $ink; .b & { color: #1a2233 } &:hover { background: url(http://x.fr/a.png) } }' }, ['#1a2233 = $ink'])

/* Names */
faults('undefined and unused names', { 'a.css': root + ':root{--old:#0a7}.a{color:var(--inc)}' }, ['--inc undefined', '--old unused'])
faults('a name whose value is copied by hand is one fault', { 'a.css': root + ':root{--space-l:24px}.a{gap:24px}' }, ['24px = --space-l'])
faults('quiet: fallback, local name, name set or read by a script, name built by a program', { 'a.css': ':root{--read:#0a7;--tone-red:#a11}.a{color:var(--x,red);--l:2px;width:var(--l);height:var(--w);color:var(--tone-blue)}', 'a.js': "el.style.setProperty('--w', w); get('--read'); s = `var(--tone-${t})`" }, [])
faults('token files: broken alias, value that differs from the CSS', { 'a.tokens.json': JSON.stringify({ color: { $type: 'color', ink: { $value: '#1a2234' }, link: { $value: '{color.ink}' }, bad: { $value: '{color.none}' } } }), 'a.css': ':root{--color-ink:#1a2233}.a{color:var(--color-ink)}' }, ['color.bad broken', 'color.ink differs'])
const library = run({ 'package.json': '{"name":"kit","main":"i.js"}', 'a.css': ':root{--old:#0a7}' })
verdict(!found(library).length && found(library, 'look').includes('--old unused'), 'an unused name of a published library is only worth a look', found(library))

/* Contrast, focus, appearances */
faults('pale text, in the default and the dark appearance', { 'a.css': ':root{--t-text:#767676;--t-bg:#fff}[data-theme="dark"]{--t-bg:#777}.a{color:var(--t-text);background:var(--t-bg)}.b{color:#999;background:#eee}' }, ['.a in the dark appearance', '.b', '--t-text missing in dark'])
faults('quiet: disabled, large text, image behind, transparent background', { 'a.css': '.a:disabled{color:#999;background:#fff}.b{color:#888;background:#fff;font-size:32px}.c{color:#9a9a9a;background:#fff url(a.png)}.d{color:#aaa;background:transparent}' }, [])
verdict(found(run({ 'a.css': ':root{--p-bg:#fff}.dark{--p-bg:#111}body{background:var(--p-bg)}.a{color:#1d4ed8}.b{color:#fff}' }), 'look').some((x) => x === '.a on the page in dark'), 'a hand-written text that dark makes unreadable')
faults('names made to go together', { 'a.css': ':root{--card:#fff;--card-foreground:#aaa}.a{background:var(--card)}.b{color:var(--card-foreground)}' }, ['--card-foreground on --card'])
faults('focus removed', { 'a.css': 'a{outline:none}.b:focus{outline:0}.c:focus{outline:none}.c:focus-visible{box-shadow:0 0 0 3px red}.d:focus:not(:focus-visible){outline:0}' }, ['a outline', '.b:focus outline'])
faults('quiet: ring drawn by a pseudo-element or a parent, heading that only a script reaches', { 'a.css': '.a b:focus-visible{outline:0}.a b:focus-visible::after{outline:2px solid}.c i:focus{outline:0}.c:focus-within{outline:2px solid}.d u:focus{outline:0}.d:has(u:focus-visible){outline:2px solid}.e h2{outline:0}' }, [])
const dark = ':root{--x-text:#111;--x-border:#ccc;--brand:#0a7}@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--x-text:#eee}}.a{color:var(--x-text);border-color:var(--x-border);fill:var(--brand)}'
faults('a border forgotten in dark, a brand colour that stays', { 'a.css': dark }, ['--x-border missing in dark'])
faults('dark declared twice', { 'a.css': dark + '[data-theme=dark]{--x-text:#ddd;--x-border:#333}' }, [])
verdict(found(run({ 'a.css': dark + '[data-theme=dark]{--x-text:#ddd;--x-border:#333}' }), 'look').includes('--x-text two dark values'), 'two different dark values')
verdict(run({ 'a.css': '@theme{--color-ink:oklch(20% 0.02 260)}.a{padding:3px}' }).names[0].kind === 'colour', 'Tailwind @theme')

/* Components, accepted cases, empty project */
faults('components without a description', { 'ui/A.tsx': 'export function A() {}', 'ui/B.tsx': '/** Shows B. */\nexport const B = () => <b/>', 'ui/C.tsx': 'const C = forwardRef(() => <i/>)\nexport { C }', 'ui/Kinds.tsx': 'export const Kinds = { a: 1 }', 'C.stories.tsx': 'title: C', 'pages/Home.tsx': 'export default function Home() {}', 'ui/V.vue': '<template><p/></template>' }, ['A undescribed', 'V undescribed'])
const accepted = run({ 'a.css': root + '\n/* design-ok: printed paper, always cream */\n.a{color:#1a2233}' })
verdict(!found(accepted).length && accepted.accepted[0]?.reason === 'printed paper, always cream', 'accepted by a comment, with its reason', accepted.accepted)
verdict(run({ 'a.css': '.a{color:#123456}' }).score === null, 'no system, no score')

/* The arithmetic */
const kit = 'export function A() {}\nexport const x = 1', judged = { components: { examined: ['A', 'B'], findings: [{ item: 'A', file: 'ui/A.tsx', line: 1, reason: 'r', repair: 'p' }, { item: 'A', file: 'ui/A.tsx', line: 2, reason: 'q', repair: 'p' }] }, behaviour: { not_examined: 'no browser' } }
const r = run({ 'a.css': root + '.a{color:#1a2233;padding:17px}.b{color:#999;background:#fff}', 'ui/A.tsx': kit }, { judged })
const sum = (l) => l.reduce((a, b) => a + b, 0), line = (k) => r.scale.find((l) => l.key === k)
verdict(sum(SCALE.map((s) => s.points)) === 100, 'the scale adds up to 100')
verdict(Math.abs(r.score + sum(r.findings.map((f) => f.cost ?? 0)) - 100) < 0.06, 'the score and the cost of the findings add up to 100', [r.score, sum(r.findings.map((f) => f.cost ?? 0))])
verdict(line('components').lost === 7.5 && line('behaviour').state === 'not examined' && line('modes').state === 'not examined', 'two remarks on one component count once, and what is not examined does not count', r.scale)
verdict(Math.abs(sum(repairs(r.findings).map((t) => t.cost)) - sum(r.findings.map((f) => f.cost ?? 0))) < 1e-9, 'no finding is lost between the repairs')
verdict(run({ 'a.css': root + '.a{padding:17px}' }, { skip: ['spacing'] }).scale.find((l) => l.key === 'spacing').state === 'not examined', 'a line left out')
const guided = run({ 'AGENTS.md': 'Values: a.css. Components: ui/', 'a.css': root, 'ui/A.tsx': kit, 'package.json': '{"scripts":{"lint:css":"stylelint a.css"}}', '.github/workflows/a.yml': 'on: pull_request\nrun: npm run lint:css' })
verdict(guided.scale.filter((l) => ['guide', 'pull'].includes(l.key)).every((l) => l.lost === 0), 'instructions and automatic check recognised', guided.scale)

/* Two states */
const before = root + '.a{color:#1a2233}', fresh = (css, file = 'a.css') => added(run({ [file]: css }), run({ 'a.css': before })).map((f) => `${f.subject} ${f.places.length}`)
verdict(!fresh('\n\n' + before).length && !fresh(before, 'b.css').length, 'an old fault that moved is not new', fresh(before, 'b.css'))
verdict(fresh(before + '.b{color:#1a2233}').join() === '#1a2233 = --ink 1', 'one more use of the same value is new', fresh(before + '.b{color:#1a2233}'))

/* From the command line, in a real folder */
const dir = mkdtempSync(join(tmpdir(), 'check-system-')), script = fileURLToPath(new URL('check-system.mjs', import.meta.url))
try {
  const put = (f, t) => { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), t) }, call = (...o) => spawnSync(process.execPath, [script, dir, ...o], { encoding: 'utf8' }), git = (...o) => spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...o])
  put('a.css', before); put('é à.css', '.z{gap:3px}'); put('node_modules/x/b.css', '.q{color:var(--none)}'); put('ui/A.tsx', kit)
  verdict(call().status === 1 && !call().stdout.includes('--none') && JSON.parse(call('--json').stdout).score > 0, 'a folder without git')
  verdict([call('--nope'), call('--since'), call('--since', 'main'), call('--skip', 'x'), call('--judged', 'none.json'), spawnSync(process.execPath, [script, join(dir, 'none')])].every((x) => x.status === 2), 'what cannot be done gives 2')
  git('init', '-q'); git('add', '.'); git('commit', '-qm', 'one')
  verdict(call('--since', 'HEAD').status === 0, 'nothing new', call('--since', 'HEAD').stdout)
  appendFileSync(join(dir, 'a.css'), '\n.new{padding:17px}')
  const s = call('--since', 'HEAD')
  verdict(s.status === 1 && s.stdout.includes('a.css:2') && !s.stdout.includes('#1a2233'), 'only the new fault', s.stdout + s.stderr)
  verdict(checkJudged(judged, dir).length === 0, 'the file of the agent', checkJudged(judged, dir))
  const bad = checkJudged({ colours: {}, components: { examined: ['A'], findings: [{ item: 'B', file: '../x', line: 1, reason: '', repair: 'p' }, { item: 'A', file: 'ui/A.tsx', line: 99, reason: 'r', repair: 'p' }] }, pages: { examined: [] } }, dir)
  verdict(bad.length === 6, 'a remark without proof is refused', bad)
} finally { rmSync(dir, { recursive: true, force: true }) }

/* The library given as an example */
const read = (f) => readFileSync(new URL('../evals/files/harbour-kit/' + f, import.meta.url), 'utf8')
try {
  const sample = found(run(Object.fromEntries(['package.json', 'README.md', 'docs/components.md', 'tokens/harbour.tokens.json', 'src/theme.css', ...['Button', 'LinkButton', 'Dialog', 'Notice'].map((n) => `src/${n}.css`), ...['Button', 'LinkButton', 'Dialog', 'Notice', 'Gauge'].map((n) => `src/${n}.tsx`)].map((f) => [f, read(f)]))))
  verdict(['--color-action-strong undefined', 'color.danger broken', '--color-warning-surface missing in dark', '.dialog .hint', '.link-button:focus-visible outline', 'Dialog undescribed'].every((x) => sample.includes(x)) && !sample.some((x) => /dialog-width|chart-line|:disabled|--color-link|Gauge/.test(x)), 'the sample library', sample)
} catch (e) { if (e.code !== 'ENOENT') throw e; console.log('--   the sample library is not installed') }
console.log(failed ? `\n${failed} failed` : '\nAll good'); process.exitCode = failed ? 1 : 0
