import assert from 'node:assert/strict'

export async function verifyVisualBehavior(page, origin) {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
  const featured = page.getByRole('figure', { name: 'Selected releases', exact: true })
  // Rotation only starts once the page has loaded, then waits six seconds.
  await featured.getByRole('link', { name: 'Explore Memories in Motion and more music', exact: true }).waitFor({ state: 'visible', timeout: 15000 })
  // Caption text crossfades a beat behind the cover; wait for it to name the same release.
  await page.waitForFunction(() => document.querySelector('.artwork-caption')?.textContent.includes('Soul Notes Records'))
  assert.equal(await featured.getByRole('img', { name: 'Memories in Motion cover artwork', exact: true }).count(), 1)
  assert.ok((await featured.textContent()).includes('Soul Notes Records'))
  assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').filter(entry => new URL(entry.name).pathname.startsWith('/music/')).length), 0)
  console.log('PASS Featured artwork, title, and label rotate together automatically without requesting audio')

  await featured.hover()
  const hoveredRelease = await featured.getAttribute('data-release')
  await page.waitForTimeout(6200)
  assert.equal(await featured.getAttribute('data-release'), hoveredRelease)
  await featured.getByRole('link').focus()
  await page.mouse.move(0, 0)
  assert.equal(await featured.getAttribute('data-rotation-state'), 'paused')
  console.log('PASS Hover and keyboard focus pause release rotation')

  await featured.getByRole('button', { name: 'Show Nothing but You and Me', exact: true }).click()
  await featured.getByRole('link', { name: 'Explore Nothing but You and Me and more music', exact: true }).waitFor()
  assert.equal(await featured.getByRole('button', { name: 'Show Nothing but You and Me', exact: true }).getAttribute('aria-pressed'), 'true')
  // The cover crossfades; once it settles exactly one decoded cover remains mounted.
  await page.waitForFunction(() => document.querySelectorAll('.artwork-frame img').length === 1)
  assert.equal(await featured.getByRole('img').count(), 1, 'A previous cover remains mounted after rotation')
  const firstFrameVisible = await featured.getByRole('img').evaluate(image => {
    const visible = Number(getComputedStyle(image).opacity) > 0.95 && image.complete && image.naturalWidth > 0
    const animations = image.getAnimations()
    for (const animation of animations) { animation.pause(); animation.currentTime = 0 }
    const stillVisible = Number(getComputedStyle(image).opacity) > 0.95 && image.complete && image.naturalWidth > 0
    for (const animation of animations) animation.finish()
    return visible && stillVisible
  })
  assert.equal(firstFrameVisible, true, 'The settled featured cover is hidden or undecoded')
  console.log('PASS Release rotation keeps one decoded cover visible after the crossfade')
  assert.equal(await featured.getByRole('button', { name: 'Resume release rotation', exact: true }).count(), 1)
  await featured.getByRole('button', { name: 'Resume release rotation', exact: true }).click()
  await page.getByRole('link', { name: 'Meet AkiroMusic', exact: true }).focus()
  await page.mouse.move(0, 0)
  await page.waitForFunction(() => document.querySelector('.hero-art').dataset.rotationState === 'running')
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'About', exact: true }).click()
  await page.waitForFunction(() => document.querySelector('.hero-art').dataset.rotationState === 'paused')
  console.log('PASS Manual release choice stops rotation; resume and offscreen pause work')

  const about = page.getByRole('region', { name: 'Meet AkiroMusic.', exact: true })
  const github = about.getByRole('link', { name: /Explore my GitHub/ })
  assert.equal(await github.getAttribute('href'), 'https://github.com/AkiroMusic')
  const panelBounds = await github.boundingBox()
  assert.ok(panelBounds.width > 300 && panelBounds.height > 200)
  assert.equal(await about.getByRole('heading', { name: 'Music', exact: true }).count(), 1)
  assert.equal(await about.getByRole('heading', { name: 'Coding', exact: true }).count(), 1)
  await about.getByRole('link', { name: /Explore my releases/ }).click()
  await page.waitForFunction(() => location.hash === '#album')
  console.log('PASS Music and Coding have large functional panels with the real GitHub profile')

  for (const id of ['about', 'album', 'platforms', 'contact']) {
    const image = page.locator(`#${id} .section-backdrop img`)
    await image.scrollIntoViewIfNeeded()
    await image.evaluate(element => element.decode())
    assert.ok(await image.evaluate(element => element.naturalWidth > 0 && element.loading === 'lazy'))
  }
  assert.equal(await page.locator('.glass-panel').count() >= 8, true)
  console.log('PASS All four section backgrounds load responsive local images with glass content layers')

  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  const kickerAligned = sectionId => `Math.abs(document.querySelector('#${sectionId} .section-kicker').getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) - 20) <= 3`
  const glideToPlatforms = async direction => {
    await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Links', exact: true }).click()
    await page.waitForFunction(kickerAligned('platforms'))
    const target = await page.locator('#platforms .section-kicker').evaluate(element => {
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
      return scrollY + element.getBoundingClientRect().top - header - 20
    })
    await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), target - direction * 110)
    await page.mouse.move(24, 400)
    await page.mouse.wheel(0, direction * 70)
    await page.waitForFunction(top => Math.abs(scrollY - top) <= 3, target)
    await page.waitForTimeout(250)
    assert.ok(await page.evaluate(top => Math.abs(scrollY - top) <= 3, target), 'The page glide did not settle on the visual alignment')
    assert.ok(await page.locator('#platforms .section-kicker').evaluate(element => {
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
      return Math.abs(element.getBoundingClientRect().top - header - 20) <= 3
    }))
    return target
  }
  await glideToPlatforms(1)
  const target = await glideToPlatforms(-1)
  // From a settled alignment a further gesture turns the whole neighbouring page.
  await page.mouse.wheel(0, 70)
  await page.waitForFunction(kickerAligned('contact'))
  await page.waitForTimeout(250)
  await page.mouse.wheel(0, -70)
  await page.waitForFunction(kickerAligned('platforms'))
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Music', exact: true }).click()
  await page.goBack({ waitUntil: 'domcontentloaded' })
  await page.waitForFunction(top => Math.abs(scrollY - top) < 3, target)
  console.log('PASS Wheel page turns glide to exact visual alignments in both directions, chain page by page, and Back retains the position')

  // One gesture = one page: a rapid wheel burst must not overshoot past the neighbour.
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Music', exact: true }).click()
  await page.waitForFunction(kickerAligned('album'))
  await page.waitForTimeout(250)
  await page.mouse.move(24, 400)
  for (let i = 0; i < 6; i += 1) {
    await page.mouse.wheel(0, 40)
    await page.waitForTimeout(40)
  }
  await page.waitForFunction(kickerAligned('platforms'))
  await page.waitForTimeout(600)
  assert.ok(await page.locator('#platforms .section-kicker').evaluate(element => {
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
    return Math.abs(element.getBoundingClientRect().top - header - 20) <= 3
  }), 'A rapid wheel burst turned more than one page')
  console.log('PASS A rapid wheel burst turns exactly one page; momentum cannot overshoot')

  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Music', exact: true }).click()
  await page.getByRole('article', { name: 'Memories in Motion', exact: true }).getByRole('button', { name: 'Play Memories in Motion', exact: true }).click()
  const player = page.getByRole('region', { name: 'Music player', exact: true })
  await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor({ state: 'visible' })
  await glideToPlatforms(1)
  const volume = player.getByRole('slider', { name: 'Volume', exact: true })
  await volume.focus()
  const beforeVolume = Number(await volume.inputValue())
  const beforeControlScroll = await page.evaluate(() => scrollY)
  await page.keyboard.press('ArrowUp')
  assert.ok(Number(await volume.inputValue()) > beforeVolume)
  assert.ok(await page.evaluate(top => Math.abs(scrollY - top) < 2, beforeControlScroll), 'Range keyboard control moved the page')
  // A real wheel gesture still turns the page while the range keeps keyboard focus.
  await page.mouse.move(24, 400)
  await page.mouse.wheel(0, 70)
  await page.waitForFunction(kickerAligned('contact'))
  await page.waitForTimeout(250)
  await player.getByRole('button', { name: 'Mute', exact: true }).click()
  assert.equal(await player.getByRole('button', { name: 'Unmute', exact: true }).count(), 1)
  await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).click()
  await page.mouse.wheel(0, -70)
  await page.waitForFunction(kickerAligned('platforms'))
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Music', exact: true }).focus()
  console.log('PASS Player sliders keep native keyboard control while wheel gestures continue turning pages')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(200)
  const anchorPosition = await page.evaluate(() => scrollY)
  await page.mouse.wheel(0, 120)
  await page.waitForTimeout(400)
  const reducedPosition = await page.evaluate(() => scrollY)
  assert.ok(reducedPosition > anchorPosition && reducedPosition < anchorPosition + 400, 'Reduced motion still performed a page turn')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.mouse.move(24, 400)
  await page.mouse.wheel(0, 70)
  await page.waitForFunction(kickerAligned('contact'))
  console.log('PASS Runtime reduced motion scrolls natively instead of turning pages; normal motion turns pages again')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(origin + '#about', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(kickerAligned('about'))
  const start = await page.evaluate(() => scrollY)
  await page.mouse.move(16, 400)
  await page.mouse.wheel(0, 280)
  await page.waitForTimeout(700)
  const readingPosition = await page.evaluate(() => scrollY)
  const aboutHeight = await about.evaluate(element => element.getBoundingClientRect().height)
  assert.ok(aboutHeight > 844)
  assert.ok(readingPosition > start + 100 && readingPosition < start + aboutHeight - 200, 'An oversized section did not permit reading its middle')
  await page.waitForTimeout(500)
  assert.ok(await page.evaluate(top => Math.abs(scrollY - top) < 3, readingPosition), 'A page turn yanked an oversized section out of its middle')
  await page.mouse.wheel(0, 180)
  await page.waitForTimeout(700)
  const nextReadingPosition = await page.evaluate(() => scrollY)
  assert.ok(nextReadingPosition > readingPosition + 100 && nextReadingPosition < start + aboutHeight - 200, 'An oversized section could not continue scrolling through its middle')
  assert.equal(await page.locator('.particles-canvas').getAttribute('data-particle-count'), '8')
  console.log('PASS Narrow-screen oversized sections remain freely readable and page turns only engage at their edges')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => document.querySelector('.particles-canvas').dataset.animationState === 'paused')
  assert.equal(await featured.getByRole('button', { name: 'Resume release rotation', exact: true }).count(), 1)
  console.log('PASS Reduced motion disables automatic rotation, particles, and page-turn gliding')

  await page.goto(origin + '#contact', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } })
  })
  await page.getByRole('button', { name: 'Copy WeChat handle: AkiroMusic', exact: true }).click()
  await page.getByRole('status').getByText('WeChat handle copied.', { exact: true }).waitFor()
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('Blocked for regression check') } } })
  })
  await page.getByRole('button', { name: 'Copy WeChat handle: AkiroMusic', exact: true }).click()
  await page.getByRole('status').getByText('Could not copy WeChat. Copy it manually: AkiroMusic', { exact: true }).waitFor()
  console.log('PASS Contact copy success and failure are announced without touching the system clipboard')
}
