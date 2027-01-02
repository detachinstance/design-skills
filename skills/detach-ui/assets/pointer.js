// Point at parts of the running page and say what to change, or correct its words in place. Development only.
// pointer({ language: 'fr' | 'en' }) returns a function that removes it. Nothing is sent: the list is copied by the person.
const WORDS = {
  en: { bar: 'Remarks on this page', point: 'Point', write: 'Edit the words', copy: 'Copy', clear: 'Clear', ask: 'What should change here?', keep: 'Keep', cancel: 'Cancel', copied: 'Copied. Paste it into the conversation.', manual: 'Copy this text into the conversation:', text: (a, b) => `replace the words “${a}” with “${b}”`, top: 'Changes wanted on' },
  fr: { bar: 'Remarques sur cette page', point: 'Montrer', write: 'Modifier les mots', copy: 'Copier', clear: 'Effacer', ask: 'Que faut-il changer ici\u00a0?', keep: 'Garder', cancel: 'Annuler', copied: 'Copié. Collez-le dans la conversation.', manual: 'Texte à recopier dans la conversation\u00a0:', text: (a, b) => `remplacer les mots «\u00a0${a}\u00a0» par «\u00a0${b}\u00a0»`, top: 'Changements demandés sur' },
}

export function pointer({ language = document.documentElement.lang.startsWith('fr') ? 'fr' : 'en' } = {}) {
  const t = WORDS[language] ?? WORDS.en, KEY = 'detach-pointer:' + location.pathname, host = document.createElement('div'), root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>
    :host { all: initial; } * { box-sizing: border-box; font: 15px/1.3 system-ui, sans-serif; }
    #bar, form, #said { position: fixed; z-index: 2147483647; background: #111; color: #fff; border-radius: 10px; }
    #bar { left: 50%; bottom: max(12px, env(safe-area-inset-bottom)); transform: translateX(-50%); display: flex; gap: 4px; padding: 4px; max-width: calc(100vw - 24px); overflow-x: auto; }
    button { flex: none; min-height: 44px; padding: 0 12px; border: 0; border-radius: 7px; background: none; color: #fff; cursor: pointer; }
    button:hover { background: #333; } button[aria-pressed=true], form .main { background: #fff; color: #111; }
    :focus-visible { outline: 3px solid #6aa5ff; outline-offset: -3px; }
    form { width: min(320px, calc(100vw - 24px)); padding: 12px; display: grid; gap: 8px; } textarea { width: 100%; height: 84px; padding: 8px; border: 0; border-radius: 6px; font-size: 16px; }
    #frame { position: fixed; z-index: 2147483646; pointer-events: none; outline: 3px solid #6aa5ff; outline-offset: 1px; border-radius: 2px; }
    #said { left: 50%; bottom: 76px; transform: translateX(-50%); width: min(520px, calc(100vw - 24px)); max-height: 50vh; overflow: auto; padding: 12px; white-space: pre-wrap; }
    [hidden] { display: none !important; } @media print { :host { display: none; } }
  </style><div id="frame" hidden></div><div id="said" role="status" hidden></div><form hidden><label for="note"></label><textarea id="note"></textarea><span><button class="main"></button><button type="button"></button></span></form><div id="bar" role="group"></div>`
  const $ = (q) => root.querySelector(q), bar = $('#bar'), frame = $('#frame'), form = $('form'), note = $('textarea'), said = $('#said'), [keep, cancel] = form.querySelectorAll('button')
  bar.setAttribute('aria-label', t.bar); form.querySelector('label').textContent = t.ask; keep.textContent = t.keep; cancel.textContent = t.cancel
  let list = [], mode = '', target = null, editing = null
  try { list = JSON.parse(sessionStorage.getItem(KEY)) ?? [] } catch { /* private window: the list lives with the page */ }
  const button = (text, action) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = action; bar.append(b); return b }
  const pointing = button(t.point, () => set(mode === 'point' ? '' : 'point')), writing = button(t.write, () => set(mode === 'write' ? '' : 'write')), copy = button(t.copy, give), clear = button(t.clear, () => { list = []; save() })

  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(list)) } catch { /* same */ } copy.textContent = `${t.copy} (${list.length})`; copy.hidden = clear.hidden = !list.length; said.hidden = true }
  function set(m) { finish(); mode = m; pointing.setAttribute('aria-pressed', m === 'point'); writing.setAttribute('aria-pressed', m === 'write'); frame.hidden = form.hidden = true; target = null }
  const ours = (e) => e.composedPath().includes(host)
  const show = (e) => { const r = e.getBoundingClientRect(); frame.hidden = false; Object.assign(frame.style, { left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px' }) }
  const words = (e) => e.innerText?.trim().replace(/\s+/g, ' ').slice(0, 60) ?? ''
  // The shortest address that finds this element and no other.
  function address(e) {
    const one = (s) => { try { return document.querySelectorAll(s).length === 1 } catch { return false } }, steps = []
    for (let p = e; p && p !== document.documentElement; p = p.parentElement) {
      const id = p.id && '#' + CSS.escape(p.id), test = p.dataset?.testid && `[data-testid="${CSS.escape(p.dataset.testid)}"]`, twins = [...(p.parentElement?.children ?? [])].filter((x) => x.tagName === p.tagName)
      steps.unshift(id || test || p.tagName.toLowerCase() + (p.classList[0] ? '.' + CSS.escape(p.classList[0]) : '') + (twins.length > 1 ? `:nth-of-type(${twins.indexOf(p) + 1})` : ''))
      if (one(steps.join(' > '))) break
    }
    return steps.join(' > ')
  }
  const onlyText = (e) => e.childNodes.length === 1 && e.firstChild.nodeType === 3 && e.firstChild.data.trim()
  function finish() {
    if (!editing) return
    const { e, node, before, at, was } = editing, after = e.textContent.trim().replace(/\s+/g, ' '); editing = null
    e.removeEventListener('blur', finish)
    if (was === null) e.removeAttribute('contenteditable'); else e.setAttribute('contenteditable', was)
    // The framework that drew this text keeps its own node: put it back rather than leaving a stranger.
    node.data = after || before; if (!node.isConnected || e.childNodes.length !== 1) e.replaceChildren(node)
    if (!after || after === before.trim().replace(/\s+/g, ' ')) return
    const old = list.find((r) => r.at === at && r.before !== undefined)
    if (old) old.after = after; else list.push({ at, before: before.trim().replace(/\s+/g, ' '), after })
    if (old && old.after === old.before) list.splice(list.indexOf(old), 1)
    save()
  }
  const over = (e) => { if (mode && !target && !editing && !ours(e) && e.target instanceof Element) { if (mode === 'write' && !onlyText(e.target)) frame.hidden = true; else show(e.target) } }
  const click = (e) => {
    if (!mode || ours(e) || editing?.e.contains(e.target)) return
    e.preventDefault(); e.stopImmediatePropagation()
    if (e.type !== 'click') return
    if (mode === 'write') {
      finish(); if (!onlyText(e.target)) return
      const el = e.target; editing = { e: el, node: el.firstChild, before: el.firstChild.data, at: address(el), was: el.getAttribute('contenteditable') }
      el.setAttribute('contenteditable', 'plaintext-only'); el.focus(); el.addEventListener('blur', finish)
    } else {
      target = e.target; show(target); note.value = ''; form.hidden = false
      const r = target.getBoundingClientRect(), b = form.getBoundingClientRect()
      form.style.left = Math.max(12, Math.min(innerWidth - b.width - 12, r.x)) + 'px'; form.style.top = Math.max(12, Math.min(innerHeight - b.height - 80, r.bottom + 8)) + 'px'; note.focus()
    }
  }
  const key = (e) => {
    if (e.key === 'Escape' && mode) { e.stopImmediatePropagation(); if (editing) { editing.e.textContent = editing.before; editing.e.blur() } else if (target) { target = null; form.hidden = frame.hidden = true } else set('') }
    else if (e.key === 'Enter' && editing && !ours(e)) { e.preventDefault(); editing.e.blur() }
  }
  form.onsubmit = (e) => { e.preventDefault(); const n = note.value.trim(), r = target.getBoundingClientRect(); if (n) list.push({ at: address(target), words: words(target), size: `${Math.round(r.width)} × ${Math.round(r.height)}`, note: n }); target = null; form.hidden = frame.hidden = true; save() }
  cancel.onclick = () => { target = null; form.hidden = frame.hidden = true }
  async function give() {
    finish()
    const text = [`${t.top} ${location.pathname} (${innerWidth} × ${innerHeight})`, ...list.map((r, i) => `${i + 1}. ${r.at}${r.words ? ` “${r.words}”` : ''}${r.size ? `, ${r.size}` : ''}: ${r.before === undefined ? r.note : t.text(r.before, r.after)}`)].join('\n')
    said.hidden = false; said.textContent = `${t.manual}\n\n${text}`
    try { await navigator.clipboard.writeText(text); said.textContent = `${t.copied}\n\n${text}` } catch { /* already told */ }
  }
  const gone = new AbortController(), on = { capture: true, signal: gone.signal }
  for (const k of ['pointerdown', 'mousedown', 'click']) addEventListener(k, click, on)
  addEventListener('pointerover', over, on); addEventListener('keydown', key, on); addEventListener('scroll', () => { if (!target) frame.hidden = true }, on)
  document.body.append(host); set(''); save()
  return () => { finish(); gone.abort(); host.remove() }
}
