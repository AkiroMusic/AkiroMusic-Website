<template>
  <Transition name="player">
    <section
      v-if="isVisible"
      ref="playerRef"
      class="mini-player"
      aria-label="Music player"
      :aria-busy="audio.isLoading.value"
      @keydown.stop
      @keyup.stop
    >
      <div class="mini-player__cover" aria-hidden="true">
        <img v-if="currentCover" :src="currentCover" alt="" width="44" height="44" decoding="async" />
        <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M9 18V5l12-2v13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="6" cy="18" r="3" stroke="currentColor" stroke-width="2" />
          <circle cx="18" cy="16" r="3" stroke="currentColor" stroke-width="2" />
        </svg>
      </div>

      <div class="mini-player__info">
        <span class="mini-player__title" :title="currentTitle">{{ currentTitle }}</span>
        <span v-if="failedMessage" class="mini-player__status" :title="failedMessage" role="alert">{{ failedMessage }}</span>
        <span v-else class="mini-player__artist" :title="currentArtist">{{ currentArtist }}</span>
      </div>

      <div class="mini-player__controls">
        <button type="button" class="mini-player__btn" @click="prevTrack" aria-label="Previous track">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 6h2v12H6V6zm3.5 6l8.5 6V6l-8.5 6z" />
          </svg>
        </button>
        <button
          type="button"
          class="mini-player__btn mini-player__btn--play"
          :disabled="!hasFailed && audio.isLoading.value && !audio.isPlaying.value"
          :aria-label="playLabel"
          @click="handlePlay"
        >
          <svg v-if="hasFailed" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          <svg v-else-if="audio.isPlaying.value" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
          </svg>
          <svg v-else aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7L8 5z" />
          </svg>
        </button>
        <button type="button" class="mini-player__btn" @click="nextTrack" aria-label="Next track">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 18l8.5-6L6 6v12zm10-12v12h2V6h-2z" />
          </svg>
        </button>
      </div>

      <div class="mini-player__progress-wrap">
        <span class="mini-player__time" aria-hidden="true">{{ formatTime(audio.currentTime.value) }}</span>
        <input
          type="range"
          class="mini-player__range mini-player__seek"
          min="0"
          :max="audio.duration.value || 0"
          step="0.1"
          :value="seekPosition"
          :disabled="!canSeek"
          :aria-label="`Seek in ${currentTitle}`"
          :aria-valuetext="`${formatTime(audio.currentTime.value)} of ${formatTime(audio.duration.value)}`"
          @input="onSeekInput"
        />
        <span class="mini-player__time" aria-hidden="true">{{ formatTime(audio.duration.value) }}</span>
      </div>

      <div class="mini-player__volume">
        <button
          type="button"
          class="mini-player__btn mini-player__btn--volume"
          :aria-label="audio.isMuted.value ? 'Unmute' : 'Mute'"
          @click="toggleMute"
        >
          <svg v-if="!audio.isMuted.value" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
          </svg>
          <svg v-else aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 9v6h4l5 5V4L7 9H3zm12.7-.7L14.3 9.7l2.3 2.3-2.3 2.3 1.4 1.4 2.3-2.3 2.3 2.3 1.4-1.4-2.3-2.3 2.3-2.3-1.4-1.4-2.3 2.3-2.3-2.3z" />
          </svg>
        </button>
        <input
          type="range"
          class="mini-player__range mini-player__volume-slider"
          min="0"
          max="1"
          step="0.01"
          :value="audio.volume.value"
          aria-label="Volume"
          :aria-valuetext="`${Math.round(audio.volume.value * 100)} percent`"
          @input="onVolumeInput"
        />
      </div>

      <div class="mini-player__visualizer" aria-hidden="true">
        <MusicVisualizer
          type="circle"
          :audio-data="audio.audioData.value"
          :is-playing="audio.isPlaying.value && !audio.isLoading.value"
          color="#d8b36a"
          secondary-color="#b99250"
          :height="44"
          :bar-count="16"
          :sensitivity="1.2"
        />
      </div>
    </section>
  </Transition>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, inject, watch } from 'vue'
import MusicVisualizer from './MusicVisualizer.vue'

const audio = inject('audio', null)
const playerRef = ref(null)
const isVisible = computed(() => !!audio?.currentTrackUrl.value || !!audio?.failedTrack?.value)
const hasFailed = computed(() => !audio?.currentTrackUrl.value && !!audio?.failedTrack?.value)
const currentTitle = computed(() => audio?.currentTrack.value?.title || audio?.failedTrack?.value?.title || (audio?.isLoading.value ? 'Loading track' : 'Track preview'))
const currentArtist = computed(() => audio?.currentTrack.value?.artist || 'AkiroMusic')
const currentCover = computed(() => audio?.currentTrack.value?.cover || audio?.failedTrack?.value?.cover || '')
const failedMessage = computed(() => audio?.error?.value || (hasFailed.value ? 'This track could not be loaded. Please try again.' : ''))
const playLabel = computed(() => (hasFailed.value
  ? `Retry ${currentTitle.value}`
  : `${audio?.isPlaying.value ? 'Pause' : 'Play'} ${currentTitle.value}`))
const canSeek = computed(() => Number.isFinite(audio?.duration.value) && audio.duration.value > 0)
const seekPosition = computed(() => (canSeek.value ? Math.max(0, Math.min(audio.currentTime.value, audio.duration.value)) : 0))
const baseTitle = document.title
let resizeObserver = null
let mounted = false

watch([() => audio?.isPlaying.value, currentTitle], ([playing, title]) => {
  document.title = playing ? `${title} - AkiroMusic` : baseTitle
})

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const total = Math.floor(seconds)
  const minutes = Math.floor(total / 60)
  const hours = Math.floor(minutes / 60)
  const pad = value => String(value).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes % 60)}:${pad(total % 60)}` : `${minutes}:${pad(total % 60)}`
}

function handlePlay() {
  if (hasFailed.value) {
    window.dispatchEvent(new CustomEvent('audio-retry'))
    return
  }
  audio?.toggle()
}

function prevTrack() {
  window.dispatchEvent(new CustomEvent('audio-prev'))
}

function nextTrack() {
  window.dispatchEvent(new CustomEvent('audio-next'))
}

function onSeekInput(event) {
  audio.seek(Number(event.target.value))
}

function onVolumeInput(event) {
  audio.volume.value = Number(event.target.value)
}

function toggleMute() {
  audio?.toggleMute()
}

function updatePlayerHeight() {
  if (!mounted) return
  const height = playerRef.value?.getBoundingClientRect().height || 0
  document.documentElement.style.setProperty('--player-height', `${Math.ceil(height)}px`)
}

watch(playerRef, (element, previous) => {
  if (previous) resizeObserver?.unobserve(previous)
  if (element) resizeObserver?.observe(element)
  updatePlayerHeight()
}, { flush: 'post' })

onMounted(() => {
  mounted = true
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(updatePlayerHeight)
    if (playerRef.value) resizeObserver.observe(playerRef.value)
  }
  window.addEventListener('resize', updatePlayerHeight)
  window.addEventListener('orientationchange', updatePlayerHeight)
  window.visualViewport?.addEventListener('resize', updatePlayerHeight)
  document.addEventListener('visibilitychange', updatePlayerHeight)
  updatePlayerHeight()
})

onUnmounted(() => {
  mounted = false
  resizeObserver?.disconnect()
  window.removeEventListener('resize', updatePlayerHeight)
  window.removeEventListener('orientationchange', updatePlayerHeight)
  window.visualViewport?.removeEventListener('resize', updatePlayerHeight)
  document.removeEventListener('visibilitychange', updatePlayerHeight)
  document.documentElement.style.setProperty('--player-height', '0px')
  document.title = baseTitle
})
</script>

<style scoped>
.mini-player {
  position: fixed;
  inset: auto 0 0;
  z-index: 150;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 44px minmax(100px, 180px) auto minmax(120px, 1fr) 128px 44px;
  align-items: center;
  gap: 16px;
  padding: 10px max(24px, env(safe-area-inset-right, 0px)) calc(10px + env(safe-area-inset-bottom, 0px)) max(24px, env(safe-area-inset-left, 0px));
  border-top: 1px solid var(--color-border, rgba(216, 179, 106, 0.2));
  background: rgba(14, 12, 16, 0.85);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  color: var(--color-text);
  font-family: var(--font-body);
  color-scheme: dark;
  box-shadow: 0 -8px 30px rgba(0, 0, 0, 0.2);
}

.player-enter-active,
.player-leave-active {
  transition: transform 280ms var(--transition-ease-out), opacity 220ms ease;
}

.player-enter-from,
.player-leave-to {
  transform: translateY(100%);
  opacity: 0;
}

.mini-player__cover {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--color-surface, #211d17);
  color: var(--color-accent);
}

.mini-player__cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mini-player__info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.mini-player__title,
.mini-player__artist,
.mini-player__status {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  line-height: 1.4;
}

.mini-player__title {
  font-size: 13px;
  font-weight: 600;
}

.mini-player__artist {
  color: var(--color-text-secondary, #c4bbaa);
  font-size: 12px;
}

.mini-player__status {
  color: var(--color-danger);
  font-size: 12px;
}

.mini-player__controls,
.mini-player__progress-wrap,
.mini-player__volume {
  display: flex;
  align-items: center;
  min-width: 0;
}

.mini-player__btn {
  display: grid;
  place-items: center;
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  cursor: pointer;
  touch-action: manipulation;
  transition: color 150ms, background-color 150ms, transform 120ms ease;
}

.mini-player__btn:hover:not(:disabled) {
  background: rgba(216, 179, 106, 0.1);
  color: var(--color-accent);
}

.mini-player__btn:active:not(:disabled) {
  transform: scale(0.94);
}

.mini-player__btn--play,
.mini-player__btn--play:hover:not(:disabled) {
  background: var(--color-accent);
  color: var(--color-bg);
}

.mini-player__btn:disabled {
  opacity: 0.55;
  cursor: wait;
}

.mini-player__btn:focus-visible,
.mini-player__range:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.mini-player__progress-wrap {
  gap: 8px;
}

.mini-player__time {
  color: var(--color-text-secondary, #c4bbaa);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.mini-player__range {
  flex: 1 1 0;
  width: 100%;
  min-width: 44px;
  height: 44px;
  margin: 0;
  padding: 0;
  accent-color: var(--color-accent);
  background: transparent;
  cursor: pointer;
}

.mini-player__range:disabled {
  cursor: default;
}

.mini-player__volume {
  gap: 4px;
}

.mini-player__btn--volume {
  color: var(--color-text-secondary, #c4bbaa);
}

.mini-player__visualizer {
  position: relative;
  width: 44px;
  height: 44px;
}

@media (max-width: 960px) {
  .mini-player {
    grid-template-columns: 44px minmax(80px, 160px) auto minmax(110px, 1fr) 128px;
    gap: 12px;
    padding-right: max(16px, env(safe-area-inset-right, 0px));
    padding-left: max(16px, env(safe-area-inset-left, 0px));
  }

  .mini-player__visualizer {
    display: none;
  }
}

@media (max-width: 700px) {
  .mini-player {
    grid-template-columns: 44px minmax(0, 1fr) 132px;
    gap: 2px 8px;
    padding: 8px max(12px, env(safe-area-inset-right, 0px)) calc(8px + env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
  }

  .mini-player__progress-wrap {
    grid-column: 1 / 3;
    grid-row: 2;
    gap: 4px;
  }

  .mini-player__time {
    font-size: 12px;
  }

  .mini-player__volume {
    grid-column: 3;
    grid-row: 2;
  }
}

@media (max-height: 450px) and (orientation: landscape) {
  .mini-player {
    padding-top: 4px;
    padding-bottom: calc(4px + env(safe-area-inset-bottom, 0px));
    row-gap: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mini-player,
  .player-enter-active,
  .player-leave-active {
    animation: none;
    transition: none;
  }

  .mini-player__btn {
    transition: none;
  }
}

@media (prefers-reduced-transparency: reduce) {
  .mini-player {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    background: rgba(14, 12, 16, 0.97);
  }
}
</style>