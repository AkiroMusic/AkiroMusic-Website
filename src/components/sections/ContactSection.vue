<template>
  <section id="contact" ref="elementRef" class="contact-section" tabindex="-1" aria-labelledby="contact-title">
    <SectionBackdrop name="contact" />
    <div class="section-shell" :class="{ 'is-revealed': isActive }">
      <div class="contact-intro reveal">
        <p class="section-kicker">04 / Contact</p>
        <h2 id="contact-title" class="section-heading contact-title">Let's <span>connect.</span></h2>
        <p class="section-copy contact-invitation">Music inquiries, collaborations, or a simple hello — reach out directly.</p>
      </div>

      <div class="contact-details">
        <div class="contact-group glass-panel glass-quiet reveal reveal-left reveal-delay-1">
          <h3 class="contact-label"><AppIcon name="email" :size="22" /> Email</h3>
          <p class="contact-hint">Choose any address below.</p>
          <ul class="email-list">
            <li v-for="email in emailAddresses" :key="email">
              <a class="email-link" :href="`mailto:${email}`"><span>{{ email }}</span><AppIcon name="chevron-right" :size="18" /></a>
            </li>
          </ul>
        </div>
        <div class="contact-group glass-panel glass-quiet reveal reveal-right reveal-delay-2" :class="{ 'copy-confirmed': copiedHandle !== '' }">
          <h3 class="contact-label"><AppIcon name="link" :size="22" data-motion-item /> Direct message</h3>
          <p class="contact-hint">Copy a handle to start a conversation.</p>
          <ul class="handle-list">
            <li v-for="handle in contactHandles" :key="handle.name">
              <button type="button" class="contact-handle" :aria-label="`Copy ${handle.name} handle: ${handle.value}`" :aria-busy="copyingHandle === handle.name" :disabled="copyingHandle !== ''" @click="copyHandle(handle)">
                <img :src="handle.icon" alt="" width="24" height="24" class="handle-icon" loading="lazy" decoding="async" />
                <span class="handle-info"><span class="handle-name">{{ handle.name }}</span><span class="handle-value">{{ handle.value }}</span></span>
                <span class="copy-label" aria-hidden="true">{{ copyingHandle === handle.name ? 'Copying…' : 'Copy' }}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>

      <footer class="contact-footer reveal reveal-fade reveal-delay-3">
        <div class="contact-socials">
          <p class="social-label">Find me elsewhere</p>
          <ul class="social-links">
            <li v-for="platform in socialLinks" :key="platform.name">
              <a :href="platform.url" class="social-link" target="_blank" rel="noopener noreferrer">{{ platform.name }}<AppIcon name="chevron-right" :size="14" /><span class="sr-only">(opens in a new tab)</span></a>
            </li>
          </ul>
        </div>
        <p class="footer-text">&copy; {{ currentYear }} AkiroMusic. All rights reserved.</p>
      </footer>
    </div>
    <div class="copy-status" role="status" aria-live="polite" aria-atomic="true"><Transition name="toast"><p v-if="toastText" class="copy-toast">{{ toastText }}</p></Transition></div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { contactHandles, emailAddresses, platforms } from '../../data/site.js'
import AppIcon from '../common/AppIcon.vue'
import SectionBackdrop from '../common/SectionBackdrop.vue'
import { useInView } from '../../composables/useInView'
import { useSurfaceMotion } from '../../composables/useSurfaceMotion'

const { elementRef, isInView, isActive } = useInView({ triggerOnce: false })
useSurfaceMotion(elementRef, isInView)
const socialLinks = platforms.filter(({ name }) => ['SoundCloud', 'Instagram', 'YouTube', 'Spotify'].includes(name))
const currentYear = new Date().getFullYear()
const copyingHandle = ref('')
const copiedHandle = ref('')
const toastText = ref('')
let toastTimer = null
let unmounted = false

function showToast(message, duration) {
  clearTimeout(toastTimer)
  toastText.value = message
  toastTimer = setTimeout(() => { toastText.value = ''; copiedHandle.value = ''; toastTimer = null }, duration)
}

async function copyHandle(handle) {
  if (copyingHandle.value || unmounted) return
  copyingHandle.value = handle.name
  copiedHandle.value = ''
  clearTimeout(toastTimer)
  toastText.value = ''
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
    await navigator.clipboard.writeText(handle.value)
    if (!unmounted) {
      copiedHandle.value = handle.name
      showToast(`${handle.name} handle copied.`, 4000)
    }
  } catch {
    if (!unmounted) showToast(`Could not copy ${handle.name}. Copy it manually: ${handle.value}`, 8000)
  } finally {
    if (!unmounted) copyingHandle.value = ''
  }
}

onBeforeUnmount(() => { unmounted = true; clearTimeout(toastTimer) })
</script>

<style scoped>
.contact-section {
  --section-padding: clamp(60px, 7.5vw, 96px);
  padding-block: var(--section-padding) clamp(28px, 4vw, 48px);
}
.contact-intro {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  align-items: end;
  gap: 0 48px;
}
.contact-intro > .section-kicker { grid-column: 1 / -1; }
.contact-title { margin-block: 16px 0; }
.contact-title span { color: var(--color-accent); }
.contact-invitation {
  font-family: var(--font-display);
  font-style: italic;
  font-weight: 500;
  font-size: clamp(1.0625rem, 1.6vw, 1.25rem);
  line-height: 1.6;
  max-width: 40ch;
  padding-bottom: 4px;
}
.contact-details {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 24px;
  margin-top: 44px;
}
.contact-group {
  min-width: 0;
  padding: clamp(24px, 3vw, 36px);
  transition: border-color 220ms ease, transform 240ms var(--transition-ease-out), box-shadow 240ms ease;
}
@media (hover: hover) and (pointer: fine) {
  .contact-group:hover {
    transform: translateY(-4px);
    border-color: var(--color-accent-dim);
    box-shadow: var(--shadow-sm), 0 0 20px rgba(232, 187, 100, 0.07);
  }
}
.contact-group.copy-confirmed { border-color: var(--glass-gold-border); }
.contact-label {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 1.5rem;
  letter-spacing: -0.02em;
}
.contact-label > .app-icon { color: var(--color-accent); }
.contact-hint { margin-block: 10px 24px; color: var(--color-text-muted); font-size: var(--font-size-xs); }
.email-list, .handle-list, .social-links { margin: 0; padding: 0; list-style: none; }
.email-list, .handle-list { border-top: 1px solid var(--color-border); }
.email-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 64px;
  padding-block: 16px;
  border-bottom: 1px solid var(--color-border);
  font-size: clamp(0.9375rem, 1.5vw, 1.125rem);
  line-height: 1.5;
  transition: color var(--transition-fast);
}
.email-link > span { min-width: 0; overflow-wrap: anywhere; }
.email-link > .app-icon { flex-shrink: 0; color: var(--color-accent); }
.contact-handle {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr) auto;
  align-items: center;
  gap: 14px;
  width: 100%;
  min-height: 96px;
  padding: 18px 0;
  border: 0;
  border-bottom: 1px solid var(--color-border);
  border-radius: 0;
  background: transparent;
  text-align: left;
  transition: color var(--transition-fast);
}
.handle-icon { width: 24px; height: 24px; object-fit: contain; filter: brightness(0) invert(1); opacity: 0.85; }
.handle-info { display: grid; gap: 3px; min-width: 0; }
.handle-name { color: var(--color-text-secondary); font-size: 0.8125rem; }
.handle-value { font-size: 1rem; overflow-wrap: anywhere; user-select: text; }
.copy-label { color: var(--color-accent); font-size: 0.8125rem; }
.contact-handle:disabled { cursor: wait; }
.contact-footer {
  display: flex;
  align-items: end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 24px 40px;
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--glass-border);
}
.social-label { margin-bottom: 8px; color: var(--color-text-muted); font-size: 0.8125rem; }
.social-links { display: flex; flex-wrap: wrap; gap: 0 24px; }
.social-link { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding-block: 10px; color: var(--color-text-secondary); font-size: 0.875rem; }
.footer-text { padding-block: 12px; color: var(--color-text-muted); font-size: 0.75rem; line-height: 1.6; }
.email-link:hover, .contact-handle:not(:disabled):hover, .social-link:hover { color: var(--color-accent); }
.copy-status {
  position: fixed;
  inset-inline: 20px;
  bottom: calc(var(--player-height, 0px) + env(safe-area-inset-bottom, 0px) + 16px);
  z-index: var(--z-header);
  display: flex;
  justify-content: center;
  pointer-events: none;
}
.copy-toast { max-width: 40rem; padding: 14px 20px; border: 1px solid var(--color-accent); border-radius: var(--radius-md); background: var(--color-bg); font-size: 0.875rem; overflow-wrap: anywhere; box-shadow: var(--shadow-md); }
.toast-enter-active, .toast-leave-active { transition: opacity 200ms ease, transform 200ms var(--transition-ease-out); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(10px); }
/* A press on a touch screen answers with the accent immediately. */
@media (hover: none) {
  .email-link:active, .contact-handle:not(:disabled):active, .social-link:active { color: var(--color-accent); }
}

@media (max-width: 768px) {
  .contact-intro, .contact-details { grid-template-columns: minmax(0, 1fr); }
  .contact-intro { gap: 20px; }
  .contact-title { margin: 0; }
  .contact-details { margin-top: 32px; }
  .contact-handle { min-height: 84px; }
  .social-links { gap: 0 20px; }
}
</style>
