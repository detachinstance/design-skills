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
