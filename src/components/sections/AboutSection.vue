<template>
  <section id="about" ref="elementRef" class="about-section" tabindex="-1" aria-labelledby="about-title">
    <SectionBackdrop name="about" />
    <div class="section-shell" :class="{ 'is-revealed': isActive }">
      <div class="about-heading reveal">
        <p class="section-kicker">01 / A little about me</p>
        <h2 id="about-title" class="section-heading">Meet AkiroMusic.</h2>
      </div>

      <div class="about-intro glass-panel glass-warm reveal reveal-delay-1">
        <div class="profile-identity">
          <div class="avatar-tilt">
            <div class="avatar-ring">
              <img src="/img/optimized/akiro-160.webp" srcset="/img/optimized/akiro-160.webp 160w, /img/optimized/akiro-320.webp 300w" sizes="104px" alt="AkiroMusic’s illustrated avatar" width="160" height="160" loading="lazy" decoding="async" class="avatar-img" />
            </div>
          </div>
          <div><p class="profile-name">AkiroMusic</p><p class="profile-caption">Code, music, and everything in between.</p></div>
        </div>
        <div class="about-story">
          <p class="about-lead">I’m AkiroMusic, a software engineer and electronic music artist exploring the intersection of organic textures, deep atmospheres, and progressive movement.</p>
          <p class="section-copy">Alongside code and music, I serve as Academic Admin Head at <a class="text-link trackform-link" href="https://b23.tv/LShWUAF" target="_blank" rel="noopener noreferrer"><img class="trackform-mark" src="/img/optimized/trackform-mark.webp" alt="" width="160" height="119" loading="lazy" decoding="async" />Trackform<span class="sr-only"> (opens in a new tab)</span></a>, an electronic music education institution in China.</p>
        </div>
      </div>

      <div class="about-focus-grid">
        <a class="focus-panel glass-panel glass-warm music-panel reveal reveal-left reveal-delay-2" href="#album" @click="handleSectionLink($event, albumIndex, emitNavigate)">
          <div class="focus-heading">
            <span class="focus-icon" data-motion-item><AppIcon name="music-note" :size="32" /></span>
            <div><p class="focus-label">Electronic music production</p><h3>Music</h3></div>
          </div>
          <p class="section-copy music-introduction">Inspired by nature, subtle emotions, and the passage of time, my music unfolds through evolving melodies, immersive soundscapes, and delicate rhythms.</p>
          <p class="section-copy music-genres">Working across Future House, Deep Progressive House, Chill House, and Organic House, I seek resonance — creating music that is felt as deeply as it is heard.</p>
          <span class="focus-action">Explore my releases <AppIcon name="chevron-right" :size="20" /></span>
        </a>
        <a class="focus-panel glass-panel github-panel reveal reveal-right reveal-delay-3" :href="githubUrl" target="_blank" rel="noopener noreferrer">
          <div class="focus-heading">
            <span class="focus-icon" data-motion-item><img src="/img/icons/github.svg" alt="" width="32" height="32" loading="lazy" decoding="async" /></span>
            <div><p class="focus-label">Software engineering</p><h3>Coding</h3></div>
          </div>
          <p class="github-identity">GitHub / AkiroMusic</p>
          <div class="code-rule" aria-hidden="true"><span></span><span></span><span></span></div>
          <p class="section-copy">Software engineering is another part of my creative life. Explore my code and projects on GitHub.</p>
          <span class="focus-action">Explore my GitHub <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M7 17L17 7M7 7h10v10" /></svg></span>
          <span class="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      <div class="about-motto reveal reveal-scale reveal-delay-4">
        <svg class="resonance-line" width="160" height="24" viewBox="0 0 160 24" fill="none" aria-hidden="true"><path pathLength="1" d="M0 12h48l8-4 8 8 8-12 8 16 8-12 8 8 8-4h56" /></svg>
        <blockquote class="about-quote">In a world of noise, I seek <span>resonance.</span></blockquote>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useInView } from '../../composables/useInView'
import { useSurfaceMotion } from '../../composables/useSurfaceMotion'
import { platforms, sections } from '../../data/site'
import { handleSectionLink } from '../../utils/navigation.js'
import AppIcon from '../common/AppIcon.vue'
import SectionBackdrop from '../common/SectionBackdrop.vue'

const emit = defineEmits(['navigate'])
const { elementRef, isInView, isActive } = useInView({ triggerOnce: false })
useSurfaceMotion(elementRef, isInView)
const githubUrl = platforms.find(platform => platform.name === 'GitHub').url
const albumIndex = sections.findIndex(section => section.id === 'album')
const emitNavigate = index => emit('navigate', index)
</script>

<style scoped>
.about-section { padding-block: var(--section-padding) var(--section-padding-bottom); }
.about-intro {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.4fr);
  align-items: center;
  gap: clamp(28px, 5vw, 64px);
  margin-block: 40px 36px;
  padding: clamp(24px, 3vw, 36px);
}
.profile-identity { display: flex; align-items: center; gap: 20px; min-width: 0; }
.avatar-tilt { flex: 0 0 auto; transition: transform 400ms cubic-bezier(0.22, 1, 0.36, 1); }
.avatar-ring { position: relative; width: 104px; height: 104px; border-radius: 50%; }
/* A slowly available gold flow-ring that spins once around the avatar on hover. */
.avatar-ring::after {
  content: '';
  position: absolute;
  inset: -5px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, var(--color-accent), var(--color-accent-2), var(--color-accent));
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px));
  transition: transform 800ms cubic-bezier(0.4, 0, 0.2, 1);
  /* The ring must not cover the portrait from the pointer, or its hover never fires. */
  pointer-events: none;
}
.avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 1px solid var(--color-accent-dim);
  padding: 5px;
  transition: transform 360ms var(--transition-ease-out);
}
.profile-identity > div, .about-story { min-width: 0; }
.profile-name { font-family: var(--font-script); font-weight: 600; font-size: 1.5rem; line-height: 1.3; overflow-wrap: anywhere; }
.profile-caption { margin-top: 8px; color: var(--color-text-muted); font-size: var(--font-size-small); }
/* The three same-level reading paragraphs share one face, weight, and size. */
.about-lead,
.music-introduction,
.github-panel .section-copy {
  font-family: var(--font-serif);
  font-weight: 600;
  font-size: clamp(1.0625rem, 1.8vw, 1.3125rem);
  line-height: 1.65;
}
.about-lead { margin-bottom: 18px; }
.trackform-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  /* Padding with matching negative margins keeps the line height while giving the
     inline link a 44px touch target. */
  padding-block: 8px;
  margin-block: -8px;
  vertical-align: middle;
  color: var(--color-accent-bright);
  text-decoration-color: var(--color-accent);
}
.trackform-link:hover { color: var(--color-accent-bright); }
.trackform-mark { width: 32px; height: auto; opacity: 0.55; }
.about-focus-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
.focus-panel {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  padding: clamp(24px, 3.5vw, 40px);
  overflow-wrap: anywhere;
  transition: border-color 200ms ease, transform 240ms var(--transition-ease-out), box-shadow 240ms ease;
}
.focus-heading { display: flex; align-items: center; gap: 16px; min-height: 64px; margin-bottom: 24px; }
.focus-heading > div { min-width: 0; }
.focus-icon { display: grid; place-items: center; flex: 0 0 56px; width: 56px; height: 56px; border: 1px solid var(--color-accent-dim); border-radius: 12px; color: var(--color-accent); }
.focus-icon img { filter: brightness(0) invert(1); }
.focus-label { margin-bottom: 6px; color: var(--color-text-muted); font-size: var(--font-size-xs); line-height: 1.5; }
.focus-heading h3 { font-size: clamp(1.5rem, 3vw, 2rem); }
.github-panel .focus-heading h3 { font-family: var(--font-mono); font-size: clamp(1.375rem, 2.7vw, 1.75rem); letter-spacing: -0.04em; }
.music-genres { margin-top: 18px; font-size: var(--font-size-small); }
.github-identity { margin-bottom: 20px; color: var(--color-text-secondary); font-family: var(--font-mono); font-size: 0.9375rem; line-height: 1.5; }
.code-rule { display: flex; align-items: center; gap: 8px; width: 100%; margin-bottom: 24px; }
.code-rule::after { content: ''; height: 1px; flex: 1; background: var(--color-border); }
.code-rule span { width: 4px; height: 4px; background: var(--color-accent-dim); }
.focus-panel > .section-copy:last-of-type { margin-bottom: 28px; }
.focus-action { display: flex; align-items: center; justify-content: space-between; gap: 16px; width: 100%; min-height: 44px; margin-top: auto; padding-top: 16px; border-top: 1px solid var(--color-border); color: var(--color-accent); font-size: var(--font-size-small); font-weight: 500; }
.focus-action svg { flex-shrink: 0; transition: transform 200ms ease; }
.focus-panel:hover .focus-action svg { transform: translateX(3px); }
.about-motto { display: grid; justify-items: center; gap: 16px; margin-top: 44px; text-align: center; }
.resonance-line { color: var(--color-accent); opacity: 0.45; }
.resonance-line path { stroke: currentColor; stroke-width: 1; }
.about-quote { font-family: var(--font-display); font-style: italic; font-weight: 500; font-size: clamp(1.375rem, 3vw, 2.125rem); line-height: 1.5; text-wrap: balance; }
.about-quote span { color: var(--color-accent-bright); }

@media (hover: hover) and (pointer: fine) {
  .focus-panel:hover {
    transform: translateY(-6px);
    border-color: var(--color-accent-dim);
    box-shadow: var(--shadow-sm), 0 0 24px rgba(232, 187, 100, 0.09);
  }
  .avatar-tilt:hover { transform: perspective(800px) rotateY(5deg) rotateX(-3deg); }
  .avatar-ring:hover::after { transform: rotate(360deg); }
  .avatar-img:hover { transform: scale(1.08); }
}
/* Touch devices have no hover, so a press is acknowledged with a short settle instead. */
@media (hover: none) {
  .focus-panel:active { transform: scale(0.985); border-color: var(--color-accent-dim); }
}
@media (prefers-reduced-motion: no-preference) {
  .is-revealed .resonance-line path { animation: resonanceDraw 900ms ease-out both; }
}
@media (max-width: 900px) {
  .about-intro { grid-template-columns: minmax(0, 1fr); gap: 24px; }
}
@media (max-width: 768px) {
  .about-focus-grid { grid-template-columns: minmax(0, 1fr); gap: 20px; }
  .about-intro { margin-top: 32px; }
  .avatar-ring { width: 88px; height: 88px; }
}
@media (max-width: 380px) {
  .profile-identity { gap: 16px; }
  .profile-name { font-size: 1.25rem; }
  .focus-heading { gap: 12px; }
  .focus-icon { flex-basis: 44px; width: 44px; height: 44px; }
}
</style>
