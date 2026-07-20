<template>
  <aside class="sidebar-nav">
    <nav class="sidebar-links" aria-label="Section navigation">
      <button
        v-for="(section, index) in sections"
        :key="section.id"
        :class="['sidebar-dot', { active: activeSection === index }]"
        :title="section.label"
        @click="$emit('navigate', index)"
        :aria-label="`Navigate to ${section.label}`"
        :aria-current="activeSection === index ? 'step' : undefined"
      >
        <span class="dot"></span>
        <span class="dot-label">{{ section.label }}</span>
      </button>
    </nav>
  </aside>
</template>

<script setup>
defineProps({
  activeSection: {
    type: Number,
    default: 0
  }
})

defineEmits(['navigate'])

const sections = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'album', label: 'Album' },
  { id: 'platforms', label: 'Links' },
  { id: 'contact', label: 'Contact' }
]
</script>

<style scoped>
.sidebar-nav {
  position: fixed;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  z-index: var(--z-sidebar);
}

.sidebar-links {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sidebar-dot {
  display: flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  padding: 2px;
  flex-direction: row-reverse;
  cursor: url('/fonts/cursors/pointer.cur'), pointer;
  font-family: var(--font-body);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.25);
  transition: all var(--transition-normal);
}

.sidebar-dot.active .dot {
  background: var(--color-accent);
  box-shadow: 0 0 8px rgba(255, 184, 0, 0.4);
  transform: scale(1.2);
}

.sidebar-dot:hover .dot {
  background: var(--color-accent);
  transform: scale(1.3);
  box-shadow: 0 0 10px rgba(255, 184, 0, 0.4);
}

.dot-label {
  font-size: 0.65rem;
  color: var(--color-text-secondary);
  opacity: 0;
  transform: translateX(10px);
  transition: all var(--transition-normal);
  white-space: nowrap;
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-wider);
  font-weight: var(--font-weight-medium);
}

.sidebar-dot:hover .dot-label,
.sidebar-dot.active .dot-label {
  opacity: 1;
  transform: translateX(0);
}

.sidebar-dot.active .dot-label {
  color: var(--color-accent);
}

@media (max-width: 768px) {
  .sidebar-nav {
    display: none;
  }
}
</style>
