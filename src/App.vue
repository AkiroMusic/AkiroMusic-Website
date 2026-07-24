<template>
  <div id="app" class="app" :class="{ scrolling: isScrolling }">
    <PageLoader @loaded="onLoaded" />
    <HeaderNav :activeSection="currentSection" @navigate="scrollToSection" />
    <SidebarNav :activeSection="currentSection" @navigate="scrollToSection" />

    <main class="sections-container" :class="{ loaded: isLoaded }">
      <HomeSection @navigate="scrollToSection" />
      <AboutSection />
      <AlbumSection />
      <PlatformSection />
      <ContactSection />
    </main>

    <MiniPlayer />
  </div>
</template>

<script setup>
import { ref, provide, onMounted, onUnmounted } from 'vue'
import { useScroll } from './composables/useScroll'
import { useAudioEngine } from './composables/useAudioEngine'
import PageLoader from './components/common/PageLoader.vue'
import HeaderNav from './components/common/HeaderNav.vue'
import SidebarNav from './components/common/SidebarNav.vue'
import MiniPlayer from './components/common/MiniPlayer.vue'
import HomeSection from './components/sections/HomeSection.vue'
import AboutSection from './components/sections/AboutSection.vue'
import AlbumSection from './components/sections/AlbumSection.vue'
import PlatformSection from './components/sections/PlatformSection.vue'
import ContactSection from './components/sections/ContactSection.vue'

const isLoaded = ref(false)
const { currentSection, isScrolling, scrollToSection } = useScroll(5)

const audio = useAudioEngine()
provide('audio', audio)

const onLoaded = () => {
  isLoaded.value = true
}

// ── Keyboard shortcuts for audio ──

const onKeydown = (e) => {
  // Skip if user is typing in an input/textarea
  const tag = e.target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable) return

  switch (e.code) {
    case 'Space':
      e.preventDefault()
      audio.initAudio()
      audio.toggle()
      break
    case 'KeyM':
      e.preventDefault()
      if (audio.volume.value > 0) {
        audio._prevVolume = audio.volume.value
        audio.volume.value = 0
      } else {
        audio.volume.value = audio._prevVolume ?? 0.8
      }
      break
    case 'ArrowLeft':
      e.preventDefault()
      window.dispatchEvent(new CustomEvent('audio-prev'))
      break
    case 'ArrowRight':
      e.preventDefault()
      window.dispatchEvent(new CustomEvent('audio-next'))
      break
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<style>
@import './styles/global.css';
@import './styles/animations.css';
</style>

<style scoped>
.app {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

.sections-container {
  width: 100%;
  opacity: 0;
  will-change: transform;
  transition: transform 0.65s cubic-bezier(0.25, 1, 0.5, 1),
              opacity 0.6s ease;
}

.sections-container.loaded {
  opacity: 1;
}

/* 滚动过渡暗化遮罩 */
.app::after {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 50;
  background: black;
  opacity: 0;
  will-change: opacity;
}

.app.scrolling::after {
  animation: scrollDimPulse 1.0s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes scrollDimPulse {
  0% { opacity: 0; }
  20% { opacity: 0.06; }
  100% { opacity: 0; }
}
</style>
