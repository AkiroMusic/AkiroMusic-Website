<template>
  <canvas
    ref="canvasRef"
    class="music-visualizer"
    :style="{ height: height + 'px' }"
  />
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'bars',
    validator: (v) => ['bars', 'wave', 'circle'].includes(v)
  },
  audioData: {
    type: Uint8Array,
    default: () => new Uint8Array(128)
  },
  color: {
    type: String,
    default: '#FFB800'
  },
  secondaryColor: {
    type: String,
    default: '#a855f7'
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

// ── Refs ──────────────────────────────────────────────────────────────────────
const canvasRef = ref(null)

// ── Internal state ────────────────────────────────────────────────────────────
let animationId = null
let smoothedHeights = []     // Float32Array of normalized (0–1) smoothed values
let observer = null          // IntersectionObserver for visibility
let resizeObserver = null    // ResizeObserver for parent width changes
let isVisible = false        // Whether canvas is in viewport
let time = 0                 // Accumulated time for idle animation
let canvasWidth = 0
let canvasHeight = 0

// ── Constants ─────────────────────────────────────────────────────────────────
const SMOOTHING = 0.15
const IDLE_AMPLITUDE = 0.2

// ── Color helpers ─────────────────────────────────────────────────────────────
function hexToRgb(hex) {
  const h = hex.replace('#', '')
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ]
}

function lerpColor(t, rgbA, rgbB) {
  const r = Math.round(rgbA[0] + (rgbB[0] - rgbA[0]) * t)
  const g = Math.round(rgbA[1] + (rgbB[1] - rgbA[1]) * t)
  const b = Math.round(rgbA[2] + (rgbB[2] - rgbA[2]) * t)
  return `rgb(${r},${g},${b})`
}

// ── Data helpers ──────────────────────────────────────────────────────────────
function getEffectiveCount() {
  const len = props.audioData.length
  if (props.type === 'circle') {
    return Math.min(props.barCount, len)
  }
  return Math.min(props.barCount, len)
}

function downSample(data, count) {
  const result = new Float32Array(count)
  if (count === 0) return result
  const step = data.length / count
  for (let i = 0; i < count; i++) {
    result[i] = data[Math.floor(i * step)] || 0
  }
  return result
}

function sumData(data) {
  let s = 0
  for (let i = 0; i < data.length; i++) s += data[i]
  return s
}

// ── Smoothing buffer management ──────────────────────────────────────────────
function ensureSmoothingBuffer(count) {
  if (smoothedHeights.length !== count) {
    smoothedHeights = new Float32Array(count)
  }
}

// ── Canvas sizing (respects DPR) ──────────────────────────────────────────────
function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return

  const parent = canvas.parentElement
  if (!parent) return

  const dpr = window.devicePixelRatio || 1
  const w = parent.clientWidth
  const h = props.height

  if (canvasWidth !== w || canvasHeight !== h) {
    canvasWidth = w
    canvasHeight = h

    const ctx = canvas.getContext('2d')
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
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

function drawWave(ctx, primaryRgb, secondaryRgb) {
  const w = canvasWidth
  const h = canvasHeight
  const count = smoothedHeights.length
  if (count === 0) return

  const centerY = h / 2
  const amplitude = Math.min(h * 0.42 * props.sensitivity, h * 0.85)

  ctx.clearRect(0, 0, w, h)

  // Filled shape
  const fillGrad = ctx.createLinearGradient(0, centerY - amplitude, 0, centerY + amplitude)
  fillGrad.addColorStop(0, `rgba(${secondaryRgb.join(',')},0.6)`)
  fillGrad.addColorStop(0.35, `rgba(${primaryRgb.join(',')},0.35)`)
  fillGrad.addColorStop(1, `rgba(${primaryRgb.join(',')},0.0)`)

  ctx.beginPath()
  ctx.moveTo(0, centerY)

  for (let i = 0; i < count; i++) {
    const x = (i / (count - 1)) * w
    const offset = (smoothedHeights[i] - 0.5) * amplitude
    ctx.lineTo(x, centerY + offset)
  }

  ctx.lineTo(w, centerY)
  ctx.closePath()
  ctx.fillStyle = fillGrad
  ctx.fill()

  // Stroke on top edge
  ctx.beginPath()
  for (let i = 0; i < count; i++) {
    const x = (i / (count - 1)) * w
    const offset = (smoothedHeights[i] - 0.5) * amplitude
    if (i === 0) {
      ctx.moveTo(x, centerY + offset)
    } else {
      ctx.lineTo(x, centerY + offset)
    }
  }
  ctx.strokeStyle = props.color
  ctx.lineWidth = 2
  ctx.shadowColor = props.color
  ctx.shadowBlur = 12
  ctx.stroke()
  ctx.shadowBlur = 0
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

  // Subtle center glow
  const centerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseRadius)
  centerGrad.addColorStop(0, `rgba(${primaryRgb.join(',')},0.07)`)
  centerGrad.addColorStop(1, `rgba(${primaryRgb.join(',')},0.0)`)
  ctx.fillStyle = centerGrad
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

// ── Idle animation (ambient breathing) ────────────────────────────────────────
function generateIdleData(count) {
  const data = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    // Gentle sine wave that slowly shifts phase
    const phase = (i / count) * Math.PI * 2 + time * 1.5
    data[i] = IDLE_AMPLITUDE * (0.5 + 0.5 * Math.sin(phase))
  }
  return data
}

// ── Main animation loop ────────────────────────────────────────────────────────
function animate() {
  const canvas = canvasRef.value
  if (!canvas) {
    animationId = null
    return
  }

  // Pause when off-screen or tab hidden
  if (!isVisible || document.hidden) {
    animationId = null
    return
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    animationId = null
    return
  }

  // Ensure canvas sizing is current
  resizeCanvas()

  time += 0.02

  // Determine display values (normalized 0–1)
  const rawData = props.audioData
  const hasSignal = rawData && rawData.length > 0 && sumData(rawData) > 0

  const count = getEffectiveCount()
  ensureSmoothingBuffer(count)

  let displayValues

  if (hasSignal) {
    displayValues = downSample(rawData, count)
    // Normalize to 0–1
    for (let i = 0; i < count; i++) {
      displayValues[i] = displayValues[i] / 255
    }
  } else {
    displayValues = generateIdleData(count)
  }

  // Smooth toward targets
  for (let i = 0; i < count; i++) {
    smoothedHeights[i] += (displayValues[i] - smoothedHeights[i]) * SMOOTHING
  }

  // Render
  const primaryRgb = hexToRgb(props.color)
  const secondaryRgb = hexToRgb(props.secondaryColor)

  switch (props.type) {
    case 'bars':
      drawBars(ctx, primaryRgb, secondaryRgb)
      break
    case 'wave':
      drawWave(ctx, primaryRgb, secondaryRgb)
      break
    case 'circle':
      drawCircle(ctx, primaryRgb, secondaryRgb)
      break
  }

  animationId = requestAnimationFrame(animate)
}

// ── Lifecycle ──────────────────────────────────────────────────────────────────
onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return

  // Monitor viewport visibility
  observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      const nowVisible = entry.isIntersecting

      if (nowVisible && !isVisible) {
        isVisible = true
        if (!animationId) {
          animationId = requestAnimationFrame(animate)
        }
      }

      isVisible = nowVisible
    },
    { threshold: 0.01 }
  )
  observer.observe(canvas)

  // Monitor parent width changes
  const parent = canvas.parentElement
  if (parent) {
    resizeObserver = new ResizeObserver(() => {
      resizeCanvas()
    })
    resizeObserver.observe(parent)
  }

  // Initial sizing
  resizeCanvas()
  isVisible = true
  animationId = requestAnimationFrame(animate)
})

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  smoothedHeights = []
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
  will-change: transform;
}
</style>
