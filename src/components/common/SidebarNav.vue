<template>
  <nav class="sidebar-nav" aria-label="Section progress">
    <a
      v-for="(section, index) in sections"
      :key="section.id"
      :href="`#${section.id}`"
      class="sidebar-link"
      :aria-current="activeSection === index ? 'location' : undefined"
      :title="section.label"
      @click="handleSectionLink($event, index, navigate)"
    >
      <span class="sidebar-dot" aria-hidden="true"></span>
      <span class="sr-only">{{ section.label }}</span>
    </a>
  </nav>
</template>

<script setup>
import { sections } from '../../data/site.js'
import { handleSectionLink } from '../../utils/navigation.js'

defineProps({
  activeSection: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['navigate'])
const navigate = index => emit('navigate', index)
</script>

<style scoped>
.sidebar-nav {
  display: none;
}

.sidebar-link {
  display: grid;
  place-items: center;
  min-inline-size: 44px;
  min-block-size: 44px;
  padding: 0;
  border-radius: 50%;
  text-decoration: none;
}

.sidebar-dot {
  inline-size: 6px;
  block-size: 6px;
  border-radius: 50%;
  background: var(--color-text-muted);
  transition: background-color 160ms ease;
}

.sidebar-link[aria-current] .sidebar-dot {
  background: var(--color-accent);
  outline: 1px solid var(--color-accent);
  outline-offset: 4px;
}

.sidebar-link:hover .sidebar-dot {
  background: var(--color-accent);
}

.sidebar-link:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

@media (min-width: 1280px) and (min-height: 560px) {
  .sidebar-nav {
    position: fixed;
    inset-inline-end: clamp(12px, 1.25vw, 24px);
    inset-block-start: 50%;
    z-index: var(--z-sidebar, 100);
    display: flex;
    flex-direction: column;
    gap: 2px;
    transform: translateY(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-dot {
    transition: none;
  }
}
</style>
