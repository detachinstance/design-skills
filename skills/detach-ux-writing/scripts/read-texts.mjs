// Finds the words people see in HTML, JSX, TSX, Vue, Svelte, JS, TS and JSON translation files.
// ponytail: a tolerant scanner, not a compiler. Text built by joining many small strings is only partly seen.

/** Text whose every character remembers where it came from. */
export class Text {
  s = ''; at = []
  put(str, from, step = 1) { for (let i = 0; i < str.length; i++) { this.s += str[i]; this.at.push(from + (step ? i : 0)) } return this }
  add(t) { this.s += t.s; for (const n of t.at) this.at.push(n); return this }
  /** One space for a run of ordinary spaces and line breaks. Special spaces stay. */
  tidy() {
    const r = new Text()
    for (let i = 0; i < this.s.length; i++) {
      const c = /[ \t\r\n]/.test(this.s[i]) ? ' ' : this.s[i]
      if (c === '\0' || (c === ' ' && (!r.s || r.s.endsWith(' ')))) continue
      r.s += c; r.at.push(this.at[i])
    }
    while (r.s.endsWith(' ')) { r.s = r.s.slice(0, -1); r.at.pop() }
    return r
  }
}

const ENTITIES = { nbsp: '\u00a0', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: '’', lsquo: '‘', laquo: '«', raquo: '»', hellip: '…', eacute: 'é', egrave: 'è', agrave: 'à', ecirc: 'ê', ccedil: 'ç', euro: '€', times: '×', rarr: '→', larr: '←', ndash: '–', mdash: '—' }
const INLINE = new Set('a abbr b bdi br cite code em i kbd mark q s small span strong sub sup time u wbr Trans'.split(' '))
const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '))
const CLOSES_P = new Set('address article aside blockquote details div dl fieldset footer form h1 h2 h3 h4 h5 h6 header hr main nav ol p pre section table ul'.split(' '))
const TEXT_ATTRIBUTES = new Set(['aria-label', 'title', 'placeholder', 'alt', 'label', 'aria-description', 'helpertext', 'errormessage', 'description', 'message', 'submitlabel', 'canceltext', 'oktext'])
const BUTTON_KEY = /(?:^|[^a-z])(?:cta|btn|button|submit|confirm|cancel|ok|bouton|valider|annuler)(?:[A-Z_-]\w*)?$|(?:Btn|Button|Submit|Confirm|Cancel|Cta)$/

export function kindOfKey(path) {
  const k = path.split(/[.[\]]/).filter(Boolean).at(-1) ?? ''
  if (/(?:^|[_-])(?:errors?|err|fail(?:ed|ure)?|invalid|erreur|echec)(?:[_-]|$)|(?:Error|Failed|Failure|Invalid)$/.test(k) || /(?:^|\.)errors?\./i.test(path)) return 'error'
  if (BUTTON_KEY.test(k) || /(?:^|\.)(?:buttons?|actions?|cta)\./i.test(path)) return 'button'
  if (/link$/i.test(k)) return 'link'
  return /title|heading|titre/i.test(k) ? 'heading' : 'text'
}

export function readCode(src, type) {
  const items = [], ids = new Set(), fields = [], jsx = type === 'jsx'
  let rootLang = null
  const root = (more = {}) => ({ name: '', kind: 'text', text: new Text(), parent: null, lang: null, error: false, label: false, ...more })

  function emit(kind, text, more = {}) {
    const t = text.tidy()
    if (/\p{L}/u.test(t.s)) items.push({ kind, s: t.s, at: t.at, ...more })
  }

  // ---- JavaScript: returns the position after the closing brace, or the end.
  function js(i, closing, ctx, S = src) {
    let depth = 0, prev = '', word = ''
    const expression = () => !prev || '(,=:[!&|?{};>+'.includes(prev) || (prev === 'a' && /^(?:return|typeof|case|default|await|else|in|of|do)$/.test(word))
    while (i < S.length) {
      const c = S[i]
      if (/\s/.test(c)) { i++; continue }
      if (S.startsWith('//', i)) { const e = S.indexOf('\n', i); i = e < 0 ? S.length : e; continue }
      if (S.startsWith('/*', i)) { const e = S.indexOf('*/', i + 2); i = e < 0 ? S.length : e + 2; continue }
      if (c === '"' || c === "'" || c === '`') { i = string(i, ctx, S); prev = '"'; continue }
      if (c === '/' && expression()) {
        let j = i + 1, set = false
        while (j < S.length && S[j] !== '\n' && (S[j] !== '/' || set)) { if (S[j] === '\\') j++; else if (S[j] === '[') set = true; else if (S[j] === ']') set = false; j++ }
        if (S[j] === '/') { i = j + 1; prev = '"'; continue }
      }
      if (jsx && c === '<' && /[A-Za-z>]/.test(S[i + 1] ?? '') && expression()) { i = element(i, ctx.frame ?? root(), S); prev = '"'; continue }
      if (c === '{') depth++
      if (c === '}') { if (!depth && closing) return i + 1; depth-- }
      if (/[\w$]/.test(c)) { word = /^[\w$]+/.exec(S.slice(i, i + 200))[0]; prev = 'a'; i += word.length; continue }
      prev = c; i++
    }
    return i
  }

  function string(start, ctx, S) {
    const q = S[start], t = new Text(), before = S.slice(Math.max(0, start - 80), start)
    let i = start + 1, masked = ' ', plain = true
    const hold = (c, size) => { masked += c + '\0'.repeat(Math.max(0, size - c.length)) }
    for (; i < S.length && S[i] !== q; i++) {
      if (q !== '`' && S[i] === '\n') break
      if (S[i] === '\\') {
        const m = /^\\(?:u\{([\da-f]+)\}|u([\da-f]{4})|x([\da-f]{2})|([\s\S]))/i.exec(S.slice(i, i + 12))
        if (m) {
          const h = m[1] ?? m[2] ?? m[3], c = h ? String.fromCodePoint(Math.min(parseInt(h, 16), 0x10ffff)) : { n: ' ', t: ' ', r: ' ', '\n': '' }[m[4]] ?? m[4]
          t.put(c, i, 0); hold(c, m[0].length); i += m[0].length - 1; continue
        }
      }
      if (q === '`' && S.startsWith('${', i)) {
        const end = js(i + 2, true, { kind: 'script' }, S)
        t.put('{}', i, 0); hold('{}', end - i); i = end - 1; plain = false; continue
      }
      t.put(S[i], i); masked += S[i]
    }
    const end = i + 1, after = S.slice(end, end + 12)
    if (/<[a-z][\w-]*[\s>/]/i.test(t.s)) { const r = root({ sub: true }); children(0, r, masked, start); flush(r); return end }
    const s = t.s.trim(), spaced = /\S\s+\S*\p{L}/u.test(s), capital = /^[^\p{L}]*\p{Lu}/u.test(s)
    if (/(?:[!=]==?|\bcase|\bin)\s*$/.test(before) || /^\s*[!=]==?/.test(after)) return end
    if (/(?:\bError|console\.\w+|querySelector\w*|\brequire|\bimport|\bfrom|class(?:Name)?)\s*[=(:]?\s*$/.test(before)) return end
    if (!/\p{L}/u.test(s) || /^(?:https?:|\/|\.\/|#)/.test(s) || (plain && /[{}<>=;]/.test(s)) || (!spaced && /[._:/\\]\w|_|^[a-z-]+[A-Z]/.test(s))) return end
    const key = /([\w-]+)['"]?\s*[:=]\s*$/.exec(before)?.[1] ?? ''
    if (ctx.kind && !/^(?:script|none)$/.test(ctx.kind)) { if (spaced || capital || (ctx.kind === 'button' && s.length < 4)) emit(ctx.kind, t, ctx.more) }
    else if ((BUTTON_KEY.test(key) || /^(?:label|text|title|message|placeholder|textContent|ariaLabel|innerText|error|description)$/.test(key)) && (spaced || capital)) emit(BUTTON_KEY.test(key) ? 'button' : key === 'error' ? 'error' : 'text', t)
    else if (capital && spaced) emit('text', t)
    return end
  }

  // ---- Tags
  function tag(i, S, base) {
    const name = /^<([A-Za-z][\w.:-]*)?/.exec(S.slice(i, i + 80))[1] ?? '', attrs = {}
    let spread = false
    i += 1 + name.length
    while (i < S.length) {
      if (/\s/.test(S[i])) { i++; continue }
      if (S[i] === '>') return { name, attrs, spread, end: i + 1 }
      if (S.startsWith('/>', i)) return { name, attrs, spread, end: i + 2, self: jsx || type !== 'html' || VOID.has(name.toLowerCase()) }
      if (S[i] === '{') { spread = true; i = js(i + 1, true, { kind: 'none' }, S); continue }
      const m = /^[^\s=>/{]+/.exec(S.slice(i, i + 200))
      if (!m) { i++; continue }
      i += m[0].length
      const raw = m[0], key = raw.replace(/^(?::|v-bind:)/, '').toLowerCase(), eq = /^\s*=\s*/.exec(S.slice(i, i + 50))
      if (!eq) { attrs[key] = { text: new Text() }; continue }
      i += eq[0].length
      if (S[i] === '{' && type !== 'html') { const from = i + 1, a = items.length, b = fields.length; i = js(from, true, { kind: 'none' }, S); items.length = a; fields.length = b; /* only looking for the end */ attrs[key] = { expr: [from, i - 1] }; continue }
      const quote = /["']/.test(S[i]) ? S[i] : '', from = i + (quote ? 1 : 0)
      const found = quote ? S.indexOf(quote, from) : i + /^[^\s>]*/.exec(S.slice(i, i + 2000))[0].length, stop = found < 0 ? S.length : found
      attrs[key] = /^(?::|@|#|v-)/.test(raw) ? { expr: [from, stop] } : { text: decode(S, from, stop, base) }
      i = stop + (quote ? 1 : 0)
    }
    return { name, attrs, spread, end: S.length }
  }

  function decode(S, from, to, base = 0) {
    const t = new Text()
    for (let i = from; i < to; i++) {
      const m = S[i] === '&' && /^&(?:#(\d+)|#x([\da-f]+)|(\w+));/i.exec(S.slice(i, i + 12))
      const code = m && (m[1] ? +m[1] : m[2] ? parseInt(m[2], 16) : 0), c = m && (code ? String.fromCodePoint(Math.min(code, 0x10ffff)) : ENTITIES[m[3]])
      if (c) { t.put(c, base + i, 0); i += m[0].length - 1 } else t.put(S[i], base + i)
    }
    return t
  }

  function element(i, parent, S = src, base = 0) {
    const el = tag(i, S, base), { name, attrs } = el, low = name.toLowerCase(), component = /^[A-Z]/.test(name)
    const value = (k) => attrs[k]?.text?.s.trim() ?? '', cls = value('class') || value('classname'), role = value('role')
    const forId = value('for') || value('htmlfor'); if (forId) ids.add(forId)
    let kind = low === 'button' || role === 'button' || (component && /(?:Button|Btn|CTA)$/.test(name)) || (low === 'a' && /(?:^|[\s_-])(?:btn|button|bouton|cta)(?:[\s_-]|$)/i.test(cls)) ? 'button'
      : low === 'a' || (component && /Link$/.test(name)) ? 'link'
        : /^(?:h[1-6]|title|summary)$/.test(low) || role === 'heading' ? 'heading' : low === 'label' || low === 'legend' ? 'label' : 'text'
    const own = kind === 'button' || kind === 'link'
    if (INLINE.has(name) && kind === 'text') kind = parent.kind
    const frame = {
      name, kind, own, attrs, text: new Text(), parent, sub: parent.sub, within: parent.own || parent.within, lang: value('lang').slice(0, 2).toLowerCase() || parent.lang, label: parent.label || low === 'label',
      error: parent.error || role === 'alert' || /(?:^|[\s_-])(?:error|erreur|invalid)(?:[\s_-]|$)/i.test(cls) || (component && /Error/.test(name)),
    }
    if (low === 'html') rootLang = frame.lang
    const more = { lang: frame.lang, error: frame.error }

    // Attributes that people read or hear.
    for (const [k, a] of Object.entries(attrs)) {
      const seen = TEXT_ATTRIBUTES.has(k) || (low === 'input' && k === 'value' && /^(?:submit|button|reset)$/.test(value('type')))
      if (!seen) { if (a.expr) js(a.expr[0], false, { kind: 'none', frame }, S.slice(0, a.expr[1])); continue }
      const as = k === 'value' || (own && component && /^(?:label|title)$/.test(k)) ? 'button' : k === 'aria-label' && own ? 'name' : k === 'errormessage' ? 'error' : 'attribute'
      if (a.text) emit(as, a.text, more)
      else js(a.expr[0], false, { kind: as, more, frame }, S.slice(0, a.expr[1]))
    }
    if (((low === 'input' && !/^(?:hidden|submit|button|reset|image|checkbox|radio)$/.test(value('type'))) || low === 'textarea') && attrs.placeholder) {
      const named = ['aria-label', 'aria-labelledby', 'title'].some((k) => attrs[k]) || el.spread || frame.label || attrs.id?.expr
      if (!named) fields.push({ id: value('id'), at: base + i })
    }
    if (low === 'img' && attrs.alt?.text) parent.text.add(attrs.alt.text)
    if (low === 'img' && attrs.alt?.expr) parent.text.put('{}', base + i, 0)
    if (low === 'br') parent.text.put(' ', base + i)
    let end = el.end
    if (/^(?:script|style|svg|pre|code)$/.test(low)) {
      const m = new RegExp(`</${low}\\s*>`, 'i').exec(S.slice(end)), stop = el.self ? end : m ? end + m.index : S.length
      if (low === 'script' && !/json|template/.test(value('type'))) js(end, false, { kind: 'script' }, S.slice(0, stop))
      if (low === 'code') parent.text.put('{}', base + i, 0)
      const title = low === 'svg' && /<title>([^<]+)/.exec(S.slice(end, stop))
      if (title || (low === 'svg' && attrs['aria-label'])) parent.text.put('{}', base + i, 0)
      return el.self ? end : m ? stop + m[0].length : S.length
    }
    if (!el.self && !VOID.has(low)) end = children(end, frame, S, base)
    close(frame, base + i, el, low, component)
    return end
  }

  function close(f, at, el, low, component) {
    const more = { lang: f.lang, error: f.error }, has = (k) => el.attrs[k]
    if (f.own) {
      const name = f.text.tidy().s, spoken = has('aria-label')?.text?.s.trim() ?? ''
      emit(f.kind, f.text, { ...more, spoken, described: !!has('aria-label') || !!has('aria-labelledby') })
      const unknown = f.opaque || el.spread || ['aria-label', 'aria-labelledby', 'title', 'v-html', 'v-text', 'dangerouslysetinnerhtml', 'aria-hidden'].some(has)
      if (!name && !unknown && !component && (low === 'button' || has('href'))) items.push({ kind: f.kind, s: '', at: [at], nameless: true, ...more })
      if (f.kind === 'link') f.parent?.text.add(f.text)
    } else if (INLINE.has(f.name)) f.parent.text.add(f.text)
    else if (f.within) f.parent.text.put(' ', at).add(f.text).put(' ', at)
    else flush(f)
    // An unknown component inside a button may bring its own words. An icon rarely does.
    if (component && !/Icon/.test(f.name)) for (let p = f.parent; p; p = p.parent) if (p.own) p.opaque = true
  }

  function flush(f) { emit(f.error && f.kind === 'text' ? 'error' : f.kind, f.text, { lang: f.lang, error: f.error }); f.text = new Text() }

  function children(i, f, S = src, base = 0) {
    const literal = type === 'html' || f.sub, open = (n) => { for (let p = f; p; p = p.parent) if (p.name.toLowerCase() === n) return true; return false }
    const inner = { kind: f.error && f.kind === 'text' ? 'error' : f.kind, more: { lang: f.lang, error: f.error }, frame: f }
    while (i < S.length) {
      const c = S[i]
      if (c === '<') {
        if (S.startsWith('<!--', i)) { const e = S.indexOf('-->', i + 4); i = e < 0 ? S.length : e + 3; continue }
        if (S[i + 1] === '!' || S[i + 1] === '?') { const e = S.indexOf('>', i); i = e < 0 ? S.length : e + 1; continue }
        const closing = /^<\/([\w.:-]*)\s*>/.exec(S.slice(i, i + 100))
        if (closing) {
          const n = closing[1].toLowerCase()
          if (n === f.name.toLowerCase()) return i + closing[0].length
          if (open(n)) return i
          i += closing[0].length; continue
        }
        const next = /^<([A-Za-z][\w.:-]*|(?=>))/.exec(S.slice(i, i + 80))
        if (next) {
          const n = next[1].toLowerCase()
          if (!jsx && f.name === 'p' && CLOSES_P.has(n)) return i
          if (!jsx && ((f.name === n && /^(?:li|option|tr|td|th)$/.test(n)) || (/^d[td]$/.test(f.name) && /^d[td]$/.test(n)))) return i
          if (!INLINE.has(next[1]) && !VOID.has(n) && !f.own && !f.within && !INLINE.has(f.name)) flush(f)
          i = element(i, f, S, base); continue
        }
      }
      if (c === '{') {
        if (S[i + 1] === '}') { f.text.put('{}', base + i, 0); i += 2; continue }
        const mark = S[i + 1] === '%' ? '%}' : S[i + 1] === '{' && !jsx ? '}}' : ''
        if (mark) {
          const e = S.indexOf(mark, i)
          if (e >= 0) { if (mark === '}}') { js(i + 2, false, inner, S.slice(0, e)); f.text.put('{}', base + i, 0) } i = e + 2; continue }
        } else if (!literal) {
          const end = js(i + 1, true, inner, S), only = /^\{\s*(["'])([^"'\\\n]*)\1\s*\}$/.exec(S.slice(i, end))
          if (only) f.text.put(only[2], base + i, 0)
          else if (!/^\{\s*(?:\/\*|[#:/@])/.test(S.slice(i, i + 20))) f.text.put('{}', base + i, 0)
          i = end; continue
        }
      }
      const from = i++
      while (i < S.length && S[i] !== '<' && S[i] !== '{') i++
      f.text.add(decode(S, from, i, base))
    }
    return i
  }

  if (type === 'js' || jsx) js(0, false, { kind: 'script' })
  else { const r = root(); children(0, r); flush(r) }
  for (const f of fields) if (!ids.has(f.id)) items.push({ kind: 'field', s: '', at: [f.at], unlabelled: true })
  return { items, lang: rootLang }
}

/** Every string of a JSON file, with its path and position. Throws if the file is not valid JSON. */
export function readJson(src) {
  JSON.parse(src)
  const out = []
  let i = 0
  const space = () => { while (/\s/.test(src[i] ?? '')) i++ }
  const str = () => {
    const t = new Text()
    for (i++; src[i] !== '"'; i++) {
      if (src[i] !== '\\') { t.put(src[i], i); continue }
      const m = /^\\(?:u([\da-f]{4})|(.))/i.exec(src.slice(i, i + 6))
      t.put(m[1] ? String.fromCharCode(parseInt(m[1], 16)) : { n: ' ', t: ' ', r: ' ', b: '', f: '' }[m[2]] ?? m[2], i, 0); i += m[0].length - 1
    }
    i++; return t
  }
  const next = () => { space(); if (src[i] === ',') { i++; space() } }
  const value = (path) => {
    space()
    if (src[i] === '"') { const from = i, t = str(); out.push({ path, s: t.s, at: t.at.length ? t.at : [from] }) }
    else if (src[i] === '{') { i++; space(); while (src[i] !== '}') { const k = str().s; space(); i++; value(path ? `${path}.${k}` : k); next() } i++ }
    else if (src[i] === '[') { let n = 0; i++; space(); while (src[i] !== ']') { value(`${path}[${n++}]`); next() } i++ }
    else while (i < src.length && !/[,\]}\s]/.test(src[i])) i++
  }
  value('')
  return out
}

/** What a translation must keep: variables, printf marks and tags. Also the branches of ICU plurals. */
export function slots(s) {
  const vars = new Set(), branches = []
  function message(i) {
    while (i < s.length && s[i] !== '}') {
      if (s.startsWith('{{', i)) { const e = s.indexOf('}}', i); if (e < 0) return s.length; vars.add(s.slice(i + 2, e).split(/[,|]/)[0].replace(/^-/, '').trim()); i = e + 2; continue }
      const m = s[i] === '{' && /^\{\s*([\w.$-]*)\s*(?:,\s*(\w+)\s*(,)?)?/.exec(s.slice(i))
      if (!m) { i++; continue }
      if (m[1]) vars.add(m[1])
      i += m[0].length
      if (/^(?:plural|select|selectordinal)$/.test(m[2] ?? '') && m[3]) {
        for (let o; (o = /^\s*(?:offset:\d+\s*)?([=\w-]+)\s*\{/.exec(s.slice(i)));) { const from = i + o[0].length, to = message(from); branches.push({ of: m[2], name: o[1], text: s.slice(from, to), at: from }); i = to + 1 }
      }
      const e = s.indexOf('}', i); i = e < 0 ? s.length : e + 1
    }
    return i
  }
  for (let i = 0; i < s.length; i++) i = message(i)
  for (const m of s.matchAll(/%(?:\d+\$)?[sd@](?!\p{L})/gu)) vars.add(m[0])
  for (const m of s.matchAll(/<\/?([\w-]+)[^>]*>/g)) vars.add(`<${m[1]}>`)
  return { vars, branches }
}
