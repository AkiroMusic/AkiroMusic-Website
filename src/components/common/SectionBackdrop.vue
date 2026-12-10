<template>
  <div class="section-backdrop" aria-hidden="true">
    <picture>
      <source media="(max-width: 768px)" :srcset="`/img/optimized/${name}-640.webp`" />
      <img :src="`/img/optimized/${name}-1280.webp`" alt="" loading="lazy" decoding="async" />
    </picture>
  </div>
</template>

<script setup>
defineProps({
  name: { type: String, required: true }
})
</script>
