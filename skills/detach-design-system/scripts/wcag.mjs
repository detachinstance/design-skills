// The 55 success criteria A and AA of WCAG 2.2, the national criteria that check them, and what can be seen in source code.
// National numbers come from the official pages, read on 31 December 2026: RGAA 4.1.2 (France, in force), RGAA 5 (beta, not applicable yet), RAWeb 1.1 (Luxembourg).
// EN 301 549 needs no column: its web clause is "9." and the WCAG number.
import { plural } from './audit.mjs'
import { blank, tagsOf } from './read.mjs'

export const CRITERIA = [
  ['1.1.1', 'A', '2.0', "Non-text Content", '1.1 1.2 1.3 1.4 1.5 1.6 1.7 1.9 4.7 4.8 4.9 6.1 6.2 7.2 10.2 13.3 13.4 13.5 13.6', '1.1 1.2 1.4 1.5 1.6 1.7 4.7 4.8 4.9 7.2 10.2 13.4 13.5 13.6', '1.1 1.2 1.3 1.4 1.5 1.6 1.7 1.9 4.7 4.8 4.9 6.1 6.2 7.2 10.2 13.5 13.6'],
  ['1.2.1', 'A', '2.0', "Audio-only and Video-only (Prerecorded)", '4.1 4.2', '4.1 4.2', '4.1 4.2'],
  ['1.2.2', 'A', '2.0', "Captions (Prerecorded)", '4.3 4.4', '4.3 4.4', '4.3 4.4'],
  ['1.2.3', 'A', '2.0', "Audio Description or Media Alternative (Prerecorded)", '4.1 4.2', '4.1 4.2', '4.1 4.2'],
  ['1.2.4', 'AA', '2.0', "Captions (Live)", '', '', '4.3 4.4'],
  ['1.2.5', 'AA', '2.0', "Audio Description (Prerecorded)", '4.5 4.6', '4.5 4.6', '4.5 4.6'],
  ['1.3.1', 'A', '2.0', "Info and Relationships", '3.1 5.1 5.2 5.4 5.5 5.6 5.7 5.8 7.3 8.9 9.1 9.2 9.3 9.4 10.1 10.2 11.1 11.5 11.6 11.7 11.8 12.6 13.3 13.4', '3.1 5.1 5.2 5.4 5.5 5.6 5.7 5.8 7.3 9.1 9.2 9.3 9.4 10.1 10.2 11.1 11.5 11.6 11.7 12.6 13.4', '3.1 5.1 5.2 5.4 5.5 5.6 5.7 5.8 7.3 8.9 9.1 9.2 9.3 9.4 10.1 10.2 11.1 11.5 11.6 11.7 11.8 12.6'],
  ['1.3.2', 'A', '2.0', "Meaningful Sequence", '5.3 8.10 10.1 10.3 10.8 13.3 13.4', '5.3 10.1 10.3 10.8 13.4', '5.3 8.10 10.1 10.3 10.8'],
  ['1.3.3', 'A', '2.0', "Sensory Characteristics", '10.9 10.10', '10.9 10.10', '10.9 10.10'],
  ['1.3.4', 'AA', '2.1', "Orientation", '13.9', '13.9', '13.9'],
  ['1.3.5', 'AA', '2.1', "Identify Input Purpose", '11.13', '11.14', '11.13'],
  ['1.4.1', 'A', '2.0', "Use of Color", '3.1 10.6 10.7 10.9 10.10', '3.1 10.6 10.7 10.9 10.10', '3.1 10.6 10.7 10.9 10.10'],
  ['1.4.2', 'A', '2.0', "Audio Control", '4.10', '4.10', '4.10'],
  ['1.4.3', 'AA', '2.0', "Contrast (Minimum)", '3.2 10.5', '3.2 10.5', '3.2 10.5'],
  ['1.4.4', 'AA', '2.0', "Resize Text", '10.4', '10.4', '10.4'],
  ['1.4.5', 'AA', '2.0', "Images of Text", '1.8', '', '1.8'],
  ['1.4.10', 'AA', '2.1', "Reflow", '10.11', '10.11', '10.11'],
  ['1.4.11', 'AA', '2.1', "Non-text Contrast", '3.3', '3.3', '3.3'],
  ['1.4.12', 'AA', '2.1', "Text Spacing", '10.12', '10.12', '10.12'],
  ['1.4.13', 'AA', '2.1', "Content on Hover or Focus", '10.13', '10.13', '10.13'],
  ['2.1.1', 'A', '2.0', "Keyboard", '4.11 4.12 7.3 10.14 12.9 12.11', '4.11 4.12 7.3 12.9', '4.11 4.12 7.3 10.14 12.9 12.11'],
  ['2.1.2', 'A', '2.0', "No Keyboard Trap", '4.11 4.12 12.9', '4.11 4.12 12.9', '4.11 4.12 12.9'],
  ['2.1.4', 'A', '2.1', "Character Key Shortcuts", '12.10', '12.10', '12.10'],
  ['2.2.1', 'A', '2.0', "Timing Adjustable", '13.1 13.8', '13.1 13.8', '13.1 13.8'],
  ['2.2.2', 'A', '2.0', "Pause, Stop, Hide", '13.1 13.8', '13.1 13.8', '13.1 13.8'],
  ['2.3.1', 'A', '2.0', "Three Flashes or Below Threshold", '13.7', '13.7', '13.7'],
  ['2.4.1', 'A', '2.0', "Bypass Blocks", '9.1 12.6 12.7 13.3 13.4', '9.1 12.6 12.7 13.4', '9.1 12.6 12.7'],
  ['2.4.2', 'A', '2.0', "Page Titled", '8.5 8.6', '8.5 8.6', '8.5 8.6'],
  ['2.4.3', 'A', '2.0', "Focus Order", '10.3 12.7 12.8 13.3 13.4', '10.3 12.7 12.8 13.4', '10.3 12.7 12.8'],
  ['2.4.4', 'A', '2.0', "Link Purpose (In Context)", '6.1 6.2', '', '6.1 6.2'],
  ['2.4.5', 'AA', '2.0', "Multiple Ways", '12.1 12.3 12.4', '12.1 12.3 12.4', '12.1 12.3 12.4'],
  ['2.4.6', 'AA', '2.0', "Headings and Labels", '9.1 11.1 11.2', '9.1 11.1', '9.1 11.1 11.2'],
  ['2.4.7', 'AA', '2.0', "Focus Visible", '7.3 10.7', '7.3 10.7', '7.3 10.7'],
  ['2.4.11', 'AA', '2.2', "Focus Not Obscured (Minimum)", '', '', ''],
  ['2.5.1', 'A', '2.1', "Pointer Gestures", '13.10', '13.10', '13.10'],
  ['2.5.2', 'A', '2.1', "Pointer Cancellation", '13.11', '13.11', '13.11'],
  ['2.5.3', 'A', '2.1', "Label in Name", '6.1 7.1 11.2 11.9', '7.1 11.10', '6.1 7.1 11.2 11.9'],
  ['2.5.4', 'A', '2.1', "Motion Actuation", '13.12', '', '13.12'],
  ['2.5.7', 'AA', '2.2', "Dragging Movements", '', '', ''],
  ['2.5.8', 'AA', '2.2', "Target Size (Minimum)", '', '', ''],
  ['3.1.1', 'A', '2.0', "Language of Page", '8.3 8.4 13.3 13.4', '8.3 8.4 13.4', '8.3 8.4'],
  ['3.1.2', 'AA', '2.0', "Language of Parts", '8.7 8.8', '8.7', '8.7 8.8'],
  ['3.2.1', 'A', '2.0', "On Focus", '7.4 13.2', '7.4 13.2', '7.4 13.2'],
  ['3.2.2', 'A', '2.0', "On Input", '7.4', '7.4', '7.4'],
  ['3.2.3', 'AA', '2.0', "Consistent Navigation", '12.2 12.4 12.5 12.7', '12.2 12.4 12.5 12.7', '12.2 12.4 12.5 12.7'],
  ['3.2.4', 'AA', '2.0', "Consistent Identification", '11.3', '11.3', '11.3'],
  ['3.2.6', 'A', '2.2', "Consistent Help", '', '', ''],
  ['3.3.1', 'A', '2.0', "Error Identification", '11.10', '11.11', '11.10'],
  ['3.3.2', 'A', '2.0', "Labels or Instructions", '11.1 11.2 11.4 11.5 11.6 11.7 11.10', '11.1 11.4 11.5 11.6 11.7 11.11', '11.1 11.2 11.4 11.5 11.6 11.7 11.10'],
  ['3.3.3', 'AA', '2.0', "Error Suggestion", '11.11', '11.12', '11.11'],
  ['3.3.4', 'AA', '2.0', "Error Prevention (Legal, Financial, Data)", '11.12', '11.13', '11.12'],
  ['3.3.7', 'A', '2.2', "Redundant Entry", '', '', ''],
  ['3.3.8', 'AA', '2.2', "Accessible Authentication (Minimum)", '', '', ''],
  ['4.1.2', 'A', '2.0', "Name, Role, Value", '1.2 1.3 1.9 2.1 2.2 4.13 5.3 7.1 7.2 8.2 9.1 10.8 11.1 11.9 12.6 13.3 13.4', '1.2 2.1 2.2 4.13 5.3 7.1 7.2 8.2 9.1 10.8 11.1 11.10 12.6 13.4', '1.2 1.3 1.9 2.1 2.2 4.13 5.3 7.1 7.2 8.2 9.1 10.8 11.1 11.9 12.6'],
  ['4.1.3', 'AA', '2.1', "Status Messages", '7.5', '7.5', '7.5'],
].map(([num, level, since, name, rgaa, rgaa5, raweb]) => ({ num, level, since, name, rgaa, rgaa5, raweb }))

// Which text decides. "upTo" is the version of WCAG it contains.
export const RULES = {
  wcag: { title: 'WCAG 2.2, levels A and AA', upTo: '2.2', number: (c) => c.num },
  en301549: { title: 'EN 301 549 V3.2.1, the version the European Union refers to (WCAG 2.1)', upTo: '2.1', number: (c) => '9.' + c.num },
  'en301549-4': { title: 'EN 301 549 V4.1.1 (WCAG 2.2). Check whether the Official Journal of the European Union refers to it yet', upTo: '2.2', number: (c) => '9.' + c.num },
  rgaa: { title: 'RGAA 4.1.2, France, in force (WCAG 2.1)', upTo: '2.1', number: (c) => c.rgaa },
  rgaa5: { title: 'RGAA 5, France, BETA: not applicable yet (WCAG 2.2)', upTo: '2.2', number: (c) => c.rgaa5 },
  raweb: { title: 'RAWeb 1.1, Luxembourg (WCAG 2.1)', upTo: '2.1', number: (c) => c.raweb },
  bitv: { title: 'BITV 2.0, Germany: refers to EN 301 549 V3.2.1 (WCAG 2.1), and asks public bodies for more', upTo: '2.1', number: (c) => '9.' + c.num },
}
const ORDER = { '2.0': 0, '2.1': 1, '2.2': 2 }

const ANY = /<([A-Za-z][\w-]*)(?=[\s/>])/g
const NATIVE_CONTROL = /^(a|button|input|select|textarea|summary|option|label|details|dialog|form|video|audio|area)$/
const CROSS = /^(?:[×✕✖✗xX+\-−–—<>‹›«»☰≡⋮…•←→↑↓]|&times;|&#\w+;|&\w+;)$/

/** Gives { rule, level, subject, at, reason, repair } for what is visibly wrong ("fault") or doubtful ("look") in one file. */
export function accessOf(file, text) {
  const out = [], say = (rule, level, subject, at, reason, repair) => out.push({ rule, level, subject, at, reason, repair })
  if (/\.(swift|kt|dart)$/.test(file)) return mobile(file, text, say), out
  text = text.replace(/<!--[\s\S]*?-->/g, blank)
  const script = /\.[cm]?[jt]sx?$/.test(file), page = (script ? /(?<=(?:return|\(|=>|[?:])\s*)<html[\s>]/ : /(?<=^(?:\s|<!doctype[^>]*>|Ξ)*)<html[\s>]/i).exec(text), tags = tagsOf(text, ANY)
  const fors = new Set([...text.matchAll(/\b(?:for|htmlFor)=(?:["']|\{["'])([^"']+)["']/g)].map((m) => m[1]))
  const labels = [...text.matchAll(/<label\b[\s\S]*?<\/label>/gi)].map((m) => [m.index, m.index + m[0].length])
  for (const t of tags) {
    const name = t.name, low = name.toLowerCase(), of = new Map(t.options.map((o) => [o.name.replace(/^(?::|v-bind:|\[(?:attr\.)?)|\]$/g, '').toLowerCase(), o])), has = (n) => of.has(n), val = (n) => of.get(n)?.value ?? null
    if (name !== low || t.spread || /^(component|slot|template)$/.test(low) || t.options.some((o) => o.name === 'is')) continue // a component decides for itself, and a spread may bring anything
    const named = has('aria-label') || has('aria-labelledby') || has('title'), hidden = has('aria-hidden') && val('aria-hidden') !== 'false', click = [...of.keys()].some((k) => /^(onclick|@click|\(click\)|on:click|v-on:click)([.|]|$)/.test(k))
    if (low === 'img' && !has('alt') && !named && !hidden && !/^(presentation|none)$/.test(val('role') ?? '')) say('1.1.1', 'fault', 'img without alt', t.at, 'This image has no alt: a screen reader may read its file name', 'Write what the image says, or alt="" if it only decorates')
    if (low === 'input' && val('type') === 'image' && !has('alt') && !named) say('1.1.1', 'fault', 'image button without alt', t.at, 'This image button has no alt, so no name', 'Say what the button does in alt')
    if (/^(input|select|textarea)$/.test(low) && !/^(hidden|submit|button|reset|image)$/.test(val('type') ?? '') && !named && !hidden) {
      const inside = labels.some(([a, b]) => t.at > a && t.at < b), id = /Ξ|[{}]/.test(val('id') ?? '') ? null : val('id'), unseen = val('type') === 'file' || /\b(hidden|sr-only|visually-hidden)\b/.test(val('class') ?? val('classname') ?? '')
      if (!inside && !has('id')) say('4.1.2', unseen || /\blabel=[^<]*>[^<]*$|render=\{\(?\s*$/.test(text.slice(Math.max(0, t.at - 600), t.at)) ? 'look' : 'fault', `${low} without a label`, t.at, `This ${low} has no label a screen reader can find${has('placeholder') ? ': a placeholder disappears, and is not one' : ''}`, 'Tie a label to it with for and id, or put the field inside the label')
      else if (!inside && id && !fors.has(id)) say('4.1.2', 'look', `${low} #${id} without a label here`, t.at, `No label of this file points to #${id}`, 'Check that a label points to it')
    }
    if (low === 'input' && /^(email|tel)$/.test(val('type') ?? '') && !has('autocomplete')) say('1.3.5', 'look', `${val('type')} without autocomplete`, t.at, `If this field asks for the user's own ${val('type')}, its purpose must be written in autocomplete`, `Add autocomplete="${val('type')}"`)
    if (low === 'input' && val('type') === 'password' && (val('autocomplete') === 'off' || /paste/.test([...of.keys()].join()))) say('3.3.8', 'look', 'password that refuses help', t.at, 'This field may stop password managers or pasting, so people have to remember', 'Allow pasting, and use autocomplete="current-password" or "new-password"')
    const act = [...of].find(([k]) => /click/.test(k)), does = act?.[1].raw ?? '', onlyStops = /\.(stop|prevent|self)|\|(stop|prevent)/.test(act?.[0] ?? '') && !does || (/^[^;]*\.(stopPropagation|preventDefault)\(\)[;\s}]*$/.test(does.trim()))
    if (click && !NATIVE_CONTROL.test(low) && !hidden && !onlyStops) {
      // A veil behind a dialog, a wider click area around a real button, a whole row: often a second way, so a doubt only.
      const until = text.indexOf(`</${low}`, t.end), body = text.slice(t.end, until < 0 ? t.end : Math.min(until, t.end + 1500)), second = !does || !/^(div|span|img|svg|p|i)$/.test(low) || /overlay|backdrop|mask|scrim|veil/i.test([...of.values()].map((o) => o.raw).join(' ')) || /currentTarget/.test(does) || /<slot\b|\{(props\.)?children\}|<(button|a|input|select|summary)[\s>]|<\w*(Button|Link|Input|Checkbox|Radio)\b/.test(body)
      const role = has('role'), keys = [...of.keys()].some((k) => /key(down|up|press)/.test(k)), reach = has('tabindex')
      if (second) say('2.1.1', 'look', `${low} that answers to a click`, t.at, `This ${low} answers to a click. If it is the only way to do this, no keyboard can`, 'Check that a button or a link does the same')
      else if (!role && !keys && !reach) say('2.1.1', 'fault', `${low} that only a mouse can click`, t.at, `This ${low} answers to a click: no keyboard can reach it, and no screen reader announces a control (4.1.2)`, 'Use a button, or an a if it leads to a page')
      else if (!(role && keys && reach)) say('2.1.1', 'look', `${low} acting as a control`, t.at, `This ${low} acts as a control, without ${[!role && 'a role', !keys && 'a key handler', !reach && 'tabindex'].filter(Boolean).join(', ')}`, 'Use a button, or add what is missing')
    }
    if (low === 'a' && has('aria-disabled') && has('href') && val('aria-disabled') !== 'false' && !/[?&|]|undefined/.test(of.get('href').raw ?? '')) say('4.1.2', 'look', 'disabled link that still works', t.at, 'This link may be announced as unavailable, and keeps its address', 'Remove href when it is disabled')
    if (has('tabindex') && +val('tabindex') > 0) say('2.4.3', 'fault', 'positive tabindex', t.at, `tabindex="${val('tabindex')}" makes the focus jump out of the reading order`, 'Put the elements in the right order in the page, and use 0 or -1')
    if (hidden && val('aria-hidden') === 'true' && /^(a|button|input|select|textarea)$/.test(low) && val('tabindex') !== '-1' && !has('disabled') && val('type') !== 'hidden') say('4.1.2', 'fault', `${low} hidden and reachable`, t.at, `aria-hidden hides this ${low} from screen readers, and the keyboard still stops on it`, 'Remove aria-hidden, or take the element out with hidden or tabindex="-1"')
    if (low === 'meta' && val('name') === 'viewport' && /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*(0|1)(\.\d+)?\s*(,|;|$)/.test(val('content') ?? '')) say('1.4.4', 'fault', 'zoom blocked', t.at, 'This line stops people from enlarging the page', 'Remove user-scalable and maximum-scale')
    if (/^(video|audio)$/.test(low) && has('autoplay')) {
      if (!has('muted')) say('1.4.2', 'look', `${low} that starts with sound`, t.at, `This ${low} starts alone, with its sound`, 'Let people start it, or give a way to stop the sound at the top of the page')
      if (low === 'video' && !has('controls')) say('2.2.2', 'look', 'moving picture without a pause', t.at, 'This video moves alone and has no controls. Above five seconds, people must be able to stop it', 'Add a pause button')
    }
    if (low === 'iframe' && !named && !hidden) say('4.1.2', 'fault', 'iframe without a title', t.at, 'This frame has no title: nobody knows what it holds before entering', 'Give it a title')
    if (/^(ondrag|ondragstart|draggable|@dragstart|on:dragstart|\(dragstart\))$/.test([...of.keys()].find((k) => /drag/.test(k)) ?? '') && val('draggable') !== 'false') say('2.5.7', 'look', `${low} to drag`, t.at, 'What is done by dragging must also be possible with simple clicks', 'Offer another way, such as buttons to move up and down')
    if (/^(button|a)$/.test(low) && !named && !hidden && !(low === 'a' && !has('href') && !click)) {
      const open = text.indexOf('>', t.end), close = text.slice(t.end).search(new RegExp(`</${low}\\s*>`, 'i')), body = t.closed || close < 0 || [...of.keys()].some((k) => /^(x|v)-(text|html)$/.test(k)) || has('dangerouslysetinnerhtml') ? null : text.slice(open + 1, t.end + close)
      if (body !== null && open >= 0 && open < t.end + close + 1) {
        const drawn = /<svg[\s\S]*?<\/svg>/i.test(body), svgName = /<svg[^>]*aria-label|<title[\s>]/i.test(body), rest = body.replace(/<svg[\s\S]*?<\/svg>/gi, '').replace(/<!--[\s\S]*?-->|\{\s*\/\*[\s\S]*?\*\/\s*\}/g, ''), words = rest.replace(/<[^>]*>/g, '').trim()
        const what = low === 'a' ? 'link' : 'button', repair = `Add an aria-label that says what the ${what} does`
        const other = /<[A-Za-z][\w.-]*/.exec(rest.replace(/<\/?(span|i|b|em|strong|div)\b[^>]*>/gi, '')), icon = /^<([A-Z][\w.]*)\b[^>]*\/?>\s*$/.exec(rest.trim())
        if (drawn && !svgName && !words && !other) say('4.1.2', 'fault', `${what} with a drawing only`, t.at, `This ${what} holds a drawing and no name: a screen reader says "${what}" and nothing else`, repair)
        else if (CROSS.test(words) && !other && !drawn) say('4.1.2', 'fault', `${what} named ${words}`, t.at, `This ${what} has only the sign ${words} for a name`, repair)
        else if (icon && /Icon|^(X|Close|Trash|Menu|Search|Plus|Edit|Chevron\w*|Arrow\w*)$/.test(icon[1]) && !/label|title|alt/i.test(icon[0])) say('4.1.2', 'look', `${what} with ${icon[1]} only`, t.at, `This ${what} holds only ${icon[1]}: it may have no name`, repair)
        else if (!body.trim() && low === 'button') say('4.1.2', 'fault', 'empty button', t.at, 'This button holds nothing, and has no name', repair)
      }
    }
  }
  if (page && !script) {
    const html = tags.find((t) => t.name.toLowerCase() === 'html')
    if (html && !html.spread && !html.options.some((o) => /lang$/i.test(o.name)) && !/^<html[^>]*(\{|<|%|Ξ)/.test(text.slice(page.index, page.index + 200))) say('3.1.1', 'fault', 'page without a language', page.index, 'The page does not say its language: a screen reader may read it with the wrong voice', 'Add lang to <html>')
    if (/<head[\s>]/i.test(text) && !/<title[\s>]/i.test(text) && !/<slot|\{%|<%|@yield|@section|\{\{|<\?|Ξ|%[\w.]+%/.test(text)) say('2.4.2', 'fault', 'page without a title', page.index, 'The page has no title', 'Add a <title> that says what this page is')
  } else if (page) { const m = /^<html(?![^>]*\blang)(?![^>]*\{\.\.\.)[^>]*>/.exec(text.slice(page.index)); if (m) say('3.1.1', 'fault', 'page without a language', page.index, 'The page does not say its language: a screen reader may read it with the wrong voice', 'Add lang to <html>') }
  const speaks = /(?:function|const|class)\s+(\w*(?:Toast|Snackbar|Alert|Notice|Notification|Banner|Flash))\b/.exec(text)
  if (speaks && /\.(jsx|tsx)$/.test(file) && /return\s*\(?\s*<[a-z]/.test(text) && !/role=|aria-live|Toaster|AlertDialog/.test(text)) say('4.1.3', 'look', `${speaks[1]} without an announcement`, speaks.index, `${speaks[1]} may show a message after an action, and nothing announces it`, 'Give it role="status", or role="alert" if it is urgent')
  return out
}

function mobile(file, text, say) {
  const lang = file.split('.').at(-1)
  if (lang === 'swift') {
    for (const m of text.matchAll(/Button\s*(?:\([^{}]*\))?\s*\{[^{}]*\}\s*label:\s*\{\s*Image\(systemName:[^{}]*\}/g)) if (!/accessibilityLabel/.test(text.slice(m.index, m.index + m[0].length + 200))) say('4.1.2', 'look', 'button with a symbol only', m.index, 'This button holds only a symbol: VoiceOver reads the name of the symbol', 'Add .accessibilityLabel')
    for (const m of text.matchAll(/\.onTapGesture\b/g)) if (!/accessibility(AddTraits|Action|Element)/.test(text.slice(Math.max(0, m.index - 300), m.index + 400))) say('4.1.2', 'look', 'onTapGesture', m.index, 'This view answers to a touch without being announced as a button', 'Use Button, or .accessibilityAddTraits(.isButton)')
    for (const m of text.matchAll(/\.system\(\s*size:\s*\d/g)) say('1.4.4', 'look', 'text of a fixed size', m.index, 'This text does not follow the size people choose in the settings of the phone', 'Use a text style such as .body, or @ScaledMetric')
  } else if (lang === 'kt') {
    for (const m of text.matchAll(/\bIconButton\s*\((?:[^()]|\([^()]*\))*\)\s*\{[^{}]*contentDescription\s*=\s*null/g)) say('4.1.2', 'fault', 'icon button without a name', m.index, 'This button holds an icon whose contentDescription is null: TalkBack has nothing to say', 'Write what the button does in contentDescription')
  } else for (const m of text.matchAll(/\b(?:IconButton|FloatingActionButton)\((?=([\s\S]{0,600}))/g)) {
    let depth = 1, i = 0; for (; i < m[1].length && depth; i++) depth += '([{'.includes(m[1][i]) ? 1 : ')]}'.includes(m[1][i]) ? -1 : 0
    if (!depth && !/tooltip:|semanticLabel:|Semantics\(|Text\(/.test(m[1].slice(0, i))) say('4.1.2', 'look', 'icon button without a tooltip', m.index, 'This button has no tooltip or semanticLabel: a screen reader has nothing to say', 'Add tooltip: it shows the name and announces it')
  }
}

/** Everything the chosen text asks, with what was found. A criterion is never "passed": code alone cannot say it. */
export function accessReport(audited, key) {
  const text = RULES[key], list = CRITERIA.filter((c) => ORDER[c.since] <= ORDER[text.upTo]), all = [...audited.access, ...audited.findings.filter((f) => ['contrast', 'focus'].includes(f.check)).map((f) => ({ ...f, rule: f.check === 'contrast' ? '1.4.3' : '2.4.7' }))]
  const later = all.filter((f) => !list.some((c) => c.num === f.rule))
  // The same faults seen from the system: its named colours, then each component.
  const inside = (c) => all.filter((f) => f.places.some((p) => p.file === c.file || c.styles.includes(p.file))), system = { named: audited.named, components: audited.components.map((c) => ({ name: c.name, file: c.file, faults: inside(c).filter((f) => f.level === 'fault').map((f) => f.rule), doubts: inside(c).filter((f) => f.level === 'look').map((f) => f.rule) })) }
  return { rules: key, title: text.title, system, criteria: list.map((c) => { const mine = all.filter((f) => f.rule === c.num), faults = mine.filter((f) => f.level === 'fault'), looks = mine.filter((f) => f.level === 'look'); return { wcag: c.num, level: c.level, name: c.name, number: text.number(c) || null, state: faults.length ? 'faults' : looks.length ? 'to look at' : 'to examine', findings: mine } }), beyond: later }
}

const places = (f, most) => { const l = [...new Set(f.places.map((p) => `${p.file}:${p.line}`))]; return l.slice(0, most).join('; ') + (l.length > most ? `; and ${plural(l.length - most, 'more place')}` : '') }
export function tellAccess(r, all) {
  const of = (s) => r.criteria.filter((c) => c.state === s), head = (c) => `${c.wcag} ${c.name} (${c.level})${c.number && c.number !== c.wcag ? `  = ${/^9\./.test(c.number) ? 'clause' : 'criteria'} ${c.number}` : c.number ? '' : '  = no criterion states this link'}`, lines = [`Accessibility: ${r.title}`, `${r.criteria.length} WCAG criteria: ${of('faults').length} with faults seen in the code, ${of('to look at').length} with doubts only, ${of('to examine').length} the script says nothing about.`]
  for (const [state, title] of [['faults', 'Faults (✗), with the doubts (·) on the same criteria'], ['to look at', 'Doubts']]) {
    if (!of(state).length) continue
    lines.push(`\n${title}`)
    for (const c of of(state)) { lines.push(`  ${head(c)}`); const l = c.findings.toSorted((a, b) => (a.level === 'fault' ? 0 : 1) - (b.level === 'fault' ? 0 : 1) || b.places.length - a.places.length); for (const f of l.slice(0, all ? Infinity : 4)) lines.push(`    ${f.level === 'fault' ? '✗' : '·'} ${f.reason.replace(/ \(WCAG 2\.2, [\d.]+\)/, '')}. ${f.repair}.\n      ${places(f, all ? Infinity : 4)}`); if (l.length > 4 && !all) lines.push(`      … ${l.length - 4} more: --all`) }
  }
  const { named, components } = r.system, marked = components.filter((c) => c.faults.length || c.doubts.length).sort((a, b) => b.faults.length - a.faults.length), uniq = (l) => [...new Set(l)].join(', ')
  lines.push('\nThe design system', `  Named colours: ${named.tested ? `${plural(named.tested, 'pair')} of a text, focus or field name with a surface name; ${named.low.reduce((n, l) => n + l.on.length, 0)} too pale if used together` : 'no names of texts and surfaces to compare'}.`)
  for (const l of named.low.slice(0, all ? Infinity : 6)) lines.push(`    · ${l.name} (${l.role}, ${l.mode}): ${l.on.join(', ')}`)
  if (named.low.length > 6 && !all) lines.push(`    … ${named.low.length - 6} more: --all`)
  lines.push(`  Components: ${components.length} found, ${marked.length} with remarks in their file or their stylesheet.${components.length ? ' The others still need a keyboard and a screen reader.' : ''}`)
  for (const c of marked.slice(0, all ? Infinity : 10)) lines.push(`    ${c.faults.length ? '✗' : '·'} ${c.name}${c.faults.length ? `: faults on ${uniq(c.faults)}` : ''}${c.doubts.length ? `${c.faults.length ? ';' : ':'} doubts on ${uniq(c.doubts)}` : ''}`)
  if (marked.length > 10 && !all) lines.push(`    … ${marked.length - 10} more: --all`)
  lines.push(`\nTo examine by hand: ${of('to examine').map((c) => c.wcag).join(', ')}`)
  if (r.beyond.length) lines.push(`\nNot asked by this text, and useful to people all the same (WCAG 2.2):\n${r.beyond.map((f) => `  · ${f.rule} ${f.reason}. ${places(f, 2)}`).join('\n')}`)
  lines.push('\nThis is not an audit. It names faults visible in the code, and gives neither a compliance rate nor a right to declare one: that needs real pages, a keyboard and a screen reader.')
  return lines.join('\n')
}
