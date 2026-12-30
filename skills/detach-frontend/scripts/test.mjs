// Tries the checker on pages with known faults. Usage: node test.mjs [--playwright <folder>]
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = mkdtempSync(join(tmpdir(), 'detach-test-'))
const page = (body) => `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}body{margin:0;padding:16px;font:1rem/1.5 sans-serif}button,.b{min-height:44px;min-width:44px}</style><body>${body}</body></html>`
// [name, page, expected problems, expected notes, options]
const cases = [
  ['block too wide', '<div style="width:600px;height:20px;background:red"></div>', ['wider than the page']],
  ['word too long', '<p>a_very_long_reference_that_never_breaks_anywhere_on_the_line_at_all</p>', ['wider than the page', 'text off screen']],
  ['text cut at the bottom', '<div style="height:30px;overflow:hidden;width:200px">A sentence long enough to need several lines inside this small box</div>', ['cut text']],
  ['lines fully hidden', '<div style="height:24px;overflow:hidden;width:200px"><p style="margin:0">Title</p><p style="margin:8px 0">The rest nobody will see</p></div>', ['cut text']],
  ['text cut at the side', '<div style="width:90px;overflow:hidden;white-space:nowrap">Join the waiting list</div>', ['cut text']],
  ['covered button', '<div style="position:relative"><button>Pay</button><div style="position:absolute;inset:0;background:#fff8"></div></div>', ['covered control']],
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
  // Healthy pages that look like faults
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

let failed = 0
const verdict = (ok, name, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ': ' + detail}`) }
const run = (args) => new Promise((done) => {
  const p = spawn(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'check.mjs'), ...args, ...process.argv.slice(2)])
  const r = { stdout: '', stderr: '' }
  p.stdout.on('data', (d) => { r.stdout += d }); p.stderr.on('data', (d) => { r.stderr += d })
  p.on('close', (status) => done({ ...r, status }))
})
const attempt = async ([i, [name, body, problems, notes = [], options = []]]) => {
  const f = join(dir, `${i}.html`); writeFileSync(f, page(body))
  const r = await run([f, '--json', '--sizes', '360x640', ...options])
  let got
  try { got = JSON.parse(r.stdout).results } catch { return verdict(false, name, r.stderr.trim()) }
  const types = (key) => [...new Set(got.flatMap((x) => x[key].map((p) => p.type)))].sort().join(' + ')
  const ok = types('problems') === [...problems].sort().join(' + ') && types('notes') === [...notes].sort().join(' + ') && r.status === (problems.length ? 1 : 0)
  verdict(ok, name, `[${types('problems')}] notes [${types('notes')}] code ${r.status}`)
}

try {
  const queue = [...cases.entries()]
  await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await attempt(queue.shift()) })) // four browsers at a time
  const wide = join(dir, '0.html'), sending = join(dir, 'sending.html')
  writeFileSync(sending, page('<p>Hello</p><script>fetch("http://127.0.0.1:9/signup", { method: "POST" }).catch(() => {})</script>'))
  const [absent, size, ignored, posted] = await Promise.all([run(['nowhere.html']), run([wide, '--sizes', 'big']), run([wide, '--sizes', '360x640', '--ignore', 'body > div']), run([sending, '--sizes', '360x640'])])
  verdict(absent.status === 2, 'page not found, code 2')
  verdict(size.status === 2, 'unreadable size, code 2')
  verdict(ignored.status === 0, 'ignored element', ignored.stdout)
  verdict(/Requests blocked.*POST http:\/\/127/.test(posted.stdout), 'write blocked and reported', posted.stdout)
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log(failed ? `\n${failed} failed` : '\nAll good')
process.exitCode = failed ? 1 : 0
