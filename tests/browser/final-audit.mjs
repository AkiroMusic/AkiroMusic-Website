import assert from 'node:assert/strict'

// Regressions for the final audit: print, reveal timing, page keys inside tall sections,
// Space before a track, the open menu owning the wheel, and failure feedback at the trigger.
export async function verifyFinalAudit(page, origin) {
  const kickerAligned = sectionId => `Math.abs(document.querySelector('#${sectionId} .section-kicker').getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) - 20) <= 3`

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference', media: 'screen' })
  await page.goto(origin + '#album', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)

  // ── Printing shows every section and no interface chrome ────────────────────
  await page.emulateMedia({ media: 'print' })
  const printState = await page.evaluate(() => {
    const opacityOf = selector => {
      const element = document.querySelector(selector)
      return element ? Number(getComputedStyle(element).opacity) : 0
    }
    const isHidden = selector => {
      const element = document.querySelector(selector)
      return !element || getComputedStyle(element).display === 'none'
    }
    return {
      contactShell: opacityOf('#contact .section-shell'),
      contactText: opacityOf('#contact .section-heading'),
      chromeHidden: isHidden('.header-nav') && isHidden('.mini-player') && isHidden('.scroll-cue') &&
        isHidden('.section-backdrop') && isHidden('.sidebar-nav'),
      bodyBackground: getComputedStyle(document.body).backgroundColor,
      bodyText: getComputedStyle(document.body).color,
    }
  })
  assert.ok(printState.contactShell > 0.95, 'A section never visited on screen prints as blank')
  assert.ok(printState.contactText > 0.95, 'Printed section text stays hidden behind an entrance')
  assert.ok(printState.chromeHidden, 'Fixed interface chrome prints on top of the document')
  assert.equal(printState.bodyBackground, 'rgb(255, 255, 255)', 'Print keeps the dark background')
  assert.equal(printState.bodyText, 'rgb(17, 17, 17)', 'Print keeps light text on white paper')
  await page.emulateMedia({ media: 'screen' })
  console.log('PASS Printing reveals every section, hides chrome, and turns the theme into black on white')

  // ── A neighbouring section must not play its entrance before the page turns ──
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(400)
  const revealState = await page.evaluate(() => ({
    home: document.querySelector('#home .hero-grid').classList.contains('is-revealed'),
    about: document.querySelector('#about .section-shell').classList.contains('is-revealed'),
    contact: document.querySelector('#contact .section-shell').classList.contains('is-revealed'),
  }))
  assert.equal(revealState.home, true, 'The visible first section is not revealed')
  assert.equal(revealState.about, false, 'The next section revealed itself before it was entered')
  assert.equal(revealState.contact, false, 'A far section revealed itself early')
  console.log('PASS Sections reveal on arrival, not while resting on their neighbour')

  // ── Home replays its first-screen entrance when the reader returns ──────────
  await page.evaluate(() => {
    window.__heroReplays = 0
    document.querySelector('.hero-intro').addEventListener('animationstart', event => {
      if (event.animationName === 'revealUp') window.__heroReplays += 1
    })
  })
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'About', exact: true }).click()
  await page.waitForFunction(kickerAligned('about'))
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Home', exact: true }).click()
  await page.waitForFunction(() => Math.abs(document.querySelector('#home').getBoundingClientRect().top) <= 1)
  await page.waitForFunction(() => window.__heroReplays >= 1, null, { timeout: 2000 })
  console.log('PASS Returning to Home replays the hero entrance')

  // ── Page keys inside an oversized section glide to its edge, then turn ──────
  await page.goto(origin + '#about', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(kickerAligned('about'))
  assert.ok(await page.evaluate(() => document.querySelector('#about').getBoundingClientRect().height > innerHeight + 2), 'About is not taller than the viewport at this size')
  await page.locator('#about').focus()
  await page.keyboard.press('PageDown')
  await page.waitForFunction(() => Math.abs(document.querySelector('#about').getBoundingClientRect().bottom - innerHeight) <= 4, null, { timeout: 2500 })
  await page.keyboard.press('PageDown')
  await page.waitForFunction(kickerAligned('album'), null, { timeout: 2500 })
  console.log('PASS PageDown inside a tall section stops at its edge and the next press turns the page')

  // ── Space with nothing selected pages down instead of jumping ───────────────
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  await page.locator('#home').focus()
  await page.keyboard.press('Space')
  await page.waitForFunction(kickerAligned('about'), null, { timeout: 3000 })
  console.log('PASS Space before any track turns exactly one page')

  // ── The open mobile menu owns wheel and touch gestures ─────────────────────
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(origin + '#platforms', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(kickerAligned('platforms'))
  const menuPosition = await page.evaluate(() => {
    const bounds = document.querySelector('#platforms').getBoundingClientRect()
    scrollTo({ top: scrollY + bounds.bottom - innerHeight, behavior: 'instant' })
    return scrollY
  })
  await page.getByRole('button', { name: 'Open navigation menu', exact: true }).click()
  const menu = page.getByRole('navigation', { name: 'Main navigation', exact: true })
  await menu.waitFor({ state: 'visible' })
  const menuBounds = await menu.boundingBox()
  await page.mouse.move(menuBounds.x + menuBounds.width / 2, menuBounds.y + 40)
  await page.mouse.wheel(0, 160)
  await page.waitForTimeout(500)
  const afterMenuWheel = await page.evaluate(() => scrollY)
  assert.ok(Math.abs(afterMenuWheel - menuPosition) < 4, 'Wheel over the open menu turned or scrolled the page behind it')
  assert.equal(await page.getByRole('button', { name: 'Close navigation menu', exact: true }).count(), 1, 'The menu closed itself while scrolling inside it')
  await page.getByRole('button', { name: 'Close navigation menu', exact: true }).click()
  console.log('PASS The open menu absorbs the wheel without turning the page')

  // ── A failed track explains itself where it was started and offers a retry ──
  await page.route('**/music/memories-in-motion.mp3', route => route.abort())
  const card = page.getByRole('article', { name: 'Memories in Motion', exact: true })
  const playButton = card.getByRole('button', { name: 'Play Memories in Motion', exact: true })
  await playButton.scrollIntoViewIfNeeded()
  await playButton.click()
  const inlineError = card.getByRole('alert')
  await inlineError.waitFor({ state: 'visible', timeout: 6000 })
  assert.ok((await inlineError.textContent()).length > 12, 'The failure message is empty')
  const player = page.getByRole('region', { name: 'Music player', exact: true })
  const retry = player.getByRole('button', { name: 'Retry Memories in Motion', exact: true })
  await retry.waitFor({ state: 'visible', timeout: 4000 })
  await page.unroute('**/music/memories-in-motion.mp3')
  await retry.click()
  await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor({ state: 'visible', timeout: 10000 })
  await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).click()
  console.log('PASS A failed track reports at the trigger and retries from the player')

  // ── The dark first frame, cache headers and unpublished originals ship correctly ──
  const documentResponse = await page.request.get(origin)
  const html = await documentResponse.text()
  assert.match(html, /background-color:\s*#101014/, 'The first frame is not painted dark by an inline style')
  const headersFile = await page.request.get(origin + '_headers')
  assert.equal(headersFile.status(), 200, 'The cache header file did not reach the build output')
  const sourceOriginal = await page.request.get(origin + 'img/icon/Akiro.jpg')
  const sourceType = sourceOriginal.headers()['content-type'] || ''
  assert.ok(!sourceType.startsWith('image/'), 'A source original is still published')
  console.log('PASS Dark first frame, _headers delivery, and exclusion of the original avatar')
}
