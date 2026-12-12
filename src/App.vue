<template>
  <div class="app">
    <a class="skip-link" href="#main-content">Skip to content</a>
    <HeaderNav :active-section="currentSection" @navigate="scrollToSection" />
    <SidebarNav :active-section="currentSection" @navigate="scrollToSection" />

    <main id="main-content" class="sections-container" tabindex="-1">
      <HomeSection @navigate="scrollToSection" />
      <AboutSection @navigate="scrollToSection" />
      <AlbumSection />
      <PlatformSection />
      <ContactSection />
    </main>

    <MiniPlayer />
  </div>
</template>

<script setup>
import { provide, onMounted, onUnmounted } from 'vue'
import { useScroll } from './composables/useScroll'
import { useAudioEngine } from './composables/useAudioEngine'
import HeaderNav from './components/common/HeaderNav.vue'
import SidebarNav from './components/common/SidebarNav.vue'
import MiniPlayer from './components/common/MiniPlayer.vue'
import HomeSection from './components/sections/HomeSection.vue'
import AboutSection from './components/sections/AboutSection.vue'
import AlbumSection from './components/sections/AlbumSection.vue'
import PlatformSection from './components/sections/PlatformSection.vue'
import ContactSection from './components/sections/ContactSection.vue'

const { currentSection, scrollToSection, turnPage } = useScroll()
const audio = useAudioEngine()
provide('audio', audio)

const onKeydown = event => {
  if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
  if (event.target.closest?.('a, button, input, textarea, select, summary, [contenteditable], [role="slider"]')) return
  if (!audio.currentTrackUrl?.value) {
    // With nothing to play yet, Space pages down like the other page keys instead of
    // letting the browser jump to a spot between two sections.
    if (event.code === 'Space' && turnPage('down')) event.preventDefault()
    return
  }

  switch (event.code) {
    case 'Space':
      event.preventDefault()
      audio.initAudio()
      void audio.toggle()
      break
    case 'KeyM':
      event.preventDefault()
      audio.toggleMute()
      break
    case 'ArrowLeft':
    case 'ArrowRight':
      event.preventDefault()
      window.dispatchEvent(new CustomEvent(event.code === 'ArrowLeft' ? 'audio-prev' : 'audio-next'))
      break
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<style>
@import './styles/global.css';
@import './styles/animations.css';
</style>
