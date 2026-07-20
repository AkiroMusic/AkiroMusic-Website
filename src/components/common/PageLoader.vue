<template>
  <Transition name="loader-fade">
    <div v-if="visible" class="page-loader">
      <div class="loader-content">
        <div class="loader-logo">
          <img src="/img/icon/Akiro.jpg" alt="AkiroMusic" />
        </div>
        <div class="loader-eq" aria-hidden="true">
          <span class="eq-bar" v-for="n in 5" :key="n"></span>
        </div>
        <p class="loader-text">AkiroMusic</p>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const emit = defineEmits(['loaded'])
const visible = ref(true)

onMounted(() => {
  setTimeout(() => {
    visible.value = false
    setTimeout(() => {
      emit('loaded')
    }, 500)
  }, 1500)
})
</script>

<style scoped>
.page-loader {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: var(--color-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: var(--z-loader);
}

.loader-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-xl);
}

.loader-logo {
  width: 100px;
  height: 100px;
  border-radius: var(--radius-full);
  overflow: hidden;
  opacity: 0;
  animation: loaderLogoIn 1s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.loader-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@keyframes loaderLogoIn {
  0% { opacity: 0; transform: scale(0.3); }
  100% { opacity: 1; transform: scale(1); }
}

/* ── EQ 均衡器条 ── */
.loader-eq {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  opacity: 0;
  animation: fadeIn 0.6s ease 0.4s forwards;
}

.eq-bar {
  display: block;
  width: 3px;
  background: var(--color-accent);
  border-radius: 2px;
  animation: eqBar 0.8s ease-in-out infinite alternate;
}

.eq-bar:nth-child(1) { height: 30%; animation-delay: 0s; }
.eq-bar:nth-child(2) { height: 60%; animation-delay: 0.15s; }
.eq-bar:nth-child(3) { height: 85%; animation-delay: 0.3s; background: var(--color-accent-2); }
.eq-bar:nth-child(4) { height: 50%; animation-delay: 0.45s; }
.eq-bar:nth-child(5) { height: 40%; animation-delay: 0.6s; }

@keyframes eqBar {
  0% { transform: scaleY(0.4); opacity: 0.4; }
  100% { transform: scaleY(1); opacity: 1; }
}

.loader-text {
  color: var(--color-text-secondary);
  font-family: var(--font-display);
  font-size: var(--font-size-h3);
  font-weight: var(--font-weight-medium);
  letter-spacing: var(--letter-spacing-wider);
  text-transform: uppercase;
  opacity: 0;
  animation: fadeIn 0.5s ease 0.6s forwards;
}

.loader-fade-leave-active {
  transition: opacity 0.6s ease;
}

.loader-fade-leave-to {
  opacity: 0;
}
</style>
