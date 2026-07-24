<template>
  <section id="contact" class="contact-section" ref="elementRef">
    <div class="contact-bg">
      <img src="/img/background/Contact.webp" alt="" class="bg-image" loading="lazy" decoding="async" />
    </div>
    <div class="contact-content" :class="{ visible: isInView }">
      <h2 class="section-title reveal reveal-up">Get in Touch</h2>
      <div class="title-underline reveal reveal-scale reveal-delay-1"></div>

      <h3 class="connect-heading reveal reveal-up reveal-delay-1">Let's Connect</h3>
      <p class="invitation-text reveal reveal-fade reveal-delay-2">
        Whether it's a question, business collaboration, music production inquiry, or just want to say hi — feel free to reach out anytime.
      </p>

      <div class="contact-row">
        <div
          v-for="(item, index) in contacts"
          :key="item.value"
          class="contact-item reveal reveal-left"
          :class="{ ['reveal-delay-' + (index + 2)]: true }"
        >
          <AppIcon
            v-if="item.iconType === 'icon'"
            :name="item.icon"
            :size="20"
            class="contact-icon-small"
          />
          <img
            v-else
            :src="item.icon"
            :alt="item.type + ' icon'"
            class="contact-icon-small img-icon"
          />
          <span class="contact-label">{{ item.type }}:</span>
          <a
            v-if="item.href"
            :href="item.href"
            class="contact-value-link"
          >{{ item.value }}</a>
          <span v-else class="contact-value-plain copyable" @click="copyToClipboard(item.value)">{{ item.value }}</span>
        </div>
      </div>

      <!-- Toast notification -->
      <transition name="toast">
        <div v-if="toastVisible" class="copy-toast">
          <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          <span>{{ toastText }}</span>
        </div>
      </transition>

      <div class="footer-separator reveal reveal-scale reveal-delay-5"></div>

      <div class="social-row reveal reveal-up reveal-delay-6">
        <a
          v-for="link in socialLinks"
          :key="link.name"
          :href="link.url"
          class="social-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          <AppIcon name="link" :size="14" class="social-icon" />
          <span class="social-name">{{ link.name }}</span>
        </a>
      </div>

      <p class="footer-text reveal reveal-fade reveal-delay-7">&copy; 2026 AkiroMusic. All rights reserved.</p>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useInView } from '../../composables/useInView'
import AppIcon from '../common/AppIcon.vue'

const { elementRef, isInView } = useInView({ threshold: 0.2 })

const toastVisible = ref(false)
const toastText = ref('')
let toastTimer = null

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    toastText.value = `Copied: ${text}`
    toastVisible.value = true
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { toastVisible.value = false }, 1800)
  } catch {
    // Fallback for older browsers
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    toastText.value = `Copied: ${text}`
    toastVisible.value = true
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => { toastVisible.value = false }, 1800)
  }
}

const contacts = [
  {
    icon: 'email',
    iconType: 'icon',
    type: 'Email',
    value: 'akiromusic@qq.com / akiromusic33@gmail.com / akiro@trackformstudio.com',
    href: 'mailto:akiromusic@qq.com'
  },
  {
    icon: '/img/icons/wechat.svg',
    iconType: 'img',
    type: 'WeChat',
    value: 'AkiroMusic'
  },
  {
    icon: '/img/icons/qq.svg',
    iconType: 'img',
    type: 'QQ',
    value: '1284969540'
  }
]

const socialLinks = [
  { name: 'SoundCloud', url: '#' },
  { name: 'Instagram', url: '#' },
  { name: 'YouTube', url: '#' },
  { name: 'Spotify', url: '#' }
]
</script>

<style scoped>
.contact-section {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.contact-bg {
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

.contact-content {
  position: relative;
  z-index: 2;
  max-width: 800px;
  width: 100%;
  padding: var(--spacing-xl);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(10, 10, 10, 0.25);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-xl);
}

.contact-content.visible {
  opacity: 1;
  transform: translateY(0);
}

/* ── Ambient Gradient Overlay (static — no looping animation) ── */
.contact-content::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(168, 85, 247, 0.03), rgba(6, 182, 212, 0.02), rgba(168, 85, 247, 0.03));
  pointer-events: none;
  border-radius: inherit;
  z-index: -1;
}

/* ── Section title "Get in Touch" ── */
.section-title {
  text-align: center;
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: var(--font-size-h3);
  font-weight: var(--font-weight-body);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-wider);
  margin-bottom: var(--spacing-sm);
}

.title-underline {
  width: 40px;
  height: 2px;
  background: var(--color-accent);
  margin: 0 auto var(--spacing-2xl);
  border-radius: 1px;
}

/* ── "Let's Connect" heading ── */
.connect-heading {
  text-align: center;
  font-family: var(--font-display);
  font-size: var(--font-size-h2);
  font-weight: var(--font-weight-display);
  color: var(--color-text);
  margin-bottom: var(--spacing-md);
  line-height: var(--line-height-display);
}

/* ── Invitation text ── */
.invitation-text {
  text-align: center;
  color: var(--color-text-secondary);
  font-family: var(--font-body);
  font-size: var(--font-size-body);
  line-height: var(--line-height-body);
  max-width: 480px;
  margin: 0 auto var(--spacing-2xl);
}

/* ── Contact items row ── */
.contact-row {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--spacing-lg) var(--spacing-xl);
  margin-bottom: var(--spacing-2xl);
}

.contact-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* Animations now handled by .reveal system in animations.css */

/* ── Contact icons (20px, muted) ── */
.contact-icon-small {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  color: var(--color-text-muted);
}

.img-icon {
  object-fit: contain;
  opacity: 0.5;
  filter: brightness(0) invert(1);
}

/* ── Contact labels and values ── */
.contact-label {
  font-family: var(--font-body);
  font-size: var(--font-size-small);
  color: var(--color-text-muted);
  white-space: nowrap;
}

.contact-value-link {
  font-family: var(--font-body);
  font-size: var(--font-size-small);
  color: var(--color-text);
  text-decoration: none;
  transition: color var(--transition-fast);
}

.contact-value-link:hover {
  color: var(--color-accent);
}

.contact-value-plain {
  font-family: var(--font-body);
  font-size: var(--font-size-small);
  color: var(--color-text);
}

/* ── Gold separator ── */
.footer-separator {
  width: 60px;
  height: 1px;
  background: var(--color-accent);
  opacity: 0.3;
  margin: 0 auto var(--spacing-lg);
}

/* ── Social links row ── */
.social-row {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-md);
}

.social-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-text-muted);
  text-decoration: none;
  font-family: var(--font-body);
  font-size: var(--font-size-xs);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-wide);
  transition: color var(--transition-fast);
}

.social-link:hover {
  color: var(--color-accent);
}

.social-icon {
  flex-shrink: 0;
}

/* ── Footer ── */
.footer-text {
  text-align: center;
  color: var(--color-text-muted);
  font-family: var(--font-body);
  font-size: var(--font-size-xs);
}

/* ── Click-to-copy ── */
.copyable {
  cursor: url('/fonts/cursors/pointer.cur'), pointer;
  transition: color var(--transition-fast);
  position: relative;
}

.copyable:hover {
  color: var(--color-accent);
}

/* ── Copy toast ── */
.copy-toast {
  position: fixed;
  bottom: 100px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 200;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 22px;
  background: rgba(18, 18, 22, 0.85);
  border: 1px solid rgba(255, 184, 0, 0.4);
  border-radius: var(--radius-lg);
  color: var(--color-accent);
  font-family: var(--font-body);
  font-size: var(--font-size-small);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
  white-space: nowrap;
  pointer-events: none;
}

.toast-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

/* Toast transition */
.toast-enter-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.toast-leave-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(12px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-8px);
}

/* ── Responsive ── */
@media (max-width: 768px) {
  .contact-row {
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-md);
  }

  .invitation-text {
    font-size: var(--font-size-small);
  }

  .connect-heading {
    font-size: var(--font-size-h3);
  }

  .social-row {
    flex-wrap: wrap;
    gap: var(--spacing-md);
  }
}
</style>
