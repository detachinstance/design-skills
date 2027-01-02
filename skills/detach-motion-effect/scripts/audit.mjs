// Finds what opens, folds, switches or presses in a page and tries each one on a fresh load.
// Used by film.mjs --audit. Every check answers a question a person would ask with a mouse and a keyboard.

/** Runs in the page: lists the controls worth trying, always in the same order. */
const controls = () => {
  const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getClientRects().length > 0 && !window.__sight.outside(e)
  const name = (e) => (e.ariaLabel || e.innerText || e.title || e.id || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40)
  const opens = /menu|more|plus|open|ouvr|settings|réglage|options|filter|filtr|share|partag|search|recherch|preview|aperçu|details?|détails?|⋯|…/i
  const leaves = /log ?out|sign ?out|déconnex|quitter/i
  const usable = [...document.querySelectorAll('button, summary, [role=button], [role=tab], [aria-expanded], [aria-haspopup], a[href^="#"][data-modal], a[href^="#"][data-dialog]')]
    .filter((e) => shown(e) && !e.closest('[inert], [aria-hidden=true]') && !e.matches(':disabled') && !leaves.test(name(e)))
  const lists = new Set(), alike = new Map()
  return usable.map((e, i) => {
    let kind = 'button'
    if (e.matches('[role=tab]')) {
      const list = e.closest('[role=tablist]')
      if (e.ariaSelected === 'true' || lists.has(list)) return null
      lists.add(list); kind = 'tab'
    } else if (e.matches('summary')) kind = 'open'
    else if (e.matches('[aria-expanded], [aria-haspopup], [aria-controls], [popovertarget], [commandfor], [data-modal], [data-dialog], [data-drawer]')) kind = 'open'
    else if (e.type !== 'submit' && opens.test(name(e))) kind = 'open'
    if (kind === 'open' && e.classList.length) { // twenty cards of one sort: two are enough
      const sort = e.tagName + e.className; alike.set(sort, (alike.get(sort) ?? 0) + 1)
      if (alike.get(sort) > 2) return null
    }
    e.dataset.filmTry = i
    return { i, kind, name: name(e) }
  }).filter(Boolean)
}

/** Runs in the page: remembers what is visible, then finds what has appeared. */
const eye = () => {
  const shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.offsetWidth > 8 && e.offsetHeight > 8 && !e.closest('[inert]') && !window.__sight.outside(e)
  const all = () => [...document.body.querySelectorAll('*')]
  let before = new Set()
  const face = (e) => { if (!e.isConnected || !e.checkVisibility()) return 'gone'; const r = e.getBoundingClientRect(), s = getComputedStyle(e); return [r.x, r.y, r.width, r.height].map(Math.round) + s.opacity + s.clipPath }
  const eyes = window.__eye = {
    panel: null, faces: 0, scale: 1,
    look() { before = new Set(all().filter(shown)) },
    find(trigger) {
      const aim = trigger.ariaControlsElements?.[0] ?? document.getElementById(trigger.getAttribute('aria-controls') ?? trigger.getAttribute('popovertarget') ?? trigger.getAttribute('commandfor') ?? '')
      const news = all().filter((e) => shown(e) && !before.has(e) && !trigger.contains(e))
      const outer = news.filter((e) => !news.some((o) => o !== e && o.contains(e)))
      const rank = (e) => (e === aim ? 4 : 0) + (e.matches('dialog, [role=dialog], [role=alertdialog], [role=menu], [role=listbox], [popover], [aria-modal=true]') ? 2 : 0) + (/fixed|absolute/.test(getComputedStyle(e).position) ? 1 : 0)
      const best = [...new Set([...(aim && shown(aim) && !before.has(aim) ? [aim] : []), ...news.filter((e) => rank(e) > 1), ...outer])]
        .sort((a, b) => rank(b) - rank(a) || b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight)[0]
      // A changed label is not a panel.
      const real = best && (rank(best) > 0 || (getComputedStyle(best).display !== 'inline' && best.offsetWidth * best.offsetHeight > 4000))
      return eyes.panel = (real ? best : null) ?? (trigger.closest('details')) ?? null
    },
    // Counts how many different pictures of the panel are seen: a script can move it without any browser animation.
    count() { let last = face(eyes.panel); eyes.faces = 0; const t0 = performance.now(); const tick = () => { const f = face(eyes.panel); if (f !== last) { eyes.faces++; last = f } if (performance.now() - t0 < 1500) requestAnimationFrame(tick) }; requestAnimationFrame(tick) },
    state(trigger) {
      const p = eyes.panel, r = p.getBoundingClientRect(), s = p.isConnected ? getComputedStyle(p) : null, t = trigger.getBoundingClientRect(), on = document.activeElement
      const floats = !!s && (/fixed|absolute/.test(s.position) || p.matches('dialog, [popover]'))
      return {
        visible: p.matches('details') ? p.open : p.isConnected && shown(p), floats, page: scrollY,
        name: p.tagName.toLowerCase() + (p.id ? '#' + p.id : p.classList[0] ? '.' + p.classList[0] : ''),
        modal: floats && (p.matches('dialog:modal, [aria-modal=true], [role=dialog], [role=alertdialog]') || !p.matches('[role=menu], [role=listbox], [role=tooltip], [popover]') && r.width * r.height > innerWidth * innerHeight * .4),
        focus: p.contains(on) ? 'inside' : on === trigger || trigger.contains(on) ? 'trigger' : on === document.body || !on ? 'lost' : 'elsewhere',
        gap: Math.round(Math.hypot(Math.max(0, r.x - t.right, t.x - r.right), Math.max(0, r.y - t.bottom, t.y - r.bottom))), box: [r.x, r.y, r.width, r.height], faces: eyes.faces,
      }
    },
    closer: () => [...eyes.panel.querySelectorAll('button, [role=button]')].find((b) => /close|fermer|dismiss|cancel|annuler|^[×✕x]$/i.test((b.ariaLabel || b.innerText || b.title).trim())),
    // After closing: does something unseen still catch the pointer or the Tab key?
    ghost([x, y, w, h]) {
      const p = eyes.panel; if (!p.isConnected || p.matches('details')) return null
      const hit = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, x + w / 2)), Math.min(innerHeight - 2, Math.max(1, y + h / 2)))
      if (hit && p.contains(hit)) return 'blocks clicks'
      for (let e = hit; e; e = e.parentElement) if (getComputedStyle(e).opacity === '0' && e.offsetWidth * e.offsetHeight > innerWidth * innerHeight * .5) return 'blocks clicks'
      const reach = !p.closest('[inert]') && p.checkVisibility({ visibilityProperty: true }) && p.offsetHeight > 0 && [...p.querySelectorAll('a[href], button, input, select, textarea, [tabindex="0"]')].some((e) => e.checkVisibility({ visibilityProperty: true }) && !e.matches(':disabled'))
      return reach ? 'can be reached with Tab' : null
    },
  }
}

/** Runs in the page: faults that can be read in the style sheets. */
const sheets = () => {
  const found = new Set(); let calm = false, moves = false
  const walk = (rules, inCalm) => { for (const r of rules) {
    const here = inCalm || /prefers-reduced-motion/.test(r.conditionText ?? r.media?.mediaText ?? '')
    if (here) calm = true
    if (r.style) {
      if (/(^|,\s*)all\b/.test(r.style.transitionProperty) && parseFloat(r.style.transitionDuration)) found.add('uses "transition: all": name the properties')
      if (r.style.transitionDuration || r.style.animationName) moves = true
      if (inCalm && r.selectorText?.includes('*') && /^(0?\.0*1m?s|1ms)$/.test(r.style.animationDuration || r.style.transitionDuration)) found.add('shortens everything to nothing for reduced motion: fades are lost and the jump remains')
    }
    if (r.cssRules) walk(r.cssRules, here)
  } }
  for (const s of document.styleSheets) { try { walk(s.cssRules, false) } catch { /* another origin */ } }
  if (moves && !calm) found.add('has no rule for reduced motion')
  return [...found]
}

/** Runs in the page: text that people can see and that goes out when scrolling reaches it. */
const flashes = async () => {
  const depth = (e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= getComputedStyle(n).opacity; return o }
  const stays = (e) => { for (let n = e; n; n = n.parentElement) if (/fixed|sticky/.test(getComputedStyle(n).position)) return false; return true }
  const watched = [...document.body.querySelectorAll('h1,h2,h3,p,li,img,figure,article,section,a,button')].filter((e) => e.getBoundingClientRect().top > innerHeight && e.offsetHeight > 10 && depth(e) > .8 && stays(e)).slice(0, 250)
  const out = new Set(), frame = () => new Promise(requestAnimationFrame)
  for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 20000); y += innerHeight * .4) {
    scrollTo({ top: y, behavior: 'instant' })
    for (let i = 0; i < 6; i++) { await frame(); for (const e of watched) if (!out.has(e) && e.getBoundingClientRect().top < innerHeight * 1.2 && e.getBoundingClientRect().bottom > 0 && depth(e) < .25) out.add(e) }
  }
  scrollTo({ top: 0, behavior: 'instant' })
  const list = [...out].filter((e) => ![...out].some((o) => o !== e && o.contains(e)))
  return list.map((e) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.classList[0] ? '.' + e.classList[0] : ''))
}

/** Tries everything. `t` gives the tools of film.mjs: open, load, quiet, result, sheet, MOVES. */
export async function audit(t, { limit = 14, out } = {}) {
  const remarks = [], tried = [], films = [], say = (level, type, where) => { if (!remarks.some((r) => r.type === type && r.where === where)) remarks.push({ level, type, where }) }
  const ready = async (reduced) => { const { ctx, page } = await t.open(reduced); await page.addInitScript(eye); await t.load(page); await page.evaluate(eye); return { ctx, page } }
  const button = (page, i) => page.locator(`[data-film-try="${i}"]`)
  const press = async (page, i) => { await page.evaluate(() => window.__film.mark()); await button(page, i).click({ timeout: 3000 }) }
  const at = (page, i) => page.evaluate((i) => window.__eye.state(document.querySelector(`[data-film-try="${i}"]`)), i)
  const exits = async (page, i, way) => way === 'Escape' ? page.keyboard.press('Escape') : way === 'button' ? button(page, i).click({ timeout: 1500 }) : way === 'inside' ? (await page.evaluateHandle(() => window.__eye.closer())).asElement()?.click({ timeout: 1500 }) : page.mouse.click(4, 4)

  // The page itself.
  let { ctx, page } = await ready(false)
  const rest = await t.list(page), errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  const list = await page.evaluate(controls)
  const untried = [...list.filter((c) => c.kind === 'button').map((c) => `button "${c.name}"`), ...await page.evaluate(() => [...document.querySelectorAll('input[type=range], [role=slider]')].filter((e) => e.checkVisibility()).map((e) => `slider "${e.ariaLabel || e.labels?.[0]?.innerText || e.id || 'no name'}"`))]
  for (const s of await page.evaluate(sheets)) say('note', s, 'style sheet')
  for (const e of await page.evaluate(flashes)) say('problem', 'was visible, disappears and returns when scrolling reaches it', e)
  if (errors.length) say('note', `reports an error: ${errors[0].slice(0, 100)}`, 'console')

  // Does a button show that it is pressed? Released elsewhere, so nothing is clicked.
  const look = (i) => page.evaluate((i) => [document.querySelector(`[data-film-try="${i}"]`)].flatMap((b) => [b, ...b.querySelectorAll('*')]).map((e) => { const s = getComputedStyle(e); return [s.scale, s.transform, s.translate, s.filter, s.opacity, s.color, s.backgroundColor, s.boxShadow, s.borderColor].join() }).join(';'), i)
  for (const c of list.filter((c) => c.kind !== 'tab').slice(0, 6)) {
    const box = await button(page, c.i).boundingBox().catch(() => null)
    if (!box || box.width < 20 || box.y + box.height > 5000) continue
    await button(page, c.i).hover({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(260)
    const rest = await look(c.i); await page.mouse.down(); await page.waitForTimeout(110)
    if (rest === await look(c.i)) say('note', 'shows nothing when pressed', c.name)
    await page.mouse.move(1, 1); await page.mouse.up(); await page.waitForTimeout(60)
  }
  await ctx.close()
  ;({ ctx, page } = await ready(true))
  for (const e of await t.lost(page, rest)) say('problem', t.LOST, e)
  await ctx.close()

  untried.push(...list.filter((c) => c.kind !== 'button').slice(limit).map((c) => `"${c.name}"`))
  for (const c of list.filter((c) => c.kind !== 'button').slice(0, limit)) {
    try {
      // At normal speed: open, look, close, look.
      ;({ ctx, page } = await ready(false)); await page.evaluate(controls)
      await page.evaluate(() => window.__eye.look()); await press(page, c.i)
      await page.waitForTimeout(40)
      const quick = await page.evaluate((i) => !!window.__eye.find(document.querySelector(`[data-film-try="${i}"]`)), c.i)
      if (quick) await page.evaluate(() => window.__eye.count())
      await t.quiet(page)
      const opening = await t.result(page)
      for (const [level, type, where] of [...t.faults(opening.seen), ...t.past(opening)]) say(level, type, where)
      if (c.kind === 'tab') {
        tried.push(`tab "${c.name}"`)
        if (!opening.seen.length) say('note', 'changes with no transition', `tab "${c.name}"`)
        await ctx.close(); continue
      }
      if (!quick && !await page.evaluate((i) => !!window.__eye.find(document.querySelector(`[data-film-try="${i}"]`)), c.i)) { untried.push(`"${c.name}" (nothing opened)`); await ctx.close(); continue }
      const open = await at(page, c.i), shows = await t.list(page), who = `${open.name} (${c.name})`
      if (!open.visible) { untried.push(`"${c.name}" (nothing opened)`); await ctx.close(); continue }
      tried.push(who)
      if (!opening.seen.length && open.faces < 3) say('note', 'opens with no transition', who)
      if (open.modal && open.focus !== 'inside') say('problem', 'the focus stays outside when it opens', who)
      if (open.floats && !open.modal && open.gap > 48) say('note', `opens ${open.gap} px away from its button`, who)
      if (open.modal && await page.evaluate(() => document.documentElement.scrollHeight > innerHeight + 10)) {
        await page.mouse.move(5, 5); await page.mouse.wheel(0, 300); await page.waitForTimeout(150)
        if ((await at(page, c.i)).page !== open.page) say('note', 'the page behind still scrolls', who)
      }
      let way = null, close
      for (const w of open.floats ? ['Escape', 'button', 'outside', 'inside'] : ['button']) {
        await page.evaluate(() => { window.__film.mark(); window.__eye.count() })
        await exits(page, c.i, w).catch(() => {}); await t.quiet(page)
        if (!(close = await at(page, c.i)).visible) { way = w; break }
        if (w === 'Escape') say('note', 'does not close with Escape', who)
      }
      if (!way) { say('note', 'was not closed by Escape, its button, a click outside or a close button', who); await ctx.close(); continue }
      const closing = await t.result(page)
      if (!closing.seen.length && close.faces < 2) say('note', 'closes with no transition', who)
      if (opening.ms > 60 && closing.ms > opening.ms * 1.25) say('note', 'takes longer to leave than to come', who)
      if (open.modal && close.focus !== 'trigger') say('problem', 'the focus does not return to its button', who)
      else if (open.floats && open.focus === 'inside' && close.focus === 'lost') say('problem', 'the focus is lost when it closes', who)
      const ghost = await page.evaluate((b) => window.__eye.ghost(b), open.box)
      if (ghost) say('problem', `is closed but ${ghost}`, who)

      // Quickly: open and close within 60 ms, then close and open again.
      await press(page, c.i); await page.waitForTimeout(60); await exits(page, c.i, way).catch(() => {}); await t.quiet(page)
      if ((await at(page, c.i)).visible) say('problem', 'stays open after a quick opening and closing', who)
      else {
        await press(page, c.i); await t.quiet(page); await exits(page, c.i, way).catch(() => {}); await page.waitForTimeout(60)
        const again = await button(page, c.i).click({ timeout: 700 }).then(() => true, () => false); await page.waitForTimeout(700)
        if (again && !(await at(page, c.i)).visible) say('problem', 'opened again during its exit, it ends closed', who)
      }
      await ctx.close()

      // Animations five times slower, timers as usual: a timer that hides the panel now cuts its exit.
      ;({ ctx, page } = await ready(false)); await page.evaluate(controls)
      const cdp = await ctx.newCDPSession(page); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: .2 })
      const shots = [], strip = async (n, span) => { const from = Date.now(); for (let k = 1; k <= n; k++) { await page.waitForTimeout(Math.max(0, from + span * k / n - Date.now())); shots.push([`${Math.round(span / 5 * k / n)} ms`, await page.screenshot()]) } }
      await page.evaluate(() => window.__eye.look()); await press(page, c.i)
      await strip(4, Math.min(3000, Math.max(200, opening.ms * 5)))
      await t.quiet(page, 200)
      if (await page.evaluate((i) => !!window.__eye.find(document.querySelector(`[data-film-try="${i}"]`)), c.i)) {
        await page.evaluate(() => { const c = window.__cut = { on: null, off: null }; const t0 = performance.now(), p = window.__eye.panel; const tick = () => { const run = p.getAnimations({ subtree: true }).filter((a) => a.playState === 'running'); if (run.length) { c.on = Math.max(c.on ?? 0, ...run.map((a) => a.effect.getComputedTiming().endTime)) } if (!p.isConnected || !p.checkVisibility({ visibilityProperty: true })) { c.off = performance.now() - t0; return } if (performance.now() - t0 < 4000) requestAnimationFrame(tick) }; requestAnimationFrame(tick) })
        await exits(page, c.i, way).catch(() => {}); await strip(4, Math.min(3000, Math.max(200, closing.ms * 5))); await page.waitForTimeout(200)
        const cut = await page.evaluate(() => window.__cut)
        if (cut.on >= 80 && cut.on < 5000 && cut.off !== null && cut.off < cut.on * 5 * .7) say('note', 'a timer hides it before its exit has ended: on a slow device it vanishes', who)
      }
      if (out) { const f = out.replace(/(\.png)?$/, `-${films.length + 1}.png`); await t.sheet(shots, f); films.push(`${f} (${who})`) }
      await ctx.close()

      // With reduced motion.
      ;({ ctx, page } = await ready(true)); await page.evaluate(controls)
      await press(page, c.i); await t.quiet(page)
      const calm = (await t.result(page)).seen
      for (const e of await t.lost(page, shows)) say('problem', t.LOST, e)
      await page.evaluate(() => window.__film.mark()); await exits(page, c.i, way).catch(() => {}); await t.quiet(page)
      for (const a of [...calm, ...(await t.result(page)).seen]) if ((a.ms === 'endless' || a.ms > 20) && a.props.some((p) => t.MOVES.test(p))) say('problem', 'still moves with reduced motion', a.element)
      await ctx.close()
    } catch (e) { say('note', `could not be tried: ${e.message.split('\n')[0].slice(0, 80)}`, c.name); await ctx.close().catch(() => {}) }
  }
  return { remarks, tried, untried, films }
}
