#!/usr/bin/env node
// Checks that a page stands alone in one file. Exit codes: 0 ready, 1 to fix, 2 could not check. Usage: see HELP.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'

const HELP = `Usage: node check-page.mjs page.html [options]
  --images <folder>   accept images kept in this folder beside the page, and check that they exist
  --json              machine-readable answer
Exit codes: 0 ready, 1 to fix, 2 could not check.`

// beside: tells what an image path is worth. true: delivered with the page, false: missing from the folder, undefined: outside.
export function check(html, { beside = () => undefined } = {}) {
  const problems = [], notes = []
  const out = (list, type, detail) => { if (!list.some((x) => x.type === type && x.detail === detail)) list.push({ type, detail }) }
  const page = html.replace(/<!--[\s\S]*?-->/g, '')
  const styles = [...page.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '')
  const body = page.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, '')
  const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))?.slice(1).find((x) => x !== undefined)
  const tags = (name) => [...page.matchAll(new RegExp(`<${name}\\b(?:"[^"]*"|'[^']*'|[^>"'])*>`, 'gi'))].map((m) => m[0])
  const inside = (u) => !u || /^(data:|#|blob:|about:)/i.test(u.trim())
  const short = (u) => u.trim().slice(0, 80)

  // Anything the browser must fetch to show the page.
  for (const [name, attr] of [['script', 'src'], ['img', 'src'], ['source', 'src'], ['video', 'src'], ['video', 'poster'], ['audio', 'src'], ['iframe', 'src'], ['embed', 'src'], ['object', 'data'], ['image', 'href'], ['use', 'href']]) {
    for (const t of tags(name)) { 
    const u = attribute(t, attr), here = !inside(u) && name === 'img' ? beside(u) : undefined
    if (here === false) out(problems, 'missing image', short(u))
    else if (!here && !inside(u)) out(problems, 'outside file', `<${name}> ${short(u)}`)
  }
  }
  for (const t of [...tags('img'), ...tags('source')]) for (const u of (attribute(t, 'srcset') ?? '').split(/,\s+/)) if (u && !inside(u)) out(problems, 'outside file', `srcset ${short(u)}`)
  for (const t of tags('link')) if (/stylesheet|icon|preload|manifest/i.test(attribute(t, 'rel') ?? '') && !inside(attribute(t, 'href'))) out(problems, 'outside file', `<link> ${short(attribute(t, 'href'))}`)
  const inline = [...body.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2]).join(';\n')
  for (const m of (styles + '\n' + inline).matchAll(/url\(\s*["']?([^"')]+)|@import\s+["']([^"']+)/gi)) if (!inside(m[1] ?? m[2])) out(problems, 'outside file', `style ${short(m[1] ?? m[2])}`)

  if (!/^\s*<!doctype html>/i.test(page)) out(problems, 'missing', '<!doctype html>')
  if (!attribute(tags('html')[0] ?? '', 'lang')) out(problems, 'missing', 'language on <html>')
  if (!/<meta\b[^>]*charset/i.test(page)) out(problems, 'missing', 'charset')
  if (!/<meta\b[^>]*viewport/i.test(page)) out(problems, 'missing', 'viewport, needed on phones')
  if (!page.match(/<title>\s*([^<]*\S)\s*<\/title>/i)) out(problems, 'missing', 'title')
  const h1 = tags('h1').length
  if (h1 !== 1) out(problems, 'headings', `${h1} main titles (h1), expected 1`)
  for (const t of tags('img')) if (attribute(t, 'alt') === undefined) out(problems, 'missing', `alt on ${short(t)}`)

  const ids = [...body.matchAll(/\sid\s*=\s*["']?([^"'\s>]+)/gi)].map((m) => m[1])
  for (const id of new Set(ids)) if (ids.filter((x) => x === id).length > 1) out(problems, 'repeated id', id)
  for (const t of tags('a')) {
    const h = attribute(t, 'href')
    if (h === '#' || h === '') out(problems, 'empty link', short(t))
    else if (h?.startsWith('#') && h !== '#top' && !ids.includes(decodeURIComponent(h.slice(1)))) out(problems, 'broken link', h)
    else if (h && !/^(https?:|mailto:|tel:|sms:|data:|#)/i.test(h)) out(problems, 'link to a file that will not travel', short(h))
  }

  const text = body.replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ')
  const title = page.match(/<title>([^<]*)/i)?.[1] ?? ''
  for (const m of (title + '\n' + (attribute(tags('meta').find((t) => /description/i.test(t)) ?? '', 'content') ?? '') + '\n' + text).matchAll(/\[[^\]\n]{1,90}\]|lorem ipsum|\bTODO\b/gi)) if (!/^\[\d+\]$/.test(m[0])) out(problems, 'left to fill', m[0])
  for (const m of page.replace(/data:[^"')\s]+/g, '').matchAll(/(?:file:\/\/|\/Users\/|\/home\/|[A-Z]:\\Users\\)[^\s"'<)]*|https?:\/\/(?:localhost|127\.0\.0\.1|192\.168\.)[^\s"'<)]*/g)) out(problems, 'private address', short(m[0]))
  for (const m of page.matchAll(/\b(?:sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{30,})/g)) out(problems, 'secret', m[0].slice(0, 7) + '…')
  for (const m of (styles + ';' + inline).matchAll(/font(?:-size)?\s*:\s*[^;{}]*?(?<![\w.])(\d*\.?\d+)(px|rem|pt)/gi)) {
    const px = +m[1] * { px: 1, rem: 16, pt: 4 / 3 }[m[2].toLowerCase()]
    if (px > 0 && px < 13.9) out(notes, 'small text', `${m[1]}${m[2]}, aim for 14 px or more`)
  }
  const parts = tags('section').length + (/<header\b[^>]*\bhero\b/i.test(body) ? 1 : 0)
  if (parts > 5) out(notes, 'many parts', `${parts} parts with the opening, aim for 5 at most`)
  const words = (text.match(/[\p{L}\p{N}]+/gu) ?? []).length, mb = Buffer.byteLength(html) / 1048576
  if (words > 1500) out(notes, 'long page', `${words} words: could part of it be left out?`)
  if (mb > 5) out(notes, 'heavy file', `${mb.toFixed(1)} MB: reduce the images, some mailboxes refuse it`)
  return { problems, notes }
}

if (process.argv[1]?.endsWith('check-page.mjs')) {
  const args = process.argv.slice(2), at = args.indexOf('--images'), folder = at < 0 ? undefined : args[at + 1]
  if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0) }
  const file = args.find((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1))
  if (at >= 0 && (!folder || folder.startsWith('--'))) { console.error(HELP); process.exit(2) }
  let html
  try { html = readFileSync(file, 'utf8') } catch { console.error(file ? `Cannot read this file: ${file}` : HELP); process.exit(2) }
  const beside = (u) => {
    if (!folder || /^([a-z]+:|\/)/i.test(u)) return undefined
    const path = resolve(dirname(file), decodeURIComponent(u.split(/[?#]/)[0]))
    return relative(resolve(dirname(file), folder), path).startsWith('..') ? undefined : existsSync(path)
  }
  const r = check(html, { beside })
  if (args.includes('--json')) console.log(JSON.stringify(r, null, 2))
  else {
    for (const x of r.problems) console.log(`✗ ${x.type}: ${x.detail}`)
    for (const x of r.notes) console.log(`· ${x.type}: ${x.detail}`)
    console.log(r.problems.length ? '\nFix the ✗ before sending the page.' : `${folder ? `The page is complete with its folder ${folder}: send both.` : 'The file stands alone.'} Now look at it on a wide screen, on a phone and in print preview.`)
  }
  process.exitCode = r.problems.length ? 1 : 0
}
