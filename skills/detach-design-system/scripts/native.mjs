// Reads mobile apps as text: Swift, Kotlin, Android resources, Dart, React Native. Gives the same declarations as read.mjs,
// with "native" naming the platform. A name is written "swift:Spacing.m" inside, so that two platforms never share one.
import { basename } from 'node:path'
import { blank, braces, inner, split } from './read.mjs'

export const NATIVE = /\.(swift|kt|dart)$/, RESOURCE = /(^|\/)res\/(values|layout|drawable|color|font)[\w-]*\/[^/]+\.xml$/, ASSET = /\.colorset\/Contents\.json$/
export const MENTION = /\.(java|storyboard|xib)$/
export const plainName = (s) => s.replace(/\b(?:swift|kotlin|dart|android|rn):/g, '').replace(/\btw:--(?:color|spacing|radius|text)-/g, '')
const PLATFORM = { swift: 'swift', kt: 'kotlin', dart: 'dart' }
const TOKENISH = /(theme|colou?r|palette|token|spac|dimen|typograph|radi|padding|inset|design|style-?guide)/i, PRIVATE = /(View|Controller|Cell|Screen|Widget|Button|Card|Banner|Sheet|Dialog|Row|Constants|Metrics|Layout)(\.|$)/, SIZEISH = /spac|gap|pad|margin|inset|radi|corner|size|font|gutter|dimen/i
const TESTS = /(^|\/)(\w*Tests?|test|androidTest)\/|(Tests?|_test|Previews?|\.g|\.freezed)\.\w+$/

/* Colours of each language, turned into #rrggbbaa. */
const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
const css = (r, g, b, a = 1) => '#' + hex2(r) + hex2(g) + hex2(b) + (a < 1 ? hex2(a * 255) : '')
const argb = (h) => h.length === 8 ? '#' + h.slice(2) + (/^ff/i.test(h) ? '' : h.slice(0, 2)) : h.length === 4 ? argb([...h].map((c) => c + c).join('')) : '#' + h
const channel = (t) => { const [n, d] = t.split('/').map((x) => Number(x.trim().replace(/f$/i, ''))); return d ? n / d * 255 : /\./.test(t) || n <= 1 ? n * 255 : n }
const N = String.raw`\s*((?:0x[\da-fA-F]+|\d*\.?\d+f?)(?:\s*\/\s*\d+(?:\.\d+)?f?)?)\s*`
const COLOURS = {
  swift: [
    [new RegExp(String.raw`(?:(?:UI|NS)?Color|#colorLiteral)\(\s*(?:\.\w+,\s*)?red:${N},\s*green:${N},\s*blue:${N}(?:,\s*(?:opacity|alpha):${N})?\)`, 'g'), (m) => css(channel(m[1]), channel(m[2]), channel(m[3]), m[4] ? +m[4] : 1)],
    [/(?:UI|NS)?Color\(\s*(?:(?:hex\w*|rgb)\s*:\s*"?(?:#|0x)?|"#|0x)([\da-fA-F]{6}|[\da-fA-F]{3}(?![\da-fA-F]))"?(?:,\s*(?:alpha|opacity):\s*([\d.]+))?\s*\)/g, (m) => '#' + m[1] + (m[2] && +m[2] < 1 && m[1].length === 6 ? hex2(m[2] * 255) : '')],
    [/(?:UI|NS)?Color\(\s*white:\s*([\d.]+)(?:,\s*(?:alpha|opacity):\s*([\d.]+))?\s*\)/g, (m) => css(m[1] * 255, m[1] * 255, m[1] * 255, m[2] ? +m[2] : 1)],
  ],
  kotlin: [
    [/\bColor\(\s*0x([\da-fA-F]{8})(?:L|\.toInt\(\))?\s*\)/g, (m) => argb(m[1])],
    [new RegExp(String.raw`\bColor\(\s*(?:red\s*=)?${N},\s*(?:green\s*=)?${N},\s*(?:blue\s*=)?${N}(?:,\s*(?:alpha\s*=)?${N})?\)`, 'g'), (m) => css(channel(m[1]), channel(m[2]), channel(m[3]), m[4] ? channel(m[4]) / 255 : 1)],
    [/\bColor\.parseColor\(\s*"#([\da-fA-F]{6}|[\da-fA-F]{8})"\s*\)|"#([\da-fA-F]{6}|[\da-fA-F]{8})"\.toColorInt\(\)/g, (m) => argb(m[1] ?? m[2])],
  ],
  dart: [
    [/\bColor\(\s*0x([\da-fA-F]{8})\s*\)/g, (m) => argb(m[1])],
    [/\bColor\.fromARGB\(\s*(\w+),\s*(\w+),\s*(\w+),\s*(\w+)\s*,?\s*\)/g, (m) => css(+m[2], +m[3], +m[4], m[1] / 255)],
    [/\bColor\.fromRGBO\(\s*(\w+),\s*(\w+),\s*(\w+),\s*([\d.]+)\s*,?\s*\)/g, (m) => css(+m[1], +m[2], +m[3], +m[4])],
  ],
}
const coloursIn = (code, lang) => COLOURS[lang].flatMap(([re, to]) => [...code.matchAll(re)].map((m) => ({ at: m.index, end: m.index + m[0].length, css: to(m) }))).filter((c) => !/NaN/.test(c.css)).sort((a, b) => a.at - b.at)

/* Where a size is written: [what comes just before it, the CSS property it stands for, "(" when it is a whole call]. */
const SIZES = {
  swift: [[/\.padding\(|\bEdgeInsets\(/g, 'padding', '('], [/\b(?:lineS|s|minimumInteritemS|minimumLineS)pacing:\s*/g, 'gap'], [/\.cornerRadius\(|\bcornerRadius:\s*|\.cornerRadius\s*=\s*/g, 'border-radius'], [/\.system\(\s*size:\s*|\.custom\([^()\n]*size:\s*|\bofSize:\s*/g, 'font-size']],
  kotlin: [[/\.padding\(|\bPaddingValues\(/g, 'padding', '('], [/\bspacedBy\(|\bSpacer\([^\n]*?\.(?:height|width|size)\(/g, 'gap', '('], [/\bRoundedCornerShape\(/g, 'border-radius', '('], [/\bfontSize\s*=\s*/g, 'font-size']],
  dart: [[/\bEdgeInsets(?:Directional)?\.\w+\(/g, 'padding', '('], [/\bSizedBox\(\s*(?:height|width):\s*(?=[\w.]+\s*,?\s*\))|\b(?:runS|s)pacing:\s*/g, 'gap'], [/\b(?:BorderRadius|Radius)\.circular\(/g, 'border-radius', '('], [/\bfontSize:\s*/g, 'font-size']],
}
const roleBefore = (s) => /(foreground(Color|Style)|textColor|titleTextColor|contentColor|labelColor)\W*$/i.test(s) || /TextStyle\([^()]*\bcolor\s*[:=]\s*(const\s+)?$/.test(s) ? 'color' : /(background\w*|containerColor|\bfill)\W*(const\s+)?$/i.test(s) ? 'background' : /(border|stroke|divider|outline)\w*\W*(const\s+)?$/i.test(s) ? 'border-color' : 'fill'

const STRING = /"""[\s\S]*?"""|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/
const quiet = (text) => text.replace(new RegExp(`(${STRING.source})|/\\*[\\s\\S]*?\\*/|//[^\\n]*`, 'g'), (m, kept) => kept ? m : blank(m))
const noStrings = (code) => code.replace(new RegExp(STRING.source, 'g'), (m) => ' '.repeat(m.length).replace(/ /g, (c, i) => m[i] === '\n' ? '\n' : ' '))

/** For each place of a file: the types around it ("Theme.Spacing"), or null inside a function. */
function scopes(bare) {
  const marks = [{ at: 0, path: '' }], stack = []
  let from = 0
  for (let i = 0; i < bare.length; i++) {
    const c = bare[i]
    if (c === '{') {
      let head = bare.slice(from, i), was
      do { was = head; head = head.replace(/\([^()]*\)/g, '') } while (head !== was)
      const m = /(?:^|\s)(?:enum\s+class|enum|struct|class|extension|object|interface|actor|mixin)\b\s*([\w.]*)[^={}]*$/.exec(head)
      const up = stack.at(-1)?.path ?? (stack.length ? null : '')
      stack.push({ path: !m || up === null ? null : /companion/.test(head) || !m[1] ? up : up ? `${up}.${m[1]}` : m[1] })
    } else if (c === '}') stack.pop()
    else { if (c === ';') from = i + 1; continue }
    from = i + 1
    marks.push({ at: i, path: stack.length ? stack.at(-1).path : '' })
  }
  return (at) => { let a = 0, b = marks.length; while (b - a > 1) { const c = (a + b) >> 1; if (marks[c].at <= at) a = c; else b = c } return marks[a].path }
}

const DEFINE = {
  swift: /\b((?:static|class)\s+)?(?:let|var)\s+(\w+)\s*(?::\s*[\w.]+\s*)?(=\s*|\{\s*(?:return\s+)?)/g,
  kotlin: /\b()val\s+(\w+)\s*(?::\s*[\w.]+\s*)?(=\s*|(?:@Composable\s+)?get\(\)\s*=\s*)/g,
  dart: /\b(static\s+)?(?:const|final)\s+(?:[\w<>?]+\s+)?(\w+)\s*(=\s*)/g,
}
// The text of a value: until the end of the line, or further while a bracket is open.
function valueAt(code, at, body) {
  let depth = 0
  for (let i = at; i < code.length; i++) {
    if ('([{'.includes(code[i])) depth++
    else if (')]}'.includes(code[i])) { if (--depth < 0) return code.slice(at, i) }
    else if (!depth && (code[i] === ';' || (code[i] === '\n' && !body))) return code.slice(at, i)
  }
  return code.slice(at)
}

/** files: Map of path -> text. */
export function readNative(files) {
  const decls = [], components = [], mentioned = new Set(), names = new Map(), sources = [], words = {}
  const say = (platform, text) => { const w = words[platform] ??= new Map(); for (const [x] of text.matchAll(/\w+/g)) w.set(x, (w.get(x) ?? 0) + 1) }
  const name = (platform, path, mode, value, file, at, group = path.split('.').slice(0, -1).join('.')) => {
    const prop = `${platform}:${path}`
    names.set(prop, { platform, short: path.split('.').at(-1) })
    decls.push({ file, at, prop, value, sel: ':root', ctx: [], native: platform, mode, group })
  }
  const lookup = (platform, ref) => {
    const r = ref.replace(/^(Color|UIColor)\.(?=\w+$)/, (m) => names.has(`${platform}:${ref}`) ? m : '.')
    if (r[0] === '.') return ['Color', 'UIColor', 'ShapeStyle', 'CGFloat', 'Double'].map((t) => `${platform}:${t}${r}`).concat(`${platform}:Assets${r}`).find((p) => names.has(p))
    const parts = r.split('.')
    if (/^R$/.test(parts[0]) && parts.length === 3) return names.has(`android:${parts[1]}.${parts[2]}`) ? `android:${parts[1]}.${parts[2]}` : undefined
    const scheme = /\b(?:colorScheme|colors)\.(\w+)$/.exec(r)
    for (const p of [r, ...(parts.length > 2 ? [parts.slice(-2).join('.')] : []), ...(scheme ? [`colorScheme.${scheme[1]}`] : [])]) if (names.has(`${platform}:${p}`)) return `${platform}:${p}`
    return ends.get(platform + ':' + parts.slice(-2).join('.'))
  }
  const ends = new Map()

  /* Resources. */
  for (const [file, text] of files) {
    if (TESTS.test(file)) continue
    if (ASSET.test(file)) {
      let o; try { o = JSON.parse(text) } catch { continue }
      const path = 'Assets.' + basename(file.replace('/Contents.json', ''), '.colorset')
      for (const c of o.colors ?? []) {
        const k = c.color?.components, dark = c.appearances?.some((a) => a.value === 'dark')
        if (!k || (c.appearances && !dark) || (c.idiom && c.idiom !== 'universal')) continue
        const part = (v) => /^0x/i.test(v) ? parseInt(v, 16) : /\./.test(v) ? v * 255 : +v
        const v = css(...('white' in k ? [k.white, k.white, k.white] : [k.red, k.green, k.blue]).map(part), +(k.alpha ?? 1))
        if (!/NaN/.test(v)) name('swift', path, dark ? 'dark' : '', v, file, 0, 'Assets')
      }
    } else if (RESOURCE.test(file)) {
      const t = text.replace(/<!--[\s\S]*?-->/g, blank), night = /\/values[\w-]*-night/.test(file), plain = /\/values(-night)?\//.test(file)
      say('android', t.replace(/<(color|dimen)\s+name="\w+"/g, ''))
      if (plain) for (const m of t.matchAll(/<(color|dimen)\s+name="(\w+)"\s*>\s*([^<]+?)\s*<\/\1>/g)) {
        const v = m[1] === 'color' ? /^#([\da-fA-F]{3,8})$/.exec(m[3]) && argb(m[3].slice(1)) : /^[\d.]+(dp|dip|sp)$/.exec(m[3]) && parseFloat(m[3]) + 'px', to = /^@(color|dimen)\/(\w+)$/.exec(m[3])
        if (v || to) name('android', `${m[1]}.${m[2]}`, night ? 'dark' : '', v || `var(android:${to[1]}.${to[2]})`, file, m.index, m[1])
      }
      const PROPS = [[/^padding|^layout_margin|^margin/, 'padding'], [/^textSize$/, 'font-size'], [/radius$/i, 'border-radius'], [/^textColor/, 'color'], [/^background(Tint)?$|^fillColor$/, 'background'], [/^stroke(Color)?$/, 'border-color'], [/^(tint|color|startColor|endColor)$/, 'fill']]
      if (!/<vector\b/.test(t)) for (const m of t.matchAll(/(?:\b(?:android|app):(\w+)="|<item\s+name="(?:android:)?(\w+)"\s*>\s*)([^"<]+)/g)) {
        const prop = PROPS.find(([re]) => re.test(m[1] ?? m[2]))?.[1], to = /^@(color|dimen)\/(\w+)$/.exec(m[3])
        const v = to ? `var(android:${to[1]}.${to[2]})` : /^#[\da-fA-F]{3,8}$/.test(m[3]) ? argb(m[3].slice(1)) : /^[\d.]+(dp|dip|sp)$/.test(m[3]) ? parseFloat(m[3]) + 'px' : null
        if (prop && v && !(/\/(drawable|color)/.test(file) && /^#(0{3}|0{6}|f{3}|f{6})$/i.test(v))) decls.push({ file, at: m.index, prop, value: v, sel: '(android)', ctx: [], native: 'android' })
      }
    } else if (MENTION.test(file)) { say('android', text); say('swift', text) }
  }

  /* First pass: what each file declares. */
  for (const [file, text] of files) {
    if (!NATIVE.test(file) || TESTS.test(file)) continue
    const lang = PLATFORM[file.split('.').at(-1)], code = quiet(text), bare = noStrings(code), scope = scopes(bare), colours = coloursIn(code, lang), taken = [], found = []
    say(lang, code); if (lang === 'kotlin') say('android', code)
    for (const m of bare.matchAll(DEFINE[lang])) {
      const path = scope(m.index), at = m.index + m[0].length, held = path || file.split('/').slice(-2).join(' ')
      // A constant private to one screen is not a name of the system.
      if (path === null || !TOKENISH.test(held) || PRIVATE.test(path)) continue
      const raw = valueAt(code, at, m[3][0] === '{'), full = path ? `${path}.${m[2]}` : m[2]
      found.push({ full, name: m[2], at: m.index, from: at, raw, path })
    }
    // A scheme: lightColorScheme(primary = …), ColorScheme.dark(primary: …)
    for (const m of bare.matchAll(/\b(light|dark)Color(?:Scheme|s)\(|\bColorScheme(?:\.(light|dark))?\(/g)) {
      if (lang === 'swift') continue
      const open = m.index + m[0].length - 1, body = inner(code, open), before = /(\w+)\s*(?::\s*\w+\s*)?=\s*(?:const\s+)?$/.exec(bare.slice(Math.max(0, m.index - 120), m.index))?.[1] ?? ''
      const mode = (m[1] ?? m[2] ?? (/Brightness\.dark/.test(body) ? 'dark' : 'light')) === 'dark' ? 'dark' : '', which = before.replace(/light|dark|colou?r(?:s(?!cheme))?|scheme|palette|default|theme|^_|^k(?=[A-Z])/gi, '')
      let at = open + 1
      for (const part of split(body, ',')) {
        const p = /^(\s*(?:\/\/[^\n]*\n\s*)*)(\w+)\s*[:=]\s*([\s\S]*?)\s*$/.exec(part)
        if (p && p[2] !== 'brightness') found.push({ full: `colorScheme${which && `(${which})`}.${p[2]}`, name: p[2], at: at + p[1].length, from: at + part.length - part.trimStart().length, raw: p[3], mode, scheme: true })
        at += part.length + 1
      }
      taken.push([open, open + body.length + 2])
    }
    sources.push({ file, text, code, bare, lang, scope, colours, taken, found })
    for (const f of found) f.value = plain(f.raw, lang, f)
    for (const f of found) if (f.value) register(f, lang, file, taken)
  }
  function plain(raw, lang, f) {
    const one = (t) => {
      const v = t.trim().replace(/^const\s+/, ''), c = coloursIn(v, lang)[0]
      if (c && c.at === 0 && c.end === v.length) return c.css
      if (/^(?:Color|Colors|UIColor)?\.(?:white|White)$/.test(v)) return '#ffffff'
      if (/^(?:Color|Colors|UIColor)?\.(?:black|Black)$/.test(v)) return '#000000'
      const n = /^(\d+(?:\.\d+)?)(\.dp|\.sp|f)?$/.exec(v)
      return n && (/^\.[ds]p$/.test(n[2] ?? '') || (!f.scheme && SIZEISH.test(f.full))) ? n[1] + 'px' : null
    }
    const pair = /^(?:UI)?Color\(\s*light:([\s\S]+?),\s*dark:([\s\S]+)\)$/.exec(raw.trim()), choice = /\.dark\s*\?([^:]+):([^:}]+?)\s*\}?\s*\)?$/.exec(raw.trim())
    if (pair && one(pair[1]) && one(pair[2])) return { '': one(pair[1]), dark: one(pair[2]) }
    if (choice && one(choice[1]) && one(choice[2])) return { '': one(choice[2]), dark: one(choice[1]) }
    const v = one(raw)
    return v && { [f.mode ?? '']: v }
  }
  function register(f, lang, file, taken) {
    for (const [mode, v] of Object.entries(f.value)) name(lang, f.full, mode, v, file, f.at, f.scheme ? f.full.split('.')[0] : undefined)
    if (f.full.includes('.')) { const e = `${lang}:${f.full.split('.').slice(-2).join('.')}`; if (!ends.has(e)) ends.set(e, `${lang}:${f.full}`) }
    if (f.scheme) mentioned.add(`${lang}:${f.full}`)
    taken.push([f.at, f.from + f.raw.length]); f.known = true
  }
  // Names that point to other names. Twice, for a role that points to a role.
  for (let i = 0; i < 2; i++) for (const s of sources) for (const f of s.found) {
    if (f.known) continue
    const v = f.raw.trim(), asset = /^(?:UI|NS)?Color\((?:named:\s*)?"(\w+)"\)!?$/.exec(v)?.[1], to = asset ? names.has('swift:Assets.' + asset) && 'swift:Assets.' + asset : /^[\w.]+$/.test(v) && lookup(s.lang, v)
    if (to && to !== `${s.lang}:${f.full}`) { f.value = { [f.mode ?? '']: `var(${to})` }; register(f, s.lang, s.file, s.taken) }
  }

  // A colour of the framework, such as Colors.red: it exists, and its value is not known here.
  for (const s of sources) for (const f of s.found) if (f.scheme && !f.known) { f.value = { [f.mode]: '(not read)' }; register(f, s.lang, s.file, s.taken) }

  /* Second pass: where values and names are used. */
  for (const { file, code, bare, lang, colours, taken, found, text } of sources) {
    const free = (at) => !taken.some(([a, b]) => at >= a && at < b), put = (at, prop, value) => decls.push({ file, at, prop, value, sel: `(${lang})`, ctx: [], native: lang })
    const before = (at) => code.slice(Math.max(0, at - 80), at)
    for (const c of colours) if (free(c.at)) put(c.at, roleBefore(before(c.at)), c.css)
    const sized = []
    for (const [re, prop, call] of SIZES[lang]) for (const m of bare.matchAll(re)) {
      const at = m.index + m[0].length, value = call ? inner(bare, at - 1) : /^[^,)\n;]*/.exec(bare.slice(at))[0]
      sized.push([at, at + value.length])
      if (!free(at)) continue
      for (const x of value.matchAll(/(?<![\w.])(\d+(?:\.\d+)?)(?:\.dp|\.sp|f)?(?![\w.]|\s*[*/])|(?<!\w)(?:[A-Za-z_]\w*)?(?:\.\w+)+|\b[A-Za-z_]\w*\b(?!\s*[:(=])/g)) {
        if (x[1] && (lang !== 'kotlin' || /p$/.test(x[0])) && !/[*/]\s*$/.test(value.slice(0, x.index))) put(at + x.index, prop, x[1] + 'px')
        else if (!x[1]) { const to = lookup(lang, x[0]); if (to) put(at + x.index, prop, `var(${to})`) }
      }
    }
    for (const m of code.matchAll(/(?:UI|NS)?Color\((?:named:\s*)?"(\w+)"\)|(?<![\w"])(?:[A-Za-z_]\w*)?(?:\.\w+)+|(?<![\w.])[A-Z]\w*\b/g)) {
      if (!free(m.index) || sized.some(([a, b]) => m.index >= a && m.index < b)) continue
      const to = m[1] ? names.has('swift:Assets.' + m[1]) && 'swift:Assets.' + m[1] : lookup(lang, m[0])
      if (to) put(m.index, roleBefore(before(m.index)), `var(${to})`)
    }
    const c = component(file, text, code, bare, lang)
    if (c) components.push(c)
  }
  // A short name written anywhere else counts as used: better to miss one than to have a living name deleted.
  for (const [prop, { platform, short }] of names) {
    const w = words[platform], assetCall = short[0].toLowerCase() + short.slice(1)
    if ((w?.get(short) ?? 0) > (/^(android|swift:Assets)/.test(prop) ? 0 : 1) || (/^swift:Assets/.test(prop) && (w?.get(assetCall) || /accent/i.test(short)))) mentioned.add(prop)
  }
  return { decls, components, mentioned }
}

/* The first component a file offers. Screens are not components. */
const SCREEN = /(Screen|Page|Route|Activity|Scene|App|ContentView|RootView|_Previews|Preview)$/
const HEAD = {
  swift: /(?<=^|\n)[ \t]*(?:(?:public|open|internal|package|final|@\w+)\s+)*(?:struct\s+(\w+)(?:<[^>]*>)?\s*:\s*[^{]*\bView\b|class\s+(\w+)\s*:\s*[^{]*\bUI(?:View|Control|Button|Label|TextField)\b)[^{]*\{/g,
  kotlin: /(?<=^|\n)[ \t]*(?:@\w+(?:\([^)]*\))?\s+)*@Composable\s+(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|internal)\s+)?fun\s+(?:<[^>]*>\s*)?(?:\w+\.)?([A-Z]\w*)\s*\(/g,
  dart: /(?<=^|\n)class\s+([A-Z]\w*)(?:<[^>]*>)?\s+extends\s+\w*(?:Stateless|Stateful|Consumer|Hook)\w*Widget\b[^{]*\{/g,
}
function component(file, text, code, bare, lang) {
  if (/(^|\/)(pages|routes|screens)\//i.test(file) || SCREEN.test(basename(file).replace(/\.\w+$/, '').replace(/_(screen|page)$/, 'Screen'))) return null
  for (const m of bare.matchAll(HEAD[lang])) {
    const its = m[1] ?? m[2], end = m.index + m[0].length - 1
    if (SCREEN.test(its) || /@\w*Preview/.test(m[0])) continue
    const about = /(?:\/\*\*(?:(?!\*\/)[\s\S])*\*\/|(?:[ \t]*\/\/\/[^\n]*\n)+)\s*$/.exec(text.slice(0, m.index))?.[0] ?? '', options = []
    const start = m.index + m[0].length - m[0].trimStart().length
    if (lang === 'kotlin') {
      let at = end + 1
      for (const p of split(inner(bare, end), ',')) { const o = /^(\s*(?:@\w+\s+)*)(\w+)\s*:/.exec(p); if (o) options.push({ name: o[2], at: at + o[1].length, comment: new RegExp(`(@param\\s+|\\[|\\* *)${o[2]}\\b`).test(about) || /\/\*\*/.test(text.slice(at, at + o[1].length)) }); at += p.length + 1 }
    } else {
      const body = braces(bare, end), RE = lang === 'swift' ? /(?<=\n)([ \t]*(?:@(?:Binding|ViewBuilder)\s+)?(?:(?:public|internal)\s+)?)(let|var)\s+(\w+)\s*:([^\n]*)/g : /(?<=\n)([ \t]*)(final)\s+(?:[^\n;=()]+?)\s+(\w+)\s*;/g
      for (const o of body.matchAll(RE)) {
        if ([...body.slice(0, o.index)].reduce((d, c) => d + (c === '{' ? 1 : c === '}' ? -1 : 0), 0) || (lang === 'swift' && (o[3] === 'body' || /\{\s*$/.test(o[4]) || (o[2] === 'let' && /=/.test(o[4]))))) continue
        const above = text.slice(0, end + 1 + o.index)
        options.push({ name: o[3], at: end + 1 + o.index + o[1].length, comment: /(\/\/\/[^\n]*|\*\/)\s*$/.test(above) || new RegExp(`- (?:Parameter )?${o[3]}:|\\[${o[3]}\\]`).test(about) })
      }
    }
    return { name: its, file, at: start, comment: !!about && !/licen[cs]e|copyright/i.test(about), native: lang, options }
  }
  return null
}

/* JavaScript objects: a Tailwind configuration, or the theme of a React Native app. */
/** The plain values of an object written in JavaScript: [{ path, at, value }]. Functions and imports are passed over. */
export function objectAt(code, open, path = []) {
  const out = [], body = braces(code, open)
  let at = open + 1
  for (const part of split(body, ',')) {
    const m = /^(\s*)(?:'([^']+)'|"([^"]+)"|([\w$]+))\s*:\s*/.exec(part)
    if (m) {
      const key = m[2] ?? m[3] ?? m[4], from = at + m[0].length, rest = part.slice(m[0].length).replace(/\s+(as|satisfies)\s[\s\S]*$/, '').trim(), next = [...path, key]
      if (rest[0] === '{') out.push(...objectAt(code, from, next))
      else out.push({ path: next, at: at + m[1].length, value: /^(['"`])([^'"`]*)\1$/.exec(rest)?.[2] ?? (/^\d*\.?\d+$/.test(rest) ? +rest : /^\[\s*['"]([^'"]+)['"]/.exec(rest)?.[1] ?? null), ref: /^[A-Za-z_$][\w$]*(?:\.[\w$]+|\[['"]?[\w$]+['"]?\])*$/.test(rest) ? rest.replace(/\[['"]?([\w$]+)['"]?\]/g, '.$1') : null })
    }
    at += part.length + 1
  }
  return out
}
const comments = (t) => t.replace(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`]*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m, kept) => kept ? m : blank(m))

/** Names of tailwind.config: "tw:--color-brand-500". */
export function readTailwind(text, file) {
  const code = comments(text), out = []
  for (const [key, prefix] of [['colors', 'color'], ['spacing', 'spacing'], ['borderRadius', 'radius'], ['fontSize', 'text']]) for (const m of code.matchAll(new RegExp(`\\b${key}\\s*:\\s*(?=\\{)`, 'g'))) for (const o of objectAt(code, m.index + m[0].length)) {
    if (o.value === null) continue
    const v = String(o.value).replace(/\s*\/\s*<alpha-value>/, '')
    out.push({ file, at: o.at, prop: `tw:--${prefix}-${o.path.filter((p) => p !== 'DEFAULT').join('-')}`, value: v, sel: ':root', ctx: ['@theme'], native: 'tw', mode: '', group: 'tw' })
  }
  return out
}

/** Names and styles of a React Native app. files: only those of the app. */
export function readReactNative(files) {
  const decls = [], names = new Set(), mentioned = new Set(), codes = [...files].map(([f, t]) => [f, comments(t)]), owners = new Map()
  for (const [file, code] of codes) {
    if (!TOKENISH.test(file)) continue
    for (const m of code.matchAll(/(?<=^|\n)(?:export\s+)?const\s+(\w+)(?:\s*:\s*[\w<>[\]., ]+)?\s*=\s*(?=\{)/g)) {
      if (!TOKENISH.test(m[1])) continue
      for (const o of objectAt(code, m.index + m[0].length)) {
        if (o.value === null) continue
        const mode = [m[1], ...o.path].some((p) => /^dark|Dark$/.test(p)) ? 'dark' : '', drop = (p) => p.replace(/^(light|dark)(?=[A-Z]|$)|(?<=[a-z])(Light|Dark)$/, '')
        const path = [drop(m[1]), ...o.path.map((p) => /^(light|dark)$/.test(p) ? '' : p)].filter(Boolean).map((p, i) => i ? p : /^[A-Z][a-z]/.test(p) ? p[0].toLowerCase() + p.slice(1) : p).join('.')
        if (typeof o.value === 'number' && !SIZEISH.test(path)) continue
        names.add('rn:' + path); owners.set(path.split('.').at(-1), (owners.get(path.split('.').at(-1)) ?? 0) + 1)
        decls.push({ file, at: o.at, prop: 'rn:' + path, value: typeof o.value === 'number' ? o.value + 'px' : o.value, sel: ':root', ctx: [], native: 'rn', mode, group: path.split('.')[0] })
      }
    }
  }
  const find = (ref) => { const p = ref.split('.').filter((x) => !/^(light|dark|theme)$/.test(x)).map((x, i) => i || !/^[A-Z][a-z]/.test(x) ? x : x[0].toLowerCase() + x.slice(1)); for (let i = 0; i < p.length - 1; i++) if (names.has('rn:' + p.slice(i).join('.'))) return 'rn:' + p.slice(i).join('.'); return null }
  for (const [file, code] of codes) {
    for (const m of code.matchAll(/\bStyleSheet\.create\(\s*(?=\{)/g)) for (const o of objectAt(code, m.index + m[0].length)) {
      const prop = o.path.at(-1).replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()), to = o.ref && find(o.ref)
      const value = to ? `var(${to})` : typeof o.value === 'number' ? o.value + (/^(font-weight|line-height|opacity|z-index|flex|order)/.test(prop) ? '' : 'px') : o.value
      if (value !== null) decls.push({ file, at: o.at, prop, value, sel: '(style)', ctx: [], native: 'rn' })
    }
  }
  const all = codes.map(([, c]) => c).join('\n'), count = new Map(); for (const [w] of all.matchAll(/[\w$]+/g)) count.set(w, (count.get(w) ?? 0) + 1)
  for (const n of names) { const s = n.split('.').at(-1); if ((count.get(s) ?? 0) > (owners.get(s) ?? 1) || /^\d+$/.test(s)) mentioned.add(n) }
  return { decls, mentioned }
}
