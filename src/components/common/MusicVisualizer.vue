<template>
  <canvas
    ref="canvasRef"
    class="music-visualizer"
    aria-hidden="true"
    :style="{ height: height + 'px' }"
  />
</template>

<script setup>
import { ref, computed, inject, watch, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'bars',
    validator: (v) => ['bars', 'circle'].includes(v)
  },
  audioData: {
    type: Uint8Array,
    default: () => new Uint8Array(128)
  },
  isPlaying: {
    type: Boolean,
    default: undefined
  },
  active: {
    type: Boolean,
    default: true
  },
  color: {
    type: String,
    default: '#d8b36a'
  },
  secondaryColor: {
    type: String,
    default: '#b99250'
  },
  height: {
    type: Number,
    default: 200
  },
  barCount: {
    type: Number,
    default: 64
  },
  sensitivity: {
    type: Number,
    default: 1.5
  }
})

const canvasRef = ref(null)
const audio = inject('audio', null)
const playing = computed(() => props.isPlaying ?? (!!audio?.isPlaying.value && !audio?.isLoading?.value))
const primaryRgb = computed(() => hexToRgb(props.color))
const secondaryRgb = computed(() => hexToRgb(props.secondaryColor))

let animationId = null
let smoothedHeights = new Float32Array(0)
let observer = null
let resizeObserver = null
let motionQuery = null
let reducedMotion = false
let mounted = false
let isVisible = false
let renderContext = null
let canvasWidth = 0
let canvasHeight = 0
let canvasDpr = 0
// The centre glow only changes with the canvas size or the colours, so it is built once.
let centerGradient = null

const SMOOTHING = 0.15

function hexToRgb(hex) {
  let value = hex.replace('#', '')
  if (/^[\da-f]{3}$/i.test(value)) value = [...value].map((digit) => digit + digit).join('')
  if (!/^[\da-f]{6}$/i.test(value)) value = 'd8b36a'
  return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16))
}

function lerpColor(t, rgbA, rgbB) {
  const r = Math.round(rgbA[0] + (rgbB[0] - rgbA[0]) * t)
  const g = Math.round(rgbA[1] + (rgbB[1] - rgbA[1]) * t)
  const b = Math.round(rgbA[2] + (rgbB[2] - rgbA[2]) * t)
  return `rgb(${r},${g},${b})`
}

function getEffectiveCount() {
  const requested = Number.isFinite(props.barCount) ? Math.max(0, Math.floor(props.barCount)) : 0
  return Math.min(requested, props.audioData.length)
}

// ── Smoothing buffer management ──────────────────────────────────────────────
function ensureSmoothingBuffer(count) {
  if (smoothedHeights.length !== count) {
    smoothedHeights = new Float32Array(count)
  }
}

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas || !renderContext) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const width = Math.max(0, Math.round(canvas.getBoundingClientRect().width))
  const height = Number.isFinite(props.height) ? Math.max(0, props.height) : 0
  if (canvasWidth === width && canvasHeight === height && canvasDpr === dpr) return
  canvasWidth = width
  canvasHeight = height
  canvasDpr = dpr
  centerGradient = null
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  renderContext.setTransform(dpr, 0, 0, dpr, 0, 0)
}

// ── Render modes ──────────────────────────────────────────────────────────────

function drawBars(ctx, primaryRgb, secondaryRgb) {
  const w = canvasWidth
  const h = canvasHeight
  const count = smoothedHeights.length
  if (count === 0) return

  const gap = 2
  const barWidth = Math.max(1, (w - gap * (count - 1)) / count)

  ctx.clearRect(0, 0, w, h)

  for (let i = 0; i < count; i++) {
    const targetH = smoothedHeights[i] * h * props.sensitivity
    const barH = Math.min(targetH, h)
    if (barH < 0.5) continue

    const x = i * (barWidth + gap)
    const y = h - barH
    const t = barH / h
    const color = lerpColor(t, primaryRgb, secondaryRgb)

    ctx.fillStyle = color
    ctx.fillRect(x, y, barWidth, barH)

    // Glow highlight at top of bar
    ctx.fillStyle = `rgba(255,255,255,0.12)`
    const glowH = Math.max(1, barH * 0.08)
    ctx.fillRect(x, y, barWidth, glowH)
  }
}

function drawCircle(ctx, primaryRgb, secondaryRgb) {
  const w = canvasWidth
  const h = canvasHeight
  const count = smoothedHeights.length
  if (count === 0) return

  const cx = w / 2
  const cy = h / 2
  const baseRadius = Math.min(w, h) * 0.18
  const maxRadius = Math.min(w, h) * 0.42

  ctx.clearRect(0, 0, w, h)

  // Subtle center glow, built once per canvas size and palette.
  if (!centerGradient) {
    centerGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius)
    centerGradient.addColorStop(0, `rgba(${primaryRgb.join(',')},0.07)`)
    centerGradient.addColorStop(1, `rgba(${primaryRgb.join(',')},0.0)`)
  }
  ctx.fillStyle = centerGradient
  ctx.beginPath()
  ctx.arc(cx, cy, baseRadius, 0, Math.PI * 2)
  ctx.fill()

  // Outer ring
  ctx.strokeStyle = `rgba(${primaryRgb.join(',')},0.08)`
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(cx, cy, maxRadius, 0, Math.PI * 2)
  ctx.stroke()

  // Radial bars
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2
    const extent = smoothedHeights[i] * (maxRadius - baseRadius) * props.sensitivity
    const barLen = Math.min(extent, maxRadius - baseRadius)
    if (barLen < 0.5) continue

    const cosA = Math.cos(angle)
    const sinA = Math.sin(angle)

    const x1 = cx + cosA * baseRadius
    const y1 = cy + sinA * baseRadius
    const x2 = cx + cosA * (baseRadius + barLen)
    const y2 = cy + sinA * (baseRadius + barLen)

    const t = barLen / (maxRadius - baseRadius)
    const color = lerpColor(t, primaryRgb, secondaryRgb)

    ctx.strokeStyle = color
    ctx.lineWidth = Math.min(4, 2 + t * 2)
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }

  // Glow dots at bar tips
  for (let i = 0; i < count; i += 2) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2
    const extent = smoothedHeights[i] * (maxRadius - baseRadius) * props.sensitivity
    const barLen = Math.min(extent, maxRadius - baseRadius)
    if (barLen < 1) continue

    const cosA = Math.cos(angle)
    const sinA = Math.sin(angle)
    const tipX = cx + cosA * (baseRadius + barLen)
    const tipY = cy + sinA * (baseRadius + barLen)
    const t = barLen / (maxRadius - baseRadius)

    ctx.fillStyle = lerpColor(t, primaryRgb, secondaryRgb)
    ctx.globalAlpha = 0.5 + t * 0.3
    ctx.beginPath()
    ctx.arc(tipX, tipY, 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1.0
  }
}

function canDraw() {
  return mounted && renderContext && props.active && isVisible &&
    !document.hidden && canvasWidth > 0 && canvasHeight > 0
}

function shouldAnimate() {
  return canDraw() && playing.value && !reducedMotion
}

function drawFrame(animated) {
  if (!canDraw()) return
  const ctx = renderContext
  ctx.clearRect(0, 0, canvasWidth, canvasHeight)
  const count = getEffectiveCount()
  ensureSmoothingBuffer(count)
  if (animated) {
    const step = props.audioData.length / count
    for (let i = 0; i < count; i++) {
      const target = props.audioData[Math.floor(i * step)] / 255
      smoothedHeights[i] += (target - smoothedHeights[i]) * SMOOTHING
    }
  } else {
    smoothedHeights.fill(0)
  }
  switch (props.type) {
    case 'bars': drawBars(ctx, primaryRgb.value, secondaryRgb.value); break
    case 'circle': drawCircle(ctx, primaryRgb.value, secondaryRgb.value); break
  }
}

function stopAnimation() {
  if (animationId !== null) cancelAnimationFrame(animationId)
  animationId = null
}

function animate() {
  animationId = null
  if (!shouldAnimate()) return
  drawFrame(true)
  syncAnimation()
}

function syncAnimation() {
  if (!shouldAnimate()) {
    stopAnimation()
    drawFrame(false)
  } else if (animationId === null) {
    animationId = requestAnimationFrame(animate)
  }
}

function updateViewport() {
  if (!mounted) return
  resizeCanvas()
  if (!observer && canvasRef.value) {
    const rect = canvasRef.value.getBoundingClientRect()
    isVisible = rect.width > 0 && rect.height > 0 && rect.bottom > 0 &&
      rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth
  }
  syncAnimation()
}

function onMotionChange() {
  reducedMotion = !!motionQuery?.matches
  syncAnimation()
}

watch([
  playing, () => props.active, () => props.height, () => props.type,
  () => props.barCount, () => props.sensitivity, () => props.color,
  () => props.secondaryColor, () => props.audioData
], updateViewport, { flush: 'post' })

watch([primaryRgb, secondaryRgb], () => { centerGradient = null })

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  renderContext = canvas.getContext('2d')
  if (!renderContext) return
  mounted = true
  motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)') || null
  reducedMotion = !!motionQuery?.matches
  if (motionQuery?.addEventListener) motionQuery.addEventListener('change', onMotionChange)
  else motionQuery?.addListener?.(onMotionChange)

  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver((entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting && entry.intersectionRatio > 0)
      updateViewport()
    }, { threshold: 0.01 })
    observer.observe(canvas)
  } else {
    window.addEventListener('scroll', updateViewport, { passive: true })
  }
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(updateViewport)
    resizeObserver.observe(canvas)
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement)
  }
  window.addEventListener('resize', updateViewport)
  document.addEventListener('visibilitychange', updateViewport)
  updateViewport()
})

onUnmounted(() => {
  mounted = false
  stopAnimation()
  observer?.disconnect()
  resizeObserver?.disconnect()
  if (motionQuery?.removeEventListener) motionQuery.removeEventListener('change', onMotionChange)
  else motionQuery?.removeListener?.(onMotionChange)
  window.removeEventListener('scroll', updateViewport)
  window.removeEventListener('resize', updateViewport)
  document.removeEventListener('visibilitychange', updateViewport)
  renderContext = null
  smoothedHeights = new Float32Array(0)
})
</script>

<style scoped>
.music-visualizer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  pointer-events: none;
  z-index: 1;
}
</style>
