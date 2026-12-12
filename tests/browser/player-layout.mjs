import assert from 'node:assert/strict'

// CSS entrances must reach a readable final state without frame-by-frame stepping.
// The player's separate slide-in is allowed to finish before checking its controls.
async function assertEntranceReveal(locator, name, fixed = false) {
  const result = await locator.evaluate(async (element, isFixed) => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const measure = () => {
      let opacity = 1
      for (let parent = element; parent; parent = parent.parentElement) opacity *= Number(getComputedStyle(parent).opacity)
      return opacity
    }
    const bounds = element.getBoundingClientRect()
    const insideViewport = bounds.top >= -1 && bounds.bottom <= innerHeight + 1
    if (isFixed) return { atStart: measure(), entranceCount: 0, afterFinish: measure(), insideViewport }
    const shell = element.closest('.section-shell')
    if (!shell) return { atStart: measure(), entranceCount: 0, afterFinish: measure(), insideViewport }
    // Restart the per-visit entrance and inspect it within the same evaluation.
    shell.classList.remove('is-revealed')
    void shell.offsetWidth
    shell.classList.add('is-revealed')
    const animations = element.getAnimations({ subtree: true }).filter(animation => animation.effect?.getTiming().iterations !== Infinity)
    for (const animation of animations) {
      animation.pause()
      animation.currentTime = 0
    }
    const atStart = measure()
    for (const animation of animations) animation.finish()
    return { atStart, entranceCount: animations.length, afterFinish: measure(), insideViewport }
  }, fixed)
  if (fixed) {
    assert.ok(result.atStart > 0.95, name + ' depends on an opacity animation to become readable')
    assert.ok(result.insideViewport, name + ' starts outside the viewport')
  } else {
    assert.ok(result.entranceCount > 0, name + ' has no per-visit entrance reveal')
    assert.ok(result.atStart < 0.05, name + ' does not begin from the entrance hidden first frame')
    assert.ok(result.afterFinish > 0.95, name + ' never becomes readable once its entrance completes')
  }
}

export async function verifyPlayerAndLayout(page, origin) {
  const mediaRequests = []
  const recordMedia = request => {
    if (new URL(request.url()).pathname.startsWith('/music/')) mediaRequests.push(request.url())
  }
  page.on('request', recordMedia)

  try {
    await page.goto(origin, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)
    assert.equal(mediaRequests.length, 0)
    console.log('PASS No audio request before selection; local fonts loaded')

    await page.getByRole('link', { name: 'Listen to my music', exact: true }).focus()
    await page.keyboard.press('Enter')
    await page.waitForFunction(() => location.hash === '#album' && document.activeElement?.id === 'album')
    console.log('PASS Native Enter activates the music link and moves section focus')

    const firstArticle = page.getByRole('article', { name: 'Memories in Motion', exact: true })
    await firstArticle.getByRole('button', { name: 'Play Memories in Motion', exact: true }).focus()
    await assertEntranceReveal(firstArticle, 'Release text')
    await page.keyboard.press('Space')
    const player = page.getByRole('region', { name: 'Music player', exact: true })
    await player.waitFor({ state: 'visible' })
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor({ state: 'visible' })
    // The player slides in; wait for that entrance so the readability check judges its resting state.
    await player.evaluate(element => Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => {}))))
    await assertEntranceReveal(player, 'Player controls', true)
    console.log('PASS Entrances reach their final state; player controls are readable after the slide-in')

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const staticReadable = await firstArticle.evaluate(element => {
      let opacity = 1
      for (let parent = element; parent; parent = parent.parentElement) opacity *= Number(getComputedStyle(parent).opacity)
      return opacity
    })
    assert.ok(staticReadable > 0.95, 'Reduced motion leaves release text hidden')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    console.log('PASS Reduced motion renders release content immediately without entrance animations')
    assert.ok(mediaRequests.length > 0)
    assert.equal(await page.getByRole('alert').count(), 0)
    console.log('PASS Native Space starts the track and renders the named player')

    const volume = player.getByRole('slider', { name: 'Volume', exact: true })
    await volume.focus()
    const beforeVolume = Number(await volume.inputValue())
    const beforeScroll = await page.evaluate(() => scrollY)
    await page.keyboard.press('ArrowUp')
    assert.ok(Number(await volume.inputValue()) > beforeVolume)
    assert.ok(Math.abs(await page.evaluate(() => scrollY) - beforeScroll) < 2)
    console.log('PASS Volume ArrowUp changes volume without changing page scroll')

    const seek = player.getByRole('slider', { name: 'Seek in Memories in Motion', exact: true })
    await seek.focus()
    const beforeSeek = Number(await seek.inputValue())
    await page.keyboard.press('ArrowRight')
    assert.ok(Number(await seek.inputValue()) >= beforeSeek)
    assert.equal(new URL(page.url()).hash, '#album')
    console.log('PASS Native seek keyboard control preserves section navigation')

    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).click()
    await player.getByRole('button', { name: 'Play Memories in Motion', exact: true }).waitFor({ state: 'visible' })
    await player.getByRole('button', { name: 'Next track', exact: true }).click()
    await player.getByRole('button', { name: 'Pause Nothing but You and Me', exact: true }).waitFor({ state: 'visible' })
    await player.getByRole('button', { name: 'Previous track', exact: true }).click()
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).waitFor({ state: 'visible' })
    await player.getByRole('button', { name: 'Pause Memories in Motion', exact: true }).click()
    console.log('PASS Pause, next, previous, and playback keep metadata in sync')

    const beforeHeight = await firstArticle.evaluate(element => element.getBoundingClientRect().height)
    await firstArticle.getByText('Behind the track', { exact: true }).click()
    assert.equal(await firstArticle.locator('details').getAttribute('open'), '')
    assert.ok(await firstArticle.evaluate(element => element.getBoundingClientRect().height) > beforeHeight + 40)
    console.log('PASS Release story expands in document flow')

    await page.setViewportSize({ width: 390, height: 844 })
    const openMenu = page.getByRole('button', { name: 'Open navigation menu', exact: true })
    await openMenu.click()
    await page.keyboard.press('Escape')
    await openMenu.waitFor({ state: 'visible' })
    assert.equal(await openMenu.evaluate(element => document.activeElement === element), true)
    await openMenu.click()
    await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Contact', exact: true }).click()
    await page.waitForFunction(() => location.hash === '#contact' && document.activeElement?.id === 'contact')
    assert.equal(await openMenu.getAttribute('aria-expanded'), 'false')
    console.log('PASS Mobile menu, Escape focus return, navigation, and dismissal')

    const contact = page.getByRole('region', { name: "Let's connect.", exact: true })
    assert.equal(await contact.locator('a[href^="mailto:"]').count(), 3)
    assert.equal(await page.locator('a[href="#"]').count(), 0)
    console.log('PASS Separate email links and no placeholder hash links')

    const sizes = [[320, 568], [390, 844], [480, 800], [481, 800], [768, 1024], [769, 1024], [844, 390], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await page.waitForFunction(() => {
        const player = document.querySelector('.mini-player')
        return !player || Math.abs(player.getBoundingClientRect().height - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--player-height'))) < 1
      })
      const problems = await page.getByRole('main').evaluate(main => {
        const issues = []
        const root = document.documentElement
        if (root.scrollWidth > root.clientWidth + 1) issues.push('horizontal page overflow')
        for (const section of main.children) {
          if (section.tagName !== 'SECTION') continue
          const bounds = section.getBoundingClientRect()
          for (const child of section.children) {
            if (['absolute', 'fixed'].includes(getComputedStyle(child).position)) continue
            const rect = child.getBoundingClientRect()
            if (rect.top < bounds.top - 2 || rect.bottom > bounds.bottom + 2) issues.push(section.id + ': vertical clipping')
            if (rect.left < bounds.left - 2 || rect.right > bounds.right + 2) issues.push(section.id + ': horizontal clipping')
          }
        }
        return issues
      })
      assert.deepEqual(problems, [], `${width}x${height}`)
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
      const footerFits = await page.getByText('© 2026 AkiroMusic. All rights reserved.', { exact: true }).evaluate(element => {
        const playerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--player-height')) || 0
        return element.getBoundingClientRect().bottom <= innerHeight - playerHeight + 2
      })
      assert.equal(footerFits, true, `${width}x${height}: footer behind player`)
      console.log('PASS', `${width}x${height}`, 'story open, player visible, footer reachable')
    }

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Home', exact: true }).click()
    await page.waitForFunction(() => document.querySelector('#home').getBoundingClientRect().top >= -1)
    assert.equal(await page.locator('.particles-canvas').getAttribute('data-animation-state'), 'paused')

    await page.mouse.wheel(0, 140)
    await page.waitForFunction(() => scrollY > 0)
    assert.ok(await page.evaluate(() => scrollY < 200), 'Wheel input jumped a whole section')
    const beforeArrow = await page.evaluate(() => scrollY)
    await page.keyboard.press('ArrowDown')
    await page.waitForFunction(before => scrollY > before, beforeArrow)
    assert.ok(await page.evaluate(before => scrollY - before < 200, beforeArrow), 'ArrowDown jumped a whole section')
    console.log('PASS Wheel and ArrowDown retain native document scrolling')

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(origin, { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => document.querySelector('.particles-canvas').dataset.animationState === 'running')
    await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: 'Contact', exact: true }).click()
    await page.waitForFunction(() => document.querySelector('.particles-canvas').dataset.animationState === 'paused')
    console.log('PASS Reduced motion and offscreen hero stop ambient animation')
  } finally {
    page.off('request', recordMedia)
  }
}
