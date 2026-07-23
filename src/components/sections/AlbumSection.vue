<template>
  <section id="album" class="album-section" ref="elementRef">
    <div class="album-bg">
      <img src="/img/background/album.webp" alt="" class="bg-image" loading="lazy" decoding="async" />
    </div>
    <div class="album-content" :class="{ visible: isInView }">
      <h2 class="section-title reveal reveal-up">My Albums</h2>
      <p class="album-hint reveal reveal-fade reveal-delay-1">Click ▶ to preview · Click album to stream on platforms</p>
      <div class="albums-grid">
        <div
          v-for="(album, index) in albums"
          :key="album.title"
          class="album-item reveal reveal-up"
          :class="{ 'album-item--centered': index === 2, ['reveal-delay-' + (index + 2)]: true }"
        >
          <a
            :href="album.url"
            target="_blank"
            rel="noopener noreferrer"
            class="album-card glass-card"
          >
            <div class="album-header">
              <div class="album-cover">
                <img :src="album.cover" :alt="album.title + ' cover'" />
                <div v-if="isTrackPlaying(album.audioFile)" class="album-playing-indicator">
                  <span class="bar"></span>
                  <span class="bar"></span>
                  <span class="bar"></span>
                </div>
              </div>
              <div class="album-title-group" :class="'album-title-group--' + index">
                <h3 class="album-title">{{ album.title }}</h3>
                <p class="album-label" :class="{ 'album-label--offset': index === 2 }">
                  <AppIcon name="disc" :size="14" color="var(--color-text-muted)" />
                  {{ album.label }}
                </p>
              </div>
            </div>
            <p
              class="album-description"
              :class="{ expanded: expandedAlbum === index }"
              @wheel.stop
            >{{ album.description }}</p>
            <button
              class="album-expand-btn"
              @click.prevent="toggleExpand(index)"
            >
              {{ expandedAlbum === index ? 'Show less' : 'Read more' }}
            </button>
          </a>
          <button
            class="album-play-btn"
            :class="{ active: isTrackPlaying(album.audioFile) }"
            @click="playAlbum(album)"
            :aria-label="'Play ' + album.title"
          >
            <svg v-if="isTrackPlaying(album.audioFile)" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
            </svg>
            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7L8 5z"/>
            </svg>
            <span class="play-label">Preview</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, inject, onMounted, onUnmounted } from 'vue'
import { useInView } from '../../composables/useInView'
import AppIcon from '../common/AppIcon.vue'

const { elementRef, isInView } = useInView({ threshold: 0.2 })
const audio = inject('audio')
const currentTrackFile = ref('')
const expandedAlbum = ref(-1)

function toggleExpand(index) {
  expandedAlbum.value = expandedAlbum.value === index ? -1 : index
}

const albums = [
  {
    title: 'Memories in Motion',
    label: 'Soul Notes Records',
    cover: '/img/My Music/Memories in Motion.webp',
    url: 'https://music.163.com/album?id=355750612&uct2=U2FsdGVkX1879tMWiAiQm9k1+BS1vziqRul/anrulfc=',
    description: 'To hold your letter is to hold you near — how fares your days in that distant land? Tonight, I lie awake tossing and turning, my thoughts drifting unbidden back to that embrace we shared beneath the Ferris wheel all those days ago. A melodic house journey through nostalgia and longing, weaving warm pads and gentle rhythms into the feeling of holding onto a memory that refuses to fade.',
    audioFile: 'memories-in-motion.mp3'
  },
  {
    title: 'Nothing but You and Me',
    label: 'Hilarity Leap Records',
    cover: '/img/My Music/Nothing but You and Me.webp',
    url: 'https://music.163.com/album?id=354565990&uct2=U2FsdGVkX182+/JJKSp0TiwZqaShRK1oJCFsu5yTiGg=',
    description: 'The scarlet wilderness stretches to the horizon; wheel tracks carve winding trails through the crimson ears of grain, like threads weaving hearts together. Beneath the ashen sky, a neon-shattered beam of light pierces the silence. All the world\'s clamor is swallowed by the open field, leaving only the soft rustle of wind brushing grass tips — and you, by my side. The universe is vast beyond measure, yet it holds nothing but you and me.',
    audioFile: 'nothing-but-you-and-me.mp3'
  },
  {
    title: 'Progressive Therapy',
    label: 'Neongazer',
    cover: '/img/My Music/Progressive Therapy.webp',
    url: 'https://music.163.com/#/album?id=380727044',
    description: 'Dewdrops fall gently onto the lake, ripples spread like the water\'s annual rings. A pale blue glazed sea floats in the eyes, the wind brings the trailing tails of clouds. Light leaks through the gaps of afternoon leaves, tiny grains of golden sand, quietly wandering through the time of memory. Deep progressive layers unfold slowly, each passage a step deeper into sound and stillness.',
    audioFile: 'progressive-therapy.mp3'
  }
]

function isTrackPlaying(audioFile) {
  return currentTrackFile.value === audioFile && audio.isPlaying.value
}

async function playAlbum(album) {
  if (!audio) return

  const trackUrl = `/music/${album.audioFile}`
  const isCurrentTrack = currentTrackFile.value === album.audioFile

  if (isCurrentTrack) {
    audio.initAudio()
    await audio.toggle()
  } else {
    audio.initAudio()
    await audio.loadTrack(trackUrl)
    currentTrackFile.value = album.audioFile
    await audio.play()
  }

  if (audio._setTrackInfo) {
    audio._setTrackInfo({
      title: album.title,
      artist: album.label,
      cover: album.cover
    })
  }
}

function handlePrev() {
  const idx = albums.findIndex(a => a.audioFile === currentTrackFile.value)
  const prevIdx = idx > 0 ? idx - 1 : albums.length - 1
  playAlbum(albums[prevIdx])
}

function handleNext() {
  const idx = albums.findIndex(a => a.audioFile === currentTrackFile.value)
  const nextIdx = idx < albums.length - 1 ? idx + 1 : 0
  playAlbum(albums[nextIdx])
}

onMounted(() => {
  window.addEventListener('audio-prev', handlePrev)
  window.addEventListener('audio-next', handleNext)
})

onUnmounted(() => {
  window.removeEventListener('audio-prev', handlePrev)
  window.removeEventListener('audio-next', handleNext)
})
</script>

<style scoped>
.album-section {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.album-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  background: #0a0a0a;
}

.bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.2;
}

.album-content {
  position: relative;
  z-index: 2;
  max-width: 1200px;
  width: 100%;
  padding: var(--spacing-xl);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.album-content.visible {
  opacity: 1;
  transform: translateY(0);
}

.section-title {
  text-align: center;
  color: var(--color-accent);
  margin-bottom: var(--spacing-sm);
}

.album-hint {
  text-align: center;
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  margin-bottom: var(--spacing-2xl);
  letter-spacing: 0.05em;
}

/* ── Grid: 2 columns top, 1 centered bottom ── */
.albums-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-xl);
}

/* Album item = card + play button */
.album-item {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

/* Animations now handled by .reveal system in animations.css */

.album-item--centered {
  grid-column: 1 / -1;
  justify-self: center;
  max-width: 580px;
  width: 100%;
}

.album-card {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  padding: var(--spacing-lg);
  transition: transform var(--transition-slow), box-shadow var(--transition-slow);
  color: inherit;
  text-decoration: none;
}

/* Album header: cover + title side by side */
.album-header {
  display: flex;
  gap: var(--spacing-md);
  align-items: center;
}

/* Album cover */
.album-cover {
  position: relative;
  border-radius: var(--radius-md);
  flex-shrink: 0;
  width: 100px;
  height: 100px;
  overflow: hidden;
}

.album-cover img {
  object-fit: cover;
  width: 100%;
  height: 100%;
  transition: transform var(--transition-slow);
}

.album-card:hover .album-cover img {
  transform: scale(1.05);
}

/* Play button — below the card */
.album-play-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: center;
  padding: 6px 16px;
  border-radius: 20px;
  border: 1px solid rgba(6, 182, 212, 0.3);
  background: rgba(6, 182, 212, 0.08);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #06b6d4;
  font-family: var(--font-body);
  font-size: var(--font-size-xs);
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, box-shadow 0.2s;
}

.album-play-btn:hover {
  background: rgba(6, 182, 212, 0.2);
  border-color: rgba(6, 182, 212, 0.6);
  box-shadow: 0 0 12px rgba(6, 182, 212, 0.25);
}

.album-play-btn.active {
  background: #06b6d4;
  color: #000;
  border-color: #06b6d4;
  box-shadow: 0 0 14px rgba(6, 182, 212, 0.4);
}

.play-label {
  font-size: var(--font-size-xs);
}

/* Playing indicator */
.album-playing-indicator {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 16px;
  z-index: 5;
}

.album-playing-indicator .bar {
  width: 3px;
  background: var(--color-accent);
  border-radius: 1px;
  animation: eqBar 0.6s ease-in-out infinite alternate;
}

.album-playing-indicator .bar:nth-child(1) { animation-delay: 0s; height: 60%; }
.album-playing-indicator .bar:nth-child(2) { animation-delay: 0.15s; height: 100%; }
.album-playing-indicator .bar:nth-child(3) { animation-delay: 0.3s; height: 40%; }

@keyframes eqBar {
  0% { transform: scaleY(0.3); }
  100% { transform: scaleY(1); }
}

/* Album info */
.album-title-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  justify-content: center;
  margin-left: 15%;
  text-align: center;
}

.album-title-group--0 {
  margin-left: calc(15% + 0.6em);
}

.album-title-group--2 {
  margin-left: calc(15% - 1.2em);
}

.album-title {
  color: var(--color-accent);
  font-size: var(--font-size-h4);
  line-height: 1.3;
}

.album-label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-muted);
  font-size: var(--font-size-body);
}

.album-label--offset {
  margin-left: 0.9em;
}

.album-description {
  color: var(--color-text-secondary);
  font-size: var(--font-size-small);
  line-height: 1.7;
  max-height: 4.5em;
  overflow: hidden;
  overscroll-behavior: contain;
  transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.album-description.expanded {
  max-height: 600px;
}

.album-expand-btn {
  background: none;
  border: none;
  color: var(--color-text-muted);
  font-family: var(--font-body);
  font-size: var(--font-size-xs);
  cursor: pointer;
  padding: 4px 0;
  transition: color 0.2s;
  letter-spacing: 0.03em;
}

.album-expand-btn:hover {
  color: var(--color-accent);
}

/* Mobile */
@media (max-width: 768px) {
  .albums-grid {
    grid-template-columns: 1fr;
    gap: var(--spacing-lg);
  }

  .album-item--centered {
    max-width: 100%;
  }

  .album-header {
    gap: var(--spacing-md);
  }

  .album-cover {
    width: 80px;
    height: 80px;
  }

  /* Touch optimization */
  .album-card {
    -webkit-user-select: none;
    user-select: none;
    touch-action: manipulation;
  }

  .album-play-btn {
    min-height: 44px;
    min-width: 44px;
  }
}
</style>
