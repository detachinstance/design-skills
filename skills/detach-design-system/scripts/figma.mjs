// Compares what an agent read in a Figma file with the names and components of the code. No access to Figma here.
import { sameIdea } from './audit.mjs'
import { composite, contrast, parseColour, readable } from './colour.mjs'

/** Joins the answers saved one by one. An answer may also be the plain list { "color/action": "#1d4ed8" } that Figma's own tool gives. */
export function joinFigma(answers) {
  const out = { variables: [], components: [], loose: [], pages: [], partial: false }
  for (const [file, a] of answers) {
    if (!a || typeof a !== 'object' || Array.isArray(a)) throw new Error(`${file}: it must hold one object.`)
    const known = ['variables', 'components', 'loose', 'page', 'next'].some((k) => k in a)
    if (!known) { // only what one selection uses: absence proves nothing
      const rows = Object.entries(a).filter(([, v]) => ['string', 'number'].includes(typeof v))
      if (!rows.length) throw new Error(`${file}: neither an answer of read-figma.js nor a list of variables.`)
      out.partial = true; out.variables.push(...rows.map(([name, v]) => ({ name, values: { '': v } }))); continue
    }
    for (const k of ['variables', 'components', 'loose']) { if (a[k] !== undefined && !Array.isArray(a[k])) throw new Error(`${file}: "${k}" must be a list.`); out[k].push(...(a[k] ?? [])) }
    if (a.page) out.pages.push(a.page)
    if (a.next && ![...answers].some(([, b]) => b?.from === a.next && b?.page === a.page)) { out.partial = true; out.unfinished = true }
  }
  const once = (l, key) => [...new Map(l.map((x) => [key(x), x])).values()]
  out.variables = once(out.variables, (v) => (v.collection ?? '') + '|' + v.name); out.components = once(out.components, (c) => c.id ?? c.name)
  return out
}

const word = (s) => String(s).replace(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase().replace(/[^a-z\d]+/g, '')
const plainName = (n) => word(n.split('/').at(-1).replace(/component$/i, ''))
const PASSING = /^(state|states|état|etat|status-?hover|interaction|hover|pressed|focus(ed)?)$/i // Figma draws them, the browser produces them
const CONTENT = /^(label|text|title|children|content|icon|show|has|left|right|leading|trailing|instance|swap)/i
const value = (v) => { const c = typeof v === 'string' ? parseColour(v) : null; if (c) return readable(c); const n = /^(-?[\d.]+)(px|rem)?$/.exec(String(v).trim()); return n ? +n[1] * (n[2] === 'rem' ? 16 : 1) : null }
const LIKE = [['dark', /dark|night|sombre/i], ['light', /light|day|clair/i]]

// A text size of 12 is not a space of 12: the name of the variable must speak of the same thing.
const KIN = { colour: /./, space: /spac|gap|padding|margin|inset/i, corner: /radius|corner|round/i, 'text size': /font-?size|(text|type)[^/]*size|size[^/]*(text|font)|^(text|type)\//i }
function byHand(figma, add) {
  const holder = (l) => {
    const k = value(l.value), near = k === null ? [] : figma.variables.filter((v) => typeof k === 'string' || KIN[l.kind]?.test(v.name)).map((v) => { const all = Object.entries(v.values ?? {}), has = all.filter(([, x]) => value(x) === k).map(([m]) => m); return { v, has, every: has.length === all.length } }).filter((x) => x.has.length)
    const best = near.find((x) => x.every) ?? near[0]
    return best && best.v.name + (best.every ? '' : ` in ${best.has.join(', ')}`)
  }
  for (const l of figma.loose) { const name = holder(l); if (name || l.count >= 3) add('by hand in Figma', `${l.kind} ${l.value}`, `${l.kind} ${l.value} is set by hand ${l.count === 1 ? 'once' : `${l.count} times`}${name ? `, and ${name} has this value` : `, and no ${l.kind} variable has it`}. First: ${l.first}`) }
}

/** The file by itself, without any code: contrasts in every mode, states, values set by hand. */
export function studyFigma(figma) {
  const out = [], add = (kind, item, text) => out.push({ kind, item, text }), groups = Map.groupBy(figma.variables, (v) => v.collection ?? ''), tail = (v) => v.name.split('/').at(-1).toLowerCase()
  let pairs = 0
  for (const list of groups.values()) {
    const by = new Map(list.filter((v) => typeof value(Object.values(v.values ?? {})[0]) === 'string').map((v) => [v.name.toLowerCase(), v])), modes = [...new Set(list.flatMap((v) => Object.keys(v.values ?? {})))]
    const ratios = (fg, bg, need) => modes.map((m) => {
      let f = parseColour(String(fg.values[m] ?? '')); const b = parseColour(String(bg.values[m] ?? ''))
      if (!f || !b || b.a < 1 || !f.a) return null
      if (f.a < 1) f = composite(f, b)
      pairs++
      return { m, r: Math.floor(contrast(f, b) * 100) / 100 }
    }).filter((x) => x && x.r < need)
    const say = (kind, fg, bg, need, more = '') => { const low = ratios(fg, bg, need); if (low.length) add(kind, `${fg.name} on ${bg.name}`, `${fg.name} on ${bg.name}: ${low.map((x) => `${x.r}${modes.length > 1 ? ` in ${x.m}` : ''}`).join(', ')}, for ${need} needed${more}`) }
    const surfaces = [...by.values()].filter((v) => /^(surface|background|bg|canvas|card|popover)$/.test(tail(v)))
    for (const v of by.values()) {
      const t = tail(v), rootOf = (x) => x.name.toLowerCase().slice(0, -tail(x).length), root = rootOf(v), around = surfaces.filter((s) => rootOf(s) === root), bare = /^(.+)-(?:fg|foreground)$/.exec(t)?.[1] ?? /^on-(.+)$/.exec(t)?.[1], ground = bare && (by.get(root + bare) ?? by.get(`${root}${bare}-bg`)) // color/dark/ink goes on color/dark/surface
      if (/disabled/.test(t)) continue // WCAG leaves them out
      if (ground) say('pair', v, ground, 4.5)
      if (/^((ink|text|fg|foreground)(-(muted|soft|subtle|secondary|quiet))?|muted-foreground)$/.test(t)) for (const s of around) say('text', v, s, 4.5)
      else if (/^(focus|ring|focus-ring)$/.test(t)) for (const s of around) say('line', v, s, 3, ' to see the focus')
      else if (/^(input|border-(input|field|strong))$/.test(t)) for (const s of around) say('line', v, s, 3, ' if this line is what shows the field')
    }
  }
  const drawn = figma.components.filter((c) => !/^[._]/.test(c.name.split('/').at(-1))), icons = drawn.filter((c) => c.name.includes('/') && !Object.keys(c.options ?? {}).length) // icons and pictures kept as components, by family
  for (const c of drawn) {
    const states = Object.entries(c.options ?? {}).filter(([k, o]) => PASSING.test(k) && o.values).flatMap(([, o]) => o.values)
    if (states.some((s) => /hover|press|survol|clic/i.test(s)) && !states.some((s) => /focus/i.test(s))) add('focus', c.name, `${c.name} has ${states.join(', ')}, and no focus state. If nothing else shows it, nobody designed what keyboard users see (WCAG 2.4.7)`)
    if (c.broken) add('broken', c.name, `${c.name}: two variants have the same options, and Figma cannot tell them apart`)
    if (!c.described && !icons.includes(c)) add('no description', c.name, `${c.name} has no description: nobody learns there when to use it`)
  }
  byHand(figma, add)
  return { read: { variables: figma.variables.length, components: drawn.length - icons.length, icons: icons.length, pages: [...new Set(figma.pages)], unfinished: !!figma.unfinished, partial: figma.partial, pairs }, findings: out }
}
const TITLES = { pair: 'Colours made to go together, and too pale', text: 'Texts too pale on a surface', line: 'Lines too pale on a surface', focus: 'No focus state', broken: 'Broken variants', 'by hand in Figma': 'Values set by hand', 'no description': 'Without a description' }
export function tellStudy(r, all) {
  const lines = [`Figma alone: ${r.read.variables} variables, ${r.read.components} components and ${r.read.icons} icons or pictures read${r.read.pages.length ? `, pages: ${r.read.pages.join(', ')}` : ''}. ${r.read.pairs} contrasts measured.`]
  if (r.read.unfinished) lines.push('The reading stopped before the end ("next"): this speaks only of what was read.')
  for (const [k, title] of Object.entries(TITLES)) {
    const l = r.findings.filter((d) => d.kind === k)
    if (l.length) lines.push(`\n${title}: ${l.length}`, ...l.slice(0, all ? Infinity : 8).map((d) => `  · ${d.text}`), ...(l.length > 8 && !all ? [`  … ${l.length - 8} more: --all`] : []))
  }
  lines.push('\nNo score here. A contrast between two variables matters only if they are used together: look at the screens.')
  return lines.join('\n')
}

/** figma: what joinFigma gives. code: what audit gives. Returns differences, without a judgement on who is right. */
export function compareFigma(figma, code) {
  const out = [], add = (kind, item, text, place) => out.push({ kind, item, text, ...(place && { file: place.file, line: place.line }) })
  const matched = new Set(), ideas = new Map()
  for (const n of code.names) { const k = sameIdea(n.name); if (k) ideas.set(k, [...(ideas.get(k) ?? []), n]) }
  // A role may point to another name: follow it to a value.
  const byName = new Map(code.names.map((n) => [n.name, n]))
  const worth = (raw, mode, depth = 0) => {
    if (raw === undefined || depth > 9) return null
    const to = /^var\(\s*([^),]+)\)$|^(\$[\w-]+)$|^\{([^{}]+)\}$/.exec(String(raw).trim())
    if (!to) return value(typeof raw === 'object' ? raw?.hex ?? `${raw?.value}${raw?.unit ?? ''}` : raw)
    const name = (to[1] ?? to[2] ?? to[3]).replace(/^(swift|kotlin|dart|android|rn):/, ''), n = byName.get(name)
    return n ? worth(n.values[mode] ?? n.values[''], mode, depth + 1) : null
  }
  const seen = new Set()
  for (const v of figma.variables) {
    const told = Object.values(v.code ?? {}).map((x) => /--[\w-]+/.exec(x)?.[0] ?? x), exact = code.names.filter((n) => told.includes(n.name))
    const list = exact.length ? exact : ideas.get(sameIdea(v.name)) ?? []
    if (told.length && !exact.length && code.names.some((n) => n.platform === 'web') && told.some((t) => t.startsWith('--'))) add('name', v.name, `Figma says that its name in the code is ${told.find((t) => t.startsWith('--'))}, and the code has no such name`)
    if (!list.length) { const [first] = Object.values(v.values ?? {}); if (!v.hidden && value(first) !== null) add('only in Figma', v.name, `${v.name} (${value(first)}) has no name in the code`); continue }
    const modes = Object.keys(v.values ?? {}), base = modes.find((m) => LIKE[1][1].test(m)) ?? modes[0]
    for (const n of list) {
      matched.add(n)
      for (const m of modes) {
        const its = m === base ? (n.values[''] !== undefined ? '' : 'light') : LIKE.find(([, re]) => re.test(m))?.[0] ?? word(m), a = value(v.values[m]), raw = n.values[its] ?? (Object.keys(n.values).find((x) => word(x) === its) && n.values[Object.keys(n.values).find((x) => word(x) === its)])
        if (raw === undefined && m !== base) { if (code.modes.includes(its) && a !== null && a !== value(v.values[base]) && !/^(var\(|\$|\{)/.test(String(n.values['']))) add('appearance', `${v.name} ${m}`, `${v.name} has a ${m} value in Figma (${a}), and ${n.name} has none in the code`, n); continue }
        const b = worth(raw, its), key = `${v.name}|${n.name}|${a}|${b}`
        if (a === null || b === null || typeof a !== typeof b || seen.has(key)) continue
        seen.add(key)
        if (typeof a === 'number' ? Math.abs(a - b) > 0.01 : a !== b) add('value', `${v.name} ${m}`, `${v.name}${modes.length > 1 ? ` in ${m}` : ''} is ${a} in Figma, and ${n.name} is ${b} in the code`, n)
      }
    }
  }
  if (!figma.partial && figma.variables.length) {
    const kinds = new Set(figma.variables.map((v) => typeof value(Object.values(v.values ?? {})[0])))
    for (const n of code.names) if (!matched.has(n) && !['size', 'family'].includes(n.kind) && kinds.has(n.kind === 'colour' || n.kind === 'color' ? 'string' : 'number') && !/^\$_/.test(n.name) && n.kind) add('only in code', n.name, `${n.name} has no variable in Figma`, n)
  }

  /* Values set by hand on a layer. */
  byHand(figma, add)

  /* Components. */
  const drawn = figma.components.filter((c) => !/^[._]/.test(c.name.split('/').at(-1))), mine = new Map(code.components.map((c) => [plainName(c.name), c])), met = new Set()
  for (const c of drawn) {
    const k = plainName(c.name), told = c.code && code.components.find((x) => x.name === c.code || x.file.endsWith(c.code)), one = told || mine.get(k) || mine.get([...mine.keys()].find((x) => x.endsWith(k) && x.length - k.length <= 4 && k.length > 3)) // DsButton, NcButton
    if (!c.described) add('no description', c.name, `${c.name} has no description in Figma: nobody learns there when to use it`)
    if (!one) { if (code.components.length) add('only in Figma', c.name, `${c.name} is drawn, and no component of the code has this name`); continue }
    met.add(one)
    if (!one.options) continue
    for (const [raw, o] of Object.entries(c.options ?? {})) {
      const name = raw.replace(/#[\d:]+$/, '').trim(), its = one.options.find((x) => word(x.name) === word(name) || word(x.name) === 'is' + word(name) || 'is' + word(x.name) === word(name))
      if (PASSING.test(name) || o.type !== 'VARIANT') { continue }
      if (!its) { const near = one.options.filter((x) => x.values && o.values?.some((v) => x.values.some((y) => word(y) === word(v)))); if (!CONTENT.test(name)) add('option', `${c.name} ${name}`, `${c.name} has ${name} in Figma (${(o.values ?? []).join(', ')}), and ${one.name} has no option of that name${near.length ? `. ${near[0].name} holds similar values` : ''}`, one); continue }
      if (!its.values || !o.values) continue
      const left = o.values.filter((v) => !its.values.some((y) => word(y) === word(v)) && !/^(default|none|true|false)$/i.test(v)), right = its.values.filter((y) => !o.values.some((v) => word(y) === word(v)))
      if (left.length) add('option', `${c.name} ${name}`, `${c.name}: ${name} = ${left.join(', ')} exists in Figma only`, one)
      if (right.length) add('option', `${c.name} ${name}`, `${one.name}: ${its.name} = ${right.join(', ')} exists in the code only`, one)
    }
  }
  if (!figma.partial && drawn.length) for (const c of code.components) if (!met.has(c)) add('only in code', c.name, `${c.name} is in the code, and is not drawn in the pages read`, c)
  return { read: { variables: figma.variables.length, components: drawn.length, pages: figma.pages, unfinished: !!figma.unfinished, partial: figma.partial }, agree: { variables: figma.variables.filter((v) => (ideas.get(sameIdea(v.name)) ?? []).length).length, components: met.size }, differences: out }
}

export const ORDER = ['value', 'appearance', 'option', 'name', 'by hand in Figma', 'only in Figma', 'only in code', 'no description']
const HEAD = { value: 'Different values', appearance: 'An appearance only Figma has', option: 'Options that differ', name: 'A code name that does not exist', 'by hand in Figma': 'Values set by hand in Figma', 'only in Figma': 'Only in Figma', 'only in code': 'Only in the code', 'no description': 'Without a description in Figma' }
export function tellFigma(r, all) {
  const lines = [`Figma and the code: ${r.read.variables} variables and ${r.read.components} components read${r.read.pages.length ? `, pages: ${r.read.pages.join(', ')}` : ''}. ${r.agree.variables} variables and ${r.agree.components} components exist on both sides.`]
  if (r.read.unfinished) lines.push('The reading stopped before the end ("next"): what is missing from one side is not listed.')
  else if (r.read.partial) lines.push('Only a part of the file was read: what is missing from Figma is not listed.')
  for (const k of ORDER) {
    const l = r.differences.filter((d) => d.kind === k)
    if (l.length) lines.push(`\n${HEAD[k]}: ${l.length}`, ...l.slice(0, all ? Infinity : 8).map((d) => `  · ${d.text}${d.file ? ` (${d.file}:${d.line})` : ''}`), ...(l.length > 8 && !all ? [`  … ${l.length - 8} more: --all`] : []))
  }
  lines.push(r.differences.length ? '\nNo point is lost here. Neither side is right by default: ask which one decides.' : '\nNo difference found in what was read.')
  return lines.join('\n')
}
