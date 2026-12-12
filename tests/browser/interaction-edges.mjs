import assert from 'node:assert/strict'

export async function verifyInteractionEdges(page, origin) {
  const failures = []
  const check = async (name, run) => {
    try {
      await run()
      console.log('PASS ' + name)
    } catch (error) {
      failures.push(`${name}: ${error.message}`)
      console.error('FAIL ' + name + ': ' + error.message)
    }
  }
  let visit = 0
  const reset = async (hash = '') => {
    await page.goto(`${origin}?edge=${++visit}${hash}`, { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)
  }
  const navigate = async id => {
    const menu = page.getByRole('button', { name: 'Open navigation menu', exact: true })
    if (await menu.isVisible()) await menu.click()
    await page.locator(`.nav-links a[href="#${id}"]`).click()
    await page.waitForFunction(sectionId => {
      const heading = document.querySelector(`#${sectionId} .section-kicker`)
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height'))
      return Math.abs(heading.getBoundingClientRect().top - header - 20) < 4
    }, id)
    // Include the eased tail so the next input is a separate gesture.
    await page.waitForTimeout(300)
  }

  await check('Adjacent section entrances wait for a real visit across viewport sizes', async () => {
    for (const [width, height] of [[1440, 900], [1920, 1080], [844, 390], [390, 844]]) {
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await reset()
      await page.evaluate(() => document.fonts.ready)
      await navigate('platforms')
      assert.equal(await page.locator('#contact .section-shell').evaluate(element => element.classList.contains('is-revealed')), false, `Contact entered early at ${width}x${height}`)
      await page.evaluate(() => {
        window.__contactEntrances = 0
        document.querySelector('#contact .contact-intro').addEventListener('animationstart', () => window.__contactEntrances++)
      })
      await navigate('contact')
      await page.waitForFunction(() => window.__contactEntrances > 0)
      assert.equal(await page.locator('#platforms .section-shell').evaluate(element => element.classList.contains('is-revealed')), false, `Links stayed revealed at ${width}x${height}`)
      await navigate('platforms')
      assert.equal(await page.locator('#contact .section-shell').evaluate(element => element.classList.contains('is-revealed')), false, `Contact cannot replay after returning to Links at ${width}x${height}`)
    }
  })

  await check('The first-screen cue animates only while Home is active', async () => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await reset()
    await page.waitForFunction(() => document.querySelector('#home .hero-grid.is-revealed'))
    assert.match(await page.locator('.scroll-cue__track').evaluate(element => getComputedStyle(element).animationName), /cueBreathe/, 'The scroll cue has no running animation')
    await navigate('platforms')
    assert.equal(await page.locator('.scroll-cue__track').evaluate(element => getComputedStyle(element).animationName), 'none', 'The cue animates offscreen')
  })

  await check('Artwork parallax still works after its entrance completes', async () => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await reset()
    await page.waitForTimeout(800)
    await page.mouse.move(200, 450)
    await page.waitForTimeout(500)
    const before = await page.locator('.hero-featured').boundingBox()
    await page.mouse.move(1200, 450)
    await page.waitForTimeout(500)
    const after = await page.locator('.hero-featured').boundingBox()
    assert.ok(after.x - before.x > 8, 'The entrance transform overrode pointer parallax')
  })

  await check('Resizing during navigation reaches the intended section', async () => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await reset()
    await page.locator('.nav-links a[href="#platforms"]').click()
    await page.waitForFunction(() => scrollY > 100 && document.querySelector('#platforms').getBoundingClientRect().top > 200)
    await page.setViewportSize({ width: 1024, height: 768 })
    await page.waitForFunction(() => {
      const heading = document.querySelector('#platforms .section-kicker')
      return Math.abs(heading.getBoundingClientRect().top - 100) < 4
    }, null, { timeout: 2500 })
  })

  await check('The open menu absorbs wheel input with reduced motion too', async () => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await reset('#platforms')
    const before = await page.evaluate(() => {
      const bounds = document.querySelector('#platforms').getBoundingClientRect()
      scrollTo({ top: scrollY + bounds.bottom - innerHeight, behavior: 'instant' })
      return scrollY
    })
    await page.getByRole('button', { name: 'Open navigation menu', exact: true }).click()
    const bounds = await page.locator('.nav-links').boundingBox()
    await page.mouse.move(bounds.x + 30, bounds.y + 30)
    await page.mouse.wheel(0, 180)
    await page.waitForTimeout(400)
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - before) < 4, 'The page behind the menu scrolled')
  })

  await check('Closing the menu outside leaves focus on visible content', async () => {
    await page.setViewportSize({ width: 390, height: 844 })
    await reset('#platforms')
    await page.getByRole('button', { name: 'Open navigation menu', exact: true }).click()
    await page.waitForFunction(() => document.activeElement?.matches('.nav-links a'))
    await page.locator('#platforms .section-kicker').click()
    assert.equal(await page.evaluate(() => {
      const focused = document.activeElement
      return focused !== document.body && focused.getClientRects().length > 0 && !focused.closest('.nav-links')
    }), true, 'Focus stayed on a hidden menu link or was lost to the document')
  })

  await check('A swipe during a glide queues once and touchcancel discards it', async () => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const session = await page.context().newCDPSession(page)
    try {
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 })
      for (const cancelled of [false, true]) {
        await reset()
        await page.locator('.nav-links a[href="#about"]').click()
        await page.waitForFunction(() => scrollY > 100 && document.querySelector('#about').getBoundingClientRect().top > 50)
        await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 30, y: 500 }] })
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 30, y: 620 }] })
        await session.send('Input.dispatchTouchEvent', { type: cancelled ? 'touchCancel' : 'touchEnd', touchPoints: [] })
        if (cancelled) {
          await page.waitForFunction(() => Math.abs(document.querySelector('#about .section-kicker').getBoundingClientRect().top - 100) < 4)
          await page.waitForTimeout(700)
          assert.ok(await page.evaluate(() => scrollY > 500), 'A cancelled touch queued a reverse turn')
        } else {
          await page.waitForFunction(() => scrollY < 2, null, { timeout: 3500 })
          await page.waitForTimeout(400)
          assert.ok(await page.evaluate(() => scrollY < 2), 'The queued touch turned more than once')
        }
      }
    } finally {
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: false })
      await session.detach()
    }
  })

  await check('A media error after playback stays visible on its card and can retry', async () => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.addInitScript(() => {
      const NativeAudio = window.Audio
      window.Audio = function (...args) {
        const element = new NativeAudio(...args)
        window.__testMedia = element
        return element
      }
      window.Audio.prototype = NativeAudio.prototype
    })
    await reset('#album')
    const card = page.getByRole('article', { name: 'Memories in Motion', exact: true })
    await card.getByRole('button', { name: 'Play Memories in Motion', exact: true }).click()
    const player = page.getByRole('region', { name: 'Music player', exact: true })
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor()
    await page.evaluate(() => {
      const element = window.__testMedia
      Object.defineProperty(element, 'error', { value: { code: 2, message: 'Test network disconnect' }, configurable: true })
      element.dispatchEvent(new Event('error'))
    })
    await card.getByRole('alert').waitFor({ state: 'visible', timeout: 2000 })
    const retry = player.getByRole('button', { name: 'Retry Memories in Motion', exact: true })
    await retry.click()
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor()
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).click()
  })

  await check('A rejected play reports on the card and in the player', async () => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await reset('#album')
    const card = page.getByRole('article', { name: 'Memories in Motion', exact: true })
    const player = page.getByRole('region', { name: 'Music player', exact: true })
    await card.getByRole('button', { name: 'Play Memories in Motion', exact: true }).click()
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor()
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).click()
    await page.evaluate(() => {
      window.__testMedia.play = () => Promise.reject(Object.assign(new Error('Test autoplay refusal'), { name: 'NotAllowedError' }))
    })
    await player.getByRole('button', { name: 'Play Memories in Motion', exact: true }).click()
    await card.getByRole('alert').waitFor({ state: 'visible', timeout: 2000 })
    await player.getByRole('alert').waitFor({ state: 'visible', timeout: 2000 })
    await page.evaluate(() => { delete window.__testMedia.play })
    await player.getByRole('button', { name: 'Play Memories in Motion', exact: true }).click()
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor()
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).click()
  })

  assert.deepEqual(failures, [], 'Interaction edge regressions failed')
}
