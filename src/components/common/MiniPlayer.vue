<template>
  <div v-if="audio.duration.value > 0" class="mini-player" :class="{ visible: mounted }">
    <!-- Album cover thumbnail -->
    <div class="mini-player__cover">
      <img
        v-if="currentCover"
        :src="currentCover"
        :alt="currentTitle"
        class="mini-player__cover-img"
      />
      <div v-else class="mini-player__cover-placeholder">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M9 18V5l12-2v13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="6" cy="18" r="3" stroke="currentColor" stroke-width="2"/>
          <circle cx="18" cy="16" r="3" stroke="currentColor" stroke-width="2"/>
        </svg>
      </div>
    </div>

    <!-- Track info -->
    <div class="mini-player__info">
      <span class="mini-player__title">{{ currentTitle }}</span>
      <span class="mini-player__artist">{{ currentArtist }}</span>
    </div>

    <!-- Playback controls -->
    <div class="mini-player__controls">
      <button class="mini-player__btn mini-player__btn--skip" @click="prevTrack" aria-label="Previous track">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z"/>
        </svg>
      </button>
      <button class="mini-player__btn mini-player__btn--play" @click="handleToggle" aria-label="Play/Pause">
        <svg v-if="audio.isPlaying.value" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
        </svg>
        <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7L8 5z"/>
        </svg>
      </button>
      <button class="mini-player__btn mini-player__btn--skip" @click="nextTrack" aria-label="Next track">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 18l8.5-6L6 6v12zm10-12v12h2V6h-2z"/>
        </svg>
      </button>
    </div>

    <!-- Progress bar -->
    <div class="mini-player__progress-wrap">
      <span class="mini-player__time">{{ formatTime(audio.currentTime.value) }}</span>
      <div
        class="mini-player__progress"
        ref="progressRef"
        @mousedown="onProgressMouseDown"
        @touchstart.prevent="onProgressTouchStart"
      >
        <div class="mini-player__progress-track">
          <div
            class="mini-player__progress-fill"
            :style="{ width: progressPercent + '%' }"
          ></div>
          <div
            class="mini-player__progress-thumb"
            :style="{ left: progressPercent + '%' }"
          ></div>
        </div>
      </div>
      <span class="mini-player__time">{{ formatTime(audio.duration.value) }}</span>
    </div>

    <!-- Volume (desktop only) -->
    <div class="mini-player__volume">
      <button class="mini-player__btn mini-player__btn--volume" @click="toggleMute" aria-label="Volume">
        <svg v-if="audio.volume.value > 0" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
        </svg>
        <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
        </svg>
      </button>
      <input
        type="range"
        class="mini-player__volume-slider"
        min="0"
        max="1"
        step="0.01"
        :value="audio.volume.value"
        @input="onVolumeInput"
        aria-label="Volume"
      />
    </div>

    <!-- Music visualizer (desktop only) -->
    <div class="mini-player__visualizer">
      <MusicVisualizer
        type="circle"
        :audio-data="audio.audioData.value"
        color="#FFB800"
        secondary-color="#a855f7"
        :height="40"
        :bar-count="16"
        :sensitivity="1.2"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, inject, watch } from 'vue'
import MusicVisualizer from './MusicVisualizer.vue'

const audio = inject('audio')

const mounted = ref(false)
const progressRef = ref(null)
const isDragging = ref(false)
const previousVolume = ref(0.8)

// Track info display
const currentTitle = ref('')
const currentArtist = ref('')
const currentCover = ref('')

// Listen for custom track-info events on the audio object
// AlbumSection will set these when loading a track
if (audio && audio._trackInfo) {
  currentTitle.value = audio._trackInfo.title || ''
  currentArtist.value = audio._trackInfo.artist || ''
  currentCover.value = audio._trackInfo.cover || ''
}

// Expose a method to set track info from outside
function setTrackInfo(info) {
  if (info.title !== undefined) currentTitle.value = info.title
  if (info.artist !== undefined) currentArtist.value = info.artist
  if (info.cover !== undefined) currentCover.value = info.cover
}

// Expose on the audio object so AlbumSection can call it
if (audio) {
  audio._setTrackInfo = setTrackInfo
}

// ── Dynamic tab title ──
const BASE_TITLE = 'AkiroMusic - Music Producer'

watch(
  () => audio.isPlaying.value,
  (playing) => {
    if (playing && currentTitle.value) {
      document.title = `\u25B6 ${currentTitle.value} - AkiroMusic`
    } else {
      document.title = BASE_TITLE
    }
  }
)

watch(currentTitle, (title) => {
  if (audio.isPlaying.value && title) {
    document.title = `\u25B6 ${title} - AkiroMusic`
  } else if (!audio.isPlaying.value) {
    document.title = BASE_TITLE
  }
})

onUnmounted(() => {
  document.title = BASE_TITLE
})

const progressPercent = computed(() => {
  const dur = audio.duration.value
  if (!dur) return 0
  return (audio.currentTime.value / dur) * 100
})

function formatTime(seconds) {
  if (!seconds || !isFinite(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

async function handleToggle() {
  if (!audio) return
  audio.initAudio()
  await audio.toggle()
}

function prevTrack() {
  // Emit custom event for parent handling
  window.dispatchEvent(new CustomEvent('audio-prev'))
}

function nextTrack() {
  window.dispatchEvent(new CustomEvent('audio-next'))
}

// Progress bar seeking
function seekFromEvent(clientX) {
  const bar = progressRef.value
  if (!bar) return
  const rect = bar.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  audio.seek(ratio * audio.duration.value)
}

function onProgressMouseDown(e) {
  isDragging.value = true
  seekFromEvent(e.clientX)
  const onMove = (ev) => seekFromEvent(ev.clientX)
  const onUp = () => {
    isDragging.value = false
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }
  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}

function onProgressTouchStart(e) {
  isDragging.value = true
  const touch = e.touches[0]
  seekFromEvent(touch.clientX)
  const onMove = (ev) => seekFromEvent(ev.touches[0].clientX)
  const onEnd = () => {
    isDragging.value = false
    document.removeEventListener('touchmove', onMove)
    document.removeEventListener('touchend', onEnd)
  }
  document.addEventListener('touchmove', onMove)
  document.addEventListener('touchend', onEnd)
}

// Volume
function onVolumeInput(e) {
  audio.volume.value = parseFloat(e.target.value)
}

function toggleMute() {
  if (audio.volume.value > 0) {
    previousVolume.value = audio.volume.value
    audio.volume.value = 0
  } else {
    audio.volume.value = previousVolume.value
  }
}

onMounted(() => {
  // Trigger slide-up animation
  requestAnimationFrame(() => {
    mounted.value = true
  })
})
</script>

<style scoped>
.mini-player {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 150;
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) var(--spacing-lg);
  background: rgba(10, 10, 10, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-top: 1px solid var(--glass-border);
  transform: translateY(100%);
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.mini-player.visible {
  transform: translateY(0);
}

/* Cover thumbnail */
.mini-player__cover {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
}

.mini-player__cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mini-player__cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-muted);
}

/* Track info */
.mini-player__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  max-width: 160px;
}

.mini-player__title {
  color: var(--color-text);
  font-size: var(--font-size-small);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mini-player__artist {
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Playback controls */
.mini-player__controls {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.mini-player__btn {
  background: none;
  border: none;
  color: var(--color-text);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 50%;
  transition: color 0.2s, background 0.2s, transform 0.15s;
}

.mini-player__btn:hover {
  color: var(--color-accent);
  background: rgba(255, 255, 255, 0.08);
}

.mini-player__btn:active {
  transform: scale(0.92);
}

.mini-player__btn--play {
  width: 36px;
  height: 36px;
  background: var(--color-accent);
  color: #000;
  border-radius: 50%;
}

.mini-player__btn--play:hover {
  background: var(--color-accent);
  color: #000;
  transform: scale(1.08);
}

.mini-player__btn--play:active {
  transform: scale(0.95);
}

/* Progress bar */
.mini-player__progress-wrap {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  flex: 1;
  min-width: 0;
}

.mini-player__time {
  color: var(--color-text-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.mini-player__progress {
  position: relative;
  flex: 1;
  height: 20px;
  display: flex;
  align-items: center;
  cursor: pointer;
}

.mini-player__progress-track {
  width: 100%;
  height: 3px;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 2px;
  position: relative;
  overflow: visible;
}

.mini-player__progress-fill {
  height: 100%;
  background: var(--color-accent);
  border-radius: 2px;
  transition: width 0.1s linear;
}

.mini-player__progress-thumb {
  position: absolute;
  top: 50%;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-accent);
  transform: translate(-50%, -50%) scale(0);
  transition: transform 0.15s ease;
}

.mini-player__progress:hover .mini-player__progress-thumb {
  transform: translate(-50%, -50%) scale(1);
}

.mini-player__progress:hover .mini-player__progress-track {
  height: 5px;
}

/* Volume */
.mini-player__volume {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mini-player__btn--volume {
  color: var(--color-text-muted);
}

.mini-player__volume-slider {
  -webkit-appearance: none;
  appearance: none;
  width: 80px;
  height: 3px;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}

.mini-player__volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--color-accent);
  cursor: pointer;
  transition: transform 0.15s;
}

.mini-player__volume-slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.mini-player__volume-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border: none;
  border-radius: 50%;
  background: var(--color-accent);
  cursor: pointer;
}

/* Visualizer */
.mini-player__visualizer {
  position: relative;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
}

.mini-player__visualizer :deep(.music-visualizer) {
  width: 40px;
  height: 40px;
}

/* Mobile */
@media (max-width: 768px) {
  .mini-player {
    gap: var(--spacing-sm);
    padding: var(--spacing-xs) var(--spacing-md);
  }

  .mini-player__volume {
    display: none;
  }

  .mini-player__visualizer {
    display: none;
  }

  .mini-player__info {
    max-width: 100px;
  }

  .mini-player__progress-wrap {
    display: none;
  }
}
</style>
