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

// Minimal cursor glow — just updates CSS variables, no animation loop
const onPointerMove = (e) => {
  document.body.style.setProperty('--cursor-x', e.clientX + 'px')
  document.body.style.setProperty('--cursor-y', e.clientY + 'px')
}

onMounted(() => {
  document.addEventListener('pointermove', onPointerMove, { passive: true })
})

onUnmounted(() => {
  document.removeEventListener('pointermove', onPointerMove)
})

const onLoaded = () => {
  isLoaded.value = true
}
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
  will-change: transform, opacity;
  transition: transform 1.0s cubic-bezier(0.22, 1, 0.36, 1),
              opacity 1.2s cubic-bezier(0.4, 0, 0.2, 1);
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
