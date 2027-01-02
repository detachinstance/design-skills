// Shared by the scripts of this folder: finding Playwright, and serving one local page.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, extname, join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

export const stop = (message) => { console.error(message); process.exit(2) }

export function findChromium(folder) {
  const from = (base, name) => { const pw = createRequire(base)(name); return (pw.default ?? pw).chromium }
  if (folder) { try { return from(import.meta.url, resolve(folder)) } catch { stop(`Playwright not found in ${folder}`) } }
  for (const base of [pathToFileURL(join(process.cwd(), 'x.js')), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) {
    try { return from(base, n) } catch { /* try the next one */ }
  }
  stop('Playwright is missing. Install it in the project, or give its folder with --playwright.')
}

// Serves the folder of a page to this computer only, without its hidden files. Opened as a file, a page skips the network and may not run its modules.
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff' }
export async function serve(file) {
  const root = realpathSync(dirname(resolve(file)))
  const server = createServer((q, a) => {
    try {
      const path = realpathSync(join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)))
      if (!path.startsWith(root + sep) || path.slice(root.length).includes(sep + '.')) throw 0
      const body = readFileSync(path)
      a.writeHead(200, { 'content-type': TYPES[extname(path).toLowerCase()] ?? 'application/octet-stream' }).end(body)
    } catch { a.writeHead(404).end() }
  })
  await new Promise((done, fail) => server.once('error', fail).listen(0, '127.0.0.1', done))
  return { url: `http://127.0.0.1:${server.address().port}/${encodeURIComponent(basename(file))}`, close: () => { server.closeAllConnections(); server.close() } }
}
