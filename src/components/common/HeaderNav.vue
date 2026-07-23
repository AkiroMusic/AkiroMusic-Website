<template>
  <header class="header-nav" role="navigation" aria-label="Site header">
    <div class="header-content">
      <div class="logo" @click="scrollToHome" role="button" tabindex="0" @keydown.enter="scrollToHome" aria-label="Go to home">
        <img src="/img/icon/Akiro.jpg" alt="AkiroMusic" class="logo-img" />
        <span class="logo-text">AkiroMusic</span>
      </div>
      <nav class="nav-links" aria-label="Main navigation">
        <button
          v-for="(item, index) in navItems"
          :key="item.label"
          class="nav-link"
          :class="{ active: activeSection === index }"
          @click="emit('navigate', index)"
          :aria-current="activeSection === index ? 'page' : undefined"
        >
          {{ item.label }}
        </button>
      </nav>

      <!-- Mobile hamburger -->
      <button
        class="hamburger"
        :class="{ open: menuOpen }"
        @click="menuOpen = !menuOpen"
        aria-label="Toggle menu"
        aria-expanded="menuOpen"
      >
        <span class="hamburger__line"></span>
        <span class="hamburger__line"></span>
        <span class="hamburger__line"></span>
      </button>
    </div>

    <!-- Mobile overlay menu -->
    <Transition name="menu-fade">
      <div v-if="menuOpen" class="mobile-menu" @click.self="menuOpen = false">
        <nav class="mobile-menu__nav">
          <button
            v-for="(item, index) in navItems"
            :key="item.label"
            class="mobile-menu__link"
            :class="{ active: activeSection === index }"
            @click="handleMobileNav(index)"
          >
            {{ item.label }}
          </button>
        </nav>
      </div>
    </Transition>
  </header>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  activeSection: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['navigate'])
const menuOpen = ref(false)

const navItems = [
  { label: 'Home', index: 0 },
  { label: 'About', index: 1 },
  { label: 'Albums', index: 2 },
  { label: 'Links', index: 3 },
  { label: 'Contact', index: 4 }
]

const scrollToHome = () => {
  emit('navigate', 0)
}

function handleMobileNav(index) {
  menuOpen.value = false
  emit('navigate', index)
}
</script>

<style scoped>
.header-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  z-index: var(--z-header);
  background: rgba(10, 10, 10, 0.8);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--glass-border);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  height: 100%;
  padding: 0 var(--spacing-xl);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: url('/fonts/cursors/pointer.cur'), pointer;
  transition: transform var(--transition-fast);
}

.logo:hover {
  transform: scale(1.05);
}

.logo-img {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-full);
  object-fit: cover;
}

.logo-text {
  font-family: var(--font-display);
  font-size: var(--font-size-h3);
  font-weight: var(--font-weight-h3);
  color: var(--color-accent);
  letter-spacing: 1px;
}

/* ── Desktop nav links ── */
.nav-links {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.nav-link {
  position: relative;
  background: none;
  border: none;
  padding: 0;
  font-family: var(--font-body);
  font-size: var(--font-size-small);
  color: var(--color-text-secondary);
  letter-spacing: var(--letter-spacing-wider);
  text-transform: uppercase;
  transition: color var(--transition-normal);
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--color-accent);
  border-radius: 1px;
  transition: width 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-link:hover {
  color: var(--color-text);
}

.nav-link.active {
  color: var(--color-accent);
}

.nav-link.active::after {
  width: 100%;
}

/* ── Hamburger (mobile only) ── */
.hamburger {
  display: none;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 5px;
  width: 44px;
  height: 44px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

.hamburger__line {
  display: block;
  width: 22px;
  height: 2px;
  background: var(--color-text);
  border-radius: 1px;
  transition: transform 0.3s ease, opacity 0.3s ease;
  transform-origin: center;
}

.hamburger.open .hamburger__line:nth-child(1) {
  transform: translateY(7px) rotate(45deg);
}

.hamburger.open .hamburger__line:nth-child(2) {
  opacity: 0;
}

.hamburger.open .hamburger__line:nth-child(3) {
  transform: translateY(-7px) rotate(-45deg);
}

/* ── Mobile overlay menu ── */
.mobile-menu {
  position: fixed;
  inset: 0;
  top: 60px;
  z-index: var(--z-header);
  background: rgba(10, 10, 10, 0.92);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.mobile-menu__nav {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xl);
}

.mobile-menu__link {
  background: none;
  border: none;
  font-family: var(--font-display);
  font-size: var(--font-size-h2);
  font-weight: var(--font-weight-display);
  color: var(--color-text-secondary);
  letter-spacing: var(--letter-spacing-wider);
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.3s, transform 0.2s;
  padding: var(--spacing-sm) var(--spacing-lg);
}

.mobile-menu__link:hover {
  color: var(--color-accent);
  transform: scale(1.05);
}

.mobile-menu__link.active {
  color: var(--color-accent);
}

/* ── Menu transition ── */
.menu-fade-enter-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.menu-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.menu-fade-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.menu-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* ── Mobile ── */
@media (max-width: 768px) {
  .logo-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100px;
  }

  .nav-links {
    display: none;
  }

  .hamburger {
    display: flex;
  }
}
</style>
