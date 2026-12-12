<template>
  <section id="platforms" ref="elementRef" class="platform-section" tabindex="-1" aria-labelledby="platform-title">
    <SectionBackdrop name="platforms" />
    <div class="section-shell" :class="{ 'is-revealed': isActive }">
      <div class="platform-heading reveal">
        <p class="section-kicker">03 / Around the web</p>
        <h2 id="platform-title" class="section-heading">Find me online.</h2>
        <p class="section-copy">Music, projects, and a little of what happens in between.</p>
      </div>
      <div class="platform-grid">
        <a v-for="(platform, index) in platforms" :key="platform.name" :href="platform.url" class="platform-card glass-panel glass-quiet reveal" :class="`reveal-delay-${(index % 3) + 1}`" :style="{ '--brand-color': platform.color }" target="_blank" rel="noopener noreferrer">
          <img :src="platform.icon" alt="" class="platform-icon" data-motion-item width="40" height="40" loading="lazy" decoding="async" />
          <span class="platform-info"><span class="platform-name">{{ platform.name }}</span><span class="platform-description">{{ platform.description }}</span></span>
          <svg class="platform-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10" /></svg>
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useInView } from '../../composables/useInView'
import { useSurfaceMotion } from '../../composables/useSurfaceMotion'
import { platforms } from '../../data/site'
import SectionBackdrop from '../common/SectionBackdrop.vue'

const { elementRef, hasEntered, isInView, isActive } = useInView({ triggerOnce: false })
useSurfaceMotion(elementRef, isInView)
</script>

<style scoped>
.platform-section {
  padding-block: var(--section-padding) var(--section-padding-bottom);
  background: transparent;
}

.platform-heading .section-copy {
  margin-top: 24px;
}

.platform-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 44px;
}

.platform-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 18px;
  min-height: 112px;
  min-width: 0;
  padding: 24px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--glass-bg);
  transition: border-color 180ms ease, background 180ms ease, transform 180ms var(--transition-ease-out), box-shadow 180ms ease;
}

/* Carried over from the original site: each card glows in its platform color. The plain
   declarations are the fallback for engines without color-mix(). */
@media (hover: hover) and (pointer: fine) {
  .platform-card:hover {
    border-color: var(--brand-color);
    border-color: color-mix(in srgb, var(--brand-color) 37%, transparent);
    background: rgba(27, 27, 33, 0.85);
    box-shadow: 0 0 24px rgba(255, 255, 255, 0.06), var(--shadow-sm);
    box-shadow: 0 0 30px color-mix(in srgb, var(--brand-color) 22%, transparent), var(--shadow-sm);
    transform: translateY(-6px);
  }

  .platform-card:hover .platform-arrow {
    color: var(--color-accent);
    transform: translate(2px, -2px);
  }
}

.platform-icon {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  object-fit: contain;
}

.platform-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.platform-name {
  color: var(--color-text);
  font-size: var(--font-size-small);
  font-weight: 500;
  line-height: 1.5;
}

.platform-description {
  color: var(--color-text-muted);
  font-size: var(--font-size-xs);
  line-height: 1.5;
}

.platform-arrow {
  margin-left: auto;
  color: var(--color-text-muted);
  flex-shrink: 0;
  transition: color 180ms ease, transform 180ms ease;
}

@media (max-width: 1024px) {
  .platform-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .platform-grid {
    gap: 12px;
    margin-top: 32px;
  }
  .platform-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
    padding: 20px 16px;
  }
  .platform-arrow {
    position: absolute;
    top: 20px;
    right: 16px;
  }
  .platform-icon {
    width: 32px;
    height: 32px;
  }
}

@media (max-width: 360px) {
  .platform-grid {
    grid-template-columns: 1fr;
  }
  .platform-card {
    flex-direction: row;
    align-items: center;
    padding: 20px;
  }
  .platform-info {
    padding-right: 20px;
  }
  .platform-arrow {
    top: calc(50% - 9px);
  }
}

@media (hover: none) {
  /* Pressing a card on a touch screen lights its brand edge; nothing sticks afterwards. */
  .platform-card:active {
    border-color: var(--brand-color);
    background: rgba(27, 27, 33, 0.85);
  }
}
</style>
