import assert from 'node:assert/strict'

export async function verifyNavigation(page, origin) {
  const cases = [
    { name: 'Header Music', target: () => page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Music', exact: true }), hash: '#album' },
    { name: 'Hero music action', target: () => page.getByRole('link', { name: 'Listen to my music', exact: true }), hash: '#album' },
    { name: 'Hero biography action', target: () => page.getByRole('link', { name: 'Meet AkiroMusic', exact: true }), hash: '#about' },
    { name: 'Hero featured artwork', target: () => page.getByRole('link', { name: 'Explore Progressive Therapy and more music', exact: true }), hash: '#album' },
    { name: 'Section progress Music', target: () => page.getByRole('navigation', { name: 'Section progress', exact: true }).getByRole('link', { name: 'Music', exact: true }), hash: '#album' }
  ]

  for (const item of cases) {
    await page.goto(origin, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)
    const pendingPage = page.context().waitForEvent('page', { timeout: 3000 }).catch(() => null)
    await item.target().click({ modifiers: [process.platform === 'darwin' ? 'Meta' : 'Control'] })
    const opened = await pendingPage
    assert.ok(opened, item.name + ' did not open a new tab')
    await opened.waitForLoadState('domcontentloaded')
    assert.equal(page.url(), origin, item.name + ' moved the source page')
    assert.equal(new URL(opened.url()).hash, item.hash)
    await opened.close()
    console.log('PASS', item.name, 'opens a new tab without moving the source')
  }

  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'About', exact: true }).click()
  await page.waitForFunction(() => location.hash === '#about')
  await page.goBack({ waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => location.hash === '' && scrollY < 2)
  // Wait beyond the previous animation to detect scrolling that resumes after Back.
  await page.waitForTimeout(900)
  assert.ok(await page.evaluate(() => scrollY < 2), 'A previous smooth scroll continued after Back')
  await page.goForward({ waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => {
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
    return location.hash === '#about' && Math.abs(document.querySelector('#about .section-kicker').getBoundingClientRect().top - header - 20) < 3
  })
  console.log('PASS Rapid Back cancels pending scroll; Forward reaches the intended section')

  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => scrollTo({ top: 420, behavior: 'instant' }))
  await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Music', exact: true }).click()
  await page.waitForFunction(() => location.hash === '#album')
  await page.goBack({ waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => location.hash === '' && Math.abs(scrollY - 420) < 2)
  await page.waitForTimeout(900)
  assert.ok(await page.evaluate(() => Math.abs(scrollY - 420) < 2), 'Back lost the manual reading position')
  console.log('PASS Back preserves the previous manual reading position')

  for (const position of [0, 420]) {
    const reducedPage = await page.context().newPage()
    reducedPage.setDefaultTimeout(10000)
    try {
      await reducedPage.emulateMedia({ reducedMotion: 'reduce' })
      await reducedPage.goto(origin, { waitUntil: 'domcontentloaded' })
      await reducedPage.evaluate(() => document.fonts.ready)
      await reducedPage.evaluate(top => scrollTo({ top, behavior: 'instant' }), position)
      await reducedPage.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'About', exact: true }).click()
      await reducedPage.waitForFunction(() => location.hash === '#about')
      await reducedPage.goBack({ waitUntil: 'domcontentloaded' })
      await reducedPage.waitForFunction(top => location.hash === '' && Math.abs(scrollY - top) < 2, position)
      await reducedPage.waitForTimeout(100)
      assert.ok(await reducedPage.evaluate(top => Math.abs(scrollY - top) < 2, position), 'Reduced motion lost the previous reading position')
      console.log('PASS Reduced-motion Back restores reading position', position)
    } catch (error) {
      error.browserPage = reducedPage
      throw error
    }
    await reducedPage.close()
  }

  for (const [hash, id] of [['about-us', 'about'], ['register', 'platforms'], ['links', 'platforms']]) {
    await page.goto(origin + '#' + hash, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(id => {
      const top = document.querySelector(`#${id} .section-kicker`).getBoundingClientRect().top
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
      return Math.abs(top - header - 20) < 3
    }, id)
    console.log('PASS Legacy fragment #' + hash)
  }

  for (const [name, id] of [['About', 'about'], ['Music', 'album'], ['Links', 'platforms'], ['Contact', 'contact']]) {
    await page.goto(origin, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)
    await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name, exact: true }).click()
    await page.waitForFunction(id => {
      const kicker = document.querySelector(`#${id} .section-kicker`)
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
      return location.hash === `#${id}` && Math.abs(kicker.getBoundingClientRect().top - header - 20) <= 3
    }, id)
    console.log('PASS Explicit navigation aligns the first visible text at header + 20px:', id)
  }

  // A native fragment change is navigation; traversing an existing fragment entry restores reading coordinates.
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => { location.hash = '#about-us' })
  await page.waitForFunction(() => {
    const top = document.querySelector('#about .section-kicker').getBoundingClientRect().top
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
    return Math.abs(top - header - 20) <= 3
  })
  console.log('PASS Native legacy hash navigation aligns the visible section content')

  const readingPage = await page.context().newPage()
  readingPage.setDefaultTimeout(10000)
  try {
    await readingPage.setViewportSize({ width: 390, height: 844 })
    await readingPage.emulateMedia({ reducedMotion: 'no-preference' })
    await readingPage.goto(origin + '#album', { waitUntil: 'domcontentloaded' })
    await readingPage.evaluate(() => document.fonts.ready)
    await readingPage.waitForFunction(() => {
      const top = document.querySelector('#album .section-kicker').getBoundingClientRect().top
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
      return Math.abs(top - header - 20) <= 3
    })
    const albumPosition = await readingPage.evaluate(() => {
      scrollTo({ top: scrollY + 280, behavior: 'instant' })
      return scrollY
    })
    assert.ok(await readingPage.locator('#album .section-kicker').evaluate(element => element.getBoundingClientRect().top < -100))
    await readingPage.getByRole('button', { name: 'Open navigation menu', exact: true }).click()
    await readingPage.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Contact', exact: true }).click()
    await readingPage.waitForFunction(() => {
      const top = document.querySelector('#contact .section-kicker').getBoundingClientRect().top
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
      return location.hash === '#contact' && Math.abs(top - header - 20) <= 3
    })
    const contactPosition = await readingPage.evaluate(() => {
      scrollTo({ top: scrollY + 280, behavior: 'instant' })
      return scrollY
    })
    assert.ok(await readingPage.locator('#contact .section-kicker').evaluate(element => element.getBoundingClientRect().top < -100))
    await readingPage.goBack({ waitUntil: 'domcontentloaded' })
    await readingPage.waitForFunction(top => location.hash === '#album' && Math.abs(scrollY - top) < 2, albumPosition)
    await readingPage.waitForTimeout(900)
    assert.ok(await readingPage.evaluate(top => Math.abs(scrollY - top) < 2, albumPosition), 'Back replaced a valid-hash reading position with the section top')
    await readingPage.goForward({ waitUntil: 'domcontentloaded' })
    await readingPage.waitForFunction(top => location.hash === '#contact' && Math.abs(scrollY - top) < 2, contactPosition)
    await readingPage.waitForTimeout(900)
    assert.ok(await readingPage.evaluate(top => Math.abs(scrollY - top) < 2, contactPosition), 'Forward replaced a valid-hash reading position with the section top')
    console.log('PASS Back and Forward preserve middle reading positions on valid-hash entries')
  } catch (error) {
    error.browserPage = readingPage
    throw error
  }
  await readingPage.close()
}
