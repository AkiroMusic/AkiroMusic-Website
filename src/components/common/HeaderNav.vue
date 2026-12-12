<template>
  <header ref="headerElement" class="header-nav" @keydown="handleMenuKeydown">
    <div class="header-content section-shell">
      <a class="logo" href="#home" @click="handleSectionLink($event, 0, navigate)">
        <img
          src="/img/optimized/akiro-160.webp"
          alt=""
          width="36"
          height="36"
          class="logo-img"
          decoding="async"
        />
        <span class="logo-text">AkiroMusic</span>
      </a>

      <button
        ref="menuTrigger"
        type="button"
        class="menu-toggle icon-button"
        :aria-expanded="menuOpen"
        aria-controls="header-navigation"
        :aria-label="menuOpen ? 'Close navigation menu' : 'Open navigation menu'"
        @click="menuOpen = !menuOpen"
      >
        <span>{{ menuOpen ? 'Close' : 'Menu' }}</span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          aria-hidden="true"
          focusable="false"
        >
          <path :d="menuOpen ? 'M5 5l10 10M15 5L5 15' : 'M3 6h14M3 14h14'" />
        </svg>
      </button>

      <nav
        id="header-navigation"
        ref="navElement"
        class="nav-links"
        :class="{ 'is-open': menuOpen }"
        aria-label="Main navigation"
      >
        <a
          v-for="(section, index) in sections"
          :key="section.id"
          :href="`#${section.id}`"
          class="nav-link"
          :class="{ 'is-active': activeSection === index }"
          :aria-current="activeSection === index ? 'location' : undefined"
          @click="handleSectionLink($event, index, navigate)"
        >
          {{ section.label }}
        </a>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { sections } from '../../data/site.js'
import { handleSectionLink } from '../../utils/navigation.js'

const props = defineProps({
  activeSection: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['navigate'])
const menuOpen = ref(false)
const menuTrigger = ref(null)
const headerElement = ref(null)
const navElement = ref(null)
let desktopMedia = null

function closeMenu() {
  menuOpen.value = false
}

function navigate(index) {
  closeMenu()
  emit('navigate', index)
}

// The open menu covers the page, so keyboard focus starts inside it and stays within
// the header until the menu is closed.
watch(menuOpen, async open => {
  if (!open) return
  await nextTick()
  navElement.value?.querySelector('a')?.focus()
})

function handleMenuKeydown(event) {
  if (event.key !== 'Tab' || !menuOpen.value) return
  const links = navElement.value?.querySelectorAll('a')
  if (!links?.length) return
  const first = headerElement.value?.querySelector('.logo')
  const last = links[links.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
}

function handleEscape(event) {
  if (event.key !== 'Escape' || !menuOpen.value) return

  event.preventDefault()
  closeMenu()
  menuTrigger.value?.focus()
}

function handleOutsidePointer(event) {
  if (menuOpen.value && !headerElement.value?.contains(event.target)) {
    const hadMenuFocus = navElement.value?.contains(document.activeElement)
    closeMenu()
    if (hadMenuFocus && !event.target.closest?.('a, button, input, textarea, select, [tabindex], [contenteditable]')) {
      event.preventDefault()
      menuTrigger.value?.focus({ preventScroll: true })
    }
  }
}

watch(() => props.activeSection, closeMenu)

onMounted(() => {
  desktopMedia = window.matchMedia('(min-width: 769px)')
  desktopMedia.addEventListener('change', closeMenu)
  document.addEventListener('keydown', handleEscape)
  document.addEventListener('pointerdown', handleOutsidePointer)
})

onBeforeUnmount(() => {
  desktopMedia?.removeEventListener('change', closeMenu)
  document.removeEventListener('keydown', handleEscape)
  document.removeEventListener('pointerdown', handleOutsidePointer)
})
</script>

<style scoped>
.header-nav {
  position: fixed;
  inset-block-start: 0;
  inset-inline: 0;
  z-index: var(--z-header, 200);
  background: rgba(12, 12, 16, 0.8);
  -webkit-backdrop-filter: blur(var(--glass-blur));
  backdrop-filter: blur(var(--glass-blur));
  border-block-end: 1px solid var(--glass-border);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  min-block-size: var(--header-height, 72px);
}

.logo {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 10px;
  min-block-size: 44px;
  color: var(--color-text);
  text-decoration: none;
}

.logo-img {
  inline-size: 36px;
  block-size: 36px;
  object-fit: cover;
  border: 1px solid var(--color-border, #ffffff1a);
  border-radius: 50%;
}

.logo-text {
  font-family: var(--font-display);
  font-size: 1.375rem;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.025em;
  white-space: nowrap;
}

.menu-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  gap: 8px;
  inline-size: auto;
  min-inline-size: 84px;
  min-block-size: 44px;
  padding: 10px 12px;
  border: 1px solid var(--color-border, #ffffff1a);
  border-radius: 4px;
  background: transparent;
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: 0.8125rem;
  line-height: 1.4;
  cursor: pointer;
}

.nav-links {
  position: absolute;
  inset-block-start: 100%;
  inset-inline: 0;
  display: none;
  gap: 4px;
  max-block-size: calc(100vh - var(--header-height, 72px) - var(--player-height, 0px) - env(safe-area-inset-bottom, 0px));
  max-block-size: calc(100dvh - var(--header-height, 72px) - var(--player-height, 0px) - env(safe-area-inset-bottom, 0px));
  padding: 12px clamp(20px, 5vw, 80px) 20px;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  background: var(--color-surface, #141416);
  border-block-end: 1px solid var(--color-border, #ffffff1a);
  box-shadow: 0 16px 32px #00000026;
}

.nav-links.is-open {
  display: grid;
}

.nav-link {
  position: relative;
  display: flex;
  align-items: center;
  min-inline-size: 44px;
  min-block-size: 44px;
  padding: 10px 12px;
  border-radius: 4px;
  color: var(--color-text-secondary);
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.5;
  text-decoration: none;
  transition: color 160ms ease, background-color 160ms ease;
}

.nav-link::after {
  content: '';
  position: absolute;
  inset-inline: 8px;
  inset-block-end: 3px;
  block-size: 1px;
  background: var(--color-accent);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 200ms var(--transition-ease-out);
}

.nav-link:hover::after,
.nav-link.is-active::after {
  transform: scaleX(1);
}

.nav-link.is-active {
  background: var(--color-bg);
  color: var(--color-accent);
}

.logo:hover,
.menu-toggle:hover,
.nav-link:hover {
  color: var(--color-accent);
}

.header-nav :is(a, button):focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 4px;
}

@media (min-width: 769px) {
  .header-content {
    gap: 24px;
    min-block-size: var(--header-height, 80px);
  }

  .menu-toggle {
    display: none;
  }

  .nav-links,
  .nav-links.is-open {
    position: static;
    display: flex;
    align-items: center;
    gap: clamp(4px, 1vw, 16px);
    max-block-size: none;
    padding: 0;
    overflow: visible;
    background: transparent;
    border: 0;
    box-shadow: none;
  }

  .nav-link {
    justify-content: center;
    padding-inline: 8px;
  }

  .nav-link.is-active {
    background: transparent;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nav-link {
    transition: none;
  }
}

/* Visitors who ask for less transparency get a solid bar instead of a blurred one. */
@media (prefers-reduced-transparency: reduce) {
  .header-nav {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    background: rgba(12, 12, 16, 0.97);
  }
}
</style>
