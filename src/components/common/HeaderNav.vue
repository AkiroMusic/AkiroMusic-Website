<template>
  <header class="header-nav" role="navigation" aria-label="Site header">
    <div class="header-content">
      <div class="logo" @click="scrollToHome" role="button" tabindex="0" @keydown.enter="scrollToHome" aria-label="Go to home">
        <img src="/img/icon/Akiro.jpg" alt="AkiroMusic" class="logo-img" />
        <span class="logo-text">AkiroMusic</span>
      </div>
    </div>
  </header>
</template>

<script setup>
const emit = defineEmits(['navigate'])

const scrollToHome = () => {
  emit('navigate', 0)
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

@media (max-width: 768px) {
  .logo-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100px;
  }
}
</style>
