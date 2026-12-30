#!/usr/bin/env node
// Photographs a README's local pictures at the widths GitHub uses, on light and dark pages.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { openBrowser } from './browser.mjs'

const HELP = `Usage: node look-pictures.mjs README.md (or images) [--out previews] [--playwright <folder>]
Saves computer-light.png, computer-dark.png, phone-light.png and phone-dark.png.`
let browser, tmp
try {
  const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { out: { type: 'string', default: 'previews' }, playwright: { type: 'string' }, help: { type: 'boolean', short: 'h' } } })
  if (o.help || !positionals.length) { console.log(HELP); process.exit(o.help ? 0 : 2) }
  const files = new Set()
  for (const p of positionals) {
    if (!/\.md$/i.test(p)) { files.add(resolve(p)); continue }
    for (const m of readFileSync(p, 'utf8').matchAll(/!\[[^\]]*\]\(\s*<?([^\s)>]+)|<img\b[^>]*\bsrc=["']([^"']+)/gi)) {
      const src = m[1] ?? m[2]
      if (!/^(?:[a-z]+:|\/\/)/i.test(src)) files.add(join(dirname(resolve(p)), decodeURIComponent(src.split(/[?#]/)[0])))
    }
  }
  const list = [...files].filter((f) => existsSync(f) || (console.error(`Missing: ${f}`), process.exitCode = 1, false))
  if (!list.length) throw new Error('No local picture to look at.')
  mkdirSync(o.out, { recursive: true })
  tmp = mkdtempSync(join(tmpdir(), 'detach-readme-'))
  browser = await openBrowser(o.playwright)
  const safe = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
  const page = await browser.newPage(), sheet = join(tmp, 'sheet.html')
  for (const [name, width] of [['computer', 900], ['phone', 360]]) for (const [mode, back, ink] of [['light', '#ffffff', '#1f2328'], ['dark', '#0d1117', '#f0f6fc']]) {
    await page.setViewportSize({ width: width + 32, height: 800 })
    // A real file, because the browser refuses local images on a page made in memory.
    writeFileSync(sheet, `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:16px;background:${back};color:${ink};font:14px sans-serif}img{max-width:100%}</style>${list.map((f) => `<p>${safe(basename(f))}</p><img src="${safe(pathToFileURL(f).href)}">`).join('')}`)
    await page.goto(pathToFileURL(sheet).href)
    for (const bad of await page.evaluate(() => [...document.images].filter((x) => !x.naturalWidth).map((x) => x.src))) { console.error(`Cannot be shown: ${bad}`); process.exitCode = 1 }
    await page.screenshot({ path: join(o.out, `${name}-${mode}.png`), fullPage: true })
  }
  console.log(`${list.length} picture(s) photographed in ${resolve(o.out)}. Open them: can you read everything that matters on the phone?`)
} catch (e) { console.error(e.message); process.exitCode = 2 } finally { await browser?.close(); if (tmp) rmSync(tmp, { recursive: true, force: true }) }
