// Subtitles as data: read, write, cut, check. Used by the command line and by the preview page, so nothing here depends on Node.js.
const NB = '\u00a0'
const set = (s) => new Set(s.split(' '))
// Words that belong to what follows. HARD ones are reported, SOFT ones are only avoided when cutting.
const HARD = {
  fr: set('le la les un une des du de au aux ce cet cette ces mon ton ma ta sa mes tes ses notre votre nos vos leur leurs à dans par sur sous avec sans chez vers entre et ou mais donc ni car que qui dont ne quel quelle quels quelles'),
  en: set('a an the of to in on at by for from with into my your his its our their and or but nor that which who whose if because very'),
}
const SOFT = {
  fr: set('je tu il elle on nous vous ils elles me te se en y son pour si comme quand où est sont a ont ai as avons avez suis était avait aura sera peut doit va très plus chaque tout toute tous toutes'),
  en: set('i you he she we they it is are was were be been has have had do does did will would can could should must may might not this these those as than when where such'),
}
export const LIMITS = { chars: 42, lines: 2, shortest: 1, longest: 7, gap: 0.1 }
export const limitsFor = (language, more = {}) => ({ ...LIMITS, speed: language === 'en' ? 20 : 17, ...Object.fromEntries(Object.entries(more).filter(([, v]) => v !== undefined)) })

export const plain = (t) => t.replace(/<\/?(?:[ibu]|c|v|font|lang)(?:[ .][^>]*)?>/gi, '')
export const key = (w) => w.toLowerCase().replace(/[’']/g, "'").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
const split = (t) => t.split(/[ \t\r\n]+/).filter(Boolean)
const round = (n) => Math.round(n * 1000) / 1000

export function guess(text) {
  const n = { fr: 0, en: 0 }
  for (const w of split(text)) for (const l of ['fr', 'en']) if (HARD[l].has(key(w))) n[l]++
  return n.fr + n.en === 0 ? 'other' : n.fr >= n.en ? 'fr' : 'en'
}

// Spaces that must not become a line break.
export function tidy(text, language) {
  let t = text.replace(/[ \t]+/g, ' ').trim()
  if (language !== 'fr') return t.replace(/ +([,.;:?!])(?=\s|$)/g, '$1')
  return t.replace(/ +([,.])(?=\s|$)/g, '$1')
    .replace(/([\p{L}\p{N}»)"%€$])[ \u00a0\u202f]*([?!;:]+)(?=[\s»)]|$)/gu, `$1${NB}$2`)
    .replace(/«[ \u00a0\u202f]*/g, `«${NB}`).replace(/[ \u00a0\u202f]*»/g, `${NB}»`)
    .replace(/(?<![\d\u00a0])(\d{1,3}) (?=\d{3}(?!\d))/g, `$1${NB}`).replace(/(\d) (?=[%€$])/g, `$1${NB}`)
}

const clock = (s, mark) => { const ms = Math.round(s * 1000), p = (n, l = 2) => String(n).padStart(l, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${mark}${p(ms % 1000, 3)}` }
export const shortClock = (s) => `${Math.floor(s / 60)}:${(Math.floor(s * 10) / 10 % 60).toFixed(1).padStart(4, '0')}`
const TIME = /^\s*(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})(?:\s.*)?$/
const seconds = (h, m, s, f) => (+h || 0) * 3600 + +m * 60 + +s + +f.padEnd(3, '0') / 1000

export function parse(source) {
  const vtt = /^\ufeff?WEBVTT/.test(source), cues = []
  const blocks = source.replace(/^\ufeff/, '').replace(/\r\n?/g, '\n').split(/\n[ \t]*\n+/)
  for (const [i, block] of blocks.entries()) {
    const lines = block.split('\n').filter((l) => l.trim())
    if (!lines.length || (vtt && (i === 0 || /^(NOTE|STYLE|REGION)\b/.test(lines[0])) && !lines.some((l) => TIME.test(l)))) continue
    const at = lines.findIndex((l) => TIME.test(l))
    if (at < 0 || at > 1) throw new Error(`This block has no readable time: "${lines[0].slice(0, 60)}"`)
    const m = lines[at].match(TIME)
    let text = lines.slice(at + 1).map((l) => l.trim()).join('\n')
    if (vtt) text = text.replace(/&nbsp;/g, NB).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    cues.push({ start: seconds(m[1], m[2], m[3], m[4]), end: seconds(m[5], m[6], m[7], m[8]), text })
  }
  if (!cues.length) throw new Error('No subtitle found in this file.')
  return cues
}
const oneBlock = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean).join('\n')
export const toSrt = (cues) => cues.map((c, i) => `${i + 1}\n${clock(c.start, ',')} --> ${clock(c.end, ',')}\n${oneBlock(c.text)}\n`).join('\n')
export const toVtt = (cues) => 'WEBVTT\n\n' + cues.map((c) => `${clock(c.start, '.')} --> ${clock(c.end, '.')}\n${oneBlock(c.text).replace(/&/g, '&amp;').replace(/<(?!\/?[ibu]>)/g, '&lt;').replace(/-->/g, '--&gt;')}\n`).join('\n')

// A subtitle file made elsewhere has no time for each word: share the time of the subtitle by length.
export const wordsOf = (cues) => cues.flatMap((c) => share(split(plain(c.text)), c.start, c.end))
function share(texts, start, end) {
  const total = texts.reduce((n, t) => n + t.length, 0)
  let at = start
  return texts.map((text) => { const from = at; at += (end - start) * text.length / total; return { text, start: round(from), end: round(at) } })
}

// A mark alone ("?", "»") belongs to the word before it, an opening one to the word after.
export function join(words, language) {
  const out = [], pieces = words.some((w) => /^\s/.test(w.text)) // recognition writes "l" then "'heure": a word starts with a space
  let open = null
  for (const w of words) {
    const text = w.text.trim()
    if (!text) continue
    if (pieces && out.length && !open && !/^\s/.test(w.text)) { const last = out.at(-1); last.text += text; last.end = w.end; continue }
    if (/^[«“(]+$/.test(text)) { open = { ...w, text }; continue }
    const last = out.at(-1)
    if (last && !/[\p{L}\p{N}«“(]/u.test(text)) { last.text = tidy(`${last.text} ${text}`, language); last.end = w.end; continue }
    out.push(open ? { ...w, text: tidy(`${open.text}${language === 'fr' ? ' ' : ''}${text}`, language), start: open.start } : { ...w, text })
    open = null
  }
  return out
}

// The differences between two lists, as [from A, to A, from B, to B]. Myers' method: fast when little has changed.
export function changes(a, b, most = Infinity) {
  const n = a.length, m = b.length, trail = []
  let v = new Map([[1, 0]]), done = false
  for (let d = 0; d <= n + m && !done; d++) {
    if (d > most) return null
    trail.push(new Map(v))
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && (v.get(k - 1) ?? -1) < (v.get(k + 1) ?? -1)) ? v.get(k + 1) : v.get(k - 1) + 1
      while (x < n && x - k < m && a[x] === b[x - k]) x++
      v.set(k, x)
      if (x >= n && x - k >= m) { done = true; break }
    }
  }
  const same = []
  let x = n, y = m
  for (let d = trail.length - 1; d >= 0; d--) {
    const v = trail[d], k = x - y, up = k === -d || (k !== d && (v.get(k - 1) ?? -1) < (v.get(k + 1) ?? -1)), px = v.get(up ? k + 1 : k - 1), py = px - (up ? k + 1 : k - 1)
    while (x > px && y > py && x > 0 && y > 0) { same.push([x - 1, y - 1]); x--; y-- }
    x = px; y = py
  }
  same.reverse().push([n, m])
  const out = []
  let i = 0, j = 0
  for (const [p, q] of same) { if (p > i || q > j) out.push([i, p, j, q]); i = p + 1; j = q + 1 }
  return out
}

// Puts a proofread text back on the times of the words that were heard.
export function retime(words, text, language) {
  const fresh = split(tidy(text, language)), a = words.map((w) => key(w.text)), b = fresh.map(key)
  const diff = changes(a, b, Math.max(20, Math.min(2500, Math.ceil(a.length * 0.6))))
  if (!diff) throw new Error('This text is too different from what was heard: the times would be wrong. Correct the text, do not rewrite or translate it here.')
  const out = []
  let i = 0, j = 0
  const keep = (to) => { while (i < to) { out.push({ ...words[i], text: fresh[j] }); i++; j++ } }
  for (let [a1, a2, b1, b2] of diff) {
    // An added word has no time of its own: it shares that of its neighbour.
    if (a1 === a2) { if (a1 > i) { a1--; b1-- } else if (a2 < words.length) { a2++; b2++ } }
    keep(a1)
    if (a1 === a2) { const last = out.pop(); out.push(...share([last.text, ...fresh.slice(b1, b2)], last.start, last.end)) }
    else if (b2 - b1 === a2 - a1) keep(a2)
    else if (b2 > b1) out.push(...share(fresh.slice(b1, b2), words[a1].start, words[a2 - 1].end))
    i = a2; j = b2
  }
  keep(words.length)
  return out
}

const ENDS = /[.?!…][»"”)\u00a0]*$/, PAUSES = /[,;:][»"”)]*$/
export function clings(word, next, language, soft = true) {
  if (/^\d{1,2}[.)]$/.test(word) && next) return true // the number of a list item
  if (/[.,;:?!…»)]$/.test(word)) return false
  const w = key(word)
  if (HARD[language]?.has(w) || (soft && SOFT[language]?.has(w))) return true
  if (!next) return false
  return (/^\d+$/.test(w) && /^\p{L}/u.test(next)) || (language === 'fr' && soft && /^(pas|jamais|rien|plus)\b/.test(key(next))) || (soft && /^\p{Lu}\p{Ll}/u.test(word) && /^\p{Lu}\p{Ll}/u.test(next))
}

// The best way to show a text on one line, or two. Returns null if it does not fit.
export function layOut(text, { chars, lines }, language) {
  if (text.length <= chars) return { text, cost: 0 }
  if (lines < 2 || text.length > chars * 2 + 1) return null
  const words = split(text)
  let best = null
  for (let k = 1; k < words.length; k++) {
    const a = words.slice(0, k).join(' '), b = words.slice(k).join(' ')
    if (a.length > chars || b.length > chars) continue
    const cost = Math.abs(a.length - b.length) * 0.3 + (a.length > b.length ? 2 : 0) + (clings(words[k - 1], words[k], language) ? 30 : 0) - (ENDS.test(a) || PAUSES.test(a) ? 6 : 0)
    if (!best || cost < best.cost) best = { text: `${a}\n${b}`, cost }
  }
  return best
}

// Chooses all the cuts together: a bad one early can save three later.
export function cut(words, language, limits) {
  const { chars, lines, speed, shortest, longest, gap, duration = Infinity } = limits, n = words.length, best = [{ cost: 0 }]
  for (let j = 1; j <= n; j++) {
    const last = words[j - 1], next = words[j]
    best[j] = { cost: Infinity }
    let text = '', pauses = 0, ends = 0
    for (let i = j - 1; i >= 0; i--) {
      text = text ? `${words[i].text} ${text}` : words[i].text
      if (i < j - 1) { if (words[i + 1].start - words[i].end > 0.7) pauses++; if (ENDS.test(words[i].text)) ends++ }
      const alone = i === j - 1
      if (!alone && (text.length > chars * lines + 1 || last.end - words[i].start > longest)) break
      const shape = layOut(text, limits, language)
      if (!shape && !alone) continue
      const room = Math.min(longest, last.end + 1.5 - words[i].start, next ? next.start - gap - words[i].start : Infinity), rate = text.length / Math.max(0.1, room)
      const cost = best[i].cost + 5 + pauses * 14 + ends * 4 + (ends && !ENDS.test(last.text) ? 12 : 0) + Math.max(0, shape?.cost ?? 60) * 0.3
        + Math.max(0, rate / speed - 1) * 40 + Math.max(0, shortest - room) * 25
        + (!next || (ENDS.test(last.text) && !/^\d{1,2}\.$/.test(last.text)) ? 0 : PAUSES.test(last.text) ? 3 : clings(last.text, next.text, language) ? 28 : 9)
        - (next && next.start - last.end > 0.4 ? 3 : 0)
      if (cost < best[j].cost) best[j] = { cost, from: i, text: shape?.text ?? text }
    }
  }
  const cues = []
  for (let j = n; j > 0; j = best[j].from) cues.unshift({ start: words[best[j].from].start, said: words[j - 1].end, text: best[j].text })
  return cues.map((c, i) => {
    const wanted = Math.max(c.said + 0.5, c.start + shortest, c.start + Math.min(longest, c.text.length / speed)), next = cues[i + 1]
    let end = Math.min(wanted, c.said + 1.5 > c.start + shortest ? c.said + 1.5 : c.start + shortest, Math.max(c.said, c.start + longest))
    if (next && next.start - end < 0.5) end = Math.max(c.start + 0.1, next.start - gap) // a short hole flickers: close it
    if (end - c.start > longest) end = Math.max(c.said, c.start + longest)
    if (end > duration) end = Math.max(c.said, duration)
    return { start: round(c.start), end: round(end), text: c.text }
  })
}

// What a viewer would notice. `serious` first: the others may be right as they are.
export function lint(cues, language, limits) {
  const found = [], add = (i, type, value, limit, serious = false) => found.push({ i, type, value, limit, serious })
  cues.forEach((c, i) => {
    const lines = plain(c.text).split('\n'), text = lines.join(' '), time = c.end - c.start, before = cues[i - 1]
    if (!text.trim()) return add(i, 'empty', '', '', true)
    if (!(time > 0)) add(i, 'times', round(time), '', true)
    if (before && c.start < before.end - 0.001) add(i, 'overlap', round(before.end - c.start), '', true)
    else if (before && c.start - before.end < limits.gap - 0.021) add(i, 'gap', round(c.start - before.end), limits.gap)
    if (lines.length > limits.lines) add(i, 'lines', lines.length, limits.lines, true)
    for (const l of lines) if (l.length > limits.chars) add(i, 'chars', l.length, limits.chars, true)
    const rate = Math.round(text.length / time * 10) / 10
    if (time > 0 && rate > limits.speed + 0.5) add(i, 'speed', rate, limits.speed)
    if (time > 0 && time < limits.shortest - 0.02 && text.length > 12) add(i, 'short', round(time), limits.shortest)
    if (time > limits.longest + 0.05) add(i, 'long', round(time), limits.longest)
    lines.forEach((l, k) => {
      const words = split(l), next = split(lines[k + 1] ?? plain(cues[i + 1]?.text ?? ''))[0]
      if (next && words.length && clings(words.at(-1), next, language, false)) add(i, 'ending', words.at(-1))
    })
    if (language === 'fr' && (/ [?!;:»]|« |[\p{L}\p{N}][?!](?=\s|$)/u.test(text) || lines.some((l) => /^[?!;:»]/.test(l)))) add(i, 'space', text.match(/.{0,8} ?[?!;:»«]/u)?.[0] ?? '')
  })
  return found
}

// What the person changed again and again deserves a place in the list of corrections.
export function suggest(before, after) {
  const words = (cues) => cues.flatMap((c) => split(plain(c.text)).map((text) => ({ text, at: c.start }))), a = words(before), b = words(after), trim = (t) => t.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
  const seen = new Map(), diff = changes(a.map((w) => trim(w.text)), b.map((w) => trim(w.text)), 4000)
  if (!diff) return []
  // As many words before as after: each one is its own correction.
  for (const [a1, a2, b1, b2] of diff.flatMap(([a1, a2, b1, b2]) => a2 - a1 === b2 - b1 ? Array.from({ length: a2 - a1 }, (_, k) => [a1 + k, a1 + k + 1, b1 + k, b1 + k + 1]) : [[a1, a2, b1, b2]])) {
    if (a1 === a2 || b1 === b2 || a2 - a1 > 4 || b2 - b1 > 4) continue
    const wrong = trim(a.slice(a1, a2).map((w) => w.text).join(' ')), right = trim(b.slice(b1, b2).map((w) => w.text).join(' '))
    if (!wrong || !right || wrong === right) continue
    const id = `${wrong} = ${right}`, one = seen.get(id) ?? { wrong, right, times: [], risky: wrong.length < 4 || HARD.fr.has(key(wrong)) || HARD.en.has(key(wrong)) || SOFT.fr.has(key(wrong)) || SOFT.en.has(key(wrong)) }
    one.times.push(a[a1].at); seen.set(id, one)
  }
  return [...seen.values()].sort((x, y) => y.times.length - x.times.length)
}

export function readCorrections(source) {
  return source.split(/\r?\n/).flatMap((line, i) => {
    if (!line.trim() || line.trim().startsWith('#')) return []
    const m = line.match(/^(.+?)\s+=\s+(.+)$/)
    if (!m) throw new Error(`Line ${i + 1} of the corrections should read "wrong = right": ${line}`)
    return [{ wrong: m[1].trim(), right: m[2].trim() }]
  })
}
export function correct(text, list) {
  const done = new Map()
  if (!list.length) return { text, done }
  const safe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[’']/g, "[’']").replace(/\s+/g, '[ \\u00a0]+'), sorted = [...list].sort((x, y) => y.wrong.length - x.wrong.length)
  const all = new RegExp(`(?<![\\p{L}\\p{N}])(?:${sorted.map((c) => `(${safe(c.wrong)})`).join('|')})(?![\\p{L}\\p{N}])`, 'giu')
  text = text.replace(all, (found, ...groups) => { const c = sorted[groups.findIndex((g, i) => i < sorted.length && g !== undefined)]; if (found === c.right) return found; done.set(`${c.wrong} = ${c.right}`, (done.get(`${c.wrong} = ${c.right}`) ?? 0) + 1); return c.right })
  return { text, done }
}

export function readChapters(source, length = Infinity) {
  const out = source.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')).map((line) => {
    const m = line.trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})\s+(.+)$/)
    if (!m) throw new Error(`A chapter should read "1:30 Title": ${line}`)
    return { start: seconds(m[1], m[2], m[3], '0'), title: m[4] }
  })
  if (!out.length) throw new Error('No chapter in this file.')
  if (out[0].start !== 0) throw new Error('The first chapter must start at 0:00.')
  out.forEach((c, i) => { if (i && c.start <= out[i - 1].start) throw new Error(`Chapters must follow the order of the video: ${c.title}`) })
  if (out.at(-1).start >= length) throw new Error(`"${out.at(-1).title}" starts after the end of the video.`)
  return out.map((c, i) => ({ ...c, end: out[i + 1]?.start ?? length }))
}
