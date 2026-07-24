<template>
  <section id="home" class="home-section" ref="elementRef" @mousemove="onMouseMove">
    <canvas ref="canvasRef" class="particles-canvas" :style="bgParallaxStyle" role="presentation" aria-hidden="true"></canvas>
    <div class="home-bg">
      <img src="/img/background/Home.webp" alt="" class="bg-image" />
    </div>
    <!-- Waveform SVG decorations -->
    <svg class="waveform wave-1" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M 0 50 Q 25 0, 50 50 T 100 50 T 150 50 T 200 50" stroke="rgba(255,184,0,0.06)" fill="none" stroke-width="1.5" />
    </svg>
    <svg class="waveform wave-2" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M 0 50 Q 25 100, 50 50 T 100 50 T 150 50 T 200 50" stroke="rgba(255,184,0,0.06)" fill="none" stroke-width="1.5" />
    </svg>
    <svg class="waveform wave-3" viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true">
      <path d="M 0 40 Q 40 0, 80 40 T 160 40 T 240 40 T 300 40" stroke="rgba(255,184,0,0.04)" fill="none" stroke-width="1" />
    </svg>
    <div class="home-content" :class="{ visible: isInView }" :style="fgParallaxStyle">
      <div class="logo-container">
        <img src="/img/icon/Akiro.jpg" alt="AkiroMusic" class="logo breathe" />
      </div>
      <h1 class="title">
        <span class="typed-text">
          <template v-for="(char, index) in titleChars" :key="index">
            <span 
              class="char"
              :class="{ visible: index < typedCount, current: index === typedCount - 1 }"
              :style="{ animationDelay: `${index * 0.1}s` }"
            >{{ char }}</span>
            <span 
              v-if="index === typedCount - 1 || (typedCount === 0 && index === 0)"
              class="cursor"
              :class="{ typing: isTyping, done: !isTyping && typedCount > 0 }"
            >|</span>
          </template>
        </span>
      </h1>
      <p class="subtitle">{{ subtitle }}</p>
      <a href="#about" class="cta-link" @click.prevent="$emit('navigate', 1)">
        Enter the Rhythm
      </a>
    </div>

    <!-- Mobile scroll hint -->
    <div class="scroll-hint" aria-hidden="true">
      <svg class="scroll-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="7 13 12 18 17 13"/>
        <polyline points="7 6 12 11 17 6"/>
      </svg>
      <span class="scroll-text">Scroll</span>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useAmbientParticles } from '../../composables/useAmbientParticles'
import { useInView } from '../../composables/useInView'

defineEmits(['navigate'])

const canvasRef = ref(null)
const { elementRef, isInView } = useInView({ threshold: 0.3 })

const fullTitle = 'AkiroMusic'
const subtitle = 'Creating Musical Moments'
const titleChars = computed(() => fullTitle.split(''))
const typedCount = ref(0)
const isTyping = ref(false)

const { pauseAnimation, resumeAnimation } = useAmbientParticles(canvasRef, { color: '#FFB800', count: 25, secondaryColor: '#a855f7', secondaryRatio: 0.15 })

// ── Mouse parallax ──
const mouseX = ref(0)
const mouseY = ref(0)
const currentBgX = ref(0)
const currentBgY = ref(0)
const currentFgX = ref(0)
const currentFgY = ref(0)
let rafId = null
let isMobile = false

const BG_INTENSITY = 15
const FG_INTENSITY = 5
const LERP_FACTOR = 0.08

const bgParallaxStyle = computed(() => ({
  transform: `translate(${currentBgX.value}px, ${currentBgY.value}px)`,
  willChange: 'transform'
}))

const fgParallaxStyle = computed(() => ({
  transform: `translate(${currentFgX.value}px, ${currentFgY.value}px)`,
  willChange: 'transform'
}))

const lerp = (start, end, factor) => start + (end - start) * factor

const animate = () => {
  const targetBgX = -mouseX.value * BG_INTENSITY
  const targetBgY = -mouseY.value * BG_INTENSITY
  const targetFgX = -mouseX.value * FG_INTENSITY
  const targetFgY = -mouseY.value * FG_INTENSITY

  currentBgX.value = lerp(currentBgX.value, targetBgX, LERP_FACTOR)
  currentBgY.value = lerp(currentBgY.value, targetBgY, LERP_FACTOR)
  currentFgX.value = lerp(currentFgX.value, targetFgX, LERP_FACTOR)
  currentFgY.value = lerp(currentFgY.value, targetFgY, LERP_FACTOR)

  rafId = requestAnimationFrame(animate)
}

const onMouseMove = (e) => {
  if (isMobile) return
  const rect = e.currentTarget.getBoundingClientRect()
  const cx = rect.width / 2
  const cy = rect.height / 2
  mouseX.value = (e.clientX - rect.left - cx) / cx
  mouseY.value = (e.clientY - rect.top - cy) / cy
}

const startParallax = () => {
  if (rafId === null && !isMobile) {
    rafId = requestAnimationFrame(animate)
  }
}

const stopParallax = () => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
}

onMounted(() => {
  isMobile = window.matchMedia('(max-width: 768px)').matches
  if (!isMobile) {
    rafId = requestAnimationFrame(animate)
  }
})

onUnmounted(() => {
  stopParallax()
})

// 打字速度配置：每个字符的延迟（ms）
const getTypeDelay = (index) => {
  // 首个字符稍慢，之后快速连续
  if (index === 0) return 150
  return 60
}

const typeWriter = (index = 0) => {
  if (index >= fullTitle.length) {
    isTyping.value = false
    return
  }
  
  isTyping.value = true
  const delay = getTypeDelay(index)
  
  setTimeout(() => {
    typedCount.value = index + 1
    typeWriter(index + 1)
  }, delay)
}

watch(isInView, (visible) => {
  // Pause / resume canvas particles
  if (visible) {
    resumeAnimation()
    startParallax()
  } else {
    pauseAnimation()
    stopParallax()
  }

  // Trigger typewriter on first appearance
  if (visible && typedCount.value === 0) {
    setTimeout(() => typeWriter(0), 2000)
  }
})
</script>

<style scoped>
.home-section {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.particles-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.home-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.home-bg::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, rgba(10,10,10,0.4), rgba(10,10,10,0.6));
  z-index: 1;
}

.bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.35;
}

.home-content {
  position: relative;
  z-index: 2;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xl);
  opacity: 0;
  transition: opacity 0.8s ease;
}

.home-content.visible {
  opacity: 1;
}

.logo-container {
  margin-bottom: var(--spacing-md);
}

.logo {
  width: 120px;
  height: 120px;
  border-radius: var(--radius-full);
  object-fit: cover;
  border: 3px solid rgba(255, 184, 0, 0.3);
  animation: logoScaleIn 1s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  transform: scale(0.5);
}

.title {
  font-size: clamp(2.5rem, 5vw, 4rem);
  font-weight: var(--font-weight-h1);
  font-family: var(--font-display);
  color: var(--color-text);
  min-height: 1.2em;
  display: flex;
  align-items: center;
  justify-content: center;
}

.typed-text {
  color: var(--color-accent);
  display: inline-flex;
}

/* 每个字符的样式 */
.char {
  display: inline-block;
  opacity: 0;
  transform: translateY(20px) scale(0.8);
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  text-shadow: none;
}

.char.visible {
  opacity: 1;
  transform: translateY(0) scale(1);
  text-shadow: 0 0 20px rgba(255, 184, 0, 0.6);
}

.char.current {
  animation: charPop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  text-shadow: 0 0 30px rgba(255, 184, 0, 0.9), 0 0 60px rgba(255, 184, 0, 0.5);
}

/* 光标样式 */
.cursor {
  color: var(--color-accent);
  font-weight: 100;
  margin-left: 1px;
  animation: cursorBlink 1s infinite;
  display: inline-block;
  text-shadow: 0 0 10px rgba(255, 184, 0, 0.8);
}

.cursor.typing {
  animation: cursorTyping 0.4s infinite;
  text-shadow: 0 0 20px rgba(255, 184, 0, 0.8);
}

.cursor.done {
  animation: cursorDone 2s ease-out forwards;
}

.subtitle {
  font-size: clamp(1rem, 2vw, 1.25rem);
  color: var(--color-text-secondary);
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  transition-delay: 1.8s;
}

.home-content.visible .subtitle {
  opacity: 1;
  transform: translateY(0);
}

.cta-link {
  display: inline-block;
  padding: var(--spacing-sm) var(--spacing-xl);
  background: linear-gradient(135deg, rgba(255, 184, 0, 0.12), rgba(168, 85, 247, 0.08));
  backdrop-filter: blur(var(--glass-blur));
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  color: var(--color-accent);
  font-size: var(--font-size-body);
  opacity: 0;
  transform: translateY(30px);
  transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  transition-delay: 2.2s;
}

.home-content.visible .cta-link {
  opacity: 1;
  transform: translateY(0);
}

.cta-link:hover {
  background: linear-gradient(135deg, rgba(255, 184, 0, 0.2), rgba(168, 85, 247, 0.12));
  border-color: rgba(255, 184, 0, 0.4);
  transform: translateY(-12px);
  box-shadow: var(--shadow-glow), 0 20px 40px rgba(0, 0, 0, 0.3), 0 0 30px rgba(255, 184, 0, 0.25), 0 0 15px rgba(168, 85, 247, 0.15);
}

/* 字符弹出动画 */
@keyframes charPop {
  0% {
    transform: translateY(10px) scale(1.3);
  }
  50% {
    transform: translateY(-5px) scale(0.95);
  }
  100% {
    transform: translateY(0) scale(1);
  }
}

/* 光标闪烁 - 打字中 */
@keyframes cursorTyping {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

/* 光标闪烁 - 默认 */
@keyframes cursorBlink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}

/* 打字完成后的光标 */
@keyframes cursorDone {
  0% { opacity: 1; }
  50% { opacity: 1; }
  100% { opacity: 0; }
}

@media (max-width: 768px) {
  .logo {
    width: 80px;
    height: 80px;
  }
  
  .char {
    transform: translateY(10px) scale(0.8);
  }
  
  .char.visible {
    transform: translateY(0) scale(1);
  }
}

@media (max-width: 480px) {
  .logo {
    width: 70px;
    height: 70px;
  }
  
  .home-content {
    gap: var(--spacing-lg);
  }
}

/* ====== Waveform Decorations ====== */

.waveform {
  position: absolute;
  pointer-events: none;
  z-index: 1;
  opacity: 0.6;
}

.wave-1 {
  top: 8%;
  left: 5%;
  width: 220px;
  height: 80px;
}

.wave-2 {
  bottom: 12%;
  right: 5%;
  width: 200px;
  height: 70px;
  transform: scaleY(-1);
}

.wave-3 {
  top: 55%;
  left: 3%;
  width: 160px;
  height: 50px;
}

/* ====== Logo Scale-In Animation ====== */

@keyframes logoScaleIn {
  0% {
    transform: scale(0.5);
    opacity: 0.3;
  }
  60% {
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

/* ====== Mobile Scroll Hint ====== */

.scroll-hint {
  display: none;
}

@media (max-width: 768px) {
  .scroll-hint {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    position: absolute;
    bottom: 36px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 2;
    color: var(--color-text-muted);
    animation: scrollHintBreathe 2.5s ease-in-out infinite;
    pointer-events: none;
  }

  .scroll-arrow {
    width: 20px;
    height: 20px;
  }

  .scroll-text {
    font-family: var(--font-body);
    font-size: var(--font-size-xs);
    text-transform: uppercase;
    letter-spacing: 0.15em;
    opacity: 0.6;
  }

  @keyframes scrollHintBreathe {
    0%, 100% { opacity: 0.3; transform: translateX(-50%) translateY(0); }
    50% { opacity: 0.8; transform: translateX(-50%) translateY(6px); }
  }
}
</style>
