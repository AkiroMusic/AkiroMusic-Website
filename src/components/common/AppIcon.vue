<template>
  <svg
    class="app-icon"
    :width="size"
    :height="size"
    :viewBox="iconViewBox"
    :fill="iconData.stroke ? 'none' : color"
    :stroke="iconData.stroke ? color : undefined"
    :stroke-width="iconData.stroke ? 1.75 : undefined"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path v-for="(path, i) in iconPaths" :key="i" :d="path" />
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 24 },
  color: { type: String, default: 'currentColor' }
})

const icons = {
  'music-note': {
    viewBox: '0 0 24 24',
    paths: ['M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z']
  },
  'album': {
    viewBox: '0 0 24 24',
    paths: ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zm0-4a6 6 0 1 0 0-12 6 6 0 0 0 0 12zm0-3a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0-2a1 1 0 1 0 0-2 1 1 0 0 0 0 2z']
  },
  'link': {
    stroke: true,
    viewBox: '0 0 24 24',
    paths: ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71']
  },
  'email': {
    stroke: true,
    viewBox: '0 0 24 24',
    paths: ['M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zm16 4l-8 5-8-5']
  },
  'phone': {
    stroke: true,
    viewBox: '0 0 24 24',
    paths: ['M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z']
  },
  'chevron-right': {
    stroke: true,
    viewBox: '0 0 24 24',
    paths: ['M9 18l6-6-6-6']
  },
  'play': {
    viewBox: '0 0 24 24',
    paths: ['M5 3l14 9-14 9V3z']
  },
  'pause': {
    viewBox: '0 0 24 24',
    paths: ['M6 4h4v16H6V4zm8 0h4v16h-4V4z']
  },
  'headphones': {
    stroke: true,
    viewBox: '0 0 24 24',
    paths: ['M3 18v-6a9 9 0 0 1 18 0v6', 'M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3v5zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3v5z']
  },
  'disc': {
    viewBox: '0 0 24 24',
    paths: ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10zm0-6a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0-3a1 1 0 1 0 0-2 1 1 0 0 0 0 2z']
  },
  'code': {
    stroke: true,
    viewBox: '0 0 24 24',
    paths: ['M16 18l6-6-6-6', 'M8 6l-6 6 6 6']
  },
  'briefcase': {
    stroke: true,
    viewBox: '0 0 24 24',
    paths: ['M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z', 'M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2']
  }
}

const iconData = computed(() => icons[props.name] || icons['music-note'])
const iconViewBox = computed(() => iconData.value.viewBox)
const iconPaths = computed(() => iconData.value.paths)
</script>

<style scoped>
.app-icon {
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;
}
</style>
