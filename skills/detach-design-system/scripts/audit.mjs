// Finds the faults of a design system in files already read, and counts the points. No access to the disk here.
import { basename, extname } from 'node:path'
import { composite, contrast, distance, literals, nearestReadable, parseColour, readable } from './colour.mjs'
import { attribute, blank, inner, parseCss, split, styleObjects } from './read.mjs'

// The scale. "script" is counted here, "agent" is examined by the agent. The points add up to 100.
export const SCALE = [
  ['colours', 'Values', 10, 'script', 'colours use a name'],
  ['text', 'Values', 6, 'script', 'text sizes and fonts use a name'],
  ['spacing', 'Values', 6, 'script', 'spaces use a name'],
  ['shapes', 'Values', 3, 'script', 'corners and shadows use a name'],
  ['names', 'Values', 5, 'script', 'declared names exist, are used and agree'],
  ['components', 'Components', 15, 'agent', 'names, options and looks agree'],
  ['contrast', 'Accessibility', 7, 'script', 'declared text and background pairs are readable'],
  ['focus', 'Accessibility', 3, 'script', 'the keyboard focus stays visible'],
  ['behaviour', 'Accessibility', 10, 'agent', 'components work with a keyboard and a screen reader'],
  ['described', 'Documentation', 6, 'script', 'every component is described somewhere'],
  ['pages', 'Documentation', 5, 'agent', 'the description is true, and enough to use it'],
  ['modes', 'Modes and brands', 6, 'script', 'colours have a value in every appearance'],
  ['purpose', 'Modes and brands', 4, 'agent', 'names say a role, so an appearance can change'],
  ['guide', 'Coding agents', 4, 'script', 'an instruction file leads to the system'],
  ['lookup', 'Coding agents', 4, 'agent', 'an agent finds the right name and component'],
  ['pull', 'Checks', 6, 'script', 'a check runs on each pull request'],
].map(([key, theme, points, by, title]) => ({ key, theme, points, by, title }))

export const STYLE = /\.(css|scss)$/, MARKUP = /\.(html?|vue|svelte|astro)$/, CODE = /\.([cm]?[jt]s|[jt]sx)$/
export const TOKENS = /(\.tokens(\.json)?|(^|\/)(design-)?tokens?\/.*\.json|(^|\/)[^/]*tokens?[^/]*\.json)$/i
export const GUIDE = /(^|\/)(AGENTS\.md|CLAUDE\.md|DESIGN\.md|llms\.txt|\.cursorrules|\.cursor\/rules\/.+|\.github\/copilot-instructions\.md)$/i
export const CI = /(^|\/)(\.github\/workflows\/[^/]+\.ya?ml|\.gitlab-ci\.yml|azure-pipelines\.yml|bitbucket-pipelines\.yml|\.circleci\/config\.yml)$/
const DOC = /\.mdx?$/, TEMPLATE = /\.(py|php|rb|erb|twig|liquid|njk|hbs|ejs|j2|jinja2?)$/
const TEST = /(\.(test|spec|stories|story)\.\w+$|(^|\/)(__tests__|__mocks__|tests?|fixtures|e2e|evals)\/)/
const TOOL = /check-system\.mjs|stylelint|chromatic|percy|backstop|pa11y|\baxe\b|lighthouse|playwright|test-storybook|toHaveScreenshot/i
export const readableFile = (f) => [STYLE, MARKUP, CODE, DOC, TEMPLATE, TOKENS, GUIDE, CI, /(^|\/)package\.json$|\.less$/].some((x) => x.test(f))

const SIDE = '(-(top|right|bottom|left|block|inline)(-(start|end))?)?'
const COLOUR_PROP = new RegExp(`^(color|background(-color|-image)?|border${SIDE}(-color)?|outline(-color)?|fill|stroke|box-shadow|text-shadow|caret-color|accent-color|text-decoration(-color)?|column-rule(-color)?)$`)
const SPACE_PROP = new RegExp(`^((margin|padding)${SIDE}|(row-|column-)?gap)$`), RADIUS_PROP = /^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/
const kindOfProp = (p) => COLOUR_PROP.test(p) ? 'colour' : SPACE_PROP.test(p) ? 'spacing' : RADIUS_PROP.test(p) ? 'radius' : p === 'font-size' ? 'size' : p === 'font-family' ? 'family' : null
const CHECK_OF = { colour: 'colours', size: 'text', family: 'text', spacing: 'spacing', radius: 'shapes', shadow: 'shapes' }
const LABEL = { colour: 'colour', size: 'text size', family: 'font', spacing: 'space', radius: 'corner', shadow: 'shadow' }
const UNNAMED = 'Decide which of these values to keep, and name them by their role'
const JND = 0.02 // the just noticeable difference CSS Color 4 uses in OKLab
const pixels = (v) => { const m = /^(\d*\.?\d+)(px|rem)$/.exec(v.trim()); return m ? +m[1] * (m[2] === 'rem' ? 16 : 1) : null }
const roleOf = (n) => /(^|-)(gap|gutter)(-|$)/.test(n) ? 'gap' : /(^|-)(padding|margin)(-|$)/.test(n) ? 'edge' : /(^|-)(on|text|fg|foreground|ink)(-|$)/.test(n) ? 'text' : /(^|-)(bg|background|surface|canvas)(-|$)/.test(n) ? 'background' : /(^|-)(border|divider|outline)(-|$)|^(--|\$)(colou?r-)?line(-|$)/.test(n) ? 'border' : null
const roleOfProp = (p) => p.endsWith('gap') ? 'gap' : /^(margin|padding)/.test(p) ? 'edge' : p === 'color' ? 'text' : p.startsWith('background') ? 'background' : /^(border|outline)/.test(p) ? 'border' : null
const clean = (s) => s.replace(/["']/g, '').replace(/\s+/g, ' ').trim().toLowerCase()
export const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`
const ref = (name) => name.startsWith('$') ? name : `var(${name})`

// The appearance a rule speaks about: '' is the default, null is something else (print, a screen width…).
const withoutNot = (sel) => sel.replace(/:not\([^)]*\)/g, '')
const fromSystem = (d) => d.ctx.some((c) => /prefers-color-scheme/.test(c))
function modeOf(sel, ctx = []) {
  const media = ctx.filter((c) => c.startsWith('@media')).join(' '), scheme = /prefers-color-scheme\s*:\s*(dark|light)/.exec(media)?.[1]
  if (scheme) return scheme
  if (media) return null
  const m = /\[data-[\w-]*(?:theme|mode|scheme|brand|appearance)[\w-]*\s*[~|^$*]?=\s*["']?([\w-]+)|\.(?:theme|brand|mode)-([\w-]+)|\.(dark|light)(?:-(?:mode|theme))?(?![\w-])/.exec(withoutNot(sel))
  return (m && (m[1] ?? m[2] ?? m[3]))?.toLowerCase() ?? ''
}
const isGlobal = (sel) => split(sel, ',').every((s) => {
  const t = withoutNot(s).trim()
  return /^(:root|html|:host|body|\*)(\([^)]*\))?([.[:]\S*)?$/.test(t) || (/^(\[data-[^\]]+\]|\.[\w-]+)+$/.test(t) && modeOf(t) !== '')
})
const literalPart = (v) => { let m; while ((m = /(var|url)\(/.exec(v))) v = v.slice(0, m.index) + ' ' + v.slice(m.index + 5 + inner(v, m.index + 3).length); return v }

/** files, outer: Map of path -> text. outer holds the instructions and automatic checks found above the folder. */
export function audit(files, { outer = new Map(), judged = null, skip = [] } = {}) {
  const findings = [], items = {}, notes = [], accepted = [], starts = new Map()
  const linesOf = (file) => { if (!starts.has(file)) starts.set(file, [0, ...[...files.get(file).matchAll(/\n/g)].map((m) => m.index + 1)]); return starts.get(file) }
  const lineAt = (file, at) => { const s = linesOf(file); let a = 0, b = s.length; while (b - a > 1) { const c = (a + b) >> 1; if (s[c] <= at) a = c; else b = c } return a + 1 }
  const lineText = (file, line) => files.get(file).slice(linesOf(file)[line - 1], linesOf(file)[line])
  const count = (check, n = 1) => { items[check] = (items[check] ?? 0) + n }
  const REASON = /design-ok:\s*([^*>\n]{3,})/
  // One finding, one cause. Each of its places is one faulty item of the check. A "look" costs nothing.
  const add = (check, level, subject, places, reason, repair) => {
    const kept = []
    for (const { at, ...p } of places) {
      if (at !== undefined) {
        p.line = lineAt(p.file, at)
        const above = p.line > 1 ? lineText(p.file, p.line - 1).trim() : ''
        const ok = REASON.exec(lineText(p.file, p.line)) ?? (/^(\/\*|\/\/|<!--)/.test(above) ? REASON.exec(above) : null)
        if (ok) { accepted.push({ check, subject, file: p.file, line: p.line, reason: ok[1].replace(/-+$/, '').trim() }); continue }
      }
      kept.push(p)
    }
    if (kept.length) findings.push({ check, level, subject, reason, repair, file: kept[0].file, line: kept[0].line ?? null, places: kept })
  }

  /* 1. Read: everything becomes a list of declarations. */
  const decls = [], classes = []
  let drawings = 0
  for (const [file, text] of files) {
    if (STYLE.test(file)) decls.push(...parseCss(text, file, 0, file.endsWith('.scss')))
    else if (file.endsWith('.less')) notes.push(`${file}: Less files are not read.`)
    else if ((MARKUP.test(file) || CODE.test(file)) && !TEST.test(file)) {
      if (/(^|[/._-])(e-?)?mails?[/._-]/i.test(file)) { notes.push(`${file}: looks like an e-mail, where variables rarely work. Its values are not counted.`); continue }
      const t = text.replace(/<svg\b[\s\S]*?<\/svg>/g, (m) => { drawings++; return blank(m) })
      if (MARKUP.test(file)) for (const m of t.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)) decls.push(...parseCss(m[2], file, m.index + m[0].indexOf('>') + 1, /scss/.test(m[1])))
      else for (const m of t.matchAll(/\b(styled(?:\.\w+|\([^)]*\))(?:\.attrs\([^)]*\))?(?:<[^>]*>)?|css|createGlobalStyle)`([^`]*)`/g)) decls.push(...parseCss(m[2].replace(/\$\{[^}]*\}/g, blank), file, m.index + m[0].length - m[2].length - 1, true, m[1] === 'createGlobalStyle' ? '' : '(styled)'))
      for (const m of t.matchAll(/\sstyle=(["'])([\s\S]*?)\1/g)) decls.push(...attribute(m[2], file, m.index + m[0].length - m[2].length - 1))
      decls.push(...styleObjects(t, file))
      for (const m of t.matchAll(/\bclass(?:Name)?=(?:["'`]|\{\s*["'`])([^"'`]*)/g)) classes.push({ file, at: m.index, text: m[1] })
    }
    if (/tailwind\.config\.\w+$/.test(file)) notes.push(`${file}: names declared in a Tailwind configuration are not read, only those of @theme in CSS.`)
  }
  if (drawings) notes.push(`${plural(drawings, 'drawing')} (<svg>) left out: a drawing has its own colours.`)

  /* 2. Names: CSS variables of the whole page, top-level Sass variables, token files. */
  const names = new Map(), locals = new Set(), tokens = new Map(), links = []
  const declaresName = (d) => d.prop.startsWith('$') ? !d.sel && !d.ctx.length : d.prop.startsWith('--') && isGlobal(d.sel)
  for (const d of decls) {
    if (!/^(\$|--)/.test(d.prop)) continue
    if (!declaresName(d)) { locals.add(d.prop); continue }
    const mode = d.prop.startsWith('$') ? '' : modeOf(d.sel, d.ctx) ?? '(other)'
    const n = names.get(d.prop) ?? { name: d.prop, file: d.file, at: d.at, values: {}, where: {}, system: {}, theme: d.ctx.includes('@theme') }
    // Dark can be declared twice: for the setting of the system, and for a switch on the page. The switch wins.
    if (fromSystem(d)) n.system[mode] = d.value
    if (!fromSystem(d) || !(mode in n.values)) { n.values[mode] = d.value; n.where[mode] = { file: d.file, at: d.at } }
    names.set(d.prop, n)
  }
  for (const [file, text] of files) {
    if (!TOKENS.test(file) || TEST.test(file)) continue
    let root
    try { root = JSON.parse(text) } catch { notes.push(`${file}: not valid JSON, not read.`); continue }
    const walk = (o, path, inherited) => {
      if (!o || typeof o !== 'object' || Array.isArray(o)) return
      const key = '$value' in o ? '$value' : 'value' in o && typeof o.value !== 'object' ? 'value' : null, type = o.$type ?? inherited
      if (!key) { for (const [k, v] of Object.entries(o)) if (!k.startsWith('$') || k === '$root') walk(v, [...path, k], type); return }
      const name = path.join('.'), at = Math.max(0, text.indexOf(`"${path.at(-1)}"`))
      tokens.set(name, [...(tokens.get(name) ?? []), { file, at, raw: o[key], type }])
      for (const m of JSON.stringify(o[key]).matchAll(/\{([^{}":]+)\}/g)) links.push({ file, name, to: m[1], at: Math.max(0, text.indexOf(`{${m[1]}}`)) })
    }
    walk(root, [], null)
  }

  // Follows var() and $name down to a plain value. Gives null when that is not certain.
  const resolved = (raw, mode = '', own = {}, depth = 0) => {
    if (raw == null || depth > 12) return null
    let out = '', rest = raw, m
    while ((m = /var\(|\$[\w-]+/.exec(rest))) {
      let name = m[0], end = m.index + name.length, fallback
      if (name === 'var(') { const body = inner(rest, m.index + 3), [first, ...others] = split(body, ','); name = first.trim(); end = m.index + 5 + body.length; if (others.length) fallback = others.join(',') }
      const known = names.get(name), next = own[name] ?? (locals.has(name) ? null : known ? known.values[mode] ?? known.values[''] : fallback)
      const value = resolved(next, mode, own, depth + 1)
      if (value === null) return null
      out += rest.slice(0, m.index) + value; rest = rest.slice(end)
    }
    return out + rest
  }
  const colourOf = (raw, mode, own) => { const v = resolved(raw, mode, own); return v === null ? null : parseColour(v) }
  const first = (n) => n.values[''] ?? Object.values(n.values)[0]

  // What a name is for: its value, then its own words, then the first property that uses it.
  const usedIn = new Map()
  for (const d of decls) for (const [name] of d.value.matchAll(/--[\w-]+|\$[\w-]+/g)) { const k = kindOfProp(d.prop); if (k && !usedIn.has(name)) usedIn.set(name, k) }
  for (const n of names.values()) {
    const raw = first(n), v = resolved(raw), word = n.name.replace(/^(--|\$)/, '')
    n.px = v === null ? null : pixels(v); n.colour = colourOf(raw); n.literal = !/var\(|\$/.test(raw)
    n.kind = Object.keys(n.values).some((m) => colourOf(n.values[m], m)) ? 'colour'
      : n.px !== null ? (/radius|round|corner/.test(word) ? 'radius' : /(^|-)(text|fs|type|size)-|font-?size/.test(word) && !/spac/.test(word) && usedIn.get(n.name) !== 'spacing' ? 'size' : /spac|gap|gutter|padding|margin/.test(word) ? 'spacing' : usedIn.get(n.name) ?? null)
      : /shadow|elevation/.test(word) ? 'shadow' : usedIn.get(n.name) ?? (/font(?!-?(size|weight))|family/.test(word) && /[a-z]{3}/i.test(raw) ? 'family' : null)
  }
  const pool = (kind) => [...names.values()].filter((n) => n.kind === kind)

  /* 3. Values written by hand. */
  const uses = new Map(), copied = new Set(), real = decls.filter((d) => !TEST.test(d.file) && !d.ctx.some((c) => /\bprint\b|forced-colors/.test(c)))
  const use = (kind, d, value, compare) => {
    count(CHECK_OF[kind])
    const key = `${kind}|${kind === 'colour' ? readable(compare) : value}`, u = uses.get(key) ?? { kind, value, compare, places: [] }
    u.places.push({ file: d.file, at: d.at, prop: d.prop, sel: d.sel }); uses.set(key, u)
  }
  for (const d of real) {
    if (declaresName(d)) continue
    const own = /^(--|\$)/.test(d.prop), bare = literalPart(d.value)
    const kinds = own ? ['colour'] : d.prop === 'font' ? ['size'] : d.prop === 'box-shadow' ? ['colour', 'shadow'] : [kindOfProp(d.prop)].filter(Boolean)
    for (const kind of kinds) {
      if (!own) for (const m of d.value.matchAll(/var\(\s*(--[\w-]+)|(\$[\w-]+)/g)) if (names.get(m[1] ?? m[2])?.kind === kind) count(CHECK_OF[kind])
      if (kind === 'colour') for (const c of literals(bare)) use(kind, d, c.text, c)
      else if (kind === 'shadow') { if (!/var\(|\$/.test(d.value) && /\d(px|rem)/.test(d.value)) use(kind, d, clean(d.value)) }
      else if (kind === 'family') { if (!/var\(|\$|^(inherit|initial|unset|revert)/.test(d.value)) use(kind, d, clean(d.value)) }
      else if (!/\b(calc|clamp|min|max)\(/.test(bare)) {
        const parts = d.prop === 'font' ? [/(?:^|\s)(\d*\.?\d+(?:px|rem))(?=[\s/])/.exec(bare)?.[1] ?? ''] : bare.split(/[\s/]+/)
        for (const p of parts) { const px = pixels(p); if (px > 2 && !(kind === 'radius' && px >= 500)) use(kind, d, px + 'px', px) } // 1 and 2 px are hairlines, 500 px and more a pill
      }
    }
  }
  for (const c of classes) for (const m of c.text.matchAll(/(?:^|[\s:])(bg|text|border|ring|fill|stroke|from|to|via|p[xytblrse]?|m[xytblrse]?|gap(?:-[xy])?|rounded)-(?:\[([^\]\s]+)\]|([\w-]+))/g)) {
    const kind = /^(p|m|gap)/.test(m[1]) ? 'spacing' : m[1] === 'rounded' ? 'radius' : 'colour'
    if (m[3]) { if (kind === 'colour' && names.has('--color-' + m[3])) count('colours'); continue }
    const d = { file: c.file, at: c.at, prop: { bg: 'background', text: 'color' }[m[1]] ?? 'class', sel: m[0].trim() }, colour = parseColour(m[2].replace(/_/g, ' ')), px = pixels(m[2])
    if (kind === 'colour' && colour) use(kind, d, m[2], colour)
    else if (px > 2 && (kind !== 'colour' || m[1] === 'text')) use(kind === 'colour' ? 'size' : kind, d, px + 'px', px)
  }
  // 0: same value. Up to 1: hardly different. null: cannot be compared.
  const gap = (u, n) => {
    if (u.kind === 'colour') return !n.colour || n.colour.a !== u.compare.a ? null : readable(u.compare) === readable(n.colour) ? 0 : Math.max(distance(u.compare, n.colour) / JND, 0.001)
    if (typeof u.compare === 'number') return n.px === null ? null : u.compare === n.px ? 0 : u.compare >= 8 ? Math.abs(u.compare - n.px) : 9
    const v = resolved(first(n)); return v !== null && clean(v) === u.value ? 0 : null
  }
  for (const u of uses.values()) {
    const check = CHECK_OF[u.kind], neutral = u.kind === 'colour' && ['#ffffff', '#000000'].includes(readable(u.compare))
    const rank = pool(u.kind).map((n) => ({ n, gap: gap(u, n) })).filter((x) => x.gap !== null && x.gap <= 1).sort((a, b) => a.gap - b.gap || a.n.name.length - b.n.name.length)
    // White written for a text is not the white of a name made for surfaces: a name must fit the role too.
    const fits = (n, p) => { const a = roleOfProp(p.prop), b = roleOf(n.name); return !a || !b || a === b }, named = new Map(), left = []
    for (const p of u.places) { const x = rank.find((c) => c.gap === rank[0].gap && roleOf(c.n.name) && roleOf(c.n.name) === roleOfProp(p.prop)) ?? rank.find((c) => fits(c.n, p)); if (x) named.set(x, [...(named.get(x) ?? []), p]); else left.push(p) }
    for (const [x, places] of named) {
      if (x.gap === 0) copied.add(x.n.name)
      if (x.gap === 0) add(check, 'fault', `${u.value} = ${x.n.name}`, places, `${u.value} is written by hand, and ${x.n.name} has the same value`, `Use ${ref(x.n.name)}`)
      else add(check, x.n.colour && ['#ffffff', '#000000'].includes(readable(x.n.colour)) ? 'look' : 'fault', `${u.value} ~ ${x.n.name}`, places, `${u.value} is almost ${x.n.name} (${resolved(first(x.n))}): the eye can hardly tell them apart`, `Use ${ref(x.n.name)}, or say in a comment why it differs`)
    }
    const other = rank[0]?.gap === 0 ? `. ${rank[0].n.name} has this value, for another role` : ''
    if (neutral) {
      count(check, -left.length)
      if (left.length >= 3) add(check, 'look', `${u.value} unnamed`, left, `${u.value} is written ${left.length} times without a name for its role, and would not follow a second appearance`, 'Name its roles if a dark appearance or another brand is planned')
    } else if (left.length >= 3) add(check, 'fault', `${u.value} unnamed ${LABEL[u.kind]}`, left, `This ${LABEL[u.kind]}, ${u.value}, is written ${left.length} times and has no name${other}`, UNNAMED)
    else if (other && left.length) add(check, 'look', `${u.value} other role`, left, `${u.value} is written by hand${other}`, `Use ${ref(rank[0].n.name)} if the role is the same, otherwise name this role`)
  }

  /* 4. Names that are missing, forgotten or contradictory. */
  const mentioned = new Set(), setElsewhere = new Set(), prefixes = new Set(), wanting = new Map()
  for (const [file, text] of files) {
    if (DOC.test(file) || GUIDE.test(file) || CI.test(file) || file.endsWith('.json') || file.endsWith('.tokens')) continue
    const t = STYLE.test(file) ? text.replace(/\/\*[\s\S]*?\*\//g, blank) : text
    for (const m of t.matchAll(/(?<![\w-])--([A-Za-z_][\w-]*|(?=\$?\{))/g)) {
      const after = t.slice(m.index + m[0].length, m.index + m[0].length + 12), inVar = /var\(\s*$/.test(t.slice(Math.max(0, m.index - 12), m.index))
      if ((m[0] === '--' || m[0].endsWith('-')) && /^(#?\$?\{|["'`]\s*[+.])/.test(after)) prefixes.add(m[0]) // built by a program: --tone-${x}
      else if (!STYLE.test(file) && !inVar) { setElsewhere.add(m[0]); if (!/^\s*:/.test(after) || CODE.test(file) || TEMPLATE.test(file)) mentioned.add(m[0]) }
      else if (inVar || !/^\s*:/.test(after)) mentioned.add(m[0])
    }
    if (!TEST.test(file) && !TEMPLATE.test(file)) for (const m of t.matchAll(/var\(\s*(--[A-Za-z_][\w-]*)\s*([,)])/g)) if (m[2] === ')') wanting.set(m[1], [...(wanting.get(m[1]) ?? []), { file, at: m.index }])
    if (file.endsWith('.scss')) for (const m of t.matchAll(/\$[\w-]+(?![\w-]|\s*:)/g)) mentioned.add(m[0])
  }
  const packages = [...files].filter(([f]) => /(^|\/)package\.json$/.test(f)).map(([, t]) => { try { return JSON.parse(t) } catch { return {} } })
  const library = packages.some((p) => !p.private && (p.main || p.exports || p.module)), installs = packages.some((p) => Object.keys({ ...p.dependencies, ...p.peerDependencies }).length)
  const anyName = prefixes.has('--'), built = (n) => [...prefixes].some((p) => p !== '--' && n.startsWith(p))
  const family = (n) => n.split('-')[2], families = new Set([...names.keys(), ...locals].map(family))
  for (const [name, places] of wanting) {
    if (names.has(name) || locals.has(name) || setElsewhere.has(name) || built(name)) continue
    const sure = !anyName && (families.has(family(name)) || !installs)
    count('names'); add('names', sure ? 'fault' : 'look', `${name} undefined`, places.slice(0, 1), `${name} is used and never declared: the property that needs it falls back to its inherited or first value, so a background becomes transparent${sure ? '' : '. A package or a script may declare it'}`, `Declare ${name}, or use an existing name`)
  }
  for (const n of names.values()) {
    const here = [{ file: n.file, at: n.at }]
    count('names') // a name whose value is copied by hand is one fault, already counted
    if (!mentioned.has(n.name) && !built(n.name) && !n.theme && !copied.has(n.name)) add('names', library || anyName ? 'look' : 'fault', `${n.name} unused`, here, `${n.name} is declared, and nothing in the files read uses it`, 'Use it where its value is written by hand, or remove it once its other users are checked')
    for (const m of Object.keys(n.system)) if (clean(resolved(n.system[m], m) ?? '') !== clean(resolved(n.values[m], m) ?? '')) add('names', 'look', `${n.name} two ${m} values`, [n.where[m]], `${n.name} has one ${m} value for the setting of the system and another for the switch of the page`, 'Give both the same value')
    const twin = n.kind === 'colour' && n.literal && n.colour && pool('colour').find((o) => o.file === n.file && o.at < n.at && o.literal && o.colour?.a === n.colour.a && distance(o.colour, n.colour) <= JND && (!roleOf(o.name) || !roleOf(n.name) || roleOf(o.name) === roleOf(n.name)) && Object.keys({ ...o.values, ...n.values }).every((m) => m === '' || clean(o.values[m] ?? '') === clean(n.values[m] ?? '')))
    if (twin) add('names', 'look', `${n.name} ~ ${twin.name}`, here, `${n.name} and ${twin.name} hold ${readable(n.colour) === readable(twin.colour) ? 'the same colour' : 'colours the eye can hardly tell apart'}`, 'Keep one, or make one point to the other if both roles are needed')
  }
  for (const l of links) if (!tokens.has(l.to) && ![...tokens.keys()].some((k) => k.startsWith(l.to + '.'))) add('names', 'fault', `${l.name} broken`, [{ file: l.file, at: l.at }], `${l.name} points to {${l.to}}, which no token file declares`, `Declare ${l.to}, or point to an existing name`)
  const tokenValue = (name, depth = 0) => { const l = tokens.get(name); if (l?.length !== 1 || depth > 12) return null; const to = typeof l[0].raw === 'string' && /^\{([^{}]+)\}$/.exec(l[0].raw); return to ? tokenValue(to[1], depth + 1) : l[0].raw }
  for (const [name, list] of tokens) {
    count('names')
    const v = tokenValue(name), css = names.get('--' + name.replace(/\.\$root$/, '').replace(/[.\s]+/g, '-').toLowerCase())
    if (v === null || css?.values[''] === undefined) continue
    const a = parseColour(typeof v === 'string' ? v : v?.hex ?? ''), px = pixels(typeof v === 'string' ? v : `${v?.value}${v?.unit}`)
    if ((a && css.colour && readable(a) !== readable(css.colour)) || (px !== null && css.px !== null && px !== css.px)) add('names', 'fault', `${name} differs`, [{ file: list[0].file, at: list[0].at }], `${name} and ${css.name} should hold the same value, and do not`, 'Correct one of them, then produce the CSS from the tokens if possible')
  }

  /* 5. Readable pairs: text and background of one rule, or two names made to go together. */
  const modes = [...new Set([...names.values()].flatMap((n) => Object.keys(n.values)))].filter((m) => m && m !== '(other)')
  const follows = (n, mode, depth = 0) => !!n && depth < 9 && (mode in n.values || [...(n.values[''] ?? '').matchAll(/--[\w-]+/g)].some(([o]) => follows(names.get(o), mode, depth + 1)))
  const pair = (fg, bg, mode, place, subject, { own = {}, large = false, unsure = false } = {}) => {
    const b = colourOf(bg, mode, own); let f = colourOf(fg, mode, own)
    if (!f || !b || b.a < 1 || !f.a) return
    if (f.a < 1) f = composite(f, b)
    count('contrast')
    const ratio = contrast(f, b), need = large ? 3 : 4.5
    if (ratio >= need) return
    // Often one half of the pair follows the appearance and the other was forgotten: that is the cause.
    const halves = [fg, bg].map((v) => [...v.matchAll(/--[\w-]+/g)].map(([n]) => names.get(n)).filter(Boolean)), moves = halves.map((l) => l.some((n) => follows(n, mode)))
    const still = mode && moves[0] !== moves[1] ? halves[moves[0] ? 1 : 0].find((n) => n.literal)?.name ?? 'the colour written by hand' : null
    const better = nearestReadable(f, b, need), where = mode ? ` in the ${mode} appearance` : ''
    add('contrast', unsure && ratio >= 3 ? 'look' : 'fault', subject + where, [place], `${subject}: text ${readable(f)} on ${readable(b)}${where} has a contrast of ${Math.floor(ratio * 100) / 100}, and needs ${need} (WCAG 2.2, 1.4.3)`, still ? `Only one half of the pair changes in the ${mode} appearance: correct ${still}` : `${better ? `Text ${better} would pass. ` : ''}If a name gives the colour, correct the name`)
  }
  const rules = new Map(), pairs = new Set()
  for (const d of real) {
    if (!d.sel || declaresName(d) || d.ctx.some((c) => c.startsWith('@keyframes'))) continue
    const key = [d.file, d.ctx.join(), d.sel === '(style)' ? lineAt(d.file, d.at) : '', d.sel].join('|'), r = rules.get(key) ?? { sel: d.sel, ctx: d.ctx, own: {} }
    if (d.prop.startsWith('--')) r.own[d.prop] = d.value
    else r[d.prop === 'background-color' ? 'background' : d.prop] = d
    rules.set(key, r)
  }
  for (const r of rules.values()) {
    if (!r.color || !r.background || /url\(|gradient\(/.test(r.background.value) || /:disabled|\[disabled|aria-disabled|\.(is-)?disabled/.test(withoutNot(r.sel))) continue
    const [fg, bg] = [r.color.value, r.background.value].map((v) => v.replace(/\s*!important/, '')), only = modeOf(r.sel, r.ctx)
    const involved = [...`${fg} ${bg} ${Object.values(r.own).join(' ')}`.matchAll(/--[\w-]+/g)].map(([n]) => names.get(n))
    const px = pixels(resolved(r['font-size']?.value) ?? ''), bold = /^(bold|[789]00)$/.test(r['font-weight']?.value ?? '')
    pairs.add(fg + '|' + bg)
    for (const m of only ? [only] : ['', ...modes.filter((x) => involved.some((n) => follows(n, x)))]) pair(fg, bg, m, { file: r.color.file, at: r.color.at }, r.sel, { own: r.own, large: px >= 24 || (px >= 18.66 && bold), unsure: px === null && /\b(h[12]|title|display|hero)\b/.test(r.sel) }) // WCAG: 24 px, or 18.66 px in bold, is large
  }
  // A colour written by hand, readable on the page by default and no longer in another appearance. The page behind is a guess: a look.
  const page = real.filter((d) => /^(html|body|:root)$/.test(d.sel) && /^background(-color)?$/.test(d.prop) && !d.ctx.length).at(-1)?.value
  if (page) for (const r of rules.values()) {
    if (!r.color || modeOf(r.sel, r.ctx) || (r.background && !/^(none|transparent)$/.test(r.background.value)) || /disabled/.test(r.sel)) continue
    const own = colourOf(r.color.value, '', r.own), base = colourOf(page)
    if (!own || !base || own.a < 1 || base.a < 1 || contrast(own, base) < 4.5) continue
    for (const m of modes) {
      const f = colourOf(r.color.value, m, r.own), b = colourOf(page, m)
      if (f && b && b.a === 1 && contrast(f, b) < 4.5) add('contrast', 'look', `${r.sel} on the page in ${m}`, [{ file: r.color.file, at: r.color.at }], `${r.sel}: if this text sits on the page itself, its contrast falls to ${Math.floor(contrast(f, b) * 100) / 100} in the ${m} appearance`, 'Look at the page, then use a name that has a value in each appearance')
    }
  }
  for (const n of pool('colour')) {
    const ground = [n.name.replace(/-foreground$/, ''), n.name.replace(/(^--|-)on-/, '$1'), ...['surface', 'bg', 'background'].map((x) => n.name.replace(/-text$/, '-' + x))].find((x) => x !== n.name && names.get(x)?.kind === 'colour')
    if (ground && !pairs.has(`${ref(n.name)}|${ref(ground)}`)) for (const m of ['', ...modes.filter((x) => follows(n, x) || follows(names.get(ground), x))]) pair(ref(n.name), ref(ground), m, { file: n.file, at: n.at }, `${n.name} on ${ground}`)
  }

  /* 6. Keyboard focus. */
  const withoutFocus = (s) => s.replace(/:focus(-visible|-within)?/g, '').trim()
  // The ring may be drawn by the element, its ::after, its neighbour, or a parent with :has() or :focus-within.
  const replaces = (shownSel, sel) => { const a = withoutFocus(shownSel), b = withoutFocus(sel), last = b.split(/[\s>]+/).at(-1); return a === b || (a.startsWith(b) && /[:+~\s]/.test(a[b.length])) || (/:focus-within/.test(shownSel) && b.startsWith(a)) || (a.includes(`:has(${last})`) && b.startsWith(a.split(':has(')[0])) }
  const shown = real.filter((d) => /:focus/.test(d.sel) && /^(outline|box-shadow|border|background|text-decoration)/.test(d.prop) && !/^(0|none|transparent)(\s*!important)?$/.test(d.value))
  const general = shown.some((d) => split(d.sel, ',').some((s) => /^(\*|:where\(.*\)|:is\(.*\))?:focus(-visible)?$/.test(s.trim())))
  const removed = real.filter((d) => /^outline(-style|-width)?$/.test(d.prop) && /^(0|none|0px)(\s*!important)?$/.test(d.value) && !/:focus:not\(:focus-visible\)/.test(d.sel))
  if (decls.length) count('focus', removed.length + shown.length || 1)
  for (const d of removed) {
    if (shown.some((s) => s.file === d.file && split(d.sel, ',').every((a) => split(s.sel, ',').some((b) => replaces(b, a.trim()))))) continue
    if (split(withoutFocus(d.sel), ',').every((x) => /(^|\s)(main|h[1-6]|dialog|\S*\[tabindex=["']?-1["']?\])$/.test(x.trim()))) continue // only a script moves the focus there
    add('focus', general ? 'look' : 'fault', `${d.sel} outline`, [{ file: d.file, at: d.at }], `${d.sel} removes the focus outline${general ? '. A general :focus-visible rule exists, but this one may win over it' : ', and nothing replaces it: keyboard users no longer see where they are (WCAG 2.2, 2.4.7)'}`, 'Give it a visible :focus-visible style, or delete this line')
  }
  for (const c of classes) if (/(^|[\s:])outline-(none|hidden)\b/.test(c.text) && !/focus(-visible|-within)?:(?!outline-(none|hidden))/.test(c.text)) { count('focus'); add('focus', 'fault', 'outline-none without a focus style', [{ file: c.file, at: c.at }], 'These classes remove the focus outline, and nothing replaces it (WCAG 2.2, 2.4.7)', 'Add a focus-visible: style beside it') }

  /* 7. Components, and whether they are described. One file is one component. */
  const components = []
  for (const [file, text] of files) {
    if (TEST.test(file) || /(^|\/)(pages|app|routes|views|screens|layouts)\//.test(file)) continue
    if (/\.(vue|svelte|astro)$/.test(file) && /^[A-Z]/.test(basename(file))) components.push({ name: basename(file, extname(file)), file, at: 0 })
    if (!/\.[jt]sx$/.test(file)) continue
    const FORM = String.raw`(?:function\s+([A-Z]\w*)|class\s+([A-Z]\w*)\s+extends|const\s+([A-Z]\w*)(?:\s*:[^=\n]+)?\s*=\s*(?:React\.)?(?:forwardRef|memo|styled|async|function|\(|\w+\s*=>))`
    const m = new RegExp(String.raw`export\s+(?:default\s+)?(?:async\s+)?${FORM}`).exec(text) ?? (/export\s*(\{|default)/.test(text) ? new RegExp(String.raw`(?<=^|\n)${FORM}`).exec(text) : null)
    const above = m && /\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*$/.exec(text.slice(0, m.index))
    if (m) components.push({ name: m[1] ?? m[2] ?? m[3], file, at: m.index, comment: !!above && !/licen[cs]e|copyright/i.test(above[0]) })
  }
  const docs = [...files].filter(([f]) => (DOC.test(f) && !GUIDE.test(f) && !/(^|\/)(changelog|licen[cs]e)/i.test(f)) || /\.(stories|story)\.\w+$/.test(f)).map(([, t]) => t)
  for (const c of components) {
    count('described')
    if (!c.comment && !docs.some((t) => new RegExp(`(?<![\\w-])${c.name}(?![\\w-])`).test(t))) add('described', 'fault', `${c.name} undescribed`, [{ file: c.file, at: c.at }], `${c.name} appears in no documentation page or story, and has no comment above it`, 'Say what it is for, list its options, and give one example')
  }

  /* 8. Appearances: dark, light, brands. */
  const looks = modes.filter((m) => pool('colour').some((n) => m in n.values))
  for (const m of looks) for (const n of pool('colour')) {
    if (m in n.values) { count('modes'); if (n.values[''] === undefined && Object.keys(n.values).length === 1) add('modes', 'fault', `${n.name} only in ${m}`, [n.where[m]], `${n.name} has a value in the ${m} appearance and none in the default one`, `Give ${n.name} a default value`); continue }
    // A palette or a brand colour may stay the same. A surface, a text or a border that does was probably forgotten.
    if (n.values[''] === undefined || !n.literal || !roleOf(n.name) || !mentioned.has(n.name) || (m === 'light' && looks.length > 1)) continue
    count('modes'); add('modes', /^(dark|light)$/.test(m) ? 'fault' : 'look', `${n.name} missing in ${m}`, [{ file: n.file, at: n.at }], `${n.name} keeps ${n.values['']} in the ${m} appearance, while other colours change`, `Give it a ${m} value, or accept it in a comment that says why`)
  }

  /* 9. Instructions for agents, and automatic checks. */
  const state = names.size + tokens.size + components.length ? 'found' : 'none'
  if (state === 'found') {
    const every = [...outer, ...files], guides = every.filter(([f]) => GUIDE.test(f)), said = guides.map(([, t]) => t).join('\n'), guide = guides[0]?.[0] ?? 'AGENTS.md', absent = (file) => [{ file, line: null }]
    const homes = {}; for (const { file } of [...names.values(), ...[...tokens.values()].flat()]) homes[file] = (homes[file] ?? 0) + 1
    const home = Object.keys(homes).sort((a, b) => homes[b] - homes[a]), folders = [...new Set(components.map((c) => c.file.split('/').at(-2)).filter(Boolean))]
    count('guide', 1 + (home.length > 0) + (components.length > 0))
    if (!guides.length) add('guide', 'fault', 'no instructions', absent(guide), 'No file tells a coding agent how to work here (AGENTS.md, CLAUDE.md, DESIGN.md or an equivalent)', 'Add a short one: where the values are, where the components are, what to avoid')
    if (home.length && !home.some((h) => said.includes(basename(h)))) add('guide', 'fault', 'values not indicated', absent(guide), `No instruction names the file that holds the values, ${home[0]}`, 'Name it, and say that values come from there')
    if (components.length && !folders.some((f) => said.includes(f + '/'))) add('guide', 'fault', 'components not indicated', absent(guide), 'No instruction names the folder that holds the components', 'Name it, and ask to look there before creating a component')
    const checks = every.filter(([f]) => CI.test(f)), manifest = every.filter(([f]) => /(^|\/)package\.json$/.test(f)).map(([, t]) => t).join('\n')
    // A workflow often says "npm run lint:css": follow that name into package.json.
    const scripts = [...manifest.matchAll(/"([\w:.-]+)"\s*:\s*"([^"]*)"/g)].filter((m) => TOOL.test(m[2]) && /\s/.test(m[2])).map((m) => m[1])
    const runs = (t) => TOOL.test(t) || scripts.some((s) => new RegExp(`run\\s+${s.replaceAll('.', '\\.')}(?![\\w:-])`).test(t))
    count('pull', 2)
    if (!scripts.length && !checks.some(([, t]) => runs(t))) add('pull', 'fault', 'no check', absent('package.json'), 'No style, accessibility or visual check was found in the scripts or the automatic checks', 'Add one, for example this script with --since')
    if (!checks.some(([f, t]) => runs(t) && (!f.includes('.github/') || /pull_request/.test(t)))) add('pull', 'fault', 'not on pull requests', absent('.github/workflows'), 'No such check runs when someone proposes a change', 'Run it on each pull request, on the new problems only')
  }

  /* 10. The points: what is lost is the share of faulty items. */
  if (skip.length) findings.splice(0, Infinity, ...findings.filter((f) => !skip.includes(f.check)))
  const scale = SCALE.map((s) => {
    const none = (why) => ({ ...s, state: 'not examined', why }), scored = (n, faulty) => ({ ...s, state: 'examined', items: n, faulty, lost: s.points * faulty / n })
    if (skip.includes(s.key)) return none('left out on request')
    if (s.by === 'script') return items[s.key] ? scored(items[s.key], Math.min(items[s.key], findings.filter((f) => f.check === s.key && f.level === 'fault').reduce((n, f) => n + f.places.length, 0))) : none({ modes: 'there is only one appearance', described: 'no component file was found', contrast: 'no rule declares both a text and a background' }[s.key] ?? 'nothing of this kind was found')
    const j = judged?.[s.key]
    if (!j) return none('the agent has not examined it yet')
    if (j.not_examined) return none(j.not_examined)
    for (const f of j.findings) findings.push({ check: s.key, level: 'fault', subject: f.item, reason: f.reason, repair: f.repair, file: f.file, line: f.line, places: [{ file: f.file, line: f.line }] })
    return scored(j.examined.length, new Set(j.findings.map((f) => f.item)).size)
  })
  const examined = scale.filter((l) => l.state === 'examined'), base = examined.reduce((n, l) => n + l.points, 0), lost = examined.reduce((n, l) => n + l.lost, 0)
  for (const l of examined) {
    const mine = findings.filter((f) => f.check === l.key && f.level === 'fault'), total = mine.reduce((n, f) => n + f.places.length, 0)
    // Several remarks on one component share the cost of that component.
    for (const f of mine) f.cost = 100 / base * l.lost * (l.by === 'script' ? f.places.length / total : 1 / l.faulty / mine.filter((x) => x.subject === f.subject).length)
  }
  const inventory = [...uses.values()].map((u) => ({ kind: u.kind, value: u.kind === 'colour' ? readable(u.compare) : u.value, count: u.places.length, names: pool(u.kind).filter((n) => gap(u, n) === 0).map((n) => n.name), almost: u.kind === 'colour' ? [...uses.values()].filter((o) => o !== u && o.kind === 'colour' && o.compare.a === u.compare.a && distance(o.compare, u.compare) <= JND).map((o) => readable(o.compare)) : [], props: [...new Set(u.places.map((p) => p.prop))], file: u.places[0].file, line: lineAt(u.places[0].file, u.places[0].at) }))
    .sort((a, b) => a.kind.localeCompare(b.kind) || b.count - a.count)
  return {
    state, score: state === 'none' || !base ? null : round(100 * (1 - lost / base), 1), base, scale, findings, accepted, notes, inventory, modes: looks,
    components: components.map((c) => ({ name: c.name, file: c.file, line: lineAt(c.file, c.at) })),
    names: [...[...names.values()].map((n) => ({ name: n.name, kind: n.kind, file: n.file, line: lineAt(n.file, n.at), values: n.values })), ...[...tokens].map(([name, [t]]) => ({ name, kind: t.type ?? null, file: t.file, line: lineAt(t.file, t.at), values: { '': t.raw } }))],
  }
}

/** Findings that one gesture corrects. First what is simply broken, then what stops people, then a broken appearance, then the most points. */
export function repairs(findings) {
  const rank = (f) => ['contrast', 'focus', 'behaviour'].includes(f.check) ? 1 : /undefined$/.test(f.subject) ? 0 : /broken$/.test(f.subject) ? 1 : f.check === 'modes' ? 2 : 3, groups = new Map()
  for (const f of findings) {
    if (f.level !== 'fault') continue
    const alone = ['contrast', 'focus', 'modes'].includes(f.check), key = [f.check, f.repair, alone ? f.subject : ''].join('|'), g = groups.get(key) ?? { check: f.check, repair: f.repair, rank: rank(f), cost: 0, findings: [] }
    g.cost += f.cost ?? 0; g.findings.push(f); groups.set(key, g)
  }
  for (const g of groups.values()) {
    const n = g.findings.length - 1
    g.reason = g.repair === UNNAMED && n ? `${n + 1} values repeat and have no name: ${g.findings.sort((a, b) => b.places.length - a.places.length).map((f) => `${f.subject.split(' unnamed')[0]} × ${f.places.length}`).join(', ')}` : g.findings[0].reason + (n ? ` (and ${n} similar)` : '')
  }
  return [...groups.values()].sort((a, b) => a.rank - b.rank || b.cost - a.cost)
}

/** What is new between two states. Lines move, so a problem is recognised by what it is. */
export function added(now, before) {
  const key = (f) => [f.check, f.level, f.subject].join('|'), old = new Map(before.findings.map((f) => [key(f), f.places])), sign = (p) => [p.file, p.sel, p.prop].join('|'), out = []
  for (const f of now.findings) {
    if (f.check === 'guide' || f.check === 'pull') continue
    const was = old.get(key(f)) ?? [], signs = was.map(sign)
    const fresh = f.places.filter((p) => { const i = signs.indexOf(sign(p)); if (i < 0) return true; signs.splice(i, 1); return false }).slice(0, Math.max(0, f.places.length - was.length)) // moved is not new
    if (fresh.length) out.push({ ...f, places: fresh, file: fresh[0].file, line: fresh[0].line })
  }
  return out
}
