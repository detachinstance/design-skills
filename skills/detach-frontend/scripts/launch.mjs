#!/usr/bin/env node
// Checks what a site needs around its pages before it opens. Reads with a few GET and HEAD requests, on this site only.
// Exit codes: 0 nothing missing, 1 something missing, 2 could not check. See references/before-publishing.md.
import { parseArgs } from 'node:util'
import { stop } from './browser.mjs'

const PAGES_MOST = 10
const HELP = `Usage: node launch.mjs <address of the home page> [--json]
Says for each point: present, missing or not proven. Use it on your own site, or one you were asked to check.
It also opens up to ${PAGES_MOST} pages of the same site linked from the first one.
It needs an address, local or online: a file has no status and no robots.txt.`
const LOCAL = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\]|0\.0\.0\.0)$|\.(localhost|test|local)$/
const MOST = 40, BYTES = 3e6

let o, start
try {
  const read = parseArgs({ allowPositionals: true, options: { json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  o = read.values
  if (o.help) { console.log(HELP); process.exit(0) }
  if (read.positionals.length !== 1) stop(HELP)
  start = new URL(read.positionals[0])
  if (!/^https?:$/.test(start.protocol)) throw new Error('Give an address that starts with http:// or https://.')
} catch (e) { stop(`${e.message}\n\n${HELP}`) }

// ---- Requests
const bare = (h) => h.replace(/^www\./, '')
const same = (u) => bare(u.hostname) === bare(start.hostname) && (u.port === start.port || !LOCAL.test(start.hostname))
const memory = new Map()
let sent = 0
/** { status, type, headers, body, url, hops } or { error }. Redirections are followed on this site only. */
async function get(address, method = 'GET') {
  let url = new URL(address, start), hops = []
  url.hash = ''
  const key = method + url.href
  if (memory.has(key)) return memory.get(key)
  const answer = await (async () => {
    for (let i = 0; i < 6; i++) {
      if (!same(url)) return { elsewhere: url.origin, hops }
      if (sent >= MOST) return { error: `limit of ${MOST} requests reached` }
      sent++
      try {
        const r = await fetch(url, { method, redirect: 'manual', signal: AbortSignal.timeout(15000), headers: { accept: '*/*' } })
        const to = r.status >= 300 && r.status < 400 && r.headers.get('location')
        if (to) { await r.body?.cancel(); hops.push(r.status); url = new URL(to, url); continue }
        const parts = []; let size = 0
        if (method === 'GET' && r.body) for await (const c of r.body) { parts.push(c); size += c.length; if (size > BYTES) break }
        return { status: r.status, type: (r.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase(), headers: r.headers, body: Buffer.concat(parts), url, hops }
      } catch (e) { return { error: e.cause?.code ?? e.name } }
    }
    return { error: 'too many redirections' }
  })()
  memory.set(key, answer)
  return answer
}
const why = (r) => r.elsewhere ? `leads to another site, ${r.elsewhere}` : r.error ? `no answer (${r.error})` : `answers ${r.status}`
const show = (u) => { const x = new URL(u, start); return (x.origin === start.origin ? '' : x.origin) + x.pathname }

// ---- Reading HTML as a sharing robot does, without running its scripts
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const text = (t) => t.replace(/&(#x?[\da-f]+|\w+);/gi, (all, k) => k[0] === '#' ? String.fromCodePoint(Math.min(0x10ffff, /x/i.test(k[1]) ? parseInt(k.slice(2), 16) : +k.slice(1)) || 32) : ENTITIES[k] ?? all).replace(/\s+/g, ' ').trim()
function readHtml(body) {
  const html = body.toString('utf8').replace(/<!--[\s\S]*?-->/g, ''), plain = html.replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, (all, t) => `<${t}>`)
  const tags = [...html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script\s*>/gi, '$1').matchAll(/<([a-z][\w-]*)((?:\s+[^\s=>"'/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?|\s*\/)*)\s*>/gi)].map((m) => ({ tag: m[1].toLowerCase(), at: Object.fromEntries([...m[2].matchAll(/([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+)))?/g)].map((a) => [a[1].toLowerCase(), text(a[2] ?? a[3] ?? a[4] ?? '')])) }))
  const links = [...plain.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)].map((m) => ({ href: text(m[1].match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.slice(1).find((x) => x !== undefined) ?? ''), label: text(m[2].replace(/<[^>]*>/g, ' ')) })).filter((l) => l.href)
  const all = (tag, test = () => true) => tags.filter((t) => t.tag === tag && test(t.at)).map((t) => t.at)
  const meta = (n) => all('meta', (a) => (a.name ?? a.property ?? '').toLowerCase() === n)[0]?.content?.trim()
  return { html, tags, links, all, meta, title: text(plain.match(/<title\b[^>]*>([\s\S]*?)<\/title/i)?.[1] ?? ''), lang: all('html')[0]?.lang ?? '', words: text(plain.replace(/<head\b[\s\S]*?<\/head\s*>/i, '').replace(/<[^>]*>/g, ' ')) }
}

/** Width and height from the first bytes of a PNG, GIF, JPEG or WebP file. */
function pictureSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)]
  if (b.length > 10 && b.toString('latin1', 0, 3) === 'GIF') return [b.readUInt16LE(6), b.readUInt16LE(8)]
  if (b.length > 30 && b.toString('latin1', 8, 12) === 'WEBP') {
    const kind = b.toString('latin1', 12, 16)
    if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
    if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1] }
  }
  if (b.length > 4 && b.readUInt16BE(0) === 0xffd8) for (let i = 2; i + 9 < b.length && b[i] === 0xff; i += 2 + b.readUInt16BE(i + 2)) if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1])) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]
  return null
}

// ---- The points
const lines = []
/** state: present, missing or not proven. A missing point that many sites do without is only a remark. */
const say = (point, state, detail, { remark = false, ...more } = {}) => lines.push({ point, state, fault: state === 'missing' && !remark, detail, ...more })

const home = await get(start)
if (home.elsewhere) stop(`The address leads to another site, ${home.elsewhere}. Give that one, if it is yours to check.`)
if (home.error || home.status >= 400) stop(`Could not check: ${home.error ? "" : "the page "}${why(home)}.`)
if (!/html/.test(home.type)) stop(`Could not check: the address gives ${home.type || 'an unknown type'}, not a page.`)
const page = readHtml(home.body), local = LOCAL.test(start.hostname), at = (href) => new URL(href, new URL(page.all('base')[0]?.href || home.url, home.url))
const safeAt = (href) => { try { return at(href) } catch { return null } }
const drawn = page.words.length < 200 && page.all('script', (a) => a.src).length > 0 // written by scripts in the browser: what we read is not what people see
const lost = await get('/this-page-should-not-exist-7q4x')
const echo = (r) => !!r.body && !!lost.body && r.status === lost.status && /html/.test(r.type) && r.body.equals(lost.body) // the same page for every address

// Icons
async function icon(point, rel, fallback, least) {
  const declared = page.all('link', (a) => rel.test(a.rel ?? '') && a.href).map((a) => a.href).at(-1)
  if (declared?.startsWith('data:')) return say(point, 'present', 'written in the page')
  const url = safeAt(declared ?? fallback)
  if (!url) return say(point, 'missing', 'its address cannot be read')
  const r = await get(url)
  if (r.elsewhere) return say(point, 'not proven', `on another site, ${r.elsewhere}: not opened`)
  if (r.status !== 200 || !(/^image\//.test(r.type) || pictureSize(r.body))) return say(point, 'missing', declared ? `${show(url)} ${r.status === 200 ? `is ${r.type || 'not a picture'}` : why(r)}` : `none declared, and nothing at ${fallback}`)
  const size = pictureSize(r.body)
  if (least && size && size[0] < least) return say(point, 'missing', `${show(url)} is ${size.join(' × ')} px, phones want ${least} × ${least}`)
  say(point, 'present', `${show(url)}${size ? `, ${size.join(' × ')} px` : ''}`)
}
await icon('tab icon', /(^|\s)icon(\s|$)/i, '/favicon.ico')
await icon('phone icon', /apple-touch-icon/i, '/apple-touch-icon.png', 120)

// Title, description, language
const READY = /^(vite( \+ \w+)*( app)?|react app|create next app|next\.js|nuxt( app)?|astro( basics)?|svelte(kit)?( app)?|document|untitled.*|home|index|new page|my (app|site|website)|localhost.*|starter.*)$/i
const unsure = (what) => drawn ? say(what, 'not proven', 'not in the page as sent. Scripts may add it, but many sharing robots do not run them') : say(what, 'missing', 'not in the page')
if (!page.title) unsure('title'); else if (READY.test(page.title)) say('title', 'missing', `"${page.title}" is the one of a starting kit`); else say('title', 'present', `"${page.title}", ${page.title.length} characters`)
const description = page.meta('description')
if (!description) unsure('description'); else if (/^(web site created using|generated by|lorem ipsum|description$)/i.test(description)) say('description', 'missing', `"${description}" is the one of a starting kit`); else say('description', 'present', `${description.length} characters. Read it: does it say what the site offers?`)
let known = false; try { known = !!page.lang && new Intl.DisplayNames(['en'], { type: 'language', fallback: 'none' }).of(page.lang) } catch { /* not a language */ }
if (known) say('language', 'present', `lang="${page.lang}", ${known}. Is it the one of the text?`); else say('language', 'missing', page.lang ? `lang="${page.lang}" is not a language` : 'no lang on the html element')

// Sharing picture
const canonical = page.all('link', (a) => /(^|\s)canonical(\s|$)/i.test(a.rel ?? ''))[0]?.href, official = [canonical, page.meta('og:url')].map((u) => { try { return new URL(u) } catch { return null } }).find((u) => u && !LOCAL.test(u.hostname))
const shared = page.meta('og:image') || page.meta('og:image:url') || page.meta('twitter:image')
if (!shared) unsure('sharing picture')
else if (!/^https?:\/\//i.test(shared)) {
  const url = safeAt(shared), r = url ? await get(url) : { error: 'its address cannot be read' }, size = r.body && pictureSize(r.body)
  const file = r.elsewhere ? '' : r.status !== 200 ? `. The file is missing too: it ${why(r)}` : size ? `. The file is there, ${size.join(' × ')} px` : `. What it gives is ${r.type || 'unknown'}, not a PNG or a JPEG`
  say('sharing picture', 'missing', `"${shared.slice(0, 80)}" is not a full address: sharing robots need https:// and the domain${file}`)
}
else {
  let url = safeAt(shared), note = ''
  if (url && !same(url) && official && bare(url.hostname) === bare(official.hostname)) { url = new URL(url.pathname + url.search, start); note = `. Read here at the same path, the page announces ${new URL(shared).origin}` }
  const r = url ? await get(url) : { error: 'its address cannot be read' }, size = r.body && pictureSize(r.body)
  if (url && LOCAL.test(url.hostname) && !local) say('sharing picture', 'missing', `its address is the one of a development machine, ${url.origin}`)
  else if (r.elsewhere) say('sharing picture', 'not proven', `on another site, ${r.elsewhere}: not opened. Open it, and share the page in a private message to yourself`)
  else if (r.status !== 200) say('sharing picture', 'missing', `${show(url)} ${why(r)}${note}`)
  else if (/svg/.test(r.type)) say('sharing picture', 'missing', `${show(url)} is an SVG: most networks show none. Give a PNG or a JPEG`)
  else if (!size) say('sharing picture', 'missing', `${show(url)} is ${r.type || 'not a picture'}, its size cannot be read${note}`)
  else if (size[0] < 600 || size[1] < 315) say('sharing picture', 'missing', `${size.join(' × ')} px is too small for a large preview: 1200 × 630 is the usual size${note}`)
  else say('sharing picture', 'present', `${size.join(' × ')} px${size[0] < 1200 ? ', 1200 × 630 is the usual size' : ''}${note}`)
}

// A wrong address
if (local && !lost.error) say('page for a wrong address', 'not proven', `${lost.hops.length ? `an unknown address is sent to ${show(lost.url ?? start)}` : `an unknown address ${why(lost)}`} here, but that is the answer of the local server: check again online, it should be 404 with a way out`)
else if (lost.error || lost.elsewhere) say('page for a wrong address', 'not proven', `a page that does not exist ${why(lost)}`)
else if (lost.status === 404 || lost.status === 410) {
  const p = readHtml(lost.body)
  if (p.links.length || p.all('a', (a) => a.href).length) say('page for a wrong address', 'present', `answers ${lost.status}, with a way out`)
  else say('page for a wrong address', 'missing', `answers ${lost.status}, but the page holds no link: people are stuck`)
} else if (lost.hops.length) say('page for a wrong address', 'missing', `an address that does not exist is sent to ${show(lost.url)}, which answers ${lost.status}: it should answer 404`)
else say('page for a wrong address', 'missing', `answers ${lost.status} instead of 404: search engines will keep addresses that do not exist`)

// Legal and privacy pages
const PAGES = [
  ['legal page', /mentions?[\s_-]*l[ée]gales?|\blegal\b|impressum|imprint|aviso[\s_-]*legal|note[\s_-]*legali|terms|conditions|\bcg[uv]\b/i, 'who publishes the site, and the terms'],
  ['privacy page', /privacy|confidentialit|donn[ée]es[\s_-]*personnelles|vie[\s_-]*priv|datenschutz|privacidad|\brgpd\b|\bgdpr\b|protection[\s_-]*des[\s_-]*donn/i, 'which data is kept, why, how long'],
]
const told = new Set() // a broken legal page is said once
for (const [point, re, holds] of PAGES) {
  const link = page.links.find((l) => re.test(l.label)) ?? page.links.find((l) => re.test(l.href.replace(/^https?:\/\/[^/]+/, '')))
  if (!link) { if (drawn) say(point, 'not proven', 'no link in the page as sent, scripts may add it'); else say(point, 'missing', `no link found on this page. Check what your country and your activity ask for: ${holds}`); continue }
  if (/^#?$|^javascript:/i.test(link.href)) { say(point, 'missing', `"${link.label}" leads nowhere (${link.href}). It should open a page: ${holds}`); continue }
  const url = safeAt(link.href), r = url ? await get(url) : { error: 'its address cannot be read' }
  if (url) told.add(url.pathname)
  if (r.elsewhere) say(point, 'not proven', `"${link.label}" leads to another site, ${r.elsewhere}: not opened`)
  else if (r.status !== 200) say(point, 'missing', `"${link.label}" ${url ? show(url) : ''} ${why(r)}`)
  else if (echo(r)) say(point, 'not proven', `${show(url)} gives the same page as an address that does not exist`)
  else say(point, 'present', `"${link.label}", ${show(url)}. Its content is not checked: ${holds}`)
}

// Search engines
const preview = official && bare(official.hostname) !== bare(start.hostname), blocks = (v) => /(^|[\s,:])(noindex|none)([\s,]|$)/i.test(v ?? '')
const hidden = (r, p) => blocks(p.meta('robots')) || blocks(p.meta('googlebot')) ? 'a robots meta tag says noindex' : blocks(r.headers.get('x-robots-tag')) ? 'the X-Robots-Tag header says noindex' : ''
const robots = await get('/robots.txt'), rules = robots.status === 200 && !/html/.test(robots.type) ? robots.body.toString('utf8') : ''
let group = [], open = false, shut = false
for (const raw of rules.split(/\r?\n/)) {
  const [, k, v] = raw.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/) ?? []
  if (/^user-agent$/i.test(k)) { if (!open) group = []; open = true; group.push(v) } else if (k) { open = false; if (group.includes('*')) { if (/^disallow$/i.test(k) && /^\/\*?$/.test(v)) shut = true; if (/^allow$/i.test(k) && v === '/') shut = false } }
}
const no = hidden(home, page)
if (!no && !shut) say('open to search engines', 'present', 'nothing forbids this page')
else if (!no) { /* robots.txt says it below */ }
else if ((preview || local) && !/meta/.test(no)) say('open to search engines', 'not proven', `${no}. Usual on a preview: check again on the final address`)
else say('open to search engines', 'missing', `${no}: nobody will find the site. Remove it on launch day, unless the site is private on purpose`)
if (shut) say('robots.txt', preview || local ? 'not proven' : 'missing', `it closes the whole site${preview || local ? '. Usual on a preview: check that it does not go online like this' : ': nobody will find it. Open it on launch day, unless the site is private on purpose'}`, { closed: true })
else if (rules) say('robots.txt', 'present', 'it leaves the site open')
else if (robots.status === 200) say('robots.txt', 'missing', 'the address gives a web page instead of rules')
else if (robots.error) say('robots.txt', 'not proven', why(robots))
else say('robots.txt', 'missing', 'not needed: without it, everything may be read', { remark: true })

const named = [...rules.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map((m) => m[1])[0]
// On a preview or a local copy, the addresses of the real site are read here at the same path.
const copy = (u) => (preview && bare(u.hostname) === bare(official.hostname)) || (local && !official) ? u.pathname + u.search : u
let map = await get(named && safeAt(named) ? copy(safeAt(named)) : '/sitemap.xml')
const places = (r) => [...r.body.toString('utf8').matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/gi)].map((m) => text(m[1]))
if (map.elsewhere) say('sitemap', 'not proven', `it is on another site, ${map.elsewhere}: not opened`)
else if (map.status !== 200 || !/<(urlset|sitemapindex)\b/i.test(map.body.toString('utf8', 0, 2000))) {
  if (/gzip/.test(map.type ?? '')) say('sitemap', 'not proven', 'it is compressed: not read')
  else say('sitemap', 'missing', named ? `robots.txt announces ${show(safeAt(named) ?? '/')}, which ${map.status === 200 ? 'is not a sitemap' : why(map)}` : 'none found. A small site whose pages are all linked can do without', { remark: !named })
} else {
  let first = ''
  if (/<sitemapindex\b/i.test(map.body.toString('utf8', 0, 2000))) { const child = safeAt(places(map)[0] ?? ''); first = ' in the first of its files'; map = child ? await get(copy(child)) : { error: 'empty' } }
  const list = map.body ? places(map).map(safeAt).filter(Boolean) : [], owner = official ?? (local ? list[0] : null) ?? start
  const foreign = list.filter((u) => bare(u.hostname) !== bare(owner.hostname)), sample = list.filter((u) => !foreign.includes(u)).slice(0, 5), bad = []
  for (const u of sample) { const r = await get(copy(u)); if (r.status !== 200) bad.push(`${u.pathname} ${why(r)}`); else if (r.hops.length) bad.push(`${u.pathname} is redirected`); else if (/html/.test(r.type) && /meta/.test(hidden(r, readHtml(r.body)))) bad.push(`${u.pathname} says noindex`) }
  if (!list.length) say('sitemap', 'missing', 'it lists no page')
  else if (foreign.length) say('sitemap', 'missing', `${foreign.length} of ${list.length} addresses${first} are on ${foreign[0].host}, not ${owner.host}`)
  else if (bad.length) say('sitemap', 'missing', `it lists pages that should not be there: ${bad.join(', ')}`)
  else say('sitemap', 'present', `${list.length} address${list.length === 1 ? '' : 'es'}${first}, ${sample.length} opened`)
}

// Secure address
if (local) say('secure address', 'not proven', 'this is a local address: check again online')
else if (home.url.protocol !== 'https:') say('secure address', 'missing', 'the page is served over http')
else {
  const plain = await get(Object.assign(new URL(start), { protocol: 'http:', port: '' }), 'HEAD')
  if (plain.url?.protocol === 'https:') say('secure address', 'present', 'http leads to https')
  else if (plain.error) say('secure address', 'present', 'https works, http does not answer')
  else say('secure address', 'missing', 'the http address answers without leading to https')
}
const loads = page.tags.flatMap(({ tag, at: a }) => [/^(img|script|iframe|video|audio|source|embed|input|track)$/.test(tag) && a.src, /^(img|source)$/.test(tag) && a.srcset, tag === 'video' && a.poster, tag === 'object' && a.data, tag === 'link' && /stylesheet|icon|preload|manifest/i.test(a.rel ?? '') && a.href, tag === 'form' && a.action].filter(Boolean))
for (const a of page.all('link', (x) => /stylesheet/i.test(x.rel ?? '') && x.href).slice(0, 4)) { const u = safeAt(a.href), r = u && same(u) ? await get(u) : {}; if (r.status === 200) loads.push(...[...r.body.toString('utf8').matchAll(/url\(\s*["']?(http:[^"')\s]+)/gi)].map((m) => m[1])) }
const insecure = [...new Set(loads.flatMap((v) => [...v.matchAll(/\bhttp:\/\/[^\s,"']+/gi)].map((m) => m[0])).filter((v) => { const u = safeAt(v); return u && !(local && same(u)) }))]
if (insecure.length) say('everything loaded securely', 'missing', `${insecure.length} file${insecure.length === 1 ? '' : 's'} or form${insecure.length === 1 ? '' : 's'} over http, such as ${insecure[0].split('?')[0].slice(0, 90)}`)
else say('everything loaded securely', drawn ? 'not proven' : 'present', drawn ? 'the page is written by scripts: look at the browser console' : 'nothing over http in the page and its first style sheets. What scripts load later is not seen')
const machine = [canonical, page.meta('og:url')].find((u) => { try { return LOCAL.test(new URL(u).hostname) } catch { return false } })
if (machine) say('official address', local ? 'not proven' : 'missing', `the page gives ${new URL(machine).origin} as its own address${local ? ': check that it changes online' : ''}`)

// The pages people reach from this one. The main action comes first: a site can look ready and stop there.
const ACTION = /inscri|sign.?up|regist|book|r[ée]serv|contact|order|command|buy|achat|achet|cart|panier|checkout|pay|devis|quote|join|rejoin|start|essa[iy]|trial/i
const RISKY = /log.?out|sign.?out|d[ée]conn|delete|supprim|remove|unsubscribe|d[ée]sinscri/i
const jumps = page.tags.flatMap(({ at: a }) => [...(a.onclick ?? '').matchAll(/location(?:\.href)?\s*=\s*["']([^"']+)["']|location\.(?:assign|replace)\(\s*["']([^"']+)["']/g)].map((m) => ({ href: m[1] ?? m[2], label: '', jump: true })))
const near = new Map()
for (const l of [...jumps, ...page.links, ...page.all('a', (a) => a.href).map((a) => ({ href: a.href, label: '' }))]) {
  const u = safeAt(l.href)
  if (!u || !/^https?:$/.test(u.protocol)) continue
  const here = new URL(same(u) ? u : copy(u), start)
  here.hash = ''
  if (!same(here) || here.pathname === home.url.pathname || RISKY.test(l.label + here.pathname) || (/\.\w{2,5}$/.test(here.pathname) && !/\.(html?|php|aspx?)$/i.test(here.pathname))) continue
  const rank = l.jump || ACTION.test(l.label + here.pathname) ? 0 : 1
  near.set(here.href, Math.min(rank, near.get(here.href) ?? 1))
}
const chosen = [...near].sort((a, b) => a[1] - b[1]).slice(0, PAGES_MOST).map(([u]) => u), broken = [], unnamed = [], narrow = [], examples = [], machines = [], alike = [], opened = []
const SAMPLE = /[\w.+-]+@(?:www\.)?(?:example|exemple|domain|yourdomain|votredomaine|monsite)\.(?:com|org|net|fr)\b|https?:\/\/(?:www\.)?example\.(?:com|org|net)\b|\blorem\b[\w ,]{0,20}|\[[^\]]{0,30}(?:compl[ée]ter|remplir|to (?:fill|complete|do)|todo|tbd|nom de|name of|votre|your)\b[^\]]{0,30}\]/i
// An address of the developer's own computer, in a form, a link or the page's scripts. Link and meta tags are judged elsewhere.
const MACHINE = /\bhttps?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?(?=[\/"'`\s?#]|$)/gi
const inspect = (name, p) => {
  if (!p.meta('viewport')) narrow.push(name)
  const sample = [p.words, ...p.all('a', (a) => a.href).map((a) => a.href)].map((t) => t.match(SAMPLE)?.[0]).find(Boolean)
  if (sample) examples.push(`${name} (${sample.trim()})`)
  const machine = [...p.html.replace(/<(link|meta)\b[^>]*>/gi, '').matchAll(MACHINE)].map(([u]) => u).find((u) => new URL(u).origin !== start.origin)
  if (machine) machines.push(`${name} (${machine})`)
}
inspect(show(home.url), page)
for (const u of chosen) {
  const r = await get(u), name = show(u)
  if (r.elsewhere || /limit of/.test(r.error ?? '')) { alike.push(`${name} ${why(r)}`); continue }
  if (r.status !== 200 && told.has(new URL(u).pathname)) continue
  if (r.status !== 200) { broken.push(`${name} ${why(r)}`); continue }
  if (!/html/.test(r.type)) continue
  if (echo(r)) { alike.push(`${name} gives the same page as an address that does not exist`); continue }
  const p = readHtml(r.body), scripted = p.words.length < 200 && p.all('script', (a) => a.src).length > 0
  opened.push(name); inspect(name, p)
  const lacks = [(!p.title && !scripted) || READY.test(p.title) ? 'title' : '', p.lang ? '' : 'language'].filter(Boolean)
  if (lacks.length) unnamed.push(`${name} (${lacks.join(' and ')})`)
}
const left = near.size - chosen.length, list = (l) => l.slice(0, 5).join(', ') + (l.length > 5 ? ` and ${l.length - 5} more` : '')
if (broken.length) say('linked pages', 'missing', list(broken))
else if (!opened.length && chosen.some((u) => told.has(new URL(u).pathname))) { /* the legal pages, said above */ }
else if (!opened.length) say('linked pages', 'not proven', alike.length ? list(alike) : 'no link to another page of this site was found')
else say('linked pages', 'present', `${list(opened)}${left > 0 ? `. ${left} more not opened` : ''}. Follow the main action to its end yourself`)
if (broken.length || opened.length) if (alike.length) say('other linked pages', 'not proven', list(alike))
if (unnamed.length) say('title and language of linked pages', 'missing', list(unnamed))
if (narrow.length) say('phone width', 'missing', `no viewport on ${list(narrow)}: phones show the page tiny`); else say('phone width', 'present', 'a viewport on each page opened')
if (examples.length) say('example addresses', 'missing', `left on ${list(examples)}`); else say('example addresses', 'present', 'none left on the pages opened')

if (machines.length) say('development addresses', 'missing', `left on ${list(machines)}`)

// Error alerts
const tools = { Sentry: /sentry/i, Bugsnag: /bugsnag/i, Rollbar: /rollbar/i, Datadog: /datadog|dd-rum/i, LogRocket: /logrocket/i, 'New Relic': /newrelic|nr-data/i, Honeybadger: /honeybadger/i, Raygun: /raygun/i }
const tool = Object.entries(tools).find(([, re]) => re.test(page.html))?.[0]
say('error alerts', 'not proven', `${tool ? `${tool} is named in the page, which does not prove that somebody is warned` : 'nothing can be seen from outside'}. Cause an error on a test copy and see whether the message arrives`)

const missing = lines.filter((l) => l.fault).length
if (o.json) console.log(JSON.stringify({ address: start.origin + start.pathname, requests: sent, lines }, null, 2))
else {
  console.log(`\n${start.origin}${start.pathname}`)
  for (const l of [...lines].sort((a, b) => b.fault - a.fault || (b.state === 'not proven') - (a.state === 'not proven'))) console.log(`  ${l.fault ? '✗' : l.state === 'present' ? ' ' : '·'} ${l.state.padEnd(10)}  ${l.point}: ${l.detail}`)
  console.log(`\n${sent} requests, GET and HEAD only. ${missing ? `${missing} missing.` : 'Nothing missing among these points.'} What is not proven has to be checked by a person.`)
}
process.exitCode = missing ? 1 : 0
