import { ref, onMounted, onUnmounted } from 'vue'

/**
 * Convert a hex color string to rgba CSS value.
 * @param {string} hex - e.g. '#FFB800'
 * @param {number} opacity - 0 to 1
 * @returns {string} e.g. 'rgba(255, 184, 0, 0.5)'
 */
function hexToRgba(hex, opacity) {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

/**
 * Reactive ambient particle system on a <canvas> element.
 *
 * @param {import('vue').Ref<HTMLCanvasElement|null>} canvasRef
 * @param {Object} [options]
 * @param {string}  [options.color='#FFB800']          - Primary hex color
 * @param {number}  [options.count=30]                 - Max particle count
 * @param {number}  [options.connectionDistance=100]   - Max px distance for line connections
 * @param {boolean} [options.mouseInteraction=true]    - Enable mouse repel
 * @param {string}  [options.secondaryColor='']        - Secondary hex for occasional variation
 * @param {number}  [options.secondaryRatio=0]         - 0–1 ratio of particles using secondaryColor
 */
export function useAmbientParticles(canvasRef, options = {}) {
  const color = options.color ?? '#FFB800'
  const count = options.count ?? 30
  const connectionDistance = options.connectionDistance ?? 100
  const mouseInteraction = options.mouseInteraction ?? true
  const secondaryColor = options.secondaryColor ?? ''
  const secondaryRatio = options.secondaryRatio ?? 0

  // ---- Performance auto-detection (mobile) ----
  const isMobile = window.innerWidth < 768
  const effectiveCount = isMobile ? Math.min(count, 15) : count
  const effectiveConnectionDistance = isMobile ? 0 : connectionDistance

  const particles = []
  const mouse = { x: null, y: null }
  let animationId = null
  let ctx = null
  let canvas = null
  let _paused = false

  const createParticles = () => {
    particles.length = 0
    for (let i = 0; i < effectiveCount; i++) {
      const useSecondary = secondaryColor && secondaryRatio > 0 && Math.random() < secondaryRatio
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 2 + 1.5,
        speedX: (Math.random() - 0.5) * 0.5,
        speedY: (Math.random() - 0.5) * 0.5,
        opacity: Math.random() * 0.5 + 0.3,
        color: useSecondary ? secondaryColor : color
      })
    }
  }

  const resize = () => {
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }

  const drawParticle = (p) => {
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fillStyle = hexToRgba(p.color, p.opacity)
    ctx.fill()
  }

  const drawLines = () => {
    if (effectiveConnectionDistance <= 0) return
    const connDist2 = effectiveConnectionDistance * effectiveConnectionDistance
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x
        const dy = particles[i].y - particles[j].y
        const dist2 = dx * dx + dy * dy
        if (dist2 < connDist2) {
          const dist = Math.sqrt(dist2)
          ctx.beginPath()
          ctx.moveTo(particles[i].x, particles[i].y)
          ctx.lineTo(particles[j].x, particles[j].y)
          ctx.strokeStyle = `rgba(255, 184, 0, ${0.1 * (1 - dist / effectiveConnectionDistance)})`
          ctx.lineWidth = 0.5
          ctx.stroke()
        }
      }
    }
  }

  const animate = () => {
    if (_paused) {
      animationId = null
      return
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    particles.forEach(p => {
      if (mouseInteraction && mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - p.x
        const dy = mouse.y - p.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 150) {
          p.x += (dx / dist) * 2
          p.y += (dy / dist) * 2
        }
      }

      p.x += p.speedX
      p.y += p.speedY

      if (p.x < 0) p.x = canvas.width
      if (p.x > canvas.width) p.x = 0
      if (p.y < 0) p.y = canvas.height
      if (p.y > canvas.height) p.y = 0

      drawParticle(p)
    })

    drawLines()
    animationId = requestAnimationFrame(animate)
  }

  let _lastMouseTime = 0
  const MOUSE_THROTTLE = 33 // ~30fps

  const handleMouseMove = (e) => {
    if (!mouseInteraction) return
    if (window.innerWidth <= 768) return
    const now = performance.now()
    if (now - _lastMouseTime < MOUSE_THROTTLE) return
    _lastMouseTime = now
    mouse.x = e.clientX
    mouse.y = e.clientY
  }

  const handleMouseLeave = () => {
    mouse.x = null
    mouse.y = null
  }

  const pauseAnimation = () => {
    _paused = true
  }

  const resumeAnimation = () => {
    _paused = false
    if (!animationId) {
      animationId = requestAnimationFrame(animate)
    }
  }

  onMounted(() => {
    if (!canvasRef.value) return
    canvas = canvasRef.value
    ctx = canvas.getContext('2d')
    resize()
    createParticles()
    animate()

    window.addEventListener('resize', resize)
    if (mouseInteraction) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseleave', handleMouseLeave)
    }
  })

  onUnmounted(() => {
    if (animationId) cancelAnimationFrame(animationId)
    window.removeEventListener('resize', resize)
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mouseleave', handleMouseLeave)
  })

  return {
    particles,
    pauseAnimation,
    resumeAnimation
  }
}
