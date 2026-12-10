import assert from 'node:assert/strict'

export async function verifySurfaceMotion(page, origin) {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(origin + '#about', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  const about = page.getByRole('region', { name: 'Meet AkiroMusic.', exact: true })
  assert.equal(await page.getByText('Stillness in motion.', { exact: true }).count(), 1)
  assert.equal(await about.locator('blockquote').innerText(), 'In a world of noise, I seek resonance.')
  assert.equal(await page.getByText(/The space between notes is where the story lives/).count(), 0)
  assert.equal(await about.getByText(/Working across Future House, Deep Progressive House, Chill House, and Organic House,/).count(), 1)
  assert.equal(await about.getByText(/I’m AkiroMusic, a software engineer and electronic music artist exploring/).count(), 1)
  const brand = about.locator('.trackform-mark')
  await brand.evaluate(image => image.decode())
  const brandState = await brand.evaluate(image => ({ width: image.naturalWidth, height: image.naturalHeight, opacity: Number(getComputedStyle(image).opacity) }))
  assert.equal(brandState.width, 160)
  assert.equal(brandState.height, 119)
  assert.ok(brandState.opacity >= 0.45 && brandState.opacity <= 0.65)
  console.log('PASS Approved mottos, blended bio, title-case genres, and subdued local Trackform emblem render correctly')

  const music = about.getByRole('link', { name: /Explore my releases/ })
  await music.hover({ position: { x: 80, y: 90 } })
  await page.waitForFunction(() => document.querySelector('.music-panel').dataset.surfaceActive === 'true')
  assert.match(await music.evaluate(element => element.style.getPropertyValue('--light-x')), /%$/)
  await page.mouse.move(0, 0)
  await page.waitForFunction(() => !document.querySelector('.music-panel').hasAttribute('data-surface-active'))
  // A hover's auto-scroll may take over mid page-turn and park above the section edge;
  // settle fully past the hero so the pause assertion tests visibility, not that race.
  await page.evaluate(() => scrollBy({ top: 320, behavior: 'instant' }))
  await page.waitForFunction(() => document.querySelector('.particles-canvas').dataset.animationState === 'paused')
  await page.waitForTimeout(300)
  await page.evaluate(() => {
    window.surfaceFrameCalls = 0
    window.surfaceOriginalFrame = requestAnimationFrame
    window.requestAnimationFrame = callback => { window.surfaceFrameCalls++; return window.surfaceOriginalFrame(callback) }
  })
  await page.waitForTimeout(350)
  assert.equal(await page.evaluate(() => window.surfaceFrameCalls), 0, 'Surface motion queues animation frames while idle')
  await page.evaluate(() => { window.requestAnimationFrame = window.surfaceOriginalFrame; delete window.surfaceOriginalFrame; delete window.surfaceFrameCalls })
  console.log('PASS Pointer light follows real hover, clears on leave, and does not run an idle frame loop')

  await music.hover({ position: { x: 80, y: 90 } })
  await page.waitForFunction(() => document.querySelector('.music-panel').dataset.surfaceActive === 'true')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => !document.querySelector('.music-panel').hasAttribute('data-surface-active') && document.querySelector('#about').dataset.motionActive === 'false')
  await page.mouse.move(82, 402)
  assert.equal(await music.getAttribute('data-surface-active'), null)
  console.log('PASS Runtime reduced motion stops pointer lighting and section motion')

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Music', exact: true }).click()
  const article = page.getByRole('article', { name: 'Memories in Motion', exact: true })
  await article.getByRole('button', { name: 'Play Memories in Motion', exact: true }).click()
  await article.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor({ state: 'visible' })
  await page.waitForFunction(() => {
    const playing = document.querySelector('.release-card.is-playing')
    return playing && getComputedStyle(playing, '::after').animationName === 'edgeBreathe'
  })
  await page.locator('#album').focus()
  const beforeSpace = await page.evaluate(() => scrollY)
  await page.keyboard.press('Space')
  const player = page.getByRole('region', { name: 'Music player', exact: true })
  await player.getByRole('button', { name: 'Play Memories in Motion', exact: true }).waitFor({ state: 'visible' })
  assert.ok(await page.evaluate(top => Math.abs(scrollY - top) < 2, beforeSpace))
  await page.keyboard.press('Space')
  await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor({ state: 'visible' })
  console.log('PASS Global Space playback does not turn pages or move the reading position')

  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Contact', exact: true }).click()
  await page.waitForFunction(() => document.querySelector('#album').dataset.motionActive === 'false')
  assert.equal(await article.evaluate(element => getComputedStyle(element, '::after').animationName), 'none')
  await page.getByRole('region', { name: 'Music player', exact: true }).getByRole('button', { name: 'Pause Memories in Motion', exact: true }).click()
  console.log('PASS Playing-edge motion runs only for visible playing music and stops offscreen')
}
