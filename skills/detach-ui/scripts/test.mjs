// Tries the scripts on small pages with known faults. Usage: node test.mjs [--playwright <folder>] [--part <name>]
// Without --part, the independent parts run at the same time.
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { openBrowser } from './browser.mjs'
import { readActions, scriptErrors } from './shoot.mjs'

const here = dirname(fileURLToPath(import.meta.url)), at = process.argv.indexOf('--playwright'), extra = at > 0 ? process.argv.slice(at, at + 2) : []
const PARTS = ['sees-1', 'sees-2', 'sees-3', 'shoot', 'first', 'pages'], only = process.argv[process.argv.indexOf('--part') + 1 || 1e9]
if (!only) {
  const codes = await Promise.all(PARTS.map((p) => new Promise((ok) => { let text = ''; const c = spawn(process.execPath, [fileURLToPath(import.meta.url), '--part', p, ...extra]); for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { text += d }); c.on('close', (code) => { console.log(`\n${p}\n${text.trim()}`); ok(code) }) })))
  process.exit(codes.some(Boolean) ? 1 : 0)
}
if (!PARTS.includes(only)) { console.error(`Parts: ${PARTS.join(', ')}`); process.exit(2) }
const dir = mkdtempSync(join(tmpdir(), 'detach-ui-test-'))
let bad = 0
const check = (name, ok, seen = '') => { if (!ok) bad++; console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : '  → ' + JSON.stringify(seen).slice(0, 400)}`) }
const run = (script, ...args) => { const r = spawnSync(process.execPath, [join(here, script), ...args], { cwd: dir, encoding: 'utf8' }); return { code: r.status, text: r.stdout + r.stderr, out: r.stdout } }
const page = (body, css = '', lang = 'en') => `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Test</title><style>*{box-sizing:border-box}body{margin:0;padding:16px;font:16px/1.5 sans-serif;background:#fff;color:#111}${css}</style><body>${body}</body></html>`
const put = (name, text) => { writeFileSync(join(dir, name), text); return name }
let turn = 0
const shoot = (file, ...args) => { const r = run('shoot.mjs', file, '--json', '--out', `s${++turn}`, ...extra, ...args); try { return { ...r, ...JSON.parse(r.out) } } catch { return { ...r, report: [] } } }
const types = (r, kind) => r.report.flatMap((e) => e[kind].map((f) => f.type)).sort().join(',')

try {
  let r
  const size = (f) => { const b = readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)] }
  if (only === 'shoot') {
  // Without a browser
  check('actions: name, quotes, several', JSON.stringify(readActions('menu open: click text="a; b"; fill "form .n" Ada L; key Escape')) === JSON.stringify({ label: 'menu open', steps: [{ verb: 'click', raw: 'click text="a; b"', target: 'text="a; b"' }, { verb: 'fill', raw: 'fill "form .n" Ada L', target: 'form .n', value: 'Ada L' }, { verb: 'key', raw: 'key Escape', target: 'Escape' }] }), readActions('menu open: click text="a; b"; fill "form .n" Ada L; key Escape'))
  for (const wrong of ['press .x', 'fill .x', 'wait soon', 'drag .x 4']) { let told = false; try { readActions(wrong) } catch { told = true } check(`actions: "${wrong}" refused`, told) }
  put('syntax.html', '<script>let a = 1</script>\n<script type="application/json">{"no": </script>\n<script>let b = = 2</script><script type="module">import x from "./x.js"; await x()</script>')
  check('scripts of a page read without a browser', scriptErrors(join(dir, 'syntax.html')).length === 1, scriptErrors(join(dir, 'syntax.html')))
  for (const [name, args] of [['unknown size', ['--sizes', 'giant']], ['missing page', ['none.html']], ['unknown option', ['--nope']]]) check(`shoot: ${name} stops with 2`, run('shoot.mjs', 'syntax.html', ...args).code === 2)

  }

  // What the page inspector sees: [name, body, css, faults, habits, language]
  const card = '<div class="c"><p>Some words here</p></div>'
  const cases = [
    ['healthy page', '<h1>Lamps repaired by hand</h1><p>Bring yours on Thursday.</p><button>Book</button>', 'button{font:inherit;padding:12px}', '', ''],
    ['too wide', '<div style="width:600px;height:9px;background:#111"></div>', '', 'page slides sideways', ''],
    ['cut text', '<div style="height:30px;overflow:hidden;width:200px">A sentence that needs several lines in this box</div>', '', 'cut text', ''],
    ['weak contrast', '<p style="color:#aaa">Pale words</p>', '', 'weak contrast', ''],
    ['faded text', '<div style="opacity:.4"><p>Pale words</p></div>', '', 'weak contrast', ''],
    ['modern colour notation', '<p style="color:oklch(.3 0 0)">Dark words</p>', '', '', ''],
    ['tiny text', '<p style="font-size:9px">Tiny</p>', '', 'tiny text', ''],
    ['stuck entrance', '<p style="opacity:0">Never came</p>', '', 'still invisible', ''],
    ['small field', '<input aria-label="Name" style="font-size:13px">', '', 'field that zooms', ''],
    ['div used as a button', '<div onclick="1" style="cursor:pointer">Open</div>', '', 'click without keyboard', ''],
    ['missing image', '<img src="none.png" width="40" height="40" alt="x">', '', 'file not received,missing image', ''],
    ['script error', '<p>Hello</p><script>unknown()</script>', '', 'script error', ''],
    ['dialog too tall', '<dialog open style="top:0;margin:0"><p style="height:900px">Long</p><button>Save</button></dialog>', '', 'dialog button off screen', ''],
    ['frames everywhere', card.repeat(4), '.c{border:1px solid #888;margin:8px 0;padding:12px}', '', 'frames everywhere'],
    ['wall of cards', card.repeat(4), 'body{background:#eee}.c{background:#fff;width:240px;margin:8px 0;padding:12px}', '', 'wall of cards'],
    ['pills', '<p><span class="c">Late</span></p>'.repeat(4), '.c{background:#ffd0d0;border-radius:20px;padding:2px 10px}', '', 'coloured pills repeated'],
    ['covered text', '<div style="position:relative;width:300px"><h2>Repaired the same day</h2><svg width="300" height="80" style="position:absolute;inset:0"><circle cx="150" cy="40" r="140" fill="#17a"/></svg></div>', '', 'covered text', ''],
    ['picture ending under a text', '<div style="position:relative;width:300px"><svg width="110" height="90" style="position:absolute;left:0;top:0"><rect width="110" height="90" fill="#cde"/></svg><h2 style="position:relative">Repaired the same day</h2></div>', '', '', 'picture ends under a text'],
    ['menu that stays above', '<div style="position:fixed;inset:0 0 auto;height:60px;background:#fff"></div><p>Some words here</p>', '', '', ''],
    ['two languages', '<h2>Repair your lamp with the experts</h2>', '', '', 'two languages', 'fr'],
    ['only on hover', '<div class="c">Row <button>Delete</button></div>', '.c button{opacity:0}.c:hover button{opacity:1}', 'still invisible', 'only on hover'],
  ]
  if (only.startsWith('sees')) for (const [name, body, css, faults, habits, lang] of cases.filter((_, i) => i % 3 === only.at(-1) - 1)) {
    const r = shoot(put('case.html', page(body, css, lang)), '--sizes', 'phone')
    check(`sees: ${name}`, types(r, 'faults') === faults && types(r, 'habits') === habits && r.code === (faults ? 1 : 0), [r.code, types(r, 'faults'), types(r, 'habits'), r.report.length ? '' : r.text])
  }

  if (only === 'shoot') {
  // What it photographs
  put('site.html', page('<h1>Lamps</h1><button>Open</button><p class="more" hidden>Opened</p><a href="#x" class="bare">Link</a><form method="post" action="/send"><button class="send">Send</button></form><div style="height:2000px"></div><p>End</p>', 'button{font:inherit;padding:12px}.bare:focus{outline:none}h1{transition:transform .5s}.go{transform:translateY(20px)}').replace('</body>', '<script>document.querySelector("button").onclick=()=>{document.querySelector(".more").hidden=false;document.querySelector("h1").className="go"}</script></body>'))
  r = shoot('site.html', '--sizes', 'desktop,phone:full', '--no-text', '--light', '--mark', '1=h1', '--sheet', '--scroll', '0,100%')
  check('sizes, positions and extra images', r.code === 0 && ['site-desktop-at-0.png', 'site-desktop-at-100pc-no-text.png', 'site-phone-full-at-0-marked.png', 'site-desktop-at-0-light.webp', 'sheet.png', 'sheet-no-text.png'].every((f) => existsSync(join(r.folder, f))), r.report.length ? r.report.map((e) => e.images) : r.text)
  check('full page is taller than the screen', size(join(r.folder, 'site-phone-full-at-0.png'))[1] > 2000)
  r = shoot('site.html', '--sizes', 'phone', '--do', 'opened: click text=Open; waitfor .more', '--do', 'click .absent', '--frames', '5')
  check('actions: one image each, a failed one is told', r.code === 1 && r.report.length === 2 && !r.report[0].faults.length && types(r, 'faults') === 'action failed', r.report.map((e) => e.faults))
  check('movement sheet', r.report[0]?.images[0] === 'site-phone-opened-movement.png' && !r.report[0].habits.length, r.report[0])
  r = shoot('site.html', '--sizes', 'phone', '--do', 'wait 50', '--frames', '4')
  check('says when nothing moves', types(r, 'habits') === 'nothing moved', r.report)
  r = shoot('site.html', '--sizes', 'phone', '--do', 'click .send')
  check('does not send anything', r.report[0]?.blocked.length === 1, r.report)
  r = shoot('site.html', '--sizes', 'desktop', '--keyboard')
  check('keyboard: invisible focus', types(r, 'faults') === 'focus invisible' && r.report[0].tab.length === 3, r.report)
  r = shoot('site.html', '--sizes', 'desktop', '--element', 'h1', '--states', 'v=a,b')
  check('one element, one image per value', r.report.length === 2 && size(join(r.folder, r.report[0].images[0]))[1] < 200, r.text)
  r = shoot('site.html', '--sizes', 'desktop', '--against', join(dir, 's1', 'none.png')); check('missing reference stops with 2', r.code === 2)
  const same = shoot('site.html', '--sizes', 'desktop'), ref = join(same.folder, 'site-desktop.png')
  r = shoot('site.html', '--sizes', 'desktop', '--against', ref)
  check('same image, no difference', Object.values(r.report[0]?.against ?? {})[0]?.flat().every((n) => n === 0), r.report)
  const three = (h) => page(`<div style="height:100px">Top</div><div style="height:${h}px;background:teal"></div><div style="height:900px">Bottom</div>`, 'body{padding:0}')
  put('part.html', three(50)); const was = shoot('part.html', '--sizes', 'desktop:full'); put('part.html', three(80))
  r = shoot('part.html', '--sizes', 'desktop:full', '--against', join(was.folder, was.report[0].images[0])); const ends = Object.values(r.report[0]?.against ?? {})
  check('only one part changed, and it grew', ends[2] === 150 && ends[3] >= 900, ends)
  mkdirSync(join(dir, 'old')); put('old/keep.png', 'mine')
  r = run('shoot.mjs', 'site.html', '--sizes', 'phone', '--thumb', '--out', 'old', ...extra)
  check('never writes over earlier images', r.code === 0 && existsSync(join(dir, 'old-2', 'site-phone.png')) && readdirSync(join(dir, 'old')).length === 1, r.text)
  put('.secret', 'x'); put('peek.html', page('<script>fetch("/.secret").then(r=>{document.body.append(r.status)})</script><p>Hi</p>'))
  r = shoot('peek.html', '--sizes', 'phone'); check('hidden files are not served', /404/.test(types(r, 'faults') + JSON.stringify(r.report)), r.report)

  // Hover, long lines, titles, and the check after an edit
  put('closer.html', page(`<div class="row"><a href="#a">One</a><a href="#b">Two</a></div><p>${'The hall opens at nine and the workshop starts later. '.repeat(8)}</p><h2>Opening hours</h2><p>From nine to six, every day.</p>`, '.row{display:flex;gap:8px}.row a:hover{font-weight:800;padding:0 4px}h2{margin:10px 0 60px}'))
  r = shoot('closer.html', '--sizes', 'desktop'); check('hover that pushes its neighbours', types(r, 'faults') === 'neighbours jump on hover', r.report)
  check('long lines, title far from its text', /lines too long/.test(types(r, 'habits')) && /title far from its text/.test(types(r, 'habits')), r.report)
  const hook = (event) => spawnSync(process.execPath, [join(here, 'after-edit.mjs'), 'edit.html', '--sizes', 'desktop', ...extra], { cwd: dir, encoding: 'utf8', env: { ...process.env, TMPDIR: dir, TEMP: dir, TMP: dir }, input: JSON.stringify({ hook_event_name: event, session_id: 'a', tool_input: { file_path: join(dir, 'edit.html') } }) })
  put('edit.html', page('<p style="font-size:9px">Old fault</p>')); const calm = hook('PreToolUse')
  put('edit.html', page('<p style="font-size:9px">Old fault</p><p style="color:#ccc">New fault</p>')); const loud = hook('PostToolUse')
  check('after an edit: only the new fault', calm.status === 0 && !calm.stdout && loud.status === 2 && /weak contrast/.test(loud.stderr) && !/tiny/.test(loud.stderr), [calm, loud])

  }

  if (only === 'first') {
  // Parts of a drawing
  const drawn = (title, photo, bar) => page(`<h1 style="position:absolute;left:${title}px;top:40px;margin:0;font-size:60px">Lamps</h1><div style="position:absolute;left:600px;top:200px;width:300px;height:300px;${photo}"></div><div style="position:absolute;left:100px;top:600px;width:300px;height:80px;font-size:50px;color:#fff;background:${bar}">Book</div>`)
  const wood = 'background:repeating-linear-gradient(60deg,#a63 0 30px,#fd9 30px 70px)'; put('model.html', drawn(40, wood, '#060')); const model = shoot('model.html', '--sizes', 'desktop')
  put('made.html', drawn(160, '', '#a00'))
  const zoned = (f) => shoot(f, '--sizes', 'desktop', '--against', join(model.folder, 'model-desktop.png'), '--zones', 'title=40,40,200,70; photo=600,200,300,300; button=100,600,300,80')
  r = zoned('model.html'); check('parts: the same', r.code === 0 && r.report[0].zones.every((z) => z.verdict === 'same'), r.report[0]?.zones ?? r.text)
  r = zoned('made.html'); check('parts: moved, missing, other colours', r.code === 1 && r.report[0].zones.map((z) => z.verdict).join() === 'moved,missing,other colours' && Math.abs(r.report[0].zones[0].by[0] - 120) < 8, r.report[0]?.zones ?? r.text)

  const over = (sticker, word) => page(`<div style="position:absolute;left:600px;top:100px;width:400px;height:400px;${wood}"></div>${sticker ? '<div style="position:absolute;left:520px;top:400px;width:180px;height:180px;border-radius:50%;background:#d22;color:#fff;font-size:30px;padding:60px 30px">Ready</div>' : ''}<p style="position:absolute;left:60px;top:800px;width:1230px;margin:0;border-top:2px solid;display:flex;justify-content:space-between"><span>Repairs ${word} 1987</span><span>12 Mill Street</span><span>Thursday to Saturday</span></p>`)
  put('over.html', over(true, 'sinse')); const laid = shoot('over.html', '--sizes', 'desktop'); put('over.html', over(false, 'since'))
  r = shoot('over.html', '--sizes', 'desktop', '--against', join(laid.folder, 'over-desktop.png'), '--zones', 'sticker=520,400,180,180; footer=60,800,1230,40; photo=720,100,280,290')
  check('parts: gone from over a photo, one letter corrected', r.report[0]?.zones.map((z) => z.verdict).join() === 'missing or replaced,same,same', r.report[0]?.zones ?? r.text)

  // A document and the code
  mkdirSync(join(dir, 'src')); put('src/a.css', '@import url("https://fonts.googleapis.com/css2?family=Lato");:root{--ink:#111;--gap:1rem;--ground:#FFF}.dark{--ground:#000}p{color:#e5004f}a{color:#e5004f}b{color:rgb(229 0 79);font-family:"Lato",serif}')
  put('D1.md', '| `--ink` | #111111 |\n| `--gap` | 16px |\nGround `--ground` #000. Accent #e5004f. Font: Lato.'); put('D2.md', '`--ink`: #222\n`--gone`: 4px\nAccent #00ff00')
  r = run('drift.mjs', 'D1.md', 'src'); check('document: agrees', r.code === 0, r.text)
  r = run('drift.mjs', 'D2.md', 'src', '--json'); check('document: contradictions and absences', r.code === 1 && JSON.parse(r.out).findings.map((f) => f.subject).join() === '--ink,--gone,#00ff00,#e5004f,rare colours,Lato', r.text)

  mkdirSync(join(dir, 'src3')); put('src3/a.html', '<style>body{font:400 15px/1.5 "Work Sans",Arial} .b{font:inherit;background:#2f80ed}</style>'); put('D4.md', 'Text #1d2622. Font: Avenir Next.')
  r = run('drift.mjs', 'D4.md', 'src3', '--json'); check('document: short font form, colour used once', JSON.parse(r.out).findings.map((f) => f.subject).join() === '#1d2622,rare colours,Work Sans,Work Sans', r.text)

  mkdirSync(join(dir, 'src2')); put('src2/a.css', '@font-face{font-family:"Lora";src:url(l.woff2)} body{font-family:"Lora"} label{font-family:"Karla"} p{font-family:Georgia} .a{border-radius:12px;box-shadow:0 2px 9px #0003} .b{border-radius:6px} .c{border-radius:999px}')
  put('D3.md', 'Lora, Karla, Georgia.\nCorners: 6px.\nNever a shadow.'); r = run('drift.mjs', 'D3.md', 'src2', '--json'); check('document: font never loaded, corners, shadow', JSON.parse(r.out).findings.map((f) => f.subject).join() === 'Karla,corners,shadow', r.text)

  }

  if (only === 'pages') {
  put('model.html', page('<h1>Lamps</h1>')); const model = shoot('model.html', '--sizes', 'desktop')
  // Comparison page
  mkdirSync(join(dir, 'd')); put('d/a.html', page('<h1>One</h1>').replace('Test', 'The drawer')); put('d/b.html', page('<h1>Two</h1>').replace('Test', '</script>'.replaceAll('<', '&lt;')))
  r = run('compare.mjs', 'd', '--title', 'Round 1', '--language', 'fr'); check('compare: a folder', r.code === 0 && existsSync(join(dir, 'd', 'compare.html')), r.text)
  check('compare: does not replace', run('compare.mjs', 'd').code === 2 && run('compare.mjs', 'd', '--force', '--title', 'Round 1', '--language', 'fr').code === 0)
  put('d/directions.json', JSON.stringify({ directions: [{ file: 'none.html' }, { url: 'https://example.com' }, { file: 'a.html', palette: ['red'], screen: 'big' }] }))
  r = run('compare.mjs', 'd', '--out', join(dir, 'x.html')); check('compare: all mistakes at once', r.code === 2 && (r.text.match(/✗/g) ?? []).length === 4, r.text)
  const browser = await openBrowser(extra[1])
  try {
    const p = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto('file://' + join(dir, 'd', 'compare.html'))
    const text = await p.evaluate(() => [...document.querySelectorAll('h2')].map((h) => h.textContent).join('|'))
    await p.getByRole('button', { name: 'Une seule' }).click(); await p.keyboard.press('ArrowRight')
    const one = await p.locator('article:visible h2').allTextContents()
    await p.getByRole('button', { name: 'Choisir' }).click()
    const said = await p.locator('#said').textContent()
    check('compare: page works', !errors.length && text.startsWith('A. The drawer|B. ') && one.length === 1 && one[0].startsWith('B.') && /Round 1\s: je choisis la direction B/.test(said), [errors, text, one, said])

    // The switcher needs a server: browsers refuse modules opened as files
    const server = createServer((q, a) => { const js = q.url.startsWith('/switcher.js'); a.setHeader('content-type', js ? 'text/javascript' : 'text/html'); a.end(js ? readFileSync(join(here, '../assets/switcher.js')) : page('<section data-version="Panel"><h1>One</h1></section><section data-version="Menu"><h1>Two</h1><input></section><script type="module">import { switcher } from "./switcher.js"; window.seen = []; window.stop = switcher({ onChange: (v) => seen.push(v.name + v.turn) })</script>', '', 'fr')) })
    await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
    try {
      const p3 = await browser.newPage({ viewport: { width: 360, height: 700 } }), at = `http://127.0.0.1:${server.address().port}/`, shown = () => p3.locator('h1:visible').allTextContents().then((x) => x.join())
      await p3.goto(at + '?version=2'); const first = await shown()
      await p3.keyboard.press('1'); const second = [await shown(), new URL(p3.url()).search].join()
      await p3.keyboard.press('r'); await p3.getByRole('button', { name: '2. Menu' }).click(); await p3.locator('input').fill(''); await p3.locator('input').press('1')
      const typing = await shown(), seen = await p3.evaluate(() => window.seen.join()), wide = await p3.evaluate(() => document.documentElement.scrollWidth)
      await p3.locator('h1:visible').click(); await p3.keyboard.press('h'); const folded = await p3.getByRole('button').allTextContents()
      const left = await p3.evaluate(() => { stop(); return document.body.lastElementChild.tagName })
      check('switcher: address, keys, replay, typing, fold, removal', first === 'Two' && second === 'One,?version=1' && typing === 'Two' && seen === 'Menu0,Panel0,Panel1,Menu0' && wide <= 360 && folded.join() === 'Versions' && left !== 'DIV', [first, second, typing, seen, wide, folded, left])
    } finally { server.close() }

    // Pointing at the page
    const pointed = createServer((q, a) => { const js = q.url.startsWith('/pointer.js'); a.setHeader('content-type', js ? 'text/javascript' : 'text/html'); a.end(js ? readFileSync(join(here, '../assets/pointer.js')) : page('<main><h1>Old title</h1><a id="go" href="/elsewhere">Book</a></main><script type="module">import { pointer } from "./pointer.js"; window.stop = pointer()</script>')) })
    await new Promise((ok) => pointed.listen(0, '127.0.0.1', ok))
    try {
      const p4 = await browser.newPage({ viewport: { width: 360, height: 700 } }), home = `http://127.0.0.1:${pointed.address().port}/`
      await p4.goto(home); await p4.evaluate(() => { window.node = document.querySelector('h1').firstChild })
      await p4.getByRole('button', { name: 'Edit the words' }).click(); await p4.locator('h1').click(); await p4.keyboard.press('ControlOrMeta+A'); await p4.keyboard.type('New title'); await p4.keyboard.press('Enter')
      const kept = await p4.evaluate(() => document.querySelector('h1').firstChild === window.node && !document.querySelector('h1').hasAttribute('contenteditable'))
      await p4.getByRole('button', { name: 'Point' }).click(); await p4.locator('#go').click(); await p4.getByLabel('What should change here?').fill('Bigger'); await p4.getByRole('button', { name: 'Keep' }).click()
      await p4.reload(); await p4.getByRole('button', { name: 'Copy (2)' }).click(); const told = await p4.getByRole('status').textContent()
      await p4.evaluate(() => stop()); await p4.locator('#go').click(); await p4.waitForURL('**/elsewhere')
      check('pointer: words, remark, kept after reload, no link followed, removal', kept && /1\. .*h1.*replace the words “Old title” with “New title”/.test(told) && /2\. #go “Book”, \d+ × \d+: Bigger/.test(told), [kept, told])
    } finally { pointed.close() }

    // Picture or code
    writeFileSync(join(dir, 'parts.json'), JSON.stringify({ title: 'Home', drawing: join(model.folder, 'model-desktop.png'), parts: [{ name: 'Logo', area: [0, 0, 50, 50], make: 'existing', agreed: true }, { name: 'Photo', area: [600, 200, 300, 300], make: 'picture', cost: '1 image' }] }))
    r = run('parts.mjs', 'parts.json'); const p5 = await browser.newPage({ viewport: { width: 360, height: 800 } }); await p5.goto('file://' + join(dir, 'parts.html'))
    await p5.getByLabel('Code').first().check(); await p5.getByLabel('Remark').first().fill('CSS is enough'); await p5.getByRole('button', { name: 'Copy my answers' }).click()
    const answers = await p5.locator('#said').textContent(); check('parts page: open ones first, choice and remark', /1\. Photo: code \(changed\)\. CSS is enough\n2\. Logo: existing file/.test(answers) && await p5.evaluate(() => document.documentElement.scrollWidth <= 360), [r.text, answers])
    writeFileSync(join(dir, 'bad.json'), JSON.stringify({ drawing: 'no.png', parts: [{ name: 'A', make: 'magic' }] })); r = run('parts.mjs', 'bad.json', '--out', 'no.html'); check('parts page: all mistakes at once', r.code === 2 && (r.text.match(/✗/g) ?? []).length === 3, r.text)

    // A typeface of this computer, recognised without the network
    const p6 = await browser.newPage({ viewport: { width: 500, height: 100 } }); await p6.setContent('<body style="margin:0;font:700 50px Georgia;padding:10px;color:#fff;background:#135">Repaired</body>'); await p6.screenshot({ path: join(dir, 'word.png') })
    const known = await p6.evaluate(() => { const g = document.createElement('canvas').getContext('2d'), w = (f) => { g.font = `50px ${f}`; return g.measureText('Repaired').width }; return w('Georgia, monospace') !== w('monospace') && w('Arial, monospace') !== w('monospace') })
    if (known) { r = run('typeface.mjs', 'word.png', '--text', 'Repaired', '--installed', '--try', 'Arial:700, Courier New:700, Georgia:700, Nowhere', '--json', ...extra); let j = {}; try { j = JSON.parse(r.out) } catch { /* told */ } check('typeface: the right one first, the absent one told', j.closest?.[0].family === 'Georgia' && j.closest[0].likeness > 85 && j.absent.length === 2, r.text) } else console.log('- typeface: Georgia or Arial is not on this computer, not tried')

    // Images
    const p2 = await browser.newPage({ viewport: { width: 800, height: 400 } })
    await p2.setContent('<style>body{margin:0;background:linear-gradient(90deg,#ff0000 50%,#0000ff 50%)}</style>'); await p2.screenshot({ path: join(dir, 'two.png') })
  } finally { await browser.close() }
  r = run('image.mjs', 'prepare', 'two.png', '--widths', '200,400,3000', '--crop', '1:1', '--focus', '100%,0%', '--json', ...extra)
  let made = JSON.parse(r.out || '[]')[0]; check('prepare: crop, sizes, never enlarged', made?.made.map((m) => `${m.width}x${m.height}`).join() === '200x200,400x400' && /srcset/.test(made.tag), r.text)
  r = run('image.mjs', 'measure', 'two.png', '--colour', 'left=10,10,50,50', '--colour', 'right=500,10,50,50', '--box', 'half=400,0,400,400', '--css-width', '1600', '--cut', 'edge=350,0,100,100', '--clear', '#ff0000', ...extra)
  made = JSON.parse(r.out || '[]')[0]; check('measure: colours, boxes, cut', made?.colours.map((c) => c.colour).join() === '#ff0000,#0000ff' && made.boxes[0]['page pixels'].join() === '800,0,800,800' && existsSync(made.cut[0].file), r.text)
  r = run('image.mjs', 'join', 'two.png', 'two.png', '--label', 'Before', '--label', 'After', '--shared', '400,200', '--zone', '0,0,300,200', ...extra)
  mkdirSync(join(dir, 'into')); run('image.mjs', 'join', 'two.png', 'two.png', '--out', 'into', ...extra); check('join: into a folder', existsSync(join(dir, 'into', 'joined.png')))
  r = run('measure-style.mjs', '--test', ...extra); check('measure-style: its own test', r.code === 0, r.text.split('\n').filter((l) => l.startsWith('✗')))
  check('join: same scale, same zone', r.code === 0 && size(join(dir, 'joined.png')).join() === '672,304', [r.text, existsSync(join(dir, 'joined.png')) && size(join(dir, 'joined.png'))])
  }
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(bad ? `\n${bad} to look at` : '\nAll good')
process.exitCode = bad ? 1 : 0
