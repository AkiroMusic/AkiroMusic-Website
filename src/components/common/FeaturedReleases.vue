<template>
  <figure ref="elementRef" class="hero-art reveal reveal-right reveal-delay-1" aria-label="Selected releases" :data-release="release.slug" :data-rotation-state="canRotate ? 'running' : 'paused'" @pointerenter="onPointerEnter" @pointerleave="hovered = false" @focusin="focused = true" @focusout="onFocusOut">
    <a class="artwork-link" href="#album" :aria-label="`Explore ${release.title} and more music`" @click="handleSectionLink($event, 2, navigate)">
      <div class="artwork-frame">
        <Transition name="cover">
          <img :key="release.slug" :src="release.cover" :srcset="release.coverSrcset" sizes="(max-width: 600px) 260px, (max-width: 900px) 320px, 360px" :alt="`${release.title} cover artwork`" width="640" height="640" :fetchpriority="index === releases.length - 1 ? 'high' : 'low'" decoding="async" />
        </Transition>
      </div>
    </a>
    <figcaption class="artwork-caption reveal reveal-delay-3" :aria-live="autoplay ? 'off' : 'polite'" aria-atomic="true">
      <Transition name="caption" mode="out-in">
        <div :key="release.slug" class="artwork-text">
          <span class="artwork-eyebrow">Selected releases <span>{{ String(index + 1).padStart(2, '0') }} / {{ String(releases.length).padStart(2, '0') }}</span></span>
          <span class="artwork-name">{{ release.title }}</span>
          <span class="artwork-label">{{ release.label }}</span>
        </div>
      </Transition>
    </figcaption>
    <div class="rotation-controls reveal reveal-delay-4" aria-label="Release rotation controls">
      <div class="release-choices" aria-label="Choose a release">
        <button v-for="(item, itemIndex) in releases" :key="item.slug" type="button" class="release-choice" :aria-label="`Show ${item.title}`" :aria-pressed="index === itemIndex" @click="select(itemIndex)"><span></span></button>
      </div>
      <button type="button" class="rotation-toggle" :disabled="reducedMotion" :title="reducedMotion ? 'Automatic rotation is off for reduced motion.' : undefined" :aria-label="autoplay ? 'Pause release rotation' : 'Resume release rotation'" :aria-pressed="!autoplay" @click="autoplay = !autoplay">
        <svg v-if="autoplay" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zm8 0h4v16h-4z" /></svg>
        <svg v-else width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        {{ autoplay ? 'Pause rotation' : 'Resume rotation' }}
      </button>
    </div>
    <p v-if="artworkError" class="artwork-error" role="status">This artwork could not load. Please try another release.</p>
  </figure>
</template>

<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { releases } from '../../data/site'
import { useInView } from '../../composables/useInView'
import { handleSectionLink } from '../../utils/navigation'

const emit = defineEmits(['navigate'])
const navigate = index => emit('navigate', index)
const { elementRef, isInView } = useInView({ threshold: 0.2, triggerOnce: false })
const index = ref(releases.length - 1)
const release = computed(() => releases[index.value])
const autoplay = ref(true)
const hovered = ref(false)
const focused = ref(false)
const hidden = ref(true)
const reducedMotion = ref(false)
// Rotation waits for the page to finish loading: on a slow connection, swapping the cover
// mid-load would restart the download and push the largest paint back by seconds.
const pageLoaded = ref(typeof document === 'undefined' || document.readyState === 'complete')
const canRotate = computed(() => autoplay.value && pageLoaded.value && isInView.value && !hovered.value && !focused.value && !hidden.value && !reducedMotion.value)
let timer
let motionQuery
let imageRequest = 0
let unmounted = false
const artworkError = ref(false)

function clearTimer() {
  clearTimeout(timer)
  timer = null
}

function schedule() {
  clearTimer()
  if (unmounted || !canRotate.value) return
  timer = setTimeout(async () => {
    await showRelease((index.value + 1) % releases.length, true)
    schedule()
  }, 6000)
}

async function showRelease(nextIndex, automatic = false) {
  const request = ++imageRequest
  const next = releases[nextIndex]
  const image = new Image()
  image.decoding = 'async'
  image.fetchPriority = 'low'
  image.sizes = '(max-width: 600px) 260px, (max-width: 900px) 320px, 360px'
  image.srcset = next.coverSrcset
  image.src = next.cover
  try {
    await image.decode()
    if (unmounted || request !== imageRequest || (automatic && !canRotate.value)) return
    artworkError.value = false
    index.value = nextIndex
  } catch {
    if (!unmounted && request === imageRequest && !automatic) artworkError.value = true
  }
}

function select(nextIndex) {
  autoplay.value = false
  void showRelease(nextIndex)
}

function onPointerEnter(event) {
  if (event.pointerType === 'mouse') hovered.value = true
}

function onFocusOut(event) {
  focused.value = event.currentTarget.contains(event.relatedTarget)
}

function syncVisibility() {
  hidden.value = document.hidden
}

function markPageLoaded() {
  pageLoaded.value = true
}

function syncMotion() {
  reducedMotion.value = motionQuery.matches
  if (reducedMotion.value) autoplay.value = false
}

watch(canRotate, schedule)
onMounted(() => {
  motionQuery = matchMedia('(prefers-reduced-motion: reduce)')
  syncMotion()
  syncVisibility()
  motionQuery.addEventListener('change', syncMotion)
  document.addEventListener('visibilitychange', syncVisibility)
  if (!pageLoaded.value) window.addEventListener('load', markPageLoaded, { once: true })
})
onUnmounted(() => {
  unmounted = true
  imageRequest++
  clearTimer()
  motionQuery?.removeEventListener('change', syncMotion)
  document.removeEventListener('visibilitychange', syncVisibility)
  window.removeEventListener('load', markPageLoaded)
})
</script>

<style scoped>
.hero-art {
  position: relative;
  width: 100%;
  max-width: 360px;
  justify-self: end;
  padding-top: 20px;
}

.hero-art::before {
  content: '';
  position: absolute;
  width: 112%;
  aspect-ratio: 1;
  top: -1%;
  left: -6%;
  border: 1px solid var(--color-accent-dim);
  border-radius: 50%;
  opacity: 0.55;
  pointer-events: none;
  z-index: -1;
}

.artwork-link {
  display: block;
  transform: rotate(5deg);
  transition: transform 450ms var(--transition-ease-out);
}

.artwork-link:hover,
.artwork-link:focus-visible {
  transform: rotate(0deg) translateY(-4px);
}

.artwork-frame {
  position: relative;
  padding: 10px;
  aspect-ratio: 1;
  background: linear-gradient(145deg, #232019, #16151a);
  border: 1px solid rgba(244, 240, 232, 0.3);
  box-shadow: var(--shadow-lg);
}

.artwork-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Cover and caption trade places instead of cutting: a hard swap at six seconds reads as a glitch. */
.cover-enter-active,
.cover-leave-active {
  transition: opacity 320ms ease;
}

.cover-leave-active {
  position: absolute;
  inset: 10px;
  width: auto;
  height: auto;
}

.cover-enter-from,
.cover-leave-to {
  opacity: 0;
}

.caption-enter-active,
.caption-leave-active {
  transition: opacity 160ms ease, transform 160ms var(--transition-ease-out);
}

.caption-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.caption-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.artwork-caption {
  display: grid;
  gap: 6px;
  min-height: 122px;
  margin-top: 32px;
  padding: 18px 20px;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-md);
  background: var(--glass-bg);
}

.artwork-text {
  display: grid;
  gap: 6px;
  align-content: start;
}

.artwork-eyebrow {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--color-text-muted);
  font-size: 12px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.artwork-eyebrow > span {
  flex-shrink: 0;
}

.artwork-name {
  font-family: var(--font-display);
  font-size: clamp(1.125rem, 2vw, 1.375rem);
  line-height: 1.35;
}

.artwork-label {
  color: var(--color-text-secondary);
  font-size: 12px;
}

.rotation-controls,
.release-choices {
  display: flex;
  align-items: center;
}

.rotation-controls {
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0 8px;
  margin-top: 8px;
}

.release-choice {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
}

.release-choice span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-text-muted);
}

.release-choice[aria-pressed='true'] span {
  background: var(--color-accent);
  box-shadow: 0 0 0 4px rgba(232, 187, 100, 0.15);
}

.rotation-toggle {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 8px 4px;
  border: 0;
  background: transparent;
  color: var(--color-text-secondary);
  font-size: 12px;
}

.rotation-toggle:disabled {
  opacity: 0.65;
  cursor: default;
}

.artwork-error {
  color: var(--color-danger);
  font-size: var(--font-size-xs);
}

@media (max-width: 900px) {
  .hero-art {
    justify-self: center;
    max-width: 320px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cover-enter-active,
  .cover-leave-active,
  .caption-enter-active,
  .caption-leave-active {
    transition: none;
  }
}

@media (max-width: 480px) {
  .hero-art { max-width: 260px; }
  .artwork-caption { padding: 16px; min-height: 140px; }
  .release-choice { width: 44px; }
  .rotation-toggle { font-size: 12px; }
}

@media (max-height: 800px) and (min-width: 901px) {
  .hero-art { max-width: 320px; }
}

@media (max-height: 600px) and (min-width: 901px) {
  .hero-art { max-width: 280px; }
}
</style>
