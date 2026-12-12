<template>
  <section id="home" ref="elementRef" class="home-section" tabindex="-1" aria-labelledby="home-title" @pointermove="onPointerMove" @pointerleave="resetPointer">
    <picture class="hero-background" aria-hidden="true">
      <source media="(max-width: 768px)" srcset="/img/optimized/home-640.webp" />
      <img src="/img/optimized/home-1280.webp" alt="" width="1280" height="850" decoding="async" fetchpriority="low" />
    </picture>
    <canvas ref="canvasRef" class="particles-canvas" aria-hidden="true"></canvas>

    <div class="hero-grid section-shell" :class="{ 'is-revealed': isActive }">
      <div class="hero-intro glass-panel glass-warm">
        <p class="hero-kicker">A life between code & sound</p>
        <h1 id="home-title" class="hero-title">Akiro<span>Music</span></h1>
        <p class="hero-role">Software Engineer &<br class="desktop-break" /> Electronic Music Producer</p>
        <p class="hero-copy">Building thoughtful experiences.<br />Making music that stays with you.</p>
        <div class="hero-actions">
          <a class="button button-primary" href="#album" @click="handleSectionLink($event, 2, navigate)">
            Listen to my music
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
          <a class="hero-about-link" href="#about" @click="handleSectionLink($event, 1, navigate)">Meet AkiroMusic <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10" /></svg></a>
        </div>
        <p class="hero-signature"><span aria-hidden="true"></span>Stillness in motion.</p>
      </div>
      <FeaturedReleases class="hero-featured" @navigate="navigate" />
    </div>
    <p class="scroll-cue" :class="{ 'is-revealed': isActive }" aria-hidden="true">
      <span class="scroll-cue__track"></span>
      <span class="scroll-cue__label">Scroll or swipe</span>
    </p>
  </section>
</template>

<script setup>
import { ref, watch, onUnmounted } from 'vue'
import { useAmbientParticles } from '../../composables/useAmbientParticles'
import { useInView } from '../../composables/useInView'
import { useSurfaceMotion } from '../../composables/useSurfaceMotion'
import { handleSectionLink } from '../../utils/navigation'
import FeaturedReleases from '../common/FeaturedReleases.vue'

const emit = defineEmits(['navigate'])
const navigate = index => emit('navigate', index)
const canvasRef = ref(null)
const { elementRef, isInView, isActive } = useInView({ threshold: 0.01, triggerOnce: false })
useSurfaceMotion(elementRef, isInView)
const { pauseAnimation, resumeAnimation } = useAmbientParticles(canvasRef, { color: '#ffbf43', count: 25 })
let pointerFrame = null

function resetPointer() {
  if (pointerFrame !== null) cancelAnimationFrame(pointerFrame)
  pointerFrame = null
  elementRef.value?.style.setProperty('--pointer-x', '0px')
  elementRef.value?.style.setProperty('--pointer-y', '0px')
}

function onPointerMove(event) {
  if (event.pointerType !== 'mouse' || document.hidden || !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
  if (pointerFrame !== null) cancelAnimationFrame(pointerFrame)
  // A drift this side of 12px reads as depth without ever pulling the artwork off its axis.
  const x = (event.clientX / innerWidth - 0.5) * 24
  const y = (event.clientY / innerHeight - 0.5) * 24
  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = null
    elementRef.value?.style.setProperty('--pointer-x', `${x}px`)
    elementRef.value?.style.setProperty('--pointer-y', `${y}px`)
  })
}

watch(isInView, visible => {
  if (visible) resumeAnimation()
  else {
    pauseAnimation()
    resetPointer()
  }
})
onUnmounted(resetPointer)
</script>

<style scoped>
.home-section {
  min-height: 100vh;
  min-height: 100svh;
  padding-block: calc(var(--header-height) + 64px) 72px;
  display: flex;
  align-items: center;
}

.hero-background,
.particles-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: -1;
}

.particles-canvas {
  top: var(--header-height);
  height: calc(100% - var(--header-height));
}

.hero-background { overflow: hidden; }
.hero-background img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.4;
}

.hero-background::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(0deg, rgba(16, 16, 20, 0.95) 0px, rgba(16, 16, 20, 0.5) 120px, rgba(16, 16, 20, 0.22) 45%, rgba(16, 16, 20, 0.3));
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr);
  align-items: center;
  gap: clamp(32px, 5vw, 72px);
}

.hero-intro {
  min-width: 0;
  padding: clamp(24px, 3vw, 40px);
}

.hero-kicker {
  color: var(--color-text-secondary);
  font-size: var(--font-size-xs);
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.hero-title {
  margin-block: 24px;
  font-size: clamp(3rem, 6.1vw, 5.25rem);
  letter-spacing: -0.045em;
  line-height: 1.08;
}

.hero-title span { color: var(--color-accent); }
.hero-role {
  font-size: clamp(1.125rem, 1.8vw, 1.375rem);
  line-height: 1.6;
}
.hero-copy {
  margin-top: 20px;
  color: var(--color-text-secondary);
  font-size: var(--font-size-small);
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 24px;
  margin-top: 32px;
}
.hero-about-link {
  display: inline-flex;
  min-height: 48px;
  align-items: center;
  gap: 10px;
  font-size: var(--font-size-small);
  transition: color var(--transition-fast);
}
.hero-about-link:hover { color: var(--color-accent); }
.hero-signature {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
  color: var(--color-text-secondary);
  font-family: var(--font-display);
  font-size: clamp(1.25rem, 2vw, 1.5rem);
  font-weight: 500;
  font-style: italic;
}
.hero-signature span {
  width: 32px;
  height: 1px;
  background: var(--color-accent-dim);
}
.hero-featured {
  translate: var(--pointer-x, 0px) var(--pointer-y, 0px);
  transition: translate 420ms ease-out;
}

/* The first screen says how to move through the site, then the page turn is discovered. */
.scroll-cue {
  position: absolute;
  inset-inline: 0;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  pointer-events: none;
}

.scroll-cue__track {
  width: 1px;
  height: 34px;
  background: linear-gradient(180deg, transparent, var(--color-accent));
  transform-origin: top;
}

@keyframes cueBreathe {
  0%, 100% { opacity: 0.25; transform: scaleY(0.6); }
  50% { opacity: 0.9; transform: scaleY(1); }
}

@media (prefers-reduced-motion: no-preference) {
  .is-revealed .hero-intro { animation: revealUp 650ms var(--transition-ease-out) backwards; }
  .is-revealed .scroll-cue__track { animation: cueBreathe 2600ms ease-in-out infinite; }
}

@media (max-width: 900px) {
  .hero-grid { grid-template-columns: 1fr; gap: 48px; }
  .hero-intro { text-align: center; }
  .hero-title { font-size: clamp(3rem, 9vw, 5.25rem); }
  .desktop-break { display: none; }
  .hero-actions,
  .hero-signature { justify-content: center; }
}

@media (max-width: 480px) {
  .home-section { padding-block: calc(var(--header-height) + 32px) 56px; }
  .hero-intro { padding: 24px 20px; }
  .hero-title { font-size: clamp(2.35rem, 10.5vw, 3.5rem); }
  .hero-kicker { font-size: 12px; }
  .hero-actions { gap: 8px; margin-top: 24px; }
  .hero-actions .button { width: 100%; padding-inline: 12px; }
  .hero-signature { gap: 10px; font-size: 1.25rem; }
  .hero-signature span { width: 20px; }
}

@media (max-height: 800px) and (min-width: 901px) {
  .home-section { padding-block: calc(var(--header-height) + 36px) 36px; }
}

@media (max-height: 600px) and (min-width: 901px) {
  .home-section { padding-block: calc(var(--header-height) + 40px) 48px; }
}
</style>
