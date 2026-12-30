// A small bar to try several versions of one component in place. Remove it once a version is chosen.
// switcher({ names, onChange, language: 'fr' | 'en' }) returns a function that removes it.
// Without `names`, it shows one [data-version="Name"] element of the page at a time.
const WORDS = {
  en: { bar: 'Versions to try', replay: 'Replay', hide: 'Hide', show: 'Versions' },
  fr: { bar: 'Versions à essayer', replay: 'Rejouer', hide: 'Masquer', show: 'Versions' },
}

export function switcher({ names, onChange, language = document.documentElement.lang.startsWith('fr') ? 'fr' : 'en' } = {}) {
  const t = WORDS[language] ?? WORDS.en, parts = names ? null : [...document.querySelectorAll('[data-version]')]
  const list = names ?? parts.map((e) => e.dataset.version)
  if (!list.length) throw new Error('No version to show: give names, or add data-version to the elements.')
  const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `<style>
    :host { all: initial; position: fixed; z-index: 2147483647; left: 50%; bottom: max(12px, env(safe-area-inset-bottom)); transform: translateX(-50%); max-width: calc(100vw - 24px); }
    div { display: flex; gap: 4px; padding: 4px; overflow-x: auto; background: #111; border-radius: 10px; font: 15px/1.2 system-ui, sans-serif; }
    button { flex: none; min-height: 44px; padding: 0 12px; border: 0; border-radius: 7px; background: none; color: #fff; font: inherit; cursor: pointer; }
    button:hover { background: #333; } button[aria-pressed=true] { background: #fff; color: #111; }
    button:focus-visible { outline: 3px solid #6aa5ff; outline-offset: -3px; }
    [hidden] { display: none; } @media print { :host { display: none; } }
  </style><div role="group"></div>`
  const bar = root.querySelector('div'); bar.setAttribute('aria-label', t.bar)
  const button = (text, action, key) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = action; if (key) { b.setAttribute('aria-keyshortcuts', key); b.title = key } bar.append(b); return b }
  const fromAddress = () => { const n = Number(new URL(location.href).searchParams.get('version')); return Number.isInteger(n) && n >= 1 && n <= list.length ? n - 1 : 0 }
  let at = fromAddress(), turn = 0, small = false

  const tabs = list.map((name, i) => button(`${i + 1}. ${name}`, () => go(i), i < 9 ? String(i + 1) : ''))
  const replay = button(t.replay, () => { turn++; show() }, 'R'), hide = button(t.hide, () => fold(!small), 'H')

  function show() {
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === at))
    // Taken out and put back, an element plays its CSS animations again.
    parts?.forEach((e, i) => { e.hidden = i !== at; if (i === at) { const mark = document.createComment(''); e.replaceWith(mark); void document.body.offsetWidth; mark.replaceWith(e) } })
    onChange?.({ name: list[at], index: at, turn })
  }
  function go(i) {
    at = i; turn = 0
    const u = new URL(location.href); u.searchParams.set('version', i + 1); history.replaceState(history.state, '', u)
    show(); tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  function fold(yes) { small = yes; for (const b of [...tabs, replay]) b.hidden = yes; hide.textContent = yes ? t.show : t.hide }
  function key(e) {
    const el = e.composedPath()[0]
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.defaultPrevented || el?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName)) return
    if (/^[1-9]$/.test(e.key) && list[e.key - 1] !== undefined) go(e.key - 1)
    else if (e.key.toLowerCase() === 'r') replay.click()
    else if (e.key.toLowerCase() === 'h') fold(!small)
  }
  const back = () => { at = fromAddress(); show() }
  document.body.append(host); addEventListener('keydown', key); addEventListener('popstate', back); show()
  return () => { host.remove(); removeEventListener('keydown', key); removeEventListener('popstate', back) }
}
