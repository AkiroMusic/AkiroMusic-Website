<template>
  <section id="about-us" class="about-section" ref="elementRef">
    <div class="about-bg">
      <img src="/img/background/About.webp" alt="" class="bg-image" loading="lazy" decoding="async" />
    </div>
    <div class="floating-notes" aria-hidden="true">
      <span class="note note-1">♪</span>
      <span class="note note-2">♪</span>
      <span class="note note-3">♪</span>
      <span class="note note-4">♪</span>
    </div>
    <div class="about-content" :class="{ visible: isInView }">
      <h2 class="section-title">
        <span class="title-accent"></span>
        About AkiroMusic
      </h2>

      <div class="about-body">
        <div class="about-left">
          <div class="avatar-section">
            <div class="avatar-tilt-container">
              <div class="avatar-container">
                <img src="/img/icon/Akiro.jpg" alt="AkiroMusic" class="avatar" />
              </div>
            </div>
          </div>

          <div class="stats-row">
            <div class="stat-card">
              <AppIcon name="code" :size="18" color="#FFB800" />
              <span>Software Engineer</span>
            </div>
            <div class="stat-card">
              <AppIcon name="music-note" :size="18" color="#FFB800" />
              <span>EDM Producer</span>
            </div>
            <div class="stat-card">
              <AppIcon name="briefcase" :size="18" color="#FFB800" />
              <span>Trackform Admin</span>
            </div>
          </div>
        </div>

        <div class="about-right">
          <div class="bio-quote">
            <p><span class="highlight-name">AkiroMusic</span> is a software engineer who produces EDM in his spare time. He also serves as Academic Admin Head at <a href="https://b23.tv/LShWUAF" target="_blank" rel="noopener noreferrer">Trackform</a>, a well-known electronic music education institution in China.<br/>His productions blend deep, warm melodic vibes with bright, upbeat energy and catchy hooks.</p>
          </div>

          <div class="about-tagline">
            <p class="tagline-text">"The space between notes is where the story lives."</p>
            <p class="tagline-sub">Every track begins as a feeling — a late-night pulse, a fading memory, a rhythm that refuses to let go. Working across pop house, deep progressive house, chill house, and organic house, I shape sound into something you can feel. From warm melodic layers and rolling basslines to sun-drenched atmospheres and intimate vocal textures, each production is crafted to make you feel something real — whether it's the energy of a peak-hour drop or the calm of a 3AM comedown.</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useInView } from '../../composables/useInView'
import AppIcon from '../common/AppIcon.vue'

const { elementRef, isInView } = useInView({ threshold: 0.2 })
</script>

<style scoped>
.about-section {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.about-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.2;
}

.about-content {
  position: relative;
  z-index: 2;
  max-width: 1100px;
  width: 100%;
  padding: var(--spacing-xl);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.about-content.visible {
  opacity: 1;
  transform: translateY(0);
}

/* ── Section title ── */
.section-title {
  text-align: center;
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: var(--font-size-h2);
  font-weight: var(--font-weight-h2);
  margin-bottom: var(--spacing-3xl);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-sm);
}

.title-accent {
  display: block;
  width: 60px;
  height: 3px;
  background: var(--color-accent);
  border-radius: 2px;
}

/* ── Body layout ── */
.about-body {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: var(--spacing-2xl);
  align-items: start;
}

.about-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-2xl);
}

.about-right {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-2xl);
}

/* ── Avatar with conic-gradient ring ── */
.avatar-section {
  display: flex;
  justify-content: center;
}

.avatar-tilt-container {
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.avatar-tilt-container:hover {
  transform: perspective(800px) rotateY(5deg) rotateX(-3deg);
}

.avatar-container {
  position: relative;
  width: 150px;
  height: 150px;
  border-radius: var(--radius-full);
  flex-shrink: 0;
}

.avatar-container::after {
  content: '';
  position: absolute;
  inset: -4px;
  border-radius: var(--radius-full);
  background: conic-gradient(from 0deg, var(--color-accent), var(--color-accent-2), var(--color-accent));
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px));
  z-index: -1;
  transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
}

.avatar-container:hover::after {
  transform: rotate(360deg);
}

.avatar {
  width: 100%;
  height: 100%;
  border-radius: var(--radius-full);
  object-fit: cover;
  border: 3px solid rgba(255, 184, 0, 0.3);
  transition: transform var(--transition-slow);
}

.avatar:hover {
  transform: scale(1.1);
}

/* ── Pull-quote bio ── */
.bio-quote {
  border-left: 3px solid var(--color-accent);
  padding: var(--spacing-lg) var(--spacing-xl);
  max-width: 600px;
  width: 100%;
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: var(--radius-md);
  border-left: 3px solid var(--color-accent);
}

.bio-quote p {
  color: var(--color-text-secondary);
  font-family: var(--font-body);
  font-size: var(--font-size-body);
  line-height: 1.8;
  font-weight: 300;
  letter-spacing: 0.01em;
}

.highlight-name {
  font-family: var(--font-display);
  color: var(--color-accent);
  font-weight: var(--font-weight-h2);
}

.bio-quote a {
  color: var(--color-accent-2);
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: color var(--transition-fast);
}

.bio-quote a:hover {
  color: var(--color-accent);
}

/* ── Stat cards (solid, no glass) ── */
.stats-row {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  width: 100%;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md) var(--spacing-lg);
  background: rgba(255, 184, 0, 0.05);
  border: 1px solid rgba(255, 184, 0, 0.12);
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-size: var(--font-size-small);
  color: var(--color-text-secondary);
  flex: 1;
  transition: border-color var(--transition-fast), background var(--transition-fast);
}

.stat-card:hover {
  border-color: rgba(255, 184, 0, 0.3);
  background: rgba(255, 184, 0, 0.08);
}

/* ── About tagline ── */
.about-tagline {
  padding: var(--spacing-lg);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: var(--radius-md);
}

.tagline-text {
  font-family: var(--font-display);
  font-size: var(--font-size-h3);
  color: var(--color-accent);
  font-style: italic;
  margin-bottom: var(--spacing-md);
  line-height: 1.4;
}

.tagline-sub {
  color: var(--color-text-secondary);
  font-size: var(--font-size-small);
  line-height: 1.8;
  max-width: 500px;
}

/* ── Staggered animations ── */
.avatar-section,
.bio-quote,
.stats-row,
.about-tagline {
  opacity: 0;
}

.about-content.visible .avatar-section {
  animation: slideInUp 600ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

.about-content.visible .bio-quote {
  animation: slideInUp 600ms cubic-bezier(0.4, 0, 0.2, 1) 0.2s forwards;
}

.about-content.visible .stats-row {
  animation: slideInUp 600ms cubic-bezier(0.4, 0, 0.2, 1) 0.4s forwards;
}

.about-content.visible .about-tagline {
  animation: slideInUp 600ms cubic-bezier(0.4, 0, 0.2, 1) 0.6s forwards;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ── Mobile ── */
/* ── Floating Music Notes ── */
.floating-notes {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}

.note {
  position: absolute;
  font-size: 1.5rem;
  color: rgba(255, 184, 0, 1);
  animation: noteFloat ease-in-out infinite;
  will-change: transform;
}

.note-1 {
  top: 12%;
  left: 8%;
  animation-duration: 12s;
  animation-delay: 0s;
}

.note-2 {
  bottom: 18%;
  right: 10%;
  animation-duration: 16s;
  animation-delay: -4s;
}

.note-3 {
  top: 55%;
  left: 5%;
  animation-duration: 20s;
  animation-delay: -10s;
}

.note-4 {
  top: 25%;
  right: 14%;
  animation-duration: 14s;
  animation-delay: -6s;
}

@keyframes noteFloat {
  0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.04; }
  50% { transform: translateY(-20px) rotate(5deg); opacity: 0.07; }
}

@media (max-width: 768px) {
  .about-content {
    padding: var(--spacing-lg);
    max-width: 100%;
  }

  .section-title {
    font-size: var(--font-size-h3);
    margin-bottom: var(--spacing-2xl);
  }

  .about-body {
    grid-template-columns: 1fr;
  }

  .avatar-container {
    width: 130px;
    height: 130px;
  }

  .bio-quote {
    padding-left: var(--spacing-md);
  }

  .bio-quote p {
    font-size: var(--font-size-small);
  }

  .stats-row {
    flex-direction: column;
    gap: var(--spacing-md);
  }

  .stat-card {
    width: 100%;
  }

  .about-tagline {
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .avatar-container {
    width: 110px;
    height: 110px;
  }

  .about-body {
    gap: var(--spacing-lg);
  }
}
</style>
