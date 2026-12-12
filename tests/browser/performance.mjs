import assert from 'node:assert/strict'

export async function verifyPerformance(page, origin) {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(origin + '?performance', { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.getByRole('button', { name: 'Pause release rotation', exact: true }).click()
  await page.locator('#home').focus()
  await page.mouse.move(5, 5)
  await page.waitForTimeout(800)

  const sample = (turns = false) => page.evaluate(async runTurns => {
    const original = window.requestAnimationFrame.bind(window)
    const callbacks = []
    const frames = []
    const longTasks = []
    const observer = new PerformanceObserver(list => longTasks.push(...list.getEntries().map(entry => entry.duration)))
    observer.observe({ type: 'longtask' })
    window.requestAnimationFrame = callback => original(time => {
      const start = performance.now()
      callback(time)
      callbacks.push(performance.now() - start)
    })
    let last = null
    let collecting = true
    const collect = time => {
      if (last !== null) frames.push(time - last)
      last = time
      if (collecting) original(collect)
    }
    original(collect)
    if (runTurns) {
      for (const [index, id] of ['about', 'album', 'platforms'].entries()) {
        setTimeout(() => document.querySelector(`.nav-links a[href="#${id}"]`).click(), index * 800)
      }
    }
    await new Promise(resolve => setTimeout(resolve, 2500))
    collecting = false
    window.requestAnimationFrame = original
    observer.disconnect()
    const percentile = (values, fraction) => {
      const sorted = [...values].sort((a, b) => a - b)
      return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))] || 0
    }
    return {
      viewport: [innerWidth, innerHeight],
      callbacks: callbacks.length,
      callbackP99: percentile(callbacks, 0.99),
      callbackMax: Math.max(0, ...callbacks),
      frameMedian: percentile(frames, 0.5),
      frameP99: percentile(frames, 0.99),
      framesOver25ms: frames.filter(delta => delta > 25).length,
      longTasks,
      particleCount: document.querySelector('.particles-canvas')?.dataset.particleCount || null
    }
  }, turns)

  const session = await page.context().newCDPSession(page)
  try {
    const normal = await sample()
    assert.equal(normal.particleCount, '25')
    assert.ok(normal.callbacks > 10, 'Visible particles stopped animating')
    console.log('PERF Home normal ' + JSON.stringify(normal))
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    console.log('PERF Home CPU x4 ' + JSON.stringify(await sample()))
    console.log('PERF Three page turns CPU x4 ' + JSON.stringify(await sample(true)))
  } finally {
    await session.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    await session.detach()
  }

  await page.locator('.nav-links a[href="#platforms"]').click()
  await page.waitForFunction(() => document.querySelector('.particles-canvas').dataset.animationState === 'paused')
  await page.waitForTimeout(900)
  const idle = await sample()
  assert.equal(idle.callbacks, 0, 'Page animation frames keep running while Home is offscreen and audio is idle')
  console.log('PERF Offscreen idle ' + JSON.stringify(idle))
  console.log('PASS Offscreen idle page schedules no animation frames')
  await page.goto('about:blank')
  console.log('PERF Blank-page frame baseline ' + JSON.stringify(await sample()))

  await page.goto(origin + '?particle-resize', { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => scrollY < 2)
  await page.waitForTimeout(800)
  await page.evaluate(() => {
    const canvas = document.querySelector('.particles-canvas')
    const context = canvas.getContext('2d')
    const arc = context.arc.bind(context)
    let points = []
    const clear = context.clearRect.bind(context)
    context.clearRect = (...args) => {
      points = []
      return clear(...args)
    }
    context.arc = (x, y, ...args) => {
      points.push([x, y])
      return arc(x, y, ...args)
    }
    window.__particleField = () => {
      const bounds = canvas.getBoundingClientRect()
      return points.map(([x, y]) => [x / bounds.width, y / bounds.height])
    }
  })
  await page.waitForTimeout(100)
  const before = await page.evaluate(() => window.__particleField().slice(0, 8))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForFunction(() => document.querySelector('.particles-canvas').dataset.particleCount === '8')
  await page.waitForTimeout(100)
  const after = await page.evaluate(() => window.__particleField())
  assert.equal(before.length, 8)
  assert.equal(after.length, 8)
  assert.ok(after.every(([x, y], index) => Math.abs(x - before[index][0]) < 0.02 && Math.abs(y - before[index][1]) < 0.02), 'Resizing regenerated the particle field instead of preserving its arrangement')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => document.querySelector('.particles-canvas').dataset.animationState === 'paused')
  console.log('PASS Resize preserves particle positions and uses eight particles on narrow screens; reduced motion stops them')
}
