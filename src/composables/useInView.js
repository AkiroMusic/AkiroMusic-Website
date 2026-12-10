import { ref, onMounted, onUnmounted } from 'vue'

export function useInView(options = {}) {
  const elementRef = ref(null)
  const isInView = ref(false)
  const hasEntered = ref(false)
  const isLeaving = ref(false)
  // Toggle state for per-visit entrances: active while any part of the section
  // intersects the viewport, so tall sections never flicker while being read.
  const isActive = ref(false)
  let observer
  let replayObserver

  onMounted(() => {
    if (!elementRef.value) return

    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        isInView.value = entry.isIntersecting
        isLeaving.value = !entry.isIntersecting && hasEntered.value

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

    replayObserver = new IntersectionObserver(entries => {
      for (const entry of entries) isActive.value = entry.isIntersecting
    }, { threshold: 0 })
    replayObserver.observe(elementRef.value)
  })

  onUnmounted(() => {
    observer?.disconnect()
    replayObserver?.disconnect()
  })

  return { elementRef, isInView, hasEntered, isLeaving, isActive }
}
