#!/usr/bin/env node
// Records what a page is wired to, then says what a redesign lost. See references/nothing-lost.md.
// Exit codes: 0 nothing lost, 1 something to look at, 2 could not check.
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { findChromium, serve, stop } from './browser.mjs'

const HELP = `Usage, before the work:  node wiring.mjs --save <record.json> <address or file.html>...
       after the work:   node wiring.mjs --against <record.json> [<address or file.html>...]
After the work, give the pages in the same order if their addresses changed. Without pages, it opens the recorded ones.
  --open <css>        open this menu or window too. Repeat it for several
  --accept "<line> because <reason>"   an intended loss, written in the record. Repeat it
  --wait-for <css>    wait for this element before reading
  --pause <ms>        wait longer, for data that arrives late
  --allow-writes      let through requests other than GET, on a test server only
  --playwright <folder>   where to find Playwright
  --json              result for a program
Each page is read on a desktop and on a phone. The record never holds what a field contains.`
const SCREENS = { desktop: { viewport: { width: 1440, height: 900 } }, phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }

let o, given
try {
  const read = parseArgs({ allowPositionals: true, options: {
    save: { type: 'string' }, against: { type: 'string' }, open: { type: 'string', multiple: true, default: [] }, accept: { type: 'string', multiple: true, default: [] }, 'wait-for': { type: 'string' }, pause: { type: 'string', default: '0' },
    'allow-writes': { type: 'boolean' }, playwright: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } })
  o = read.values; given = read.positionals
} catch (e) { stop(e.message + '\n\n' + HELP) }
if (o.help) { console.log(HELP); process.exit(0) }
if (!o.save === !o.against || (o.save && !given.length)) stop(HELP)
if (!/^\d{1,5}$/.test(o.pause)) stop(`Cannot read this pause: ${o.pause}. Give a number of milliseconds.`)
if (o.save && o.accept.length) stop('--accept goes with --against.')
if (o.save && existsSync(o.save)) stop(`${o.save} already exists, and may be the only trace of the page before the work. Choose another name.`)
const reasons = o.accept.map((t) => { const m = t.match(/^(.+?) because (.*\S.*)$/) ?? stop(`Cannot read: ${t}\nWrite it like --accept "gone link /press because the page was closed in June".`); return [m[1].replace(/^✗ /, ''), m[2].trim()] })
let record
if (o.against) {
  try { record = JSON.parse(readFileSync(o.against, 'utf8')) } catch { stop(`Cannot read the record ${o.against}`) }
  if (record?.version !== 1 || !Array.isArray(record.pages)) stop(`${o.against} is not a record made by this script.`)
  if (given.length && given.length !== record.pages.length) stop(`The record holds ${record.pages.length} page(s), ${given.length} given. Give as many, in the same order: ${record.pages.map((p) => p.address).join(', ')}`)
  if (!given.length) given = record.pages.map((p) => p.address.includes('•') ? stop(`The address ${p.address} was recorded without its private part. Give the pages again.`) : /^https?:/.test(p.address) ? p.address : resolve(dirname(o.against), p.address))
}
for (const p of given) if (!/^https?:/.test(p) && !(existsSync(p) && statSync(p).isFile())) stop(`Page not found: ${p}`)

// ---- What may be written down. In doubt, a dot: a hidden difference costs less than a leaked token.
const clean = (t) => String(t)
  .replace(/[\w.+%-]+(@|%40)[\w-]+(\.[\w-]+)+/gi, '•')
  .replace(/\b[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\b/gi, '•')
  .replace(/\+?\d[\d ().-]{7,}\d/g, '•').replace(/\d{6,}/g, '•')
  .replace(/[A-Za-z0-9]{16,}/g, (w) => /\d/.test(w) && /[a-z]/i.test(w) ? '•' : w)
const PLAIN = /^(page|tab|lang|locale|sort|order|view|category|section|step|plan|type|filter|format|size|color|colour|theme|year|month)$/i // the only parameters whose value is kept
const query = (q) => [...new URLSearchParams(q)].map(([k, v]) => `${clean(k)}=${PLAIN.test(k) && /^[a-z0-9_-]{1,24}$/i.test(v) ? clean(v) : '•'}`).sort().join('&')
const path = (p) => p.split('/').map((s, i, all) => {
  const before = (all[i - 1] ?? '').toLowerCase()
  if (/^@./.test(s) || (/^(users?|u|members?|customers?|clients?|patients?|accounts?)$/.test(before) && s) || (/^(reset|invit|token|verif|confirm|magic|unsubscribe|share|auth|activat)/.test(before) && /\d|^.{24,}$/.test(s)) || /^[A-Za-z0-9]{24,}$/.test(s)) return '•'
  return clean(s)
}).join('/')
const fragment = (h) => !h ? '' : '#' + (/^[/!]/.test(h) ? path(h.split('?')[0]) : h.includes('=') ? query(h) : clean(h))
const address = (raw, here, homes) => {
  let u; try { u = new URL(raw, here) } catch { return 'an address that cannot be read' }
  if (!/^https?:$/.test(u.protocol)) return `${u.protocol}${/^(mailto|tel|sms):$/.test(u.protocol) ? '•' : ''}`
  const at = new URL(here), inside = homes.includes(u.origin), q = query(u.search)
  if (inside && u.pathname === at.pathname && (u.hash || raw === '#') && (!u.search || u.search === at.search)) return fragment(u.hash.slice(1)) || '#'
  return (inside ? '' : u.origin) + (path(u.pathname).replace(/(.)\/$/, '$1')) + (q && '?' + q) + fragment(u.hash.slice(1))
}
const short = (t) => { const s = clean(t.trim().replace(/\s+/g, ' ')); return s.length > 60 ? s.slice(0, 59) + '…' : s }
const INVENTED = /(^|[^a-z]):[a-z0-9]+:|«\w+»|_r_\w+_|^(radix|headlessui|mui|react-aria|ember|cdk|ng|downshift|floating-ui)\W?.*\d/i // ids that a library numbers again at each visit

// ---- In the page, before its own scripts: who listens to what.
function listen() {
  const heard = new Map(), add = EventTarget.prototype.addEventListener
  window.__detachHeard = heard
  EventTarget.prototype.addEventListener = function (type, ...rest) {
    const at = this ?? window
    if (at === window || at instanceof Node) (heard.get(at) ?? heard.set(at, new Set()).get(at)).add(type)
    return add.call(at, type, ...rest)
  }
  add.call(window, 'submit', (e) => e.preventDefault(), true)
}

function collect() {
  const EVENTS = ['click', 'dblclick', 'submit', 'change', 'input', 'keydown', 'pointerdown', 'mousedown', 'touchstart', 'drop']
  const every = [], dive = (root) => { for (const e of root.querySelectorAll('*')) { every.push(e); if (e.shadowRoot) dive(e.shadowRoot) } }
  dive(document)
  const shown = (e) => e.checkVisibility({ visibilityProperty: true })
  const words = (e) => { // never what somebody typed or chose
    const c = e.cloneNode(true)
    for (const x of c.querySelectorAll('input,select,textarea,script,style,template,[contenteditable],[role=textbox],[role=combobox]')) x.remove()
    return c.textContent.trim() || [...c.querySelectorAll('img[alt],[aria-label]')].map((x) => x.getAttribute('alt') || x.getAttribute('aria-label')).join(' ').trim() || c.querySelector('svg title')?.textContent || ''
  }
  const tied = (e) => e.getAttribute('aria-labelledby')?.split(/\s+/).map((id) => e.getRootNode().getElementById?.(id)).filter(Boolean).map(words).join(' ') || e.getAttribute('aria-label') || [...(e.labels ?? [])].map(words).join(' ') || ''
  const framework = every.some((e) => e._vei || Object.keys(e).some((k) => k.startsWith('__reactProps$')))
  const heard = (e) => {
    const own = window.__detachHeard.get(e), types = new Set(own && own.size <= 20 ? own : []) // above 20, it is a framework listening for everybody
    for (const a of e.attributes ?? []) if (/^on/.test(a.name)) types.add(a.name.slice(2))
    for (const k of Object.keys(e)) if (k.startsWith('__reactProps$')) for (const [n, f] of Object.entries(e[k] ?? {})) if (/^on[A-Z]/.test(n) && typeof f === 'function') types.add(n.slice(2).toLowerCase().replace('doubleclick', 'dblclick'))
    for (const n of Object.keys(e._vei ?? {})) types.add(n.slice(2).toLowerCase())
    for (const t of EVENTS) if (e['__' + t]) types.add(t)
    return EVENTS.filter((t) => types.has(t))
  }
  const above = (e) => { const t = new Set(); for (let p = e.parentNode ?? e.host; p; p = p.parentNode ?? p.host) for (const x of window.__detachHeard.get(p) ?? []) t.add(x); for (const x of window.__detachHeard.get(window) ?? []) t.add(x); return EVENTS.filter((x) => t.has(x)) }
  const HOOK = /^data-(test|testid|test-id|cy|qa|e2e|hook|automation|automation-id|pw|track|analytics)$/
  const FIELD = 'input:not([type=submit],[type=button],[type=reset],[type=image]),select,textarea,[contenteditable=""],[contenteditable=true],[role=textbox],[role=combobox],[role=checkbox],[role=switch],[role=radio],[role=slider]'
  const BUTTON = 'button,input[type=submit],input[type=button],input[type=reset],input[type=image],[role=button],summary'
  const items = [], remarks = [{ kind: 'title', key: document.title }]
  const form = (f) => ({ method: (f.getAttribute('method') || 'get').toLowerCase(), action: f.getAttribute('action') || '' })
  for (const e of every) {
    const marks = [e.id && ['id', e.id], ...[...e.attributes].filter((a) => HOOK.test(a.name) && a.value).map((a) => ['hook', `${a.name}=${a.value}`])].filter(Boolean)
    const base = { marks, shown: shown(e), handlers: heard(e), above: framework ? [] : above(e) }
    for (const [kind, key] of marks) items.push({ kind, key, shown: base.shown, marks: [], handlers: [], above: [] })
    if (e.matches('a[href],area[href]')) items.push({ ...base, kind: 'link', to: e.getAttribute('href'), label: tied(e) || words(e) || e.getAttribute('alt') || '' })
    else if (e.matches('form')) items.push({ ...base, kind: 'form', ...form(e) })
    else if (e.matches(FIELD)) {
      const label = tied(e)
      items.push({ ...base, kind: 'field', key: e.getAttribute('name') || (e.id && '#' + e.id) || label || e.getAttribute('placeholder') || 'without a name', named: !!e.getAttribute('name'), type: e.matches('input,select,textarea') ? e.type : e.getAttribute('role') ?? 'editable', required: !!e.required || e.getAttribute('aria-required') === 'true', label, choices: e.tagName === 'SELECT' ? e.options.length : 0 })
    } else if (e.matches(BUTTON)) items.push({ ...base, kind: 'button', key: tied(e) || (e.tagName === 'INPUT' ? e.value || e.alt || e.type : words(e)) || 'without a name', type: e.tagName === 'SUMMARY' ? 'summary' : e.type ?? 'button' })
    else if (e.matches('iframe[src]')) items.push({ ...base, kind: 'frame', to: e.getAttribute('src') })
    else if (base.handlers.length && !e.matches('html,body,label')) items.push({ ...base, kind: 'handler', key: marks.length ? marks.map(([k, v]) => k === 'id' ? '#' + v : v).join(', ') : `${e.tagName.toLowerCase()} "${words(e)}"` })
    if (e.matches('h1,h2,h3,h4,h5,h6')) remarks.push({ kind: 'heading', key: words(e) })
    if (e.matches('img[alt]:not([alt=""])')) remarks.push({ kind: 'image description', key: e.alt })
  }
  const closed = every.filter((e) => shown(e) && !e.hasAttribute('data-detach-opened') && (e.matches('[aria-expanded=false],[aria-haspopup]:not([aria-haspopup=false]):not([aria-expanded=true]),details:not([open])>summary,[popovertarget],[commandfor]') || (e.matches('button,[role=button]') && /\b(menu|burger|hamburger|navigation)\b/i.test([tied(e), words(e), e.id, e.getAttribute('class')].join(' ')) && e.getAttribute('aria-expanded') !== 'true')))
    .map((e) => ({ css: e.tagName.toLowerCase() + (e.id ? '#' + CSS.escape(e.id) : e.classList[0] ? '.' + CSS.escape(e.classList[0]) : ''), label: tied(e) || words(e) }))
  return { items, remarks, closed }
}

// ---- One page on both screens, as the record keeps it.
async function readPage(browser, url, homes) {
  const items = new Map(), remarks = new Set(), closed = {}, blocked = new Set(), opened = new Set()
  let landed
  for (const [screen, device] of Object.entries(SCREENS)) {
    const ctx = await browser.newContext({ ...device, reducedMotion: 'reduce', serviceWorkers: 'block' })
    let here = false
    await ctx.route('**/*', (r) => {
      const q = r.request(), leaving = here && q.isNavigationRequest() && !q.frame().parentFrame()
      if ((o['allow-writes'] || /^(GET|HEAD|OPTIONS)$/.test(q.method())) && !leaving) return r.fallback()
      if (!leaving) blocked.add(`${q.method()} ${address(q.url(), url, homes)}`)
      return leaving ? r.fulfill({ status: 204 }) : r.abort()
    })
    const page = await ctx.newPage()
    ctx.on('page', (p) => p.close().catch(() => {}))
    await page.addInitScript(listen)
    const answer = await page.goto(url, { waitUntil: 'load', timeout: 20000 })
    if (answer && answer.status() >= 400) throw new Error(`the page answers ${answer.status()}.`)
    if (o['wait-for']) await page.waitForSelector(o['wait-for'], { timeout: 10000, state: 'attached' })
    await page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => {})
    await page.waitForTimeout(+o.pause)
    await page.evaluate(async () => { // what loads only when one gets there
      for (let y = 0, n = 0; y < document.documentElement.scrollHeight && n < 60; y += innerHeight, n++) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)) }
      scrollTo({ top: 0, behavior: 'instant' })
    })
    here = true
    landed = page.url()
    const all = [...homes, new URL(landed).origin], most = new Map()
    const take = async () => {
      const seen = await page.evaluate(collect), now = new Map()
      for (const i of seen.items) {
        const marks = i.marks.filter(([k, v]) => k !== 'id' || !INVENTED.test(v)).map(([k, v]) => `${k} ${clean(v)}`)
        if (i.kind === 'id' && INVENTED.test(i.key)) continue
        const key = i.kind === 'form' ? `${i.method} ${i.action ? address(i.action, landed, all) : 'this page'}` : 'to' in i ? address(i.to, landed, all) : i.kind === 'id' || i.kind === 'hook' || i.named ? clean(i.key) : short(INVENTED.test(i.key) ? i.label || 'without a name' : i.key)
        const id = `${i.kind} ${key}`, x = now.get(id) ?? now.set(id, { kind: i.kind, key, labels: [], types: [], handlers: [], above: i.above, marks: [], required: false, choices: 0, count: 0, shown: 0 }).get(id)
        x.count++; x.shown += i.shown ? 1 : 0; x.required ||= !!i.required; x.choices += i.choices ?? 0
        for (const [list, v] of [['labels', i.label && short(i.label)], ['types', i.type], ...i.handlers.map((h) => ['handlers', h]), ...marks.map((m) => ['marks', m])]) if (v && !x[list].includes(v)) x[list].push(v)
      }
      for (const [id, x] of now) { const m = most.get(id); if (m) { m.count = Math.max(m.count, x.count); m.shown = Math.max(m.shown, x.shown) } else most.set(id, x) }
      for (const r of seen.remarks) if (r.key.trim()) remarks.add(`${r.kind} "${short(r.key)}"`)
      return seen.closed
    }
    let still = await take()
    for (const css of o.open) {
      const target = page.locator(`${css} >> visible=true`).first()
      if (!await target.count()) continue
      await target.evaluate((e) => e.setAttribute('data-detach-opened', ''))
      await target.click({ timeout: 5000 }); opened.add(css)
      await page.waitForTimeout(500); still = await take()
    }
    closed[screen] = still.map((c) => ({ css: clean(c.css), label: short(c.label) }))
    for (const [id, x] of most) {
      const { count, shown, ...rest } = x, m = items.get(id) ?? items.set(id, { ...rest, count: {}, shown: {} }).get(id)
      for (const k of ['labels', 'types', 'handlers', 'marks']) m[k] = [...new Set([...m[k], ...x[k]])]
      m.count[screen] = count; m.shown[screen] = shown; m.required ||= x.required; m.choices = Math.max(m.choices, x.choices)
    }
    await ctx.close()
  }
  for (const css of o.open) if (!opened.has(css)) throw new Error(`nothing to open for "${css}" on any screen.`)
  const bare = (u) => address(u, 'http://nowhere.invalid', [new URL(landed).origin])
  return { origin: new URL(landed).origin, landed: bare(landed), redirected: bare(landed) !== bare(url), items: [...items.values()], remarks: [...remarks], closed, blocked: [...blocked] }
}

// ---- Before and after.
const sum = (c) => Math.max(0, ...Object.values(c))
function compare(b, a) {
  const found = [], after = new Map(a.items.map((i) => [`${i.kind} ${i.key}`, i])), before = new Set(b.items.map((i) => `${i.kind} ${i.key}`)), paired = new Set(), quiet = new Set()
  const say = (level, id, detail = '') => found.push({ level, id, detail })
  const gone = b.items.filter((i) => !after.has(`${i.kind} ${i.key}`)), added = a.items.filter((i) => !before.has(`${i.kind} ${i.key}`))
  const quote = (l) => l.map((t) => `"${t}"`).join(', ')
  const hint = a.closed.desktop.length || a.closed.phone.length ? 'not in a menu that is still closed? See --open below' : ''
  const match = (i) => { // the same thing under another name, if one candidate only
    const pool = added.filter((x) => x.kind === i.kind && !paired.has(x)), one = (l) => l.length === 1 ? l[0] : null
    return one(pool.filter((x) => x.marks.some((m) => i.marks.includes(m)))) ?? (/link|field/.test(i.kind) ? one(pool.filter((x) => x.labels.some((l) => i.labels.includes(l)))) : null)
      ?? (i.kind === 'form' || (i.kind === 'button' && i.types.includes('submit')) ? (one(gone.filter((x) => x.kind === i.kind && x.types.join() === i.types.join())) && one(pool.filter((x) => x.types.join() === i.types.join()))) : null)
  }
  const rest = [] // what exists on both sides, to compare in detail
  for (const i of gone.filter((x) => !/^(id|hook)$/.test(x.kind))) {
    const x = match(i), id = `${i.kind} ${i.key}`
    for (const m of i.marks) if (!after.has(m)) quiet.add(m)
    if (!x) { say('gone', `gone ${id}`, [quote(i.labels), i.types.join(', '), i.kind === 'handler' ? `nothing seems to answer to ${i.handlers.join(', ')} any more` : i.marks.length && `with ${i.marks.join(', ')}`, hint].filter(Boolean).join('; ')); continue }
    paired.add(x); rest.push([i, x])
    if (i.kind === 'button') say('note', `renamed ${id}`, `now "${x.key}"`)
    else say('changed', `changed ${id}`, `now ${x.key}`)
  }
  for (const i of gone.filter((x) => /^(id|hook)$/.test(x.kind))) if (!quiet.has(`${i.kind} ${i.key}`)) say('gone', `gone ${i.kind} ${i.key}`, i.kind === 'id' ? 'a link, a script or a style may look for it' : 'a test or a measuring tool may look for it')
  for (const i of b.items) { const x = after.get(`${i.kind} ${i.key}`); if (x) rest.push([i, x]) }
  const away = { desktop: [], phone: [] }
  for (const [i, x] of rest) {
    const id = `${i.kind} ${i.key}`, was = sum(i.count), now = sum(x.count)
    if (now < was) say(/^(field|form)$/.test(i.kind) ? 'changed' : 'note', `fewer ${id}`, `${was} before, ${now} now`)
    if (i.types.join() !== x.types.join() && i.kind !== 'handler') say('changed', `type of ${id}`, `${i.types.join(', ')} before, ${x.types.join(', ')} now`)
    if (i.required !== x.required) say('changed', `required ${id}`, i.required ? 'no longer required' : 'required now')
    if (x.choices < i.choices) say('changed', `choices of ${id}`, `${i.choices} before, ${x.choices} now`)
    if (i.labels.length && !x.labels.length) say('gone', `gone label of ${id}`, `it was ${quote(i.labels)}`)
    else if (i.labels.some((l) => !x.labels.includes(l)) && x.labels.some((l) => !i.labels.includes(l))) say('note', `renamed ${id}`, `${quote(i.labels.filter((l) => !x.labels.includes(l)))} before, ${quote(x.labels.filter((l) => !i.labels.includes(l)))} now`)
    for (const h of i.handlers) if (!x.handlers.includes(h)) {
      if (x.above.includes(h)) say('unsure', `handler ${h} of ${id}`, 'no longer on it, but a parent listens: try it')
      else say('gone', `gone handler ${h} of ${id}`, 'nothing seems to answer any more')
    }
    if (/^(link|button|field|handler)$/.test(i.kind)) for (const s of Object.keys(SCREENS)) if (i.shown[s] && !x.shown[s]) away[s].push(id)
  }
  for (const [s, list] of Object.entries(away)) {
    if (!list.length) continue
    if (a.closed[s].length) say('unsure', `hidden on ${s}`, `${list.join('; ')}. Is it in a closed menu? See --open below`)
    else for (const id of list) say('gone', `hidden on ${s} ${id}`, 'still in the page, but nobody sees it and no closed menu was found')
  }
  // What the server waits for, then what people use, then what tests look for.
  const weight = ({ id }) => /^gone (id|hook) /.test(id) ? 2 : /(^| )(form|field) /.test(id) && !/label|handler|hidden on/.test(id) ? 0 : 1
  found.sort((x, y) => weight(x) - weight(y))
  for (const r of b.remarks) if (!a.remarks.includes(r)) say('note', `no longer there: ${r}`)
  return { found, added: added.filter((x) => !paired.has(x) && !/^(id|hook)$/.test(x.kind)).map((x) => `${x.kind} ${x.key}`), masked: b.items.filter((i) => i.key.includes('•')).length }
}

// ---- Run
const chromium = findChromium(o.playwright)
let browser, server
const read = []
try {
  browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }))
  for (const [n, p] of given.entries()) {
    const web = /^https?:/.test(p)
    if (!web) server = await serve(p)
    const url = web ? p : server.url, homes = [new URL(url).origin, record?.pages[n].origin].filter(Boolean)
    const page = await readPage(browser, url, homes).catch((e) => { throw new Error(`${web ? address(p, 'http://nowhere.invalid', []) : p}: ${e.message.split('\n')[0]}`) })
    server?.close(); server = undefined
    read.push({ address: web ? address(p, 'http://nowhere.invalid', []) : relative(dirname(resolve(o.save ?? o.against)), resolve(p)), ...page })
  }
} catch (e) {
  process.exitCode = 2
  console.error(`Could not check: ${clean(e.message)}`)
} finally { await browser?.close(); server?.close() }

const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const menus = (p) => { for (const [s, l] of Object.entries(p.closed)) if (l.length) console.log(`  · closed on ${s}, not looked into: ${[...new Map(l.map((c) => [c.css, c])).values()].slice(0, 6).map((c) => `${c.css}${c.label ? ` "${c.label}"` : ''}`).join(', ')}. Open what matters with --open "<css>"`) }
if (process.exitCode !== 2 && o.save) {
  writeFileSync(o.save, JSON.stringify({ version: 1, made: new Date().toISOString().slice(0, 10), pages: read, accepted: {} }, null, 1), { flag: 'wx' })
  if (o.json) console.log(JSON.stringify({ record: resolve(o.save), pages: read }, null, 2))
  else for (const p of read) {
    const n = (k) => p.items.filter((i) => i.kind === k).length
    console.log(`\n${p.address}: ${many(n('link'), 'link')}, ${many(n('form'), 'form')}, ${many(n('field'), 'field')}, ${many(n('button'), 'button')}, ${many(n('id'), 'id')}, ${many(n('hook'), 'test hook')}, ${many(n('handler'), 'other element')} with a handler`)
    if (!p.items.length) console.log('  ✗ Nothing recorded. Is the page empty, or late? See --wait-for and --pause.')
    if (p.blocked.length) console.log(`  · requests blocked, the page may be incomplete: ${p.blocked.join(', ')}`)
    menus(p)
  }
  if (!o.json) console.log(`\nRecord: ${resolve(o.save)}\nKeep it outside the project, and read it before sharing it: names shown on the page may be in it.`)
  process.exitCode = read.every((p) => p.items.length) ? 0 : 1
} else if (process.exitCode !== 2) {
  const results = read.map((a, n) => ({ address: a.address, landed: a.landed, moved: a.redirected && a.landed !== record.pages[n].landed, ...compare(record.pages[n], a), closed: a.closed, blocked: a.blocked }))
  const ids = new Set(results.flatMap((r) => r.found.filter((f) => f.level !== 'note').map((f) => f.id)))
  const strange = reasons.find(([id]) => !ids.has(id))
  if (strange) { console.error(`Nothing to accept under "${strange[0]}". Copy the line as it is printed, without what is in brackets.`); process.exit(2) }
  const accepted = { ...record.accepted, ...Object.fromEntries(reasons) }
  if (reasons.length) writeFileSync(o.against, JSON.stringify({ ...record, accepted }, null, 1))
  for (const r of results) for (const f of r.found) if (f.level !== 'note' && Object.hasOwn(accepted, f.id)) f.accepted = accepted[f.id]
  const open = results.flatMap((r) => r.found).filter((f) => f.level !== 'note' && !f.accepted)
  if (o.json) console.log(JSON.stringify({ results }, null, 2))
  else {
    for (const r of results) {
      console.log(`\n${r.address}`)
      if (r.moved) console.log(`  · this address now leads to ${r.landed}: is it the right page?`)
      const line = (sign, f) => console.log(`  ${sign} ${f.id}${f.detail ? ` (${f.detail})` : ''}`)
      for (const f of r.found.filter((x) => !x.accepted && /gone|changed/.test(x.level))) line('✗', f)
      for (const f of r.found.filter((x) => !x.accepted && x.level === 'unsure')) line('· to settle:', f)
      for (const f of r.found.filter((x) => x.level === 'note')) line('·', f)
      for (const f of r.found.filter((x) => x.accepted)) console.log(`  · accepted: ${f.id}, because ${f.accepted}`)
      if (r.added.length) console.log(`  Added, for information: ${r.added.slice(0, 12).join('; ')}${r.added.length > 12 ? `; and ${r.added.length - 12} more, see --json` : ''}`)
      if (r.masked) console.log(`  · ${many(r.masked, 'recorded line')} with a hidden part (•): compare those by eye`)
      if (r.blocked.length) console.log(`  · requests blocked, the page may be incomplete: ${r.blocked.join(', ')}`)
      if (r.found.some((f) => !f.accepted && /--open/.test(f.detail))) menus(r)
    }
    console.log(open.length ? `\n${many(open.length, 'line')} to look at. Put it back, or accept it with the reason the user gave.` : '\nNothing lost among what can be seen from the page. Try the main action all the same.')
  }
  process.exitCode = open.length ? 1 : 0
}
