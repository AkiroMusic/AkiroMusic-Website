import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { preview } from 'vite'
import { chromium } from 'playwright-core'
import { verifyNavigation } from './navigation.mjs'
import { verifyPlayerAndLayout } from './player-layout.mjs'
import { verifyVisualBehavior } from './visual-behavior.mjs'
import { verifySurfaceMotion } from './surface-motion.mjs'
import { verifyFinalAudit } from './final-audit.mjs'
import { verifyInteractionEdges } from './interaction-edges.mjs'
import { verifyPerformance } from './performance.mjs'

const checks = {
  navigation: verifyNavigation,
  player: verifyPlayerAndLayout,
  visual: verifyVisualBehavior,
  surface: verifySurfaceMotion,
  audit: verifyFinalAudit,
  edges: verifyInteractionEdges,
  performance: verifyPerformance
}
const selected = process.argv.slice(2)

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const site = join(root, 'release', 'site')
const explicitBrowser = process.env.BROWSER_EXECUTABLE || process.env.CHROME_PATH
const installedBrowsers = process.platform === 'win32'
  ? [
      join(process.env['PROGRAMFILES(X86)'] || 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
      join(process.env.PROGRAMFILES || 'C:/Program Files', 'Google/Chrome/Application/chrome.exe')
    ]
  : process.platform === 'darwin'
    ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
    : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']

let server
let browser
let page
try {
  assert.ok(existsSync(join(site, 'index.html')), 'Build the release before running browser checks')
  if (explicitBrowser) assert.ok(existsSync(explicitBrowser), 'BROWSER_EXECUTABLE or CHROME_PATH does not exist')
  const executablePath = explicitBrowser || installedBrowsers.find(candidate => existsSync(candidate))
  server = await preview({
    root,
    configFile: false,
    logLevel: 'silent',
    build: { outDir: site },
    preview: { host: '127.0.0.1', port: 0, open: false }
  })
  const address = server.httpServer.address()
  assert.ok(address && typeof address !== 'string', 'The test preview did not start')
  const origin = `http://127.0.0.1:${address.port}/`
  browser = await chromium.launch({ executablePath, headless: true, args: ['--mute-audio'] })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const errors = []
  context.on('page', created => created.on('pageerror', error => errors.push(error.message)))
  page = await context.newPage()
  page.setDefaultTimeout(10000)

  for (const name of selected.length ? selected : Object.keys(checks)) {
    assert.ok(checks[name], `Unknown browser check: ${name}`)
    await checks[name](page, origin)
  }
  assert.deepEqual(errors, [], 'Uncaught browser errors occurred')
  console.log('PASS No uncaught browser page errors')
  console.log('ALL BROWSER REGRESSION CHECKS PASSED')
} catch (error) {
  const failurePage = error.browserPage || page
  if (failurePage && !failurePage.isClosed()) {
    console.error('Browser state:', await failurePage.evaluate(() => ({ url: location.href, scroll: [scrollX, scrollY], viewport: [innerWidth, innerHeight], reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches })).catch(() => null))
    const artifacts = join(root, 'test-results')
    mkdirSync(artifacts, { recursive: true })
    const screenshot = join(artifacts, `browser-failure-${Date.now()}.png`)
    try {
      await failurePage.screenshot({ path: screenshot, fullPage: true })
      console.error('Failure screenshot:', screenshot)
    } catch {}
  }
  console.error(error)
  process.exitCode = 1
} finally {
  if (browser) await browser.close().catch(() => {})
  if (server) {
    server.httpServer.closeAllConnections?.()
    await new Promise(resolve => server.httpServer.close(resolve))
  }
}
