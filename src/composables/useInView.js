import { ref, onMounted, onUnmounted } from 'vue'

export function useInView(options = {}) {
  const triggerOnce = options.triggerOnce ?? true
  const onIntersect = options.onIntersect
  const onLeave = options.onLeave

  const elementRef = ref(null)
  const isInView = ref(false)
  const isLeaving = ref(false)
  let observer = null

  onMounted(() => {
    if (!elementRef.value) return

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            isInView.value = true
            isLeaving.value = false
            if (onIntersect) onIntersect(entry)
            if (triggerOnce && observer && elementRef.value) {
              observer.unobserve(elementRef.value)
            }
          } else {
            isLeaving.value = true
            if (!triggerOnce && onLeave) {
              onLeave(entry)
            }
          }
        })
      },
      {
        threshold: options.threshold || 0.2,
        rootMargin: options.rootMargin || '0px'
      }
    )

    observer.observe(elementRef.value)
  })

  onUnmounted(() => {
    if (observer && elementRef.value) {
      observer.unobserve(elementRef.value)
      observer.disconnect()
    }
  })

  return {
    elementRef,
    isInView,
    isLeaving
  }
}
