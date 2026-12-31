// Opens the base, the blocks, the charts and faulty pages in a browser. Usage: node test-look.mjs [--playwright <folder>] [--keep <folder>]
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { loadPlaywright, look } from './look-page.mjs'
import { withBlocks, withCharts } from './test.mjs'

const option = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : undefined }
const keep = option('--keep') && resolve(option('--keep')), dir = mkdtempSync(join(tmpdir(), 'test-look-'))
const page = (body, style = '') => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>T</title><style>${style}</style><main>${body}</main></html>`
const square = (style) => `<svg style="${style}" width="200" height="60"><rect width="200" height="60"/></svg>`
const cases = [
  ['base', readFileSync(new URL('../assets/page.html', import.meta.url), 'utf8'), []],
  ['blocks', withBlocks(), ['many colours', 'many parts']],
  ['charts', withCharts(), []],
  ['healthy', page('<h1>Fine</h1><p>Text</p>'), []],
  ['wide', page('<div style="width:700px">Too wide on a phone</div>'), ['wider than the screen']],
  ['small', page('<p style="font-size:.7em">Tiny</p>'), ['small text']],
  ['small-svg', page('<svg viewBox="0 0 1000 100" width="300"><text y="50" font-size="20">Tiny once reduced</text></svg>'), ['small text']],
  ['covered', page(`<div style="position:relative"><p>Hidden words here</p>${square('position:absolute;left:0;top:0')}</div>`), ['text under an image']],
  ['long', page('<div style="height:2600px">Long</div>'), ['long page']],
  ['parts', page('<section>Part</section>'.repeat(6)), ['many parts']],
  ['colours', page(['#c00', '#0a0', '#00c', '#cc0'].map((c) => `<p style="background:${c}">x</p>`).join('')), ['many colours']],
]
let failed = 0
try {
  const playwright = loadPlaywright(option('--playwright'))
  for (const [name, html, expected] of cases) {
    const file = join(dir, `${name}.html`); writeFileSync(file, html)
    const out = keep && ['base', 'blocks', 'charts'].includes(name) ? join(keep, name) : undefined
    if (out) mkdirSync(out, { recursive: true })
    const r = await look(file, { playwright, out }), got = [...new Set(r.findings.map((f) => f.type))].sort()
    const ok = got.join() === expected.join(); if (!ok) failed++
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${name} (${r.screens} screens, ${r.colours} colours)${ok ? '' : ': ' + JSON.stringify(r.findings)}`)
  }
} catch (e) { console.error(e.message); failed = -1 } finally { rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? '\nNot good' : '\nAll good'); process.exitCode = failed < 0 ? 2 : failed ? 1 : 0
