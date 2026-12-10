import { onMounted, onUnmounted, watch } from 'vue'

export function useSurfaceMotion(elementRef, active) {
  let root
  let panel
  let frameId = null
  let motionQuery
  let entered = false
  let animations = []

  const reset = () => {
    if (frameId !== null) cancelAnimationFrame(frameId)
    frameId = null
    if (panel) delete panel.dataset.surfaceActive
    panel = null
  }
  const available = () => root && active.value && !document.hidden && !motionQuery.matches
  const sync = () => {
    if (!root) return
    const enabled = available()
    root.dataset.motionActive = String(Boolean(enabled))
    if (!enabled) {
      reset()
      animations.forEach(animation => animation.cancel())
      animations = []
    } else if (!entered) {
      entered = true
      animations = [...root.querySelectorAll('[data-motion-item]')].map((element, index) => element.animate([
        { transform: 'translateY(7px)' }, { transform: 'translateY(0)' }
      ], { duration: 480, delay: Math.min(index, 5) * 65, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }))
    }
  }
  const move = event => {
    if (event.pointerType !== 'mouse' || !available() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const next = event.target.closest?.('.glass-panel')
    if (!next || !root.contains(next)) { reset(); return }
    if (panel !== next) {
      reset()
      panel = next
    }
    const { clientX, clientY } = event
    if (frameId !== null) cancelAnimationFrame(frameId)
    frameId = requestAnimationFrame(() => {
      frameId = null
      if (!panel || !available()) return
      const bounds = panel.getBoundingClientRect()
      panel.style.setProperty('--light-x', `${((clientX - bounds.left) / bounds.width) * 100}%`)
      panel.style.setProperty('--light-y', `${((clientY - bounds.top) / bounds.height) * 100}%`)
      panel.dataset.surfaceActive = 'true'
    })
  }

  watch(active, sync)
  onMounted(() => {
    root = elementRef.value
    if (!root) return
    motionQuery = matchMedia('(prefers-reduced-motion: reduce)')
    motionQuery.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    root.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('pointerleave', reset, { passive: true })
    sync()
  })
  onUnmounted(() => {
    reset()
    animations.forEach(animation => animation.cancel())
    motionQuery?.removeEventListener('change', sync)
    document.removeEventListener('visibilitychange', sync)
    root?.removeEventListener('pointermove', move)
    root?.removeEventListener('pointerleave', reset)
    if (root) delete root.dataset.motionActive
  })
}
