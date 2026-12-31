// Turns CSS, SCSS and the styles of pages or components into declarations { file, at, prop, value, sel, ctx }.
export const blank = (s) => s.replace(/[^\n]/g, ' ')

/** The text between the bracket at `open` and its partner. */
export function inner(s, open) {
  let depth = 0
  for (let i = open; i < s.length; i++) { if (s[i] === '(') depth++; else if (s[i] === ')' && --depth === 0) return s.slice(open + 1, i) }
  return s.slice(open + 1)
}

/** Cuts at a separator, outside brackets. */
export function split(s, sep) {
  const out = []
  let depth = 0, from = 0
  for (let i = 0; i < s.length; i++) {
    if ('([{'.includes(s[i])) depth++
    else if (')]}'.includes(s[i])) depth--
    else if (s[i] === sep && depth === 0) { out.push(s.slice(from, i)); from = i + 1 }
  }
  return [...out, s.slice(from)]
}

// ponytail: enough grammar for declarations and their context. Use a real parser if Sass maps, @extend or mixin arguments must be followed.
export function parseCss(source, file, base = 0, scss = false, root = '') {
  const STRING = `"(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'`
  let s = source.replace(new RegExp(`(${STRING})|/\\*[\\s\\S]*?(?:\\*/|$)`, 'g'), (m, kept) => kept ? m : blank(m))
  if (scss) s = s.replace(new RegExp(`(${STRING}|url\\([^)]*\\))|//[^\\n]*`, 'g'), (m, kept) => kept ? m : blank(m))
  const string = new RegExp(STRING, 'y'), out = [], stack = [{ sel: root, ctx: [] }]
  let from = 0, depth = 0
  const declare = (end) => {
    const m = /^(\s*)([-\w$]+)\s*:\s*([\s\S]*\S)\s*$/.exec(s.slice(from, end)), top = stack.at(-1)
    if (m && !top.skip) out.push({ file, at: base + from + m[1].length, prop: /^(--|\$)/.test(m[2]) ? m[2] : m[2].toLowerCase(), value: m[3].replace(/\s*!default$/, '').trim(), sel: top.sel, ctx: top.ctx })
    from = end + 1
  }
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '"' || c === "'") { string.lastIndex = i; if (string.test(s)) i = string.lastIndex - 1 }
    else if (c === '#' && s[i + 1] === '{') { const e = s.indexOf('}', i); if (e < 0) break; i = e }
    else if (c === '(') depth++
    else if (c === ')') depth = Math.max(0, depth - 1)
    else if (depth) continue
    else if (c === ';') declare(i)
    else if (c === '}') { declare(i); if (stack.length > 1) stack.pop() }
    else if (c === '{') {
      const head = s.slice(from, i).trim().replace(/\s+/g, ' '), top = stack.at(-1), up = top.sel.includes(',') ? `:is(${top.sel})` : top.sel
      if (/^@(font-face|page|property|function)/.test(head)) stack.push({ sel: head, ctx: top.ctx, skip: true })
      else if (/^@theme/.test(head)) stack.push({ sel: ':root', ctx: [...top.ctx, '@theme'] })
      else if (head.startsWith('@')) stack.push({ sel: top.sel, ctx: [...top.ctx, head] })
      else stack.push({ sel: head.includes('&') ? head.replaceAll('&', up) : up ? `${up} ${head}` : head, ctx: top.ctx })
      from = i + 1
    }
  }
  declare(s.length)
  return out
}

/** style="…" of a page. What a template fills in is blanked. */
export const attribute = (text, file, base) => parseCss(text.replace(/\$\{[^{}]*\}|\{\{[^{}]*\}\}|\{[^{}]*\}/g, blank), file, base, false, '(style)')

/** style={{ … }} of a component. A plain number is in pixels. */
export function styleObjects(text, file) {
  const out = []
  for (const m of text.matchAll(/\bstyle=\{\{/g)) {
    const start = m.index + m[0].length
    let depth = 1, end = start
    for (; end < text.length; end++) { if (text[end] === '{') depth++; else if (text[end] === '}' && --depth === 0) break }
    for (const p of text.slice(start, end).matchAll(/(?:^|[,{\s])(['"]?)(--[\w-]+|[a-zA-Z]+)\1\s*:\s*(?:'([^'\n]*)'|"([^"\n]*)"|(\d+(?:\.\d+)?)(?=\s*(?:[,}\n]|$)))/g)) {
      const prop = p[2].startsWith('--') ? p[2] : p[2].replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
      const unit = p[5] !== undefined && !/^(font-weight|line-height|opacity|z-index|flex|order)/.test(prop) ? 'px' : ''
      out.push({ file, at: start + p.index + p[0].indexOf(p[2]), prop, value: (p[3] ?? p[4] ?? p[5]) + unit, sel: '(style)', ctx: [] })
    }
  }
  return out
}

const quiet = (s) => s.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|\n)[ \t]*\/\/[^\n]*/g, blank)

/** From `at` to the end of a type: a ";" or a line that does not go on. */
function typeAt(code, at) {
  let depth = 0
  for (let i = at; i < code.length; i++) {
    if ('({['.includes(code[i])) depth++
    else if (')}]'.includes(code[i])) { if (--depth < 0) return code.slice(at, i) }
    else if (depth === 0 && code[i] === ';') return code.slice(at, i)
    else if (depth === 0 && code[i] === '\n' && /[^\s=|&:]\s*$/.test(code.slice(at, i)) && !/^\s*[|&]/.test(code.slice(i))) return code.slice(at, i)
  }
  return code.slice(at)
}

/** The options a component declares in its own file: { open, options: [{ name, at, values, comment }] }, or null when they cannot be read with certainty. "open" means that it accepts others. */
// ponytail: types of the same file only. Use the TypeScript compiler if imported types, generics or cva variants must be followed.
export function optionsOf(text, name, from, given = null) {
  const code = quiet(text), head = code.slice(from), alias = (n) => { const m = new RegExp(`(?:^|\\n)[ \\t]*(?:export\\s+)?type\\s+${n}\\s*=`).exec(code); return m && { at: m.index + m[0].length, type: typeAt(code, m.index + m[0].length) } }
  let type = given?.type ?? new RegExp(`^[^=(]*\\b${name}\\s*:\\s*(?:React\\.)?(?:FC|FunctionComponent)<\\s*(\\w+)\\s*>`).exec(head)?.[1] ?? /^[^(]*forwardRef<[^,(]+,\s*(\w+)\s*>/.exec(head)?.[1], at = given?.at ?? 0
  if (!type) {
    let open = head.indexOf('(')
    if (/(forwardRef|memo)\s*$/.test(head.slice(0, open))) open = head.indexOf('(', open + 1)
    if (open < 0) return null
    const body = inner(head, open), parts = split(body, ':')
    if (!body.trim()) return { open: false, options: [] }
    if (parts.length < 2) return null
    at = from + open + 1 + parts[0].length + 1
    type = split(split(parts.slice(1).join(':'), ',')[0], '=')[0]
  }
  let open = false
  if (/^\s*\w+\s*$/.test(type)) {
    const known = alias(type.trim()), face = new RegExp(`\\binterface\\s+${type.trim()}(\\s+extends[^{]+)?\\s*\\{`).exec(code)
    if (known) ({ at, type } = known)
    else if (face) { at = face.index + face[0].length - 1; type = '{' + braces(code, at) + '}'; open = !!face[1] }
    else return null
  }
  if (split(type, '|').length > 1 || !type.includes('{')) return null
  const options = []
  for (let i = 0; i < type.length; i++) {
    if ('<('.includes(type[i])) open = true
    if (type[i] !== '{') { if (!/\s/.test(type[i])) open = true; continue }
    const body = braces(type, i), start = at + i + 1
    let last = 0
    for (const m of body.matchAll(/(?<=^|[;,\n])([ \t]*(?:readonly\s+)?)(?:(['"]?)([\w$-]+)\2\s*\??\s*([:(])|\[)/g)) {
      if ([...body.slice(0, m.index)].reduce((d, c) => d + ('({['.includes(c) ? 1 : ')}]'.includes(c) ? -1 : 0), 0)) continue
      if (!m[3]) { open = true; continue }
      const its = m[4] === ':' ? typeAt(body, m.index + m[0].length).split(',')[0].trim() : '', listed = /^\w+$/.test(its) ? alias(its)?.type ?? its : its
      const parts = listed.split('|').map((x) => x.trim()).filter((x) => x && !/^(undefined|null)$/.test(x)), plain = parts.length && parts.every((x) => /^(['"])[^'"]*\1$/.test(x))
      options.push({ name: m[3], at: start + m.index + m[1].length, values: plain ? parts.map((x) => x.slice(1, -1)) : null, comment: /\/\*\*[\s\S]*?\*\//.test(text.slice(start + last, start + m.index)) })
      last = m.index + m[0].length
    }
    i += body.length + 1
  }
  // { type: 'a' } | { type: 'b' }: one option, both values.
  const once = new Map()
  for (const o of options) { const was = once.get(o.name); if (was) { was.values = was.values && o.values ? [...new Set([...was.values, ...o.values])] : null; was.comment ||= o.comment } else once.set(o.name, o) }
  return { open, options: [...once.values()] }
}

/** Less written as Sass, letter for letter, so that places stay true: @ink becomes $ink, @{x} becomes #{x}. */
export const lessToSass = (t) => t.replace(/@\{/g, '#{').replace(/@(?!(?:media|import|font-face|(?:-\w+-)?keyframes|supports|layer|plugin|page|charset|namespace|container|property|arguments|rest)\b)(?=[\w-])/g, '$')

/** What a template engine fills in, blanked: <?php … ?>, <% … %>, {% … %}, {{ … }}, @{ … }. */
export const withoutTemplate = (t, by = blank) => t.replace(/<\?(?:php|=)?[\s\S]*?(?:\?>|$)|<%[\s\S]*?%>|\{%[\s\S]*?%\}|\{\{[\s\S]*?\}\}|\{!![\s\S]*?!!\}/g, by)

/** The options of a Vue, Svelte or Astro file, or of an Angular or Lit class. Same answer as optionsOf. "open" for Vue, whose components pass other attributes on. */
export function frameworkOptions(text, file) {
  const code = quiet(text), typed = (type, at, open) => { const r = optionsOf(text, '', 0, { type, at }); return r && { ...r, open: open || r.open } }
  const described = (at) => /(\*\/)\s*$/.test(text.slice(0, at))
  if (file.endsWith('.vue')) {
    const m = /\bdefineProps\s*(<|\()/.exec(code)
    if (!m) return /<script[^>]*\bsetup\b/.test(code) || !/<script/.test(code) ? { open: true, options: [] } : null
    const at = m.index + m[0].length
    if (m[1] === '<') { const end = code.indexOf('>(', at); return end < 0 ? null : typed(code.slice(at, end), at, true) }
    const list = /^\s*\[([^\]]*)\]/.exec(code.slice(at)), open = /^\s*\{/.exec(code.slice(at))
    if (list) return { open: true, options: [...list[1].matchAll(/['"]([\w-]+)['"]/g)].map((x) => ({ name: x[1], at: at + list[0].indexOf('[') + 1 + x.index, values: null, comment: false })) }
    if (!open) return null
    const from = at + open[0].length, options = []
    let i = from
    for (const part of split(braces(code, from - 1), ',')) { const o = /^(\s*)(['"]?)([\w-]+)\2\s*:/.exec(part); if (o) options.push({ name: o[3], at: i + o[1].length, values: null, comment: described(i + o[1].length) }); i += part.length + 1 }
    return { open: true, options }
  }
  if (file.endsWith('.astro')) { const m = /\b(?:interface|type)\s+Props\b/.exec(code); return m ? typed('Props', 0, false) : { open: true, options: [] } }
  if (file.endsWith('.svelte')) {
    const runes = /\blet\s*(\{[\s\S]*?\})\s*:\s*([\s\S]*?)=\s*\$props\(\)/.exec(code)
    if (runes) return typed(runes[2].trim(), runes.index + runes[0].indexOf(runes[2]), /\.\.\./.test(runes[1]))
    if (/\$props\(\)/.test(code)) return null
    return { open: /\$\$(rest)?[pP]rops/.test(code), options: [...code.matchAll(/(?<=^|\n)([ \t]*)export\s+let\s+(\w+)\s*(?::([^=\n;]+))?/g)].map((x) => ({ name: x[2], at: x.index + x[1].length, values: listed(x[3]), comment: described(x.index + x[1].length) })) }
  }
  return { open: true, options: [...code.matchAll(/(?<=\n)([ \t]*)(?:@(?:Input|property)\([^)]*\)\s*(?:(?:public|readonly|override|declare|accessor)\s+)*(\w+)\s*[!?]?\s*(?::([^=\n;]+))?|(?:(?:public|readonly)\s+)*(\w+)\s*=\s*(?:input|model)(?:\.required)?\s*(?:<([^>]+)>)?\()/g)].map((x) => ({ name: x[2] ?? x[4], at: x.index + x[1].length, values: listed(x[3] ?? x[5]), comment: described(x.index + x[1].length) })) }
}
const listed = (type) => { const p = (type ?? '').split('|').map((x) => x.trim()).filter((x) => x && !/^(undefined|null)$/.test(x)); return p.length && p.every((x) => /^(['"])[^'"]*\1$/.test(x)) ? p.map((x) => x.slice(1, -1)) : null }

/** Every <Name …> of a text, with the options written on it. Only text or {'text'} gives a value. */
export function tagsOf(text, names = /<([A-Z]\w*)(?=[\s/>])/g) {
  const code = quiet(text), out = []
  for (const m of code.matchAll(names)) {
    const tag = { name: m[1], at: m.index, options: [] }
    let i = m.index + m[0].length, closed = false
    while (i < code.length) {
      const word = /^\s*([@#[(*]?[\w$:.-]+[\])]*)/.exec(code.slice(i, i + 200))
      if (word) {
        const o = { name: word[1], at: i + word[0].length - word[1].length, value: null, raw: null }
        i += word[0].length
        const eq = /^\s*=\s*/.exec(code.slice(i, i + 40))
        if (eq) {
          i += eq[0].length
          if (code[i] === '"' || code[i] === "'") { const e = code.indexOf(code[i], i + 1); if (e < 0) break; o.value = o.raw = code.slice(i + 1, e); i = e + 1 }
          else if (code[i] === '{') { const body = o.raw = braces(code, i); o.value = /^\s*(['"])([^'"]*)\1\s*$/.exec(body)?.[2] ?? null; i += body.length + 2 }
          else break
        }
        tag.options.push(o)
      } else if (/^\s*\{/.test(code.slice(i, i + 200))) { i = code.indexOf('{', i); i += braces(code, i).length + 2; tag.spread = true }
      else { closed = /^\s*\/?>/.test(code.slice(i, i + 200)); break }
    }
    tag.end = i; tag.closed = /^\s*\/>/.test(code.slice(i, i + 200))
    if (/^\s*v-bind$/m.test(tag.options.map((o) => o.name).join('\n'))) tag.spread = true
    if (closed) out.push(tag)
  }
  return out
}
export function braces(s, open) {
  let depth = 0
  for (let i = open; i < s.length; i++) { if (s[i] === '{') depth++; else if (s[i] === '}' && --depth === 0) return s.slice(open + 1, i) }
  return s.slice(open + 1)
}
