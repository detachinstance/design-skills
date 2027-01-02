// Tries the scripts of this folder on pages with known faults, and on healthy ones. Usage: node test.mjs [--playwright <folder>]
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = mkdtempSync(join(tmpdir(), 'detach-test-'))
const page = (body) => `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}body{margin:0;padding:16px;font:1rem/1.5 sans-serif}button,.b{min-height:44px;min-width:44px}</style><body>${body}</body></html>`
const card = '<div class="card" style="margin-top:16px;border:1px solid">One</div>'
const field = (inside, after) => `<div style="padding-bottom:${after}px"><div style="margin-bottom:${inside}px">Email</div><div style="border:1px solid">Your address</div></div>`
const font = (weight) => `<style>@font-face{font-family:T;src:local("Arial"),local("Liberation Sans"),local("DejaVu Sans");font-weight:${weight}}</style>`
// [name, page, expected problems, expected notes, options]
const cases = [
  ['block too wide', '<div style="width:600px;height:20px;background:red"></div>', ['wider than the page']],
  ['word too long', '<p>a_very_long_reference_that_never_breaks_anywhere_on_the_line_at_all</p>', ['wider than the page', 'text off screen']],
  ['text cut at the bottom', '<div style="height:30px;overflow:hidden;width:200px">A sentence long enough to need several lines inside this small box</div>', ['cut text']],
  ['lines fully hidden', '<div style="height:24px;overflow:hidden;width:200px"><p style="margin:0">Title</p><p style="margin:8px 0">The rest nobody will see</p></div>', ['cut text']],
  ['text cut at the side', '<div style="width:90px;overflow:hidden;white-space:nowrap">Join the waiting list</div>', ['cut text']],
  ['covered button', '<div style="position:relative"><button>Pay</button><div style="position:absolute;inset:0;background:#fff8"></div></div>', ['covered control']],
  ['overlapping fields', '<form style="padding-right:12px;display:grid;grid-template-columns:1fr 1fr;gap:18px"><label>From <input name="a" style="box-sizing:content-box;display:block;width:100%;padding:10px"></label><label>To <input name="b" style="box-sizing:content-box;display:block;width:100%;padding:10px"></label></form>', ['overlapping fields'], ['leaves its container']],
  ['quiet: fields side by side', '<form style="display:grid;grid-template-columns:1fr 1fr;gap:18px"><label>From <input name="a" style="box-sizing:border-box;display:block;width:100%;padding:10px"></label><label>To <input name="b" style="box-sizing:border-box;display:block;width:100%;padding:10px"></label></form>', []],
  ['overlapping text', '<div style="position:relative"><p>First text here</p><p style="position:absolute;top:0;margin:0">Second text there</p></div>', ['overlapping text']],
  ['button without a name', '<button><svg width="20" height="20"></svg></button>', ['control without a name']],
  ['field with only a placeholder', '<input class="b" placeholder="Email">', ['control without a name']],
  ['select without a label', '<select class="b"><option>March</option></select>', ['control without a name']],
  ['missing image', '<img src="missing.png" width="50" height="50" alt="Photo">', ['missing image']],
  ['script error', '<p>Hello</p><script>unknownThing()</script>', ['JavaScript error']],
  ['late data', '<div id="x" style="width:60px;overflow:hidden;white-space:nowrap">…</div><script>setTimeout(()=>{x.textContent="Twelve places"},900)</script>', ['cut text'], [], ['--pause', '1000']],
  ['tight button, long text', '<button style="width:110px;white-space:nowrap;overflow:hidden">Subscribe</button>', ['cut text'], [], ['--long-text']],
  ['fixed height, large text', '<div style="height:28px;overflow:hidden;font-size:1rem">Places</div>', ['cut text'], [], ['--large-text']],
  ['text in px, large text', '<div style="height:28px;overflow:hidden;font-size:16px">Places</div>', ['cut text'], ['fixed text size'], ['--large-text']],
  ['shortened text', '<div style="width:90px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">Join the waiting list</div>', [], ['shortened text']],
  ['small target', '<button style="min-width:0;min-height:0;width:16px;height:16px;padding:0">x</button>', [], ['small target']],
  ['card outside its grid', '<div style="width:200px;display:grid"><div style="width:260px">Card</div></div>', [], ['leaves its container']],
  ['ordinary space in French', '<p>Prêt ?</p>', [], ['French non-breaking space missing']],
  ['fixed height, spaced text', '<div style="height:40px;width:150px;overflow:hidden;line-height:1.2">Subscribe to our news</div>', ['cut text'], [], ['--spacing']],
  ['left edge off by 3 px', '<h2 style="margin:0">Dates</h2><section style="padding:0 3px"><p>Every Monday</p></section>', [], ['almost aligned']],
  ['one uneven gap', card.repeat(3) + card.replace('16px', '20px') + card, [], ['uneven gaps']],
  ['corners not nested', '<div style="background:#ddd;border-radius:20px;padding:8px"><div style="background:#fff;border-radius:20px;height:80px">Price</div></div>', [], ['nested corners']],
  ['square corner on a round card', '<div style="background:#ddd;border-radius:20px"><div style="background:#036;height:80px"></div></div>', [], ['nested corners']],
  ['groups closer than their content', field(16, 8).repeat(2), [], ['groups too close']],
  ['imitated bold', font('400') + '<p style="font-family:T"><strong>Free</strong></p>', [], ['weight missing from the font']],
  // Healthy pages that look like faults
  ['same box, normal text', '<div style="height:40px;width:150px;overflow:hidden;line-height:1.2">Subscribe to our news</div>', []],
  ['box that grows, spaced text', '<div style="min-height:40px;width:150px;overflow:hidden;line-height:1.2">Subscribe to our news</div>', [], [], ['--spacing']],
  ['roomy text keeps its room', '<div style="height:36px;overflow:hidden;line-height:2.2">News</div>', [], [], ['--spacing']],
  ['centred blocks', '<div style="text-align:center"><p>Every Monday</p><p>Every Mondoy</p></div><div style="display:flex;flex-direction:column;align-items:center"><b>Monday</b><b>Mondays</b></div>', []],
  ['large title pulled on purpose', '<h1 style="margin:0 0 0 -3px">Dates</h1><p>Every Monday</p>', []],
  ['clear indent', '<p>Dates</p><p style="margin-left:16px">Every Monday</p>', []],
  ['list cut in two groups', card.repeat(3) + card.replace('16px', '40px') + card.repeat(2), []],
  ['corners nested', '<div style="background:#ddd;border-radius:20px;padding:8px"><div style="background:#fff;border-radius:12px;height:80px">Price</div></div>', []],
  ['corner cut by its card', '<div style="background:#ddd;border-radius:20px;overflow:hidden"><div style="background:#036;height:80px"></div></div>', []],
  ['line across a round card', '<div style="background:#ddd;border-radius:20px"><div style="border-top:1px solid;height:80px"></div></div>', []],
  ['round button in a card', '<div style="border:1px solid;border-radius:16px;padding:8px"><button style="border-radius:99px;border:0">Pay</button></div>', []],
  ['groups well apart', field(4, 16).repeat(2), []],
  ['bold provided', font('100 900') + '<p style="font-family:T"><strong>Free</strong></p>', []],
  ['same button, normal text', '<button style="width:110px;white-space:nowrap;overflow:hidden">Subscribe</button>', []],
  ['select with a label', '<label>Date <select class="b"><option>March</option></select></label>', []],
  ['scrolling table', '<div style="overflow-x:auto"><table style="width:900px"><tr><td>One</td><td>Two</td></tr></table></div>', []],
  ['screen reader text', '<button><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Close the window</span>×</button>', []],
  ['tight title', '<h1 style="font-size:48px;line-height:1;overflow:hidden;margin:0">Été</h1>', []],
  ['open dialog', '<button>Behind</button><dialog id="d"><button>Close</button></dialog><script>d.showModal()</script>', []],
  ['closed accordion', '<div style="height:0;overflow:hidden"><p>Folded answer</p></div>', []],
  ['stacked panels', '<div style="height:40px;overflow:hidden"><div style="height:40px">One</div><div style="height:40px;transform:translateY(0px)">Two</div></div>', []],
  ['fixed bar', '<div style="position:fixed;top:0;left:0;right:0;height:50px;background:#fff">Menu</div><div style="height:1500px;padding-top:60px"><p>Text</p><button>Go</button></div>', []],
  ['checkbox with a label', '<label><input type="checkbox"> I agree</label>', []],
  ['correct French spaces', '<p>Prêt\u202f? «\u00a0Oui\u00a0» 45\u00a0€</p>', []],
]

// For jumps.mjs: [name, page, steps where something moves by itself, steps where it moves right after the action, clue, options]
const rest = '<h1>Opening hours</h1><p>Open every day of the week.</p><button>Book</button>'
const wait = (ms, code) => `<script>setTimeout(() => { ${code} }, ${ms})</script>`
const jumps = [
  ['image without a size', `<img src="photo.svg" alt="">${rest}`, ['loading'], [], /image loaded, no width and height: photo\.svg/],
  ['late banner', `<div id="b"></div>${rest}${wait(900, "b.innerHTML = '<p>Closed on Monday</p>'")}`, ['loading'], [], /added: p "Closed on Monday"/],
  ['placeholder too short', `<div id="b" style="min-height:40px"></div>${rest}${wait(900, "b.innerHTML = '<div style=height:200px>Result</div>'")}`, ['loading'], [], /added: div/],
  ['number that widens', `<p style="display:flex;gap:8px;font-size:40px"><b id="n">9</b><span>places</span></p>${wait(900, "n.textContent = '1000'")}`, ['loading'], [], /text changed: b#n/],
  ['moved with top', `<div style="position:relative" id="b">${rest}</div>${wait(900, "b.style.top = '60px'")}`, ['loading'], [], /style changed: div#b/],
  ['image met on the way down', `<div style="height:4000px"></div><p>Our workshop</p><img loading="lazy" src="heavy.svg" alt="">${rest}<div style="height:300px"></div>`, ['scrolling'], [], /no width and height: heavy/],
  ['answer long after the click', `<button id="a" onclick="setTimeout(() => { b.innerHTML = '<p>Sent</p>' }, 900)">Send</button><div id="b"></div>${rest}`, ['click #a'], [], /added: p "Sent"/, ['--do', 'click #a']],
  ['answer unfolded by the click', `<details><summary id="a">Price</summary><p>45 euros</p></details>${rest}`, [], ['click #a'], /open changed/, ['--do', 'click #a']],
  ['page behind a window', `<button id="a" onclick="document.body.style.overflow='hidden'">Open</button><div style="text-align:right">${rest}</div><div style="height:2000px"></div>`, [], ['click #a'], /style changed: body/, ['--do', 'click #a', '--sizes', 'desktop']],
  // Healthy pages
  ['page behind a window, gutter kept', `<style>html{scrollbar-gutter:stable}</style><button id="a" onclick="document.body.style.overflow='hidden'">Open</button><div style="text-align:right">${rest}</div><div style="height:2000px"></div>`, [], [], /^/, ['--do', 'click #a', '--sizes', 'desktop']],
  ['image with a size', `<img src="photo.svg" width="300" height="200" alt="">${rest}`, []],
  ['reserved banner', `<div id="b" style="min-height:80px;display:flow-root"></div>${rest}${wait(900, "b.innerHTML = '<p>Closed on Monday</p>'")}`, []],
  ['number in a reserved width', `<p style="display:flex;gap:8px;font-size:40px"><b id="n" style="min-width:4ch;font-variant-numeric:tabular-nums">9</b><span>places</span></p>${wait(900, "n.textContent = '1000'")}`, []],
  ['moved with transform', `<div id="b">${rest}</div>${wait(900, "b.style.transform = 'translateY(60px)'")}`, []],
  ['banner added at the bottom', `${rest}<div id="b"></div>${wait(900, "b.innerHTML = '<p>Closed on Monday</p>'")}`, []],
]

let failed = 0
const verdict = (ok, name, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ': ' + detail}`) }
const run = (args, script = 'check.mjs', more = process.argv.slice(2)) => new Promise((done) => {
  const p = spawn(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), script), ...args, ...more])
  const r = { stdout: '', stderr: '' }
  p.stdout.on('data', (d) => { r.stdout += d }); p.stderr.on('data', (d) => { r.stderr += d })
  p.on('close', (status) => done({ ...r, status }))
})
const runBare = (args, script) => run(args, script, [])
const attempt = async ([i, [name, body, problems, notes = [], options = []]]) => {
  const f = join(dir, `${i}.html`); writeFileSync(f, page(body))
  const r = await run([f, '--json', '--sizes', '360x640', ...options])
  let got
  try { got = JSON.parse(r.stdout).results } catch { return verdict(false, name, r.stderr.trim()) }
  const types = (key) => [...new Set(got.flatMap((x) => x[key].map((p) => p.type)))].sort().join(' + ')
  const ok = types('problems') === [...problems].sort().join(' + ') && types('notes') === [...notes].sort().join(' + ') && r.status === (problems.length ? 1 : 0)
  verdict(ok, name, `[${types('problems')}] notes [${types('notes')}] code ${r.status}`)
}
const attemptJump = async ([i, [name, body, alone, after = [], clue = /^/, options = []]]) => {
  const f = join(dir, `jump-${i}.html`); writeFileSync(f, page(body))
  const r = await run([f, '--json', '--sizes', 'phone', '--pause', '1500', ...options], 'jumps.mjs')
  let got
  try { got = JSON.parse(r.stdout).results[0].shifts } catch { return verdict(false, name, r.stderr.trim()) }
  const steps = (expected) => [...new Set(got.filter((s) => s.expected === expected).map((s) => s.step))].join(' + ')
  const clues = got.map((s) => s.justBefore.join('; ')).join('; ')
  const ok = steps(false) === alone.join(' + ') && steps(true) === after.join(' + ') && clue.test(clues) && r.status === (alone.length ? 1 : 0)
  verdict(ok, name, `alone [${steps(false)}] after [${steps(true)}] clues [${clues}] code ${r.status}`)
}

const options = async () => {
  const wide = join(dir, 'wide.html'), sending = join(dir, 'sending.html'), edges = join(dir, 'edges.html')
  writeFileSync(wide, page(cases[0][1]))
  writeFileSync(sending, page('<p>Hello</p><script>fetch("http://127.0.0.1:9/signup", { method: "POST" }).catch(() => {})</script>'))
  // Too wide only from 700 to 767 px: the usual sizes do not see it. A style sheet in a file is unreadable for a script in the page.
  writeFileSync(join(dir, 'edges.css'), `@media (min-width: 700px) and (max-width: 767.98px) { div { width: 900px } } @media (width >= 64em) { p { color: teal } } ${[1100, 1200, 1300, 1400, 1500].map((w) => `@media (min-width: ${w}px) { p { color: red } }`).join('')} @media (min-width: calc(1em + 500px)) { p { color: blue } }`)
  writeFileSync(edges, page('<link rel="stylesheet" href="edges.css"><div>Hello</div>'))
  const [absent, size, ignored, posted, usual, tried, sizes] = await Promise.all([run(['nowhere.html']), run([wide, '--sizes', 'big']), run([wide, '--sizes', '360x640', '--ignore', 'body > div']), run([sending, '--sizes', '360x640']), run([edges, '--json']), run([edges, '--edges', '--json']), run([edges, '--edges', '--sizes', '320x740'])])
  verdict(absent.status === 2, 'page not found, code 2')
  verdict(size.status === 2, 'unreadable size, code 2')
  verdict(ignored.status === 0, 'ignored element', ignored.stdout)
  verdict(/Requests blocked.*POST http:\/\/127/.test(posted.stdout), 'write blocked and reported', posted.stdout)
  verdict(usual.status === 0 && JSON.parse(usual.stdout).results.map((r) => r.screen).join() === '320x740,768x1024,1440x900', 'usual sizes start at 320', usual.stdout + usual.stderr)
  const found = JSON.parse(tried.stdout || '{}'), broken = found.results?.filter((r) => r.problems.length).map((r) => r.screen).join()
  verdict(broken === '700x800,767x800' && found.edges.tested.join() === '699,767,1023,1099,1199,1299' && found.results.some((r) => r.screen === '812x375') && found.results.some((r) => r.screen === '320x256'), 'fault between two breakpoints', broken + JSON.stringify(found.edges) + tried.stderr)
  verdict(/Skipped.*1399\/1400, 1499\/1500/.test(sizes.stdout) && /Could not read: .*calc/.test(sizes.stdout), 'skipped breakpoints announced', sizes.stdout + sizes.stderr)
}
const actions = async () => {
  const form = join(dir, 'form.html'), secret = join(dir, 'secret.html'), images = join(dir, 'images')
  writeFileSync(form, page(`<div id="b"></div>${rest}<form action="gone.html"><button id="s">Pay</button></form><a id="l" href="gone.html">Next</a><button id="j" onclick="document.forms[0].submit()">Jump</button>${wait(900, "b.innerHTML = '<p>Closed on Monday</p>'")}`))
  writeFileSync(join(dir, 'gone.html'), page('<p>Left</p>')); writeFileSync(join(dir, '.hidden.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"/>')
  writeFileSync(secret, page(`<img src=".hidden.svg" alt="">${rest}`))
  const quick = ['--sizes', 'phone', '--pause', '1200']
  const [stays, pictured, hidden, typo, lost] = await Promise.all([
    run([form, ...quick, '--do', 'click #s', '--do', 'click #l', '--do', 'click #j', '--do', 'hover #s'], 'jumps.mjs'),
    run([form, ...quick, '--images', images, '--json'], 'jumps.mjs'), run([secret, ...quick, '--json'], 'jumps.mjs'),
    run([form, '--do', 'press #s'], 'jumps.mjs'), run([form, ...quick, '--do', 'click #nothing'], 'jumps.mjs')])
  verdict(stays.status === 1 && (stays.stdout.match(/Requests blocked: GET \S+gone\.html$/m)), 'form not sent, link not followed', stays.stdout + stays.stderr)
  verdict(existsSync(join(images, 'phone-1.png')) && /phone-1\.png/.test(pictured.stdout), 'before and after image', pictured.stderr)
  verdict(hidden.status === 0, 'hidden file not served', hidden.stdout)
  verdict(typo.status === 2 && lost.status === 2, 'unreadable or impossible action, code 2', typo.stderr + lost.stderr)
  const again = await run([form, ...quick, '--images', images], 'jumps.mjs')
  verdict(again.status === 2 && /already exists/.test(again.stderr), 'image never overwritten', again.stderr)
}

const long = 'The hall opens at nine and the workshop starts half an hour later for everybody who booked. '.repeat(4)
const closer = async () => {
  const bad = join(dir, 'closer-bad.html'), good = join(dir, 'closer-good.html')
  writeFileSync(bad, page(`<style>.row{display:flex;gap:8px}.row a{padding:8px;border:0 solid}.row a:hover{border-width:3px}.m{&:hover{margin-bottom:6px}}h2{margin:10px 0 60px}</style><div class="row"><a href="#a">One</a><a href="#b">Two</a></div><button class="m">Open</button><p>${long}</p><h2>Opening hours</h2><p>From nine to six, every day.</p>`))
  writeFileSync(good, page(`<style>p{max-width:60ch}.row{display:flex;gap:8px}.row a{padding:8px;border:3px solid transparent}.row a:hover{border-color:teal;transform:translateY(-2px)}a.big{position:relative}a.big:hover::after{width:90px}@media print{.row a:hover{padding:30px}}h2{margin:60px 0 10px}</style><div class="row"><a href="#a">One</a><a class="big" href="#b">Two</a></div><p>${long}</p><small>Visit</small><h2 style="margin-top:4px">Opening hours</h2><p>From nine to six, every day.</p><img src="photo.svg" alt="Hall" width="300" height="200" style="display:block"><h2 style="margin:4px 0 30px">The hall</h2><p>Two floors and a garden outside.</p>`))
  const [b, g] = (await Promise.all([bad, good].map((f) => run([f, '--json', '--sizes', '1440x900'])))).map((r) => JSON.parse(r.stdout).results[0])
  const list = (k, r) => r[k].map((f) => f.type + ' ' + f.element.split(' "')[0]).sort().join('|')
  verdict(list('problems', b) === 'neighbours jump on hover a|neighbours jump on hover button.m', 'hover that pushes its neighbours', list('problems', b))
  verdict(/lines too long p/.test(list('notes', b)) && /title far from its text h2/.test(list('notes', b)), 'long lines, title far from its text', list('notes', b))
  verdict(!/hover|too long|title far/.test(list('problems', g) + list('notes', g)), 'quiet on a sound page', list('problems', g) + list('notes', g))
}
const afterEdit = async () => {
  const f = join(dir, 'edit.html'), put = (more) => writeFileSync(f, page(`<div style="width:900px">Already too wide</div>${more}`)), id = `test-${process.pid}`
  const hook = (event, file = f, target = f) => new Promise((done) => {
    const p = spawn(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'after-edit.mjs'), target, '--sizes', '360x640', ...process.argv.slice(2)], { env: { ...process.env, TMPDIR: dir, TEMP: dir, TMP: dir } }), r = { out: '', err: '' }
    p.stdout.on('data', (d) => { r.out += d }); p.stderr.on('data', (d) => { r.err += d }); p.on('close', (code) => done({ ...r, code }))
    p.stdin.end(JSON.stringify({ hook_event_name: event, session_id: id, tool_input: { file_path: file } }))
  })
  put(''); const start = await hook('PreToolUse')
  put('<p>Fine</p>'); const fine = await hook('PostToolUse'), other = await hook('PostToolUse', join(dir, 'notes.md'))
  put('<button></button>'); const broken = await hook('PostToolUse'), twice = await hook('PostToolUse')
  verdict([start, fine, other, twice].every((r) => r.code === 0 && !r.err && !r.out), 'after an edit: silent about old faults, and says a new one once', JSON.stringify([start, fine, other, twice]))
  verdict(broken.code === 2 && /1 new fault since this edit of edit\.html/.test(broken.err) && /control without a name/.test(broken.err) && !/wider/.test(broken.err), 'after an edit: the new fault', broken.err)
  const gone = join(dir, 'nothing.html'), off = await hook('PreToolUse', f, gone), still = await hook('PostToolUse', f, gone)
  verdict(off.code === 0 && /systemMessage/.test(off.out) && still.code === 0 && !still.out && !still.err, 'after an edit: an unreachable page is announced once and stops nothing', JSON.stringify([off, still]))
}

// A page before and after a redesign. [name, before, after, expected lines without the notes, exit code, options]
const shop = { nav: '<button class="menu" id="m" aria-expanded="false">Menu</button><nav><a href="/prices">Prices</a> <a href="/contact" data-testid="go">Contact</a></nav>', form: '<form action="/book" method="post"><label>Email <input name="email" type="email" required></label><button>Book</button></form>' }
const fold = (rule) => `<style>.menu{display:none}@media(max-width:600px){.menu{display:block}${rule}}</style>`, toggle = '<script>m.onclick=()=>document.querySelector("nav").classList.toggle("open")</script>'
const wirings = [
  ['a link is gone', shop.nav, shop.nav.replace('<a href="/prices">Prices</a>', ''), ['gone link /prices'], 1],
  ['a field, its name, its type', shop.form + '<input aria-label="Phone" name="phone">', shop.form.replace('name="email" type="email" required', 'name="mail"'), ['gone field phone', 'changed field email', 'type of field email', 'required field email'], 1],
  ['one of two fields with the same name', '<input name="a" aria-label="A"><input name="a" aria-label="A"><a href="/x">X</a><a href="/x">X</a>', '<input name="a" aria-label="A"><a href="/x">X</a>', ['fewer field a'], 1],
  ['the form goes elsewhere', shop.form, shop.form.replace('/book', '/order'), ['changed form post /book'], 1],
  ['the label is now a placeholder', shop.form, shop.form.replace('<label>Email', '').replace('required>', 'required placeholder="Email">').replace('</label>', ''), ['gone label of field email'], 1],
  ['test hook and id', '<h2 id="dates" data-testid="title">Dates</h2>', '<h2>Dates</h2>', ['gone id dates', 'gone hook data-testid=title'], 1],
  ['a button that answers no more', '<button>Share</button><script>document.querySelector("button").addEventListener("click", () => {})</script>', '<button>Share</button>', ['gone handler click of button Share'], 1],
  ['a handler that may have moved to the page', '<button onclick="1">Share</button>', '<button>Share</button><script>document.addEventListener("click", () => {})</script>', ['handler click of button Share'], 1],
  ['hidden on the phone, with no menu', shop.nav.replace(/<button.*button>/, ''), fold('nav{display:none}') + shop.nav.replace(/<button.*button>/, ''), ['hidden on phone link /prices', 'hidden on phone link /contact'], 1],
  ['hidden on the phone, in a closed menu', shop.nav.replace(/<button.*button>/, ''), fold('nav:not(.open){display:none}') + shop.nav + toggle, ['hidden on phone'], 1],
  // Sound redesigns
  ['the same menu, opened', shop.nav.replace(/<button.*button>/, ''), fold('nav:not(.open){display:none}') + shop.nav + toggle, [], 0, ['--open', '.menu']],
  ['a menu built when it opens', shop.nav, `<button class="menu" id="m" aria-expanded="false">Menu</button><div id="b"></div><script>m.onclick=()=>{b.innerHTML='<nav><a href="/prices">Prices</a> <a href="/contact" data-testid="go">Contact</a></nav>'}</script>`, [], 0, ['--open', '.menu']],
  ['other words, same wiring', shop.nav + shop.form + '<h1>Hall</h1>', `<main><h1>The hall</h1>${shop.form.replace('Book', 'Book a room').replace('Email', 'Your email')}</main>${shop.nav.replace('Prices', 'Our prices')}<a href="/new">New</a>`, [], 0],
  ['an id that a library numbers again', '<input id=":r1:" name="a" aria-label="A">', '<input id=":r7:" name="a" aria-label="A">', [], 0],
]
const attemptWiring = async ([i, [name, before, after, expected, code, options = []]]) => {
  const b = join(dir, `w${i}-b.html`), a = join(dir, `w${i}-a.html`), record = join(dir, `w${i}.json`)
  writeFileSync(b, page(before)); writeFileSync(a, page(after))
  const saved = await run(['--save', record, b], 'wiring.mjs'), r = await run(['--against', record, a, '--json', ...options], 'wiring.mjs')
  let got
  try { got = JSON.parse(r.stdout).results[0].found.filter((f) => f.level !== 'note').map((f) => f.id) } catch { return verdict(false, name, saved.stderr + r.stderr) }
  verdict(saved.status === 0 && r.status === code && [...got].sort().join('|') === [...expected].sort().join('|'), `redesign: ${name}`, `${got.join('|')} code ${r.status}`)
}
const wiringRules = async () => {
  const f = join(dir, 'private.html'), bare = join(dir, 'bare.html'), two = join(dir, 'two.json'), at = (n) => join(dir, n)
  writeFileSync(f, page(`<form action="/go?token=zqtoken1"><label>Name <input name="n" value="zqvalue"></label><label>Day <select name="d"><option>zqchoice</option></select></label><textarea name="t" aria-label="T">zqtyped</textarea><input type="hidden" name="csrf" value="zqcsrf"><div role="combobox" aria-label="City">zqcity</div></form>
    <a href="mailto:zqjane@hall.org">Write to zqjane@hall.org</a><a href="/reset/zq81ab">Reset</a><a href="/users/zqjane">Me</a><a href="/in?email=zqmail&tab=days#access_token=zqhash">In</a><a href="https://zquser:zqpass@hall.org/x">X</a><a href="tel:+33612345678">Call +33 6 12 34 56 78</a><button onclick="send('zqcode')">Send</button><h2>Order 123456789</h2>`))
  writeFileSync(bare, page('<a href="/">Home</a>'))
  const saved = await run(['--save', two, f, bare], 'wiring.mjs'), text = readFileSync(two, 'utf8')
  verdict(saved.status === 0 && !/zq(?!x)|6 ?12|123456/.test(text) && /tab=days/.test(text) && text.includes('"csrf"'), 'record: no value, token or address of a person', text.match(/.{30}(zq|6 ?12|123456).{20}/)?.[0] ?? saved.stderr + text.slice(0, 300))
  const twice = await run(['--save', two, f], 'wiring.mjs'), count = await run(['--against', two, f], 'wiring.mjs'), several = await run(['--against', two], 'wiring.mjs')
  verdict(twice.status === 2 && /already exists/.test(twice.stderr) && readFileSync(two, 'utf8') === text, 'record: never replaced', twice.stderr)
  verdict(count.status === 2 && several.status === 0, 'several pages, in the same order', count.stderr + several.stdout + several.stderr)
  writeFileSync(at('acc-b.html'), page(shop.nav)); writeFileSync(at('acc-a.html'), page(shop.nav.replace('<a href="/prices">Prices</a>', '')))
  await run(['--save', at('acc.json'), at('acc-b.html')], 'wiring.mjs')
  const go = (...more) => run(['--against', at('acc.json'), at('acc-a.html'), ...more], 'wiring.mjs')
  const silent = await go('--accept', 'gone link /prices'), wrong = await go('--accept', 'gone link /nothing because it moved'), yes = await go('--accept', 'gone link /prices because prices are on request'), later = await go()
  verdict(silent.status === 2 && wrong.status === 2 && yes.status === 0 && later.status === 0 && /accepted: gone link \/prices, because prices are on request/.test(later.stdout), 'an intended loss needs a reason, and keeps it', silent.stderr + wrong.stderr + yes.stdout + later.stdout)
}

// A small site on this computer. files: path → [type, body, status, headers]
const site = async (files, task) => {
  const asked = [], server = createServer((q, a) => { asked.push(q.method); const [type, body, status = 200, more] = files[q.url] ?? files['*'] ?? ['text/html', '<a href="/">Home</a>', 404]; a.writeHead(status, { 'content-type': type, ...more }).end(body) })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  try { return await task(`http://127.0.0.1:${server.address().port}/`, asked) } finally { server.closeAllConnections(); server.close() }
}
const picture = (w, h) => { const b = Buffer.alloc(40); b.writeUInt32BE(0x89504e47, 0); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return ['image/png', b] }
const head = (more = '') => `<title>Harbour hall, rooms to rent</title><meta name="description" content="Rooms for groups, by the hour"><link rel="icon" href="/i.png"><link rel="apple-touch-icon" href="/a.png"><meta property="og:image" content="https://hall.example/og.png"><link rel="canonical" href="https://hall.example/">${more}`
const online = (url) => url.replace('127.0.0.1', '[::ffff:127.0.0.1]') // the same server under a name that is not a local one
const own = head().replace(/<link rel="canonical".*?>/, '').replace(/<meta property.*?>/, '')
const body = `<h1>Rooms</h1><p>${'Rooms for every group. '.repeat(12)}</p><p style="display:flex;gap:16px"><a class="b" href="/legal">Legal notice</a> <a class="b" href="/privacy">Privacy</a></p>`
const front = (h, b = body, lang = ' lang="en"') => ['text/html', `<!doctype html><html${lang}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>.b{min-height:44px;min-width:44px;display:block}</style>${h}</head><body>${b}</body></html>`]
const sound = { '/': front(head()), '/i.png': picture(32, 32), '/a.png': picture(180, 180), '/og.png': picture(1200, 630), '/legal': front('<title>Legal notice</title>', 'Who'), '/privacy': front('<title>Privacy</title>', 'Data'), '/robots.txt': ['text/plain', 'User-agent: *\nDisallow: /admin\nSitemap: https://hall.example/sitemap.xml'], '/sitemap.xml': ['application/xml', '<urlset><url><loc>https://hall.example/legal</loc></url></urlset>'] }
const map = (...u) => ['application/xml', `<urlset>${u.map((x) => `<url><loc>${x}</loc></url>`).join('')}</urlset>`]
// [name, what differs from the sound site, points missing, points not proven besides the three that always are, online?]
const launches = [
  ['sound site', {}, []],
  ['forgotten noindex', { '/': front(head('<meta name="robots" content="noindex, follow">')) }, ['open to search engines']],
  ['noindex of a preview', { '/': [...sound['/'], 200, { 'x-robots-tag': 'noindex' }] }, [], ['open to search engines']],
  ['noindex in the words only', { '/': front(head('<!-- <meta name="robots" content="noindex"> -->'), body + '<p>What does noindex mean?</p>') }, []],
  ['starting kit', { '/': front('<title>Vite + React</title>', body, '') }, ['title', 'description', 'language', 'tab icon', 'phone icon', 'sharing picture']],
  ['page written by scripts', { '/': front('<script src="/app.js"></script>', '<div id="root"></div>') }, ['tab icon', 'phone icon'], ['title', 'description', 'sharing picture', 'legal page', 'privacy page', 'everything loaded securely', 'linked pages']],
  ['sharing picture missing', { '/og.png': ['text/html', 'No', 404] }, ['sharing picture']],
  ['sharing picture too small', { '/og.png': picture(300, 200) }, ['sharing picture']],
  ['sharing picture elsewhere', { '/': front(head().replace('https://hall.example/og.png', 'https://pictures.example/og.png')) }, [], ['sharing picture']],
  ['every address answers 200', { '*': sound['/'], '/legal': null, '/privacy': null, '/sitemap.xml': null, '/robots.txt': null, '/': front(own) }, ['page for a wrong address', 'secure address', 'sharing picture', 'robots.txt'], ['legal page', 'privacy page'], true],
  ['wrong address sent home', { '*': ['text/html', '', 302, { location: '/' }] }, ['page for a wrong address', 'secure address'], [], true],
  ['robots.txt closes everything, online', { '/': front(own), '/robots.txt': ['text/plain', 'User-agent: *\nDisallow: /'], '/sitemap.xml': null }, ['robots.txt', 'secure address', 'sharing picture'], [], true],
  ['robots.txt closes everything, on a preview', { '/robots.txt': ['text/plain', 'User-agent: *\nDisallow: /'] }, [], ['robots.txt']],
  ['the main action stops on the next page', { '/': front(head(), body + `<div onclick="location='/join.html'">Join</div><a href="/gone">Dates</a>`), '/join.html': ['text/html', '<p>Write to hello@example.com</p>'] }, ['linked pages', 'phone width', 'example addresses', 'title and language of linked pages']],
  ['the form sends to the developer’s computer', { '/': front(head(), body + '<a href="/book">Book</a>'), '/book': front('<title>Book</title>', '<form action="http://localhost:4000/bookings" method="post"><button>Book</button></form>') }, ['development addresses']],
  ['a privacy link that leads nowhere, and filler text', { '/': front(head(), body.replace('href="/privacy"', 'href="#"') + '<p>Hall, Lorem Street 1</p>') }, ['example addresses', 'privacy page']],
  ['a legal page with its blanks', { '/legal': front('<title>Legal notice</title>', '<p>[NOM DE LA SOCIÉTÉ], SIRET [à compléter]</p>') }, ['example addresses']],
  ['brackets that say something', { '/legal': front('<title>Legal notice</title>', '<p>Opening hours [1], map [PDF]</p>') }, []],
  ['localhost in a sentence', { '/': front(head('<!-- http://localhost:4000 -->'), body + '<p>Our guide to localhost</p>') }, []],
  ['a risky link is not followed', { '/': front(head(), body + '<a href="/logout">Leave</a><a href="/plan.pdf">Plan</a><input placeholder="you@example.com">') }, []],
  ['short picture address, file there', { '/': front(head().replace('https://hall.example/og.png', '/og.png')) }, ['sharing picture'], [], false, /The file is there, 1200/],
  ['short picture address, file missing', { '/': front(head().replace('https://hall.example/og.png', '/og.png')), '/og.png': null }, ['sharing picture'], [], false, /The file is missing too: it answers 404/],
  ['legal page broken, no privacy link', { '/': front(head(), body.replace(/<a class="b" href="\/privacy.*?a>/, '')), '/legal': ['text/html', 'No', 404] }, ['legal page', 'privacy page', 'sitemap']],
  ['sitemap of another site', { '/sitemap.xml': map('https://old.example/') }, ['sitemap']],
  ['sitemap with a page that is gone', { '/sitemap.xml': map('https://hall.example/old') }, ['sitemap']],
  ['small site without sitemap or robots', { '/robots.txt': null, '/sitemap.xml': null }, []],
  ['picture over http', { '/': front(head(), body + '<img alt="" src="http://old.example/x.png"><a href="http://old.example/">A plain link</a>') }, ['everything loaded securely']],
]
const attemptLaunch = ([name, change, missing, unproven = [], live, words = /^/]) => site(Object.fromEntries(Object.entries({ ...sound, ...change }).filter(([, v]) => v)), async (url, asked) => {
  const r = await runBare([live ? online(url) : url, '--json'], 'launch.mjs')
  let got
  try { got = JSON.parse(r.stdout).lines } catch { return verdict(false, name, r.stderr) }
  const list = (f) => got.filter(f).map((l) => l.point).sort().join(' + '), a = list((l) => l.fault), b = list((l) => l.state === 'not proven')
  verdict(a === [...missing].sort().join(' + ') && words.test(got.map((l) => l.detail).join('\n')) && b === ['error alerts', ...(live ? [] : ['secure address', 'page for a wrong address']), ...unproven].sort().join(' + ') && r.status === (missing.length ? 1 : 0) && asked.every((m) => /GET|HEAD/.test(m)) && asked.length <= 40, `launch: ${name}`, `[${a}] not proven [${b}] code ${r.status}, ${asked.length} requests`)
})
const launchRules = async () => {
  const away = await site({ '/': ['text/html', '', 302, { location: 'https://elsewhere.example/' }] }, (url) => runBare([url], 'launch.mjs')), file = await runBare([join(dir, 'x.html')], 'launch.mjs')
  verdict(away.status === 2 && /another site/.test(away.stderr) && file.status === 2, 'launch: never leaves for another site, refuses a file', away.stderr + file.stderr)
}
const reports = async () => {
  const out = (n) => join(dir, 'reports', n); mkdirSync(out(''))
  const look = async (n, files, ...more) => { const r = await site(files, (url) => run([url, out(n + '.html'), ...more], 'report.mjs')); return { ...r, data: existsSync(out(n + '.json')) ? JSON.parse(readFileSync(out(n + '.json'), 'utf8')) : {} } }
  const night = '<style>:root{color-scheme:light dark}@media(prefers-color-scheme:dark){.n{color:#333}}</style><p class="n">From nine to six</p>'
  const [good, bad] = await Promise.all([look('good', sound), look('bad', { ...sound, '/': front(head('<meta name="robots" content="noindex">'), body + night + '<p style="color:#999">Pale</p><button class="b"></button><div style="width:500px">Wide</div>') })])
  const mark = (r, a) => r.stdout.match(new RegExp(`${a}: (\\d|no mark|not checked)`))?.[1], kinds = (r, a) => r.data.faults?.filter((f) => f.area === a).map((f) => f.title).sort().join()
  verdict(good.status === 0 && ['Accessibility', 'Speed', 'Phone and other screens', 'Ready to launch'].every((a) => mark(good, a) === '4') && mark(good, 'Dark mode') === 'no mark', 'report: sound site', good.stdout + good.stderr + JSON.stringify(good.data.faults))
  verdict(bad.status === 1 && kinds(bad, 'access') === 'control without a name,weak contrast' && kinds(bad, 'dark') === 'weak contrast' && kinds(bad, 'phone') === 'wider than the page' && kinds(bad, 'launch') === 'open to search engines' && mark(bad, 'Accessibility') === '1' && mark(bad, 'Dark mode') === '2' && mark(bad, 'Ready to launch') === '1', 'report: each fault in its area, with its mark', bad.stdout + bad.stderr + JSON.stringify(bad.data.faults?.map((f) => [f.area, f.title])))
  const html = existsSync(out('bad.html')) ? readFileSync(out('bad.html'), 'utf8') : '', plan = html.slice(html.indexOf('id="plan"'))
  verdict(plan.indexOf('Give a name') > 0 && plan.indexOf('Give a name') < plan.indexOf('Darken or lighten') && /only part of accessibility faults/.test(html), 'report: plan in order of harm, limits said', plan.slice(0, 400))
  verdict(/2 kinds? of fault|Open the site/.test(html) && plan.lastIndexOf('Open the site') > plan.indexOf('Darken or lighten'), 'report: opening to search engines comes last', plan.slice(0, 300))
  const local = join(dir, 'local.html'); writeFileSync(local, page('<h1>Hall</h1>'))
  const alone = await run([local, out('local.html')], 'report.mjs'), kept = await run([local, out('local.html')], 'report.mjs')
  verdict(mark(alone, 'Ready to launch') === 'not checked' && mark(alone, 'Accessibility') === '4', 'report: no mark for what was not checked', alone.stdout + alone.stderr)
  verdict(kept.status === 2 && /already exists/.test(kept.stderr), 'report: never replaced without being told', kept.stderr)
  const d = bad.data; d.lang = 'fr'; d.verdict = 'Presque prêt <b>'; for (const f of d.faults ?? []) { if (f.title === 'control without a name') f.aside = 'vide exprès'; if (f.title === 'wider than the page') f.why = 'It was seen by the owner.'; if (f.area === 'dark') f.todo = 'Éclaircir le texte la nuit'; if (f.area === 'dark') f.first = true }
  writeFileSync(out('fr.json'), JSON.stringify(d)); const fr = await run([out('fr.json'), out('fr.html')], 'report.mjs'), text = existsSync(out('fr.html')) ? readFileSync(out('fr.html'), 'utf8') : ''
  verdict(mark(fr, 'Accessibility') === '2' && /lang="fr"/.test(text) && /Le plan, dans l’ordre/.test(text) && /vide exprès/.test(text) && !text.includes('prêt <b>'), 'report: corrected, translated, written again', fr.stdout + fr.stderr)
  const order = text.slice(text.indexOf('id="plan"')), listed = fr.stdout.split('Still in English')[1]?.split('\n\n')[0].split('\n').slice(1)
  verdict(order.indexOf('1. Éclaircir le texte la nuit') > 0 && order.indexOf('2. ') > 0, 'report: the JSON sets the order inside a level', order.slice(0, 300))
  verdict(listed?.length === 1 && /It was seen by the owner/.test(listed[0]) && /Contraste trop faible/.test(text) && /à écrire en rem|il faut 4,5/.test(text) && !/Give a name|needs 4\.5|one page, in the state/i.test(text), 'report: French ready, the rest listed', fr.stdout)
  d.areas.dark = { state: 'unchecked', measured: ['No'] }; writeFileSync(out('lie.json'), JSON.stringify(d)); const lie = await run([out('lie.json'), out('lie.html')], 'report.mjs')
  verdict(lie.status === 2 && /was not checked/.test(lie.stderr), 'report: refuses a fault in an area that was not checked', lie.stderr)
}
const access = async () => {
  const f = join(dir, 'access.html'), g = join(dir, 'access-good.html')
  writeFileSync(f, page('<p style="color:#999">Pale</p><img src="photo.svg" width="30" height="20"><div onclick="1">Press</div><div style="background:linear-gradient(red,blue)">On colours</div>'))
  writeFileSync(g, page('<style>:root{color-scheme:light dark}</style><p>Plain</p><img src="photo.svg" alt="" width="30" height="20"><button disabled style="color:#aaa">Later</button><p style="color:#777;font-size:24px">Large</p>'))
  const [b, s, usual] = (await Promise.all([[f, '--access'], [g, '--access', '--dark'], [f]].map((a) => run([...a, '--json', '--sizes', '360x640'])))).map((r) => JSON.parse(r.stdout).results)
  verdict(b[0].problems.map((p) => p.type).sort().join() === 'click without keyboard,image without a description,weak contrast' && b[0].unjudged === 1, 'access: contrast, description, keyboard', JSON.stringify(b[0]))
  verdict(s.length === 2 && s.every((r) => !r.problems.length) && s[0].background !== s[1].background && !usual[0].problems.length, 'access: quiet on a sound page, in light and dark, and without the option', JSON.stringify([s, usual]))
}

try {
  writeFileSync(join(dir, 'photo.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="teal"/></svg>')
  writeFileSync(join(dir, 'heavy.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><!--${'x'.repeat(4e5)}--></svg>`)
  const queue = [reports, wiringRules, access, launchRules, ...[...wirings.entries()].map((c) => () => attemptWiring(c)), ...launches.map((c) => () => attemptLaunch(c)), options, actions, closer, afterEdit, ...[...jumps.entries()].map((c) => () => attemptJump(c)), ...[...cases.entries()].map((c) => () => attempt(c))] // the longest first
  await Promise.all(Array.from({ length: 10 }, async () => { while (queue.length) await queue.shift()() })) // ten at a time
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `\n${failed} failed` : '\nAll good')
process.exitCode = failed ? 1 : 0
