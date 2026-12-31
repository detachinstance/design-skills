// Runs inside Figma, through an MCP tool that accepts Plugin API code. Only reads: it creates, changes and deletes nothing.
// Set the three values, send the whole file, save the answer as JSON. "next" in the answer means: send again with FROM = next.
const PART = 'variables' // 'pages', 'variables', 'components' or 'layers'
const PAGE = '' // the id of one page, for 'components' and 'layers'
const FROM = 0
const ROOM = 15000 // characters in one answer

const hex = (c, o = 1) => '#' + [c.r, c.g, c.b, ...((c.a ?? 1) * o < 1 ? [(c.a ?? 1) * o] : [])].map((n) => Math.round(n * 255).toString(16).padStart(2, '0')).join('')
const cut = (key, list, more = {}) => {
  let size = 0, i = FROM
  for (; i < list.length; i++) { size += JSON.stringify(list[i]).length + 1; if (size > ROOM && i > FROM) break }
  return { ...more, from: FROM, total: list.length, ...(i < list.length && { next: i }), [key]: list.slice(FROM, i) }
}

if (PART === 'pages') return figma.root.children.map((p) => ({ id: p.id, name: p.name }))

if (PART === 'variables') {
  const collections = new Map(), known = new Map(), list = []
  for (const c of await figma.variables.getLocalVariableCollectionsAsync()) collections.set(c.id, c)
  const collectionOf = async (id) => { if (!collections.has(id)) collections.set(id, await figma.variables.getVariableCollectionByIdAsync(id)); return collections.get(id) }
  const variable = async (id) => { if (!known.has(id)) known.set(id, await figma.variables.getVariableByIdAsync(id)); return known.get(id) }
  // Follows a variable that points to another, in the mode of the same name if there is one.
  const plain = async (v, modeId, modeName, depth = 0) => {
    const c = await collectionOf(v.variableCollectionId), mode = c?.modes.find((m) => m.modeId === modeId) ?? c?.modes.find((m) => m.name === modeName)
    const x = v.valuesByMode[mode?.modeId ?? c?.defaultModeId]
    if (x?.type === 'VARIABLE_ALIAS') { const to = depth < 10 && await variable(x.id); return to ? plain(to, null, modeName, depth + 1) : null }
    return x && typeof x === 'object' && 'r' in x ? hex(x) : x ?? null
  }
  for (const c of [...collections.values()]) for (const id of c.variableIds) {
    const v = await variable(id)
    if (!v || v.resolvedType === 'BOOLEAN') continue
    const values = {}
    for (const m of c.modes) values[m.name] = await plain(v, m.modeId, m.name)
    list.push({ name: v.name, collection: c.name, values, ...(Object.keys(v.codeSyntax ?? {}).length && { code: v.codeSyntax }), ...(v.description && { described: true }), ...(v.hiddenFromPublishing && { hidden: true }) })
  }
  return cut('variables', list)
}

const page = await figma.getNodeByIdAsync(PAGE)
if (page?.type !== 'PAGE') return { error: 'PAGE must be the id of a page: ask for PART = "pages" first' }
await figma.setCurrentPageAsync(page)

if (PART === 'components') {
  const list = page.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] }).filter((n) => n.type === 'COMPONENT_SET' || n.parent?.type !== 'COMPONENT_SET').map((n) => {
    const options = {}
    let broken
    try { for (const [k, o] of Object.entries(n.componentPropertyDefinitions)) options[k] = { type: o.type, ...(o.variantOptions && { values: o.variantOptions }) } } catch { broken = true } // two variants with the same options
    return { id: n.id, name: n.name, options, ...(n.description?.trim() && { described: true }), ...(broken && { broken }) }
  })
  return cut('components', list, { page: page.name })
}

// Values set by hand: neither a variable nor a style.
const loose = new Map()
const note = (kind, value, node) => { const k = kind + value, l = loose.get(k) ?? { kind, value, count: 0, first: `${node.name} (${node.id})` }; l.count++; loose.set(k, l) }
const inInstance = (n) => { for (let p = n.parent; p && p.type !== 'PAGE'; p = p.parent) if (p.type === 'INSTANCE') return true; return false }
for (const n of page.findAllWithCriteria({ types: ['FRAME', 'COMPONENT', 'RECTANGLE', 'ELLIPSE', 'TEXT'] })) {
  if (n.visible === false || inInstance(n)) continue
  for (const [key, style] of [['fills', 'fillStyleId'], ['strokes', 'strokeStyleId']]) {
    const paints = n[key]
    if (!Array.isArray(paints) || (typeof n[style] === 'string' && n[style])) continue
    for (const p of paints) if (p.type === 'SOLID' && p.visible !== false && !p.boundVariables?.color) note('colour', hex(p.color, p.opacity ?? 1), n)
  }
  const bound = n.boundVariables ?? {}
  if ('layoutMode' in n && n.layoutMode !== 'NONE') for (const k of ['itemSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']) if (typeof n[k] === 'number' && n[k] > 2 && !bound[k]) note('space', n[k], n)
  if (typeof n.cornerRadius === 'number' && n.cornerRadius > 2 && n.cornerRadius < 500 && !bound.topLeftRadius && !bound.cornerRadius) note('corner', n.cornerRadius, n)
  if (n.type === 'TEXT' && typeof n.fontSize === 'number' && !n.textStyleId && !bound.fontSize) note('text size', n.fontSize, n)
}
return cut('loose', [...loose.values()].sort((a, b) => b.count - a.count), { page: page.name })
