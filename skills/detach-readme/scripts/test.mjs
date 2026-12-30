// Tries the checker on small READMEs with a known answer. With --browser, also tries the pictures and the GIF.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { check } from './check-readme.mjs'

const dir = mkdtempSync(join(tmpdir(), 'readme-test-')), here = (f) => fileURLToPath(new URL(f, import.meta.url))
let failed = 0
const verdict = (ok, name, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : `: ${detail}`}`) }
const svg = (inside = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300"><rect width="1200" height="300" fill="#063"/>${inside}</svg>`
try {
  mkdirSync(join(dir, 'a b')); mkdirSync(join(dir, '.git'))
  for (const [f, c] of Object.entries({ 'ok.svg': svg(), 'bad.svg': svg('<script/><foreignObject/><image href="x.png"/>'), 'moving.svg': svg('<animate/>'), 'noview.svg': '<svg/>', 'other.md': '# Été à Paris\n\n## Setup\n\n## Setup', 'a b/x.png': 'x', 'big.png': Buffer.alloc(2 * 1024 * 1024) })) writeFileSync(join(dir, f), c)
  const cases = [
    ['clean page', '# T\n\n![The result](ok.svg)\n\n[Next](#more) [other](other.md#été-à-paris) [twice](other.md#setup-1) [site](https://a.fr)\n\n## More', []],
    ['missing image', '# T\n![A cat](no.png)', ['missing image']],
    ['missing file', '# T\n[a](no.md)', ['missing file']],
    ['wrong heading here', '# T\n[a](#nope)', ['link to a heading that does not exist']],
    ['wrong heading elsewhere', '# T\n[a](other.md#nope)', ['link to a heading that does not exist']],
    ['heading with code and punctuation', "# The `--json` option: what's new?\n[a](#the---json-option-whats-new)", []],
    ['heading with underscore', '# my_name\n[a](#my_name)', []],
    ['underlined heading and own id', 'Title\n=====\n<a id="here"></a>\n[a](#title) [b](#here)', []],
    ['no description', '# T\n![](ok.svg)\n<img src="ok.svg">', ['image without a description', 'image without a description']],
    ['decorative image', '# T\n<img src="ok.svg" alt="">', []],
    ['empty words', '# T\n![screenshot](ok.svg)', ['description says nothing']],
    ['image inside a link', '# T\n[![Build state](no.svg)](https://a.fr)', ['missing image']],
    ['reference link', '# T\n[a][one] [b][]\n\n[one]: no.md\n[b]: other.md', ['missing file']],
    ['space in a path', '# T\n[a](a%20b/x.png) [b](<a%20b/x.png>)', []],
    ['path from the root', '# T\n[a](/other.md)', []],
    ['dangerous drawing', '# T\n![The plan](bad.svg)', ['SVG', 'SVG', 'SVG']],
    ['moving drawing', '# T\n![The plan](moving.svg)', ['SVG']],
    ['drawing without a frame', '# T\n![The plan](noview.svg)', ['SVG']],
    ['heavy image', '# T\n![The plan](big.png)', ['heavy image']],
    ['code is not read as links', '# T\n```md\n![x](no.png)\n```\n`[a](no.md)`', []],
    ['comment ignored', '# T\n<!-- ![x](no.png) -->', []],
    ['personal path', '# T\n/Users/lea/work', ['personal path']],
    ['example path', '# T\n/Users/you/work', []],
    ['key', '# T\n```\nexport KEY=sk-abcdefghijklmnopqrstuvwxyz\n```', ['possible key']],
    ['prompt sign', '# T\n```sh\n$ npm install\n```', ['command that copies badly']],
    ['price is not a command', '# T\nIt costs\n$ 5 only.', []],
    ['old web address', '# T\n[a](http://a.fr)', ['link without https']],
    ['no title', 'Hello', ['no heading']],
    ['dark version missing', '# T\n<picture><source media="x" srcset="no.svg"><img src="ok.svg" alt="The plan"></picture>', ['missing image']],
  ]
  for (const [name, text, expected] of cases) {
    const f = join(dir, 'README.md'); writeFileSync(f, text)
    const got = check(f).map((x) => x.type)
    verdict(JSON.stringify(got) === JSON.stringify(expected), name, `expected ${expected}, got ${got}`)
  }
  const run = (s, ...a) => spawnSync(process.execPath, [here(s), ...a], { encoding: 'utf8', cwd: dir })
  verdict(run('check-readme.mjs', 'none.md').status === 2, 'missing README gives code 2')
  verdict(run('check-readme.mjs').status === 2, 'no argument gives code 2')
  if (process.argv.includes('--browser')) {
    const more = process.argv.includes('--playwright') ? ['--playwright', process.argv[process.argv.indexOf('--playwright') + 1]] : []
    writeFileSync(join(dir, 'README.md'), '# T\n![The plan](ok.svg)\n![Gone](gone.svg)')
    let r = run('look-pictures.mjs', 'README.md', ...more)
    verdict(r.status === 1 && existsSync(join(dir, 'previews/phone-dark.png')) && /Missing/.test(r.stderr), 'pictures photographed, missing one named', r.stderr)
    writeFileSync(join(dir, 'g.html'), '<style>body{margin:0}div{width:40px;height:40px;background:red;animation:a 1s infinite}@keyframes a{50%{transform:translateX(100px)}}</style><div></div>')
    const gif = ['g.html', '--out', 'g.gif', '--width', '200', '--height', '60', '--seconds', '1', '--fps', '10', ...more]
    r = run('make-gif.mjs', ...gif); verdict(r.status === 0 && existsSync(join(dir, 'g.png')), 'GIF and still image made', r.stderr)
    const n = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', join(dir, 'g.gif')], { encoding: 'utf8' }).stdout.trim()
    verdict(parseInt(n) === 10, 'GIF has the right number of frames', n)
    verdict(run('make-gif.mjs', ...gif).status === 2, 'existing GIF is not replaced')
  } else console.log('Pictures and GIF not tried: add --browser.')
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `\n${failed} failed` : '\nAll good'); process.exitCode = failed ? 1 : 0
