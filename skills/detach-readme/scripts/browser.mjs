// Shared by look-pictures.mjs and make-gif.mjs: finds Playwright and opens one browser.
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

export async function openBrowser(folder) {
  let pw
  if (folder) pw = createRequire(import.meta.url)(resolve(folder))
  else for (const base of [join(process.cwd(), 'x.js'), import.meta.url]) for (const n of ['playwright', 'playwright-core', '@playwright/test']) {
    if (!pw) try { pw = createRequire(base)(n) } catch { /* try the next one */ }
  }
  if (!pw) throw new Error('Playwright is missing. Install it in the project, or give its folder with --playwright.')
  try { return await pw.chromium.launch() } catch { return pw.chromium.launch({ channel: 'chrome' }) }
}
