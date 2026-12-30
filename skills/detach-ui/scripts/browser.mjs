// Shared by the scripts of this folder: finding Playwright, serving local files, drawing sheets.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { extname, join, resolve, sep } from 'node:path'

export const TYPES = { '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm' }
export const stop = (message) => { console.error(message); process.exit(2) }

export async function openBrowser(folder) {
  let pw
  const tries = folder ? [[import.meta.url, resolve(folder)]] : [join(process.cwd(), 'x.js'), import.meta.url].flatMap((from) => ['playwright', 'playwright-core', '@playwright/test'].map((n) => [from, n]))
  for (const [from, name] of tries) try { pw = createRequire(from)(name); break } catch { /* next */ }
  if (!pw) stop(folder ? `Playwright not found in ${folder}` : 'Playwright is missing. Install it in the project, or give its folder with --playwright.')
  const { chromium } = pw.default ?? pw
  try { return await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch()) } catch (e) { stop(`No browser could start: ${e.message.split('\n')[0]}`) }
}

// A folder that is new or empty. Earlier images are never replaced: shots, shots-2, shots-3…
export function freshFolder(wanted) {
  let folder = resolve(wanted)
  for (let n = 2; existsSync(folder) && (!statSync(folder).isDirectory() || readdirSync(folder).length); n++) folder = `${resolve(wanted)}-${n}`
  mkdirSync(folder, { recursive: true })
  return folder
}

// Serves one folder to this computer only. Hidden files and links leading outside stay private.
export async function serve(root) {
  const base = realpathSync(root)
  const server = createServer((req, res) => {
    const refuse = (code) => { res.writeHead(code); res.end() }
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
      if (path.split('/').some((p) => p.startsWith('.'))) return refuse(404)
      let file = join(base, path)
      if (!existsSync(file)) return refuse(404)
      if (statSync(file).isDirectory()) file = join(file, 'index.html')
      file = realpathSync(file)
      if (file !== base && !file.startsWith(base + sep)) return refuse(404)
      res.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' })
      res.end(readFileSync(file))
    } catch { refuse(404) }
  })
  await new Promise((ok, no) => server.once('error', no).listen(0, '127.0.0.1', ok))
  return { base, origin: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); server.close() } }
}

export const dataUrl = (file) => `data:${TYPES[extname(file).toLowerCase()] ?? 'image/png'};base64,${readFileSync(file).toString('base64')}`

// Several images on one sheet, each with its label. items: [{ label, src }]
export async function drawSheet(browser, items, out, { columns = Math.min(4, items.length), cell = 420, mixed } = {}) {
  const page = await browser.newPage({ viewport: { width: columns * (cell + 16) + 16, height: 200 } })
  try {
    await page.setContent('<style>body{margin:0;padding:16px;background:#e9e9e9;font:14px system-ui;color:#111}main{display:grid;gap:16px;align-items:start}figure{margin:0}img{width:100%;display:block}figcaption{padding:0 0 6px;overflow-wrap:anywhere}</style><main></main>')
    await page.evaluate(async ({ items, columns, mixed }) => {
      const main = document.querySelector('main')
      if (mixed) Object.assign(main.style, { display: 'flex', flexWrap: 'wrap', alignItems: 'start' }) // screens of different sizes: a computer needs more room than a phone
      else main.style.gridTemplateColumns = `repeat(${columns}, 1fr)`
      for (const { label, src } of items) {
        const figure = document.createElement('figure'), caption = document.createElement('figcaption'), image = new Image()
        caption.textContent = label; image.src = src; figure.append(caption, image); main.append(figure)
        await image.decode()
        if (mixed) figure.style.width = image.naturalWidth > 700 ? '800px' : '300px'
      }
    }, { items, columns, mixed })
    await page.screenshot({ path: out, fullPage: true })
  } finally { await page.close() }
}
