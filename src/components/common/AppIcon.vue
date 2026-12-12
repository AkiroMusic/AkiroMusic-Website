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
  'chevron-right': {
    stroke: true,
    viewBox: '0 0 24 24',
    paths: ['M9 18l6-6-6-6']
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
