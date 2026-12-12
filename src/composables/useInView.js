import { ref, onMounted, onUnmounted } from 'vue'

export function useInView(options = {}) {
  const elementRef = ref(null)
  const isInView = ref(false)
  const hasEntered = ref(false)
  // Toggle state for per-visit entrances: active while the section is genuinely in view,
  // so tall sections never flicker while being read.
  const isActive = ref(false)
  let observer
  let replayObserver
  let replayFrame = null

  const observeReplay = () => {
    replayFrame = null
    replayObserver?.disconnect()
    const inset = Math.round(window.innerHeight / 4)
    replayObserver = new IntersectionObserver(entries => {
      for (const entry of entries) isActive.value = entry.isIntersecting
    }, { threshold: 0, rootMargin: `-${inset}px 0px -${inset}px 0px` })
    replayObserver.observe(elementRef.value)
  }
  const resizeReplay = () => {
    if (replayFrame === null) replayFrame = requestAnimationFrame(observeReplay)
  }

  onMounted(() => {
    if (!elementRef.value) return

    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        isInView.value = entry.isIntersecting

        if (entry.isIntersecting) {
          hasEntered.value = true
          options.onIntersect?.(entry)
          if (options.triggerOnce !== false) observer.unobserve(entry.target)
        } else {
          options.onLeave?.(entry)
        }
      }
    }, {
      threshold: options.threshold ?? 0.12,
      rootMargin: options.rootMargin ?? '0px'
    })

    observer.observe(elementRef.value)

    // Only the middle half of the viewport starts an entrance. Shorter neighbours can
    // remain visible at the edges without playing before the reader turns to them.
    observeReplay()
    window.addEventListener('resize', resizeReplay, { passive: true })
  })

  onUnmounted(() => {
    observer?.disconnect()
    replayObserver?.disconnect()
    if (replayFrame !== null) cancelAnimationFrame(replayFrame)
    window.removeEventListener('resize', resizeReplay)
  })

  return { elementRef, isInView, hasEntered, isActive }
}
