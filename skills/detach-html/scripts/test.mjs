// Tries the checker on pages with a known answer, and the samples of references/blocks.md and charts.md. Usage: node test.mjs
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { check } from './check-page.mjs'
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const samples = (p) => [...read(p).matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const figure = '<svg viewBox="0 0 200 220" role="img" aria-label="A figure"><circle cx="100" cy="60" r="44" fill="#fff" stroke="#111" stroke-width="6"/><path d="M100 104v80M40 130h120" stroke="#111" stroke-width="6"/></svg>'
// The base page with every documented block, to check and to look at.
export const withCharts = () => withBlocks(samples('../references/charts.md'))
export function withBlocks(only) {
  const drawings = samples('../references/illustrations.md').join('').replace(/<img[^>]*>/g, figure).split('\n').filter(Boolean)
  const parts = only ?? [...samples('../references/blocks.md'), `<div class="pair">${drawings.join('')}</div>`, '<div class="columns" style="--least: 200px">' + ['', ' outlined', ' raised'].map((c) => `<div class="card${c}"><h3>Card</h3><p>Text and <span class="tag">tag</span></p></div>`).join('') + '</div><hr><p><code>code</code></p>']
  return read('../assets/page.html').replace('<body>', '<body class="squared">').replace(/<main>[\s\S]*<\/main>/, () => `<main><h1>Blocks</h1>${parts.map((x) => `<section>${x}</section>`).join('\n')}</main>`).replace('[Page title]', 'Blocks').replace('[One sentence for link previews]', 'Blocks')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) run()
function run() {
const page = (body, style = '', head = '<title>Page</title>') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">${head}<style>${style}</style></head><body><h1>Title</h1>${body}</body></html>`
const cases = [
  ['healthy page', page('<p id="a">Hi</p><a href="#a">Up</a><a href="https://a.fr">Site</a><img alt="" src="data:image/png;base64,AA">'), [], []],
  ['image from the web', page('<img alt="x" src="https://a.fr/x.png">'), ['outside file'], []],
  ['image next to the file', page('<img alt="x" src=photo.jpg>'), ['outside file'], []],
  ['web font', page('', '@import "https://fonts.example/a.css";'), ['outside file'], []],
  ['background in a style attribute', page('<div style="background:url(bg.png)"></div>'), ['outside file'], []],
  ['stylesheet link', page('', '', '<title>P</title><link rel="stylesheet" href="a.css">'), ['outside file'], []],
  ['no alt', page('<img src="data:,">'), ['missing'], []],
  ['no title', page('', '', ''), ['missing'], []],
  ['two main titles', page('<h1>Again</h1>'), ['headings'], []],
  ['broken link', page('<a href="#nowhere">Go</a>'), ['broken link'], []],
  ['link to a neighbour file', page('<a href="annex.pdf">Annex</a>'), ['link to a file that will not travel'], []],
  ['left to fill', page('<p>[Price]</p>'), ['left to fill'], []],
  ['footnote is not a gap', page('<p>As shown [1].</p>'), [], []],
  ['private path', page('<p>/Users/lea/Desktop/a.png</p>'), ['private address'], []],
  ['secret', page('<p>sk-abcdefghijklmnopqrstuvwxyz123</p>'), ['secret'], []],
  ['small text', page('', 'p{font-size:.75rem}'), [], ['small text']],
  ['relative size left alone', page('', 'p{font-size:.9em}'), [], []],
  ['many parts', page('<section>x</section>'.repeat(6)), [], ['many parts']],
  ['long page', page('<p>' + 'word '.repeat(1600) + '</p>'), [], ['long page']],
]
let failed = 0
const verdict = (ok, name, d = '') => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ': ' + d}`) }
for (const [name, html, p, n] of cases) { const r = check(html), t = (l) => [...new Set(l.map((x) => x.type))].join(); verdict(t(r.problems) === p.join() && t(r.notes) === n.join(), name, JSON.stringify(r)) }
const base = check(read('../assets/page.html'))
verdict(base.problems.every((x) => x.type === 'left to fill') && !base.notes.length, 'the base only has gaps to fill', JSON.stringify(base))
const blocks = check(withBlocks()), charts = check(withCharts())
verdict(!blocks.problems.length && !charts.problems.length, 'the documented blocks have no problem', JSON.stringify([blocks.problems, charts.problems]))
const css = read('../assets/page.html').match(/<style>([\s\S]*?)<\/style>/)[1]
const unknown = [...new Set([...(withBlocks() + withCharts()).replace(/<style>[\s\S]*?<\/style>/g, '').matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(' ')))].filter((c) => !new RegExp(`\\.${c}\\b`).test(css))
verdict(!unknown.length, 'every class in the samples has a style', unknown.join())
const bars = [...samples('../references/charts.md').join('').matchAll(/<div([^>]*)><dt>[^<]*<\/dt><dd>(\d*)/g)].map(([, a, n]) => ({ share: +(/--share: ([\d.]+)/.exec(a)?.[1] ?? NaN), n: +n, none: /none/.test(a) })), most = Math.max(...bars.map((b) => b.n))
verdict(bars.length > 3 && bars.every((b) => b.none ? !b.n && Number.isNaN(b.share) : b.share === b.n / most * 100), 'the bars of the sample have the length of their value', JSON.stringify(bars))
const dir = mkdtempSync(join(tmpdir(), 'check-page-'))
try {
  mkdirSync(join(dir, 'images')); writeFileSync(join(dir, 'images/a.png'), 'x')
  const run = (img, ...o) => { writeFileSync(join(dir, 'p.html'), page(`<img alt="" src="${img}">`)); return spawnSync(process.execPath, [fileURLToPath(new URL('check-page.mjs', import.meta.url)), join(dir, 'p.html'), ...o]).status }
  verdict(run('images/a.png') === 1, 'an image beside the page is refused by default')
  verdict(run('images/a.png', '--images', 'images') === 0, 'accepted with --images')
  verdict(run('images/b.png', '--images', 'images') === 1, 'missing image in the folder')
  verdict(run('https://a.fr/a.png', '--images', 'images') === 1, '--images does not accept the web')
  verdict(run('data:,', '--images') === 2, '--images without a folder')
  verdict(run('data:,', '--help') === 0, '--help')
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `\n${failed} failed` : '\nAll good'); process.exitCode = failed ? 1 : 0
}
