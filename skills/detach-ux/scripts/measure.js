// Counts what a page asks of people. Run the whole file as one expression in the open page, with any browser tool. It changes nothing and sends nothing.
(() => {
  const seen = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().width > 1
  const all = (q, from = document) => [...from.querySelectorAll(q)].filter(seen)
  const clean = (s) => (s ?? '').replace(/\s+/g, ' ').trim()
  const ACTIONS = 'a[href],button,summary,[role=button],[role=link],[role=tab],[role=menuitem]', FIELDS = 'input:not([type=hidden],[type=submit],[type=button],[type=reset],[type=image]),select,textarea,[role=combobox]:not(input),[contenteditable=true]'
  // A close estimate of the name a screen reader gives. The full calculation belongs to the browser.
  const name = (e) => clean(e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') ?? '').split(' ').map((i) => document.getElementById(i)?.textContent).join(' ') || [...(e.labels ?? [])].map((l) => l.textContent).join(' ') || (e.matches(FIELDS) ? '' : e.textContent) || [...e.querySelectorAll('img[alt],svg title')].map((i) => i.alt ?? i.textContent).join(' ') || e.title)
  const where = (e) => `${e.localName}${e.id ? `#${e.id}` : ''}${e.classList[0] ? `.${e.classList[0]}` : ''}`
  const label = (e) => name(e).slice(0, 50) || where(e)
  const inFirst = (e) => { const r = e.getBoundingClientRect(), top = r.top + scrollY; return top < innerHeight && top + r.height > 0 }
  const actions = all(ACTIONS), fields = all(FIELDS)
  const radios = Object.values(Object.groupBy(fields.filter((f) => f.type === 'radio'), (r) => r.name)).map((l) => ({ decision: `radio buttons: ${clean(l[0].closest('fieldset')?.querySelector('legend')?.textContent) || l[0].name}`, choices: l.length }))
  const groups = [
    ...all('nav,[role=menu],[role=tablist],[role=toolbar]').map((g) => ({ decision: `${g.getAttribute('role') ?? 'nav'}: ${clean(g.getAttribute('aria-label')) || where(g)}`, choices: all(ACTIONS, g).length })),
    ...radios, ...all('select').map((s) => ({ decision: `list: ${label(s)}`, choices: s.options.length })),
  ]
  const text = clean(document.body.innerText)
  return {
    page: location.protocol === 'file:' ? location.pathname.split('/').pop() : location.origin + location.pathname, title: document.title, screen: `${innerWidth} x ${innerHeight}`,
    words: text ? text.split(' ').length : 0, screensLong: +(document.documentElement.scrollHeight / innerHeight).toFixed(1),
    scrollsSideways: document.documentElement.scrollWidth > innerWidth + 1,
    firstScreen: { actions: actions.filter(inFirst).map(label), fields: fields.filter(inFirst).length },
    actions: actions.length, groups,
    fields: { total: fields.length, required: fields.filter((f) => f.required || f.ariaRequired === 'true').length, withoutName: fields.filter((f) => !name(f)).map(where) },
    actionsWithoutName: actions.filter((a) => !name(a)).map(where),
    // WCAG 2.5.8 asks for 24 by 24 pixels, with exceptions: links inside a sentence are left out here, the spacing one needs eyes.
    smallTargets: [...actions, ...fields].filter((e) => { const r = e.getBoundingClientRect(), own = getComputedStyle(e).display !== 'inline'; return own && !(e.labels?.length) && (r.width < 23.5 || r.height < 23.5) }).map(label),
    headings: all('h1,h2,h3').map((h) => `${h.localName} ${clean(h.textContent).slice(0, 60)}`),
  }
})()
