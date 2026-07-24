import { ref, computed, onMounted, onUnmounted } from 'vue'

export function useScroll(sections = 5) {
  // Transition lock: matches CSS transform transition (0.65s) + buffer
  const TRANSITION_MS = 700

  const currentSection = ref(0)
  const isScrolling = ref(false)
  const scrollDirection = ref(null)
  let scrollTimer = null
  let queuedDirection = null

  const isAtTop = computed(() => currentSection.value === 0)
  const isAtBottom = computed(() => currentSection.value === sections - 1)

  const finishScroll = () => {
    isScrolling.value = false

    // Execute queued scroll with a brief settle time —
    // gives the user a moment to register the page landed
    if (queuedDirection) {
      const dir = queuedDirection
      queuedDirection = null
      scrollTimer = setTimeout(() => {
        if (dir === 'down') scrollToSection(currentSection.value + 1)
        else scrollToSection(currentSection.value - 1)
      }, 200)
    }
  }

  const scrollToSection = (index) => {
    if (index < 0 || index >= sections || isScrolling.value) return false

    isScrolling.value = true
    currentSection.value = index

    const container = document.querySelector('.sections-container')
    if (container) {
      container.style.transform = `translate3d(0, -${index * 100}vh, 0)`
    }

    clearTimeout(scrollTimer)
    scrollTimer = setTimeout(finishScroll, TRANSITION_MS)

    return true
  }

  const handleWheel = (e) => {
    e.preventDefault()

    const dir = e.deltaY > 0 ? 'down' : 'up'
    scrollDirection.value = dir

    if (isScrolling.value) {
      queuedDirection = dir // overwrite — never accumulate
      return
    }

    if (dir === 'down') scrollToSection(currentSection.value + 1)
    else scrollToSection(currentSection.value - 1)
  }

  const handleKeydown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      scrollDirection.value = 'down'
      if (isScrolling.value) { queuedDirection = 'down'; return }
      scrollToSection(currentSection.value + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      scrollDirection.value = 'up'
      if (isScrolling.value) { queuedDirection = 'up'; return }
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
      const dir = diff > 0 ? 'down' : 'up'
      scrollDirection.value = dir
      if (isScrolling.value) { queuedDirection = dir; return }
      if (dir === 'down') scrollToSection(currentSection.value + 1)
      else scrollToSection(currentSection.value - 1)
    }
  }

  onMounted(() => {
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('keydown', handleKeydown)
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
  })

  onUnmounted(() => {
    clearTimeout(scrollTimer)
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
