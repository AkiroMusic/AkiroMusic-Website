<template>
  <section id="album" ref="elementRef" class="album-section" tabindex="-1" aria-labelledby="album-title">
    <SectionBackdrop name="album" />
    <div class="section-shell" :class="{ 'is-revealed': isActive }">
      <div class="music-heading reveal">
        <div>
          <p class="section-kicker">02 / The music</p>
          <h2 id="album-title" class="section-heading">Selected releases.</h2>
        </div>
        <p class="section-copy">Warm melodies, wide-open atmospheres,<br class="music-heading-break" /> and stories told through sound.</p>
      </div>

      <div class="releases-grid">
        <article v-for="(release, index) in releases" :key="release.slug" class="release-card glass-panel glass-record reveal" :class="{ ['reveal-delay-' + (index + 1)]: true, 'is-playing': isTrackPlaying(release) }" :aria-labelledby="'release-' + release.slug">
          <a :href="release.url" class="release-artwork" target="_blank" rel="noopener noreferrer" :aria-label="'Listen to ' + release.title + ' on NetEase Cloud Music'">
            <img :src="release.cover" :srcset="release.coverSrcset" sizes="(max-width: 600px) calc(100vw - 40px), (max-width: 1024px) 42vw, 340px" :alt="release.title + ' cover artwork'" width="640" height="640" loading="lazy" decoding="async" />
            <span v-if="isTrackPlaying(release)" class="playing-badge">Now playing</span>
            <span class="artwork-open" data-motion-item aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7 17L17 7M7 7h10v10" /></svg></span>
          </a>
          <div class="release-info">
            <p class="release-label">{{ release.label }}</p>
            <h3 :id="'release-' + release.slug" class="release-title">{{ release.title }}</h3>
            <p class="release-excerpt">{{ release.excerpt }}</p>
            <div class="release-actions">
              <button class="button release-play" :class="{ 'is-active': isTrackPlaying(release) }" :disabled="pendingFile === release.audioFile" :aria-label="(pendingFile === release.audioFile ? 'Loading ' : isTrackPlaying(release) ? 'Pause ' : 'Play ') + release.title" :aria-pressed="isTrackPlaying(release)" @click="playAlbum(release)">
                <svg v-if="isTrackPlaying(release)" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zm8 0h4v16h-4z" /></svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                {{ pendingFile === release.audioFile ? 'Loading…' : isTrackPlaying(release) ? 'Pause' : 'Play track' }}
              </button>
              <a class="release-stream" :href="release.url" target="_blank" rel="noopener noreferrer" :aria-label="'Stream ' + release.title + ' on NetEase Cloud Music'">Stream <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10" /></svg></a>
            </div>
            <!-- A failure is reported where the visitor pressed, not at the top of the section. -->
            <p v-if="failedFile === release.audioFile && playbackError" class="release-error" role="alert">{{ playbackError }}</p>
            <details class="release-story">
              <summary>Behind the track</summary>
              <p>{{ release.description }}</p>
            </details>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, inject, onMounted, onUnmounted } from 'vue'
import { useInView } from '../../composables/useInView'
import { useSurfaceMotion } from '../../composables/useSurfaceMotion'
import { releases } from '../../data/site'
import SectionBackdrop from '../common/SectionBackdrop.vue'

const { elementRef, isInView, isActive } = useInView({ triggerOnce: false })
useSurfaceMotion(elementRef, isInView)
const audio = inject('audio')
const pendingFile = ref('')
const localFailedFile = ref('')
const localError = ref('')
const playbackError = computed(() => localError.value || audio.error?.value || '')
const failedFile = computed(() => {
  if (!playbackError.value) return ''
  const url = audio.failedTrack?.value?.url || audio.currentTrackUrl?.value || ''
  return localFailedFile.value || releases.find(release => url.endsWith('/' + release.audioFile))?.audioFile || ''
})
let requestVersion = 0

const isCurrentTrack = release => audio.currentTrackUrl?.value?.endsWith('/' + release.audioFile)
const isTrackPlaying = release => Boolean(isCurrentTrack(release) && audio.isPlaying.value)

async function playAlbum(release) {
  if (pendingFile.value === release.audioFile) return
  const request = ++requestVersion
  localError.value = ''
  localFailedFile.value = ''
  try {
    audio.initAudio()
    if (isCurrentTrack(release) && !audio.error?.value) {
      await audio.toggle()
      return
    }
    pendingFile.value = release.audioFile
    // Name the track before it loads, so a failure can still explain itself in the player.
    const loading = audio.loadTrack('/music/' + release.audioFile)
    audio._setTrackInfo?.({ title: release.title, artist: release.label, cover: release.cover })
    const loaded = await loading
    if (request !== requestVersion) return
    if (!loaded) {
      localFailedFile.value = release.audioFile
      return
    }
    if (!await audio.play()) localFailedFile.value = release.audioFile
  } catch {
    if (request === requestVersion) {
      localFailedFile.value = release.audioFile
      localError.value = 'This track could not be played. Please try again or use the streaming link.'
    }
  } finally {
    if (request === requestVersion) pendingFile.value = ''
  }
}

function changeTrack(direction) {
  const current = releases.findIndex(release => isCurrentTrack(release))
  const index = current < 0 ? 0 : (current + direction + releases.length) % releases.length
  void playAlbum(releases[index])
}
const handlePrev = () => changeTrack(-1)
const handleNext = () => changeTrack(1)
// The mini player offers a retry after a failed load.
const handleRetry = () => {
  const failedUrl = audio.failedTrack?.value?.url || ''
  const release = releases.find(item => failedUrl.endsWith('/' + item.audioFile))
  if (release) void playAlbum(release)
}

onMounted(() => {
  window.addEventListener('audio-prev', handlePrev)
  window.addEventListener('audio-next', handleNext)
  window.addEventListener('audio-retry', handleRetry)
})
onUnmounted(() => {
  requestVersion++
  window.removeEventListener('audio-prev', handlePrev)
  window.removeEventListener('audio-next', handleNext)
  window.removeEventListener('audio-retry', handleRetry)
})
</script>

<style scoped>
.album-section {
  padding-block: var(--section-padding) var(--section-padding-bottom);
  background: transparent;
}

.music-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 48px;
}

/* Section introductions share one voice: Playfair italic, distinct from the panel copy face. */
.music-heading > .section-copy {
  font-family: var(--font-display);
  font-style: italic;
  font-weight: 500;
  font-size: clamp(1.0625rem, 1.6vw, 1.25rem);
  line-height: 1.6;
  padding-bottom: 4px;
}

.releases-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: start;
  gap: clamp(24px, 3vw, 40px);
}

.release-card {
  min-width: 0;
  padding: 18px;
  transition: border-color 220ms ease, box-shadow 220ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .release-card:hover {
    border-color: rgba(232, 187, 100, 0.3);
    box-shadow: var(--shadow-sm), 0 0 22px rgba(232, 187, 100, 0.07);
  }

  .release-card:hover .release-artwork img {
    transform: scale(1.045);
  }

  .release-artwork:hover img {
    transform: scale(1.035);
  }
}

/* On a touch screen the press itself is the feedback; no state is left behind. */
@media (hover: none) {
  .release-card:active {
    border-color: rgba(232, 187, 100, 0.3);
  }

  .release-artwork:active img {
    transform: scale(1.03);
  }
}

.release-artwork {
  position: relative;
  display: block;
  aspect-ratio: 1;
  border-radius: 3px;
  overflow: hidden;
  background: var(--color-surface);
}

.release-artwork img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 450ms var(--transition-ease-out);
}

.artwork-open {
  position: absolute;
  right: 14px;
  bottom: 14px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(244, 240, 232, 0.3);
  border-radius: 50%;
  background: rgba(12, 12, 15, 0.8);
}

.playing-badge {
  position: absolute;
  top: 14px;
  left: 14px;
  padding: 6px 12px;
  border-radius: 999px;
  color: var(--color-bg);
  background: var(--color-accent);
  font-size: 12px;
  font-weight: 600;
}

.release-info {
  padding-top: 24px;
}

.release-label {
  color: var(--color-text-muted);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.release-title {
  margin-top: 8px;
  font-size: clamp(1.25rem, 2vw, 1.5rem);
  line-height: 1.3;
  text-wrap: balance;
}

.release-excerpt {
  margin-top: 14px;
  color: var(--color-text-secondary);
  font-size: var(--font-size-small);
  line-height: 1.7;
}

.release-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px;
  margin-top: 24px;
}

.release-play {
  min-height: 44px;
  padding: 10px 18px;
  color: var(--color-text);
  background: transparent;
  border-color: rgba(244, 240, 232, 0.3);
}

.release-play.is-active {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: #21180b;
}

@media (hover: hover) and (pointer: fine) {
  .release-play:hover {
    background: var(--color-accent);
    border-color: var(--color-accent);
    color: #21180b;
  }
}

.release-play:disabled {
  cursor: progress;
}

.release-stream {
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 6px;
  padding-inline: 6px;
  color: var(--color-text-secondary);
  font-size: var(--font-size-small);
}

.release-stream:hover {
  color: var(--color-accent);
}

.release-story {
  margin-top: 20px;
  padding-top: 8px;
  border-top: 1px solid var(--color-border);
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
}

.release-story summary {
  min-height: 44px;
  padding-block: 10px;
  width: fit-content;
}

.release-story p {
  margin-top: 12px;
  color: var(--color-text-secondary);
  line-height: 1.8;
}

.release-error {
  margin-top: 14px;
  padding: 12px 14px;
  border: 1px solid var(--color-danger);
  border-radius: var(--radius-md);
  color: var(--color-danger);
  font-size: var(--font-size-xs);
  line-height: 1.6;
}

@media (max-width: 1024px) {
  .releases-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 40px 28px;
  }
  .release-card:last-child {
    grid-column: 1 / -1;
    width: calc((100% - 28px) / 2);
    justify-self: center;
  }
}

@media (max-width: 768px) {
  .music-heading {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 32px;
  }
  .music-heading-break {
    display: none;
  }
}

@media (max-width: 600px) {
  .releases-grid {
    grid-template-columns: 1fr;
    gap: 48px;
  }
  .release-card:last-child {
    grid-column: auto;
    width: 100%;
  }
}
</style>
