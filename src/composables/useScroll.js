import { ref, computed, onMounted, onUnmounted } from 'vue'

export function useScroll(sections = 5, options = {}) {
  const wheelDebounce = options.wheelDebounce ?? 750

  const currentSection = ref(0)
  const isScrolling = ref(false)
  const scrollDirection = ref(null)
  let lastScrollTime = 0

  const isAtTop = computed(() => currentSection.value === 0)
  const isAtBottom = computed(() => currentSection.value === sections - 1)

  const scrollToSection = (index) => {
    if (index < 0 || index >= sections || isScrolling.value) return false

    isScrolling.value = true
    currentSection.value = index

    const container = document.querySelector('.sections-container')
    if (container) {
      container.style.transform = `translate3d(0, -${index * 100}vh, 0)`
    }

    setTimeout(() => {
      isScrolling.value = false
    }, wheelDebounce)

    return true
  }

  const handleWheel = (e) => {
    e.preventDefault()
    const now = Date.now()
    if (now - lastScrollTime < wheelDebounce) return
    lastScrollTime = now

    scrollDirection.value = e.deltaY > 0 ? 'down' : 'up'

    if (e.deltaY > 0) {
      scrollToSection(currentSection.value + 1)
    } else if (e.deltaY < 0) {
      scrollToSection(currentSection.value - 1)
    }
  }

  const handleKeydown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      scrollDirection.value = 'down'
      scrollToSection(currentSection.value + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      scrollDirection.value = 'up'
      scrollToSection(currentSection.value - 1)
    }
  }

  // Touch support
  let touchStartY = 0
  const handleTouchStart = (e) => {
    touchStartY = e.touches[0].clientY
  }

  const handleTouchEnd = (e) => {
    const touchEndY = e.changedTouches[0].clientY
    const diff = touchStartY - touchEndY
    if (Math.abs(diff) > 50) {
      scrollDirection.value = diff > 0 ? 'down' : 'up'
      if (diff > 0) {
        scrollToSection(currentSection.value + 1)
      } else {
        scrollToSection(currentSection.value - 1)
      }
    }
  }

  onMounted(() => {
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('keydown', handleKeydown)
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
  })

  onUnmounted(() => {
    window.removeEventListener('wheel', handleWheel)
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('touchstart', handleTouchStart)
    window.removeEventListener('touchend', handleTouchEnd)
  })

  return {
    currentSection,
    isScrolling,
    scrollToSection,
    scrollDirection,
    isAtTop,
    isAtBottom
  }
}
