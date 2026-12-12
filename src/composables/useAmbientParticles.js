import { onMounted, onUnmounted } from 'vue'

export function useAmbientParticles(canvasRef, options = {}) {
  const particles = []
  let canvas
  let context
  let frameId = null
  let resizeObserver
  let motionQuery
  let width = 0
  let height = 0
  let active = false
  let compact = false
  let previousTime = 0
  let destroyed = false

  const stop = () => {
    if (frameId !== null) cancelAnimationFrame(frameId)
    frameId = null
    previousTime = 0
    if (canvas) canvas.dataset.animationState = 'paused'
  }

  const draw = (delta = 0) => {
    context.clearRect(0, 0, width, height)
    for (const particle of particles) {
      particle.x = (particle.x + particle.vx * delta + width) % width
      particle.y = (particle.y + particle.vy * delta + height) % height
      context.globalAlpha = particle.opacity
      context.fillStyle = particle.color
      context.beginPath()
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2)
      context.fill()
    }
    if (!compact) {
      context.strokeStyle = options.color ?? '#ffbf43'
      context.lineWidth = 0.5
      for (let index = 0; index < particles.length; index++) {
        for (let other = index + 1; other < particles.length; other++) {
          const first = particles[index]
          const second = particles[other]
          const distance = Math.hypot(first.x - second.x, first.y - second.y)
          if (distance >= 100) continue
          context.globalAlpha = (1 - distance / 100) * 0.1
          context.beginPath()
          context.moveTo(first.x, first.y)
          context.lineTo(second.x, second.y)
          context.stroke()
        }
      }
    }
    context.globalAlpha = 1
  }

  const spawnParticle = () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 1.5 + Math.random() * 2,
    opacity: 0.3 + Math.random() * 0.5,
    color: Math.random() < 0.15 ? '#b59be2' : options.color ?? '#ffbf43',
    vx: (Math.random() - 0.5) * 7,
    vy: -3 - Math.random() * 7
  })

  const animate = time => {
    frameId = null
    if (destroyed || !active || document.hidden || motionQuery.matches) {
      stop()
      return
    }
    const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.1) : 0
    previousTime = time
    // Drawn on every frame: a fixed low frame rate reads as judder next to the rest of the page.
    draw(delta)
    frameId = requestAnimationFrame(animate)
  }

  const syncAnimation = () => {
    if (!canvas || !context || destroyed) return
    if (!active || document.hidden || motionQuery.matches || !width || !height) {
      stop()
      if (motionQuery.matches) context.clearRect(0, 0, width, height)
      return
    }
    if (frameId === null) {
      canvas.dataset.animationState = 'running'
      frameId = requestAnimationFrame(animate)
    }
  }

  const resize = () => {
    const bounds = canvas.getBoundingClientRect()
    const previousWidth = width
    const previousHeight = height
    width = bounds.width
    height = bounds.height
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5)
    canvas.width = Math.round(width * pixelRatio)
    canvas.height = Math.round(height * pixelRatio)
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    compact = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches
    const count = compact ? Math.min(options.count ?? 25, 8) : options.count ?? 25
    canvas.dataset.particleCount = String(count)
    // A resize rescales the field instead of re-rolling it, so the particles keep their
    // arrangement; only the difference in count is spawned or dropped.
    if (previousWidth > 0 && previousHeight > 0) {
      for (const particle of particles) {
        particle.x = particle.x * (width / previousWidth)
        particle.y = particle.y * (height / previousHeight)
      }
    }
    while (particles.length > count) particles.pop()
    while (particles.length < count) particles.push(spawnParticle())
    if (width && height && !motionQuery.matches) draw()
    syncAnimation()
  }

  const pauseAnimation = () => { active = false; stop() }
  const resumeAnimation = () => { active = true; syncAnimation() }

  onMounted(() => {
    canvas = canvasRef.value
    context = canvas?.getContext('2d')
    if (!context) return
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    motionQuery.addEventListener('change', syncAnimation)
    document.addEventListener('visibilitychange', syncAnimation)
    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()
  })
  onUnmounted(() => {
    destroyed = true
    stop()
    resizeObserver?.disconnect()
    motionQuery?.removeEventListener('change', syncAnimation)
    document.removeEventListener('visibilitychange', syncAnimation)
  })
  return { particles, pauseAnimation, resumeAnimation }
}
