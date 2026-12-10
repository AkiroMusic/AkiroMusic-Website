import { ref, computed, onMounted, onUnmounted } from 'vue'
import { sections as siteSections } from '../data/site'

export function useScroll() {
  const currentSection = ref(0)
  const isScrolling = ref(false)
  const scrollDirection = ref(null)
  const isAtTop = computed(() => currentSection.value === 0)
  const isAtBottom = computed(() => currentSection.value === siteSections.length - 1)
  const entries = new Map()
  const historyKey = '__akiroScrollEntry'
  // Only genuine text entry keeps native wheel/keyboard scrolling; the original site
  // turned pages from every other surface, and that is the feel being carried over.
  const textControls = 'input, textarea, select, [contenteditable]'
  const keyControls = `${textControls}, [role="slider"]`
  const pageKeys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp']
  let frameId = null
  let historyFrameId = null
  let settleTimer
  let sectionElements = []
  let motionQuery
  let previousRestoration
  let currentEntry
  let entryId = 0
  let traversalUrl = null
  let hasInteracted = false
  let restoring = false
  let mounted = false

  // --- Full-page glide: one gesture turns one page, like the original site ---
  const glideDuration = 650
  // Sub-pixel rounding and superseded smooth scrolls can stop a few px short of the
  // exact landing; anything within this band still counts as "arrived".
  const arrivalTolerance = 8
  const glide = { active: false, frameId: null, pending: null, settleTimer: null, from: 0, to: 0, lastY: 0, start: 0 }

  const cubicBezier = (x1, y1, x2, y2) => {
    const cx = 3 * x1
    const bx = 3 * (x2 - x1) - cx
    const ax = 1 - cx - bx
    const cy = 3 * y1
    const by = 3 * (y2 - y1) - cy
    const ay = 1 - cy - by
    const sampleX = t => ((ax * t + bx) * t + cx) * t
    const slopeX = t => (3 * ax * t + 2 * bx) * t + cx
    return x => {
      if (x <= 0) return 0
      if (x >= 1) return 1
      let t = x
      for (let i = 0; i < 8; i += 1) {
        const error = sampleX(t) - x
        if (Math.abs(error) < 1e-5) break
        const slope = slopeX(t)
        if (Math.abs(slope) < 1e-6) break
        t -= error / slope
      }
      return ((ay * t + by) * t + cy) * t
    }
  }
  // Matches the original container transition: cubic-bezier(0.25, 1, 0.5, 1).
  const easePageTurn = cubicBezier(0.25, 1, 0.5, 1)

  const killGlide = () => {
    if (glide.frameId !== null) cancelAnimationFrame(glide.frameId)
    glide.frameId = null
    glide.active = false
    glide.pending = null
    if (glide.settleTimer !== null) {
      clearTimeout(glide.settleTimer)
      glide.settleTimer = null
    }
  }
  const cancelHistoryFrame = () => {
    if (historyFrameId !== null) cancelAnimationFrame(historyFrameId)
    historyFrameId = null
    restoring = false
  }
  const sectionTop = index => {
    const element = sectionElements[index]
    const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
    const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0
    return Math.max(0, Math.min(
      window.scrollY + element.getBoundingClientRect().top - padding - margin,
      document.documentElement.scrollHeight - window.innerHeight
    ))
  }
  const savePosition = () => {
    if (!currentEntry || restoring) return
    // A smooth navigation that has arrived hands control to the reader; one that was
    // interrupted mid-flight retains its intended Forward destination.
    if (currentEntry.target !== null) {
      if (Math.abs(window.scrollY - sectionTop(currentEntry.target)) <= arrivalTolerance) currentEntry.arrived = true
      else if (!currentEntry.arrived) return
      currentEntry.target = null
    }
    currentEntry.left = window.scrollX
    currentEntry.top = window.scrollY
  }
  const registerEntry = (target = null, push = false, hash) => {
    const key = `${performance.timeOrigin}-${++entryId}`
    const state = { ...window.history.state, [historyKey]: key }
    if (push) window.history.pushState(state, '', hash)
    else window.history.replaceState(state, '')
    currentEntry = { left: window.scrollX, top: window.scrollY, target, arrived: false }
    entries.set(key, currentEntry)
  }
  const stopScroll = () => {
    window.scrollTo({ left: window.scrollX, top: window.scrollY, behavior: 'instant' })
  }

  const updateCurrentSection = () => {
    frameId = null
    const headerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 80
    const readingLine = headerHeight + Math.min(window.innerHeight * 0.25, 180)
    let activeIndex = 0
    sectionElements.forEach((element, index) => {
      if (element.getBoundingClientRect().top <= readingLine) activeIndex = index
    })
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) activeIndex = siteSections.length - 1
    currentSection.value = activeIndex
    savePosition()
  }

  const handleScroll = () => {
    if (frameId === null) frameId = requestAnimationFrame(updateCurrentSection)
    isScrolling.value = true
    clearTimeout(settleTimer)
    settleTimer = setTimeout(() => { isScrolling.value = false; savePosition() }, 120)
  }
  const handleResize = () => { killGlide(); handleScroll() }

  // Where a directional page turn should land. Sections taller than the viewport stay
  // freely readable inside; a page turn only happens once their edge has been reached,
  // and the document ends fall back to native scrolling.
  const turnDestination = direction => {
    const anchor = currentSection.value
    const element = sectionElements[anchor]
    if (element) {
      const rect = element.getBoundingClientRect()
      const oversized = rect.height > window.innerHeight + 2
      if (direction === 'down') {
        if (oversized && rect.bottom > window.innerHeight + 4) return null
      } else if (oversized && rect.top < -4) return null
    }
    const scrollY = window.scrollY
    let destination = null
    if (direction === 'down') {
      for (let index = anchor; index < sectionElements.length; index += 1) {
        if (sectionTop(index) > scrollY + 4) { destination = index; break }
      }
    } else {
      for (let index = anchor; index >= 0; index -= 1) {
        if (sectionTop(index) < scrollY - 4) { destination = index; break }
      }
    }
    return destination === null ? null : sectionTop(destination)
  }

  const glideStep = now => {
    // If the position moved since our last written frame, the reader (scrollbar,
    // touch drag, find-in-page) took over mid-turn; yield instead of yanking back.
    if (Math.abs(window.scrollY - glide.lastY) > 2) {
      killGlide()
      return
    }
    const progress = Math.min(1, (now - glide.start) / glideDuration)
    const y = glide.from + (glide.to - glide.from) * easePageTurn(progress)
    window.scrollTo(0, y)
    glide.lastY = y
    if (progress < 1) {
      glide.frameId = requestAnimationFrame(glideStep)
      return
    }
    glide.frameId = null
    finishGlide()
  }
  const finishGlide = () => {
    glide.active = false
    isScrolling.value = false
    savePosition()
    // Continued input during a page turn queues exactly one more page, like the original.
    if (glide.pending) {
      const direction = glide.pending
      glide.pending = null
      glide.settleTimer = setTimeout(() => {
        glide.settleTimer = null
        turn(direction)
      }, 200)
    }
  }
  const glideTo = top => {
    if (glide.active || !mounted) return false
    const from = window.scrollY
    const destination = Math.max(0, Math.min(top, document.documentElement.scrollHeight - window.innerHeight))
    if (Math.abs(destination - from) < 2) return false
    glide.active = true
    glide.from = from
    glide.to = destination
    glide.lastY = from
    glide.start = performance.now()
    hasInteracted = true
    isScrolling.value = true
    glide.frameId = requestAnimationFrame(glideStep)
    return true
  }
  const turn = direction => {
    scrollDirection.value = direction
    const top = turnDestination(direction)
    return top === null ? false : glideTo(top)
  }
  // Reader input hands control over from any pending smooth navigation.
  const takeControl = () => {
    cancelHistoryFrame()
    if (currentEntry && currentEntry.target !== null) currentEntry.target = null
    savePosition()
  }

  // One gesture = one page turn. Wheel momentum arrives as a rapid event stream, so
  // events inside the gesture window never start or queue another turn on their own;
  // only a deliberate flick after the window counts as a new gesture.
  const gestureGapMs = 200
  let lastWheelAt = 0
  let burstTurned = false

  const handleWheel = event => {
    if (!mounted || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.target.closest?.(textControls)) return
    if (Math.abs(event.deltaY) < Math.abs(event.deltaX)) return
    if (motionQuery.matches) return
    const direction = event.deltaY > 0 ? 'down' : 'up'
    const now = performance.now()
    const continuing = now - lastWheelAt < gestureGapMs
    lastWheelAt = now
    if (glide.active) {
      event.preventDefault()
      if (!continuing) {
        glide.pending = direction
        burstTurned = true
      }
      return
    }
    if (continuing) {
      // The rest of a gesture that already turned stays inert — momentum cannot chain pages.
      if (burstTurned) {
        event.preventDefault()
        return
      }
      // A native gesture re-checks the edge as its momentum scrolls: the moment the
      // section's end comes into view it turns once, then the burst stays inert.
      const top = turnDestination(direction)
      if (top === null) return
      event.preventDefault()
      burstTurned = true
      takeControl()
      glideTo(top)
      return
    }
    burstTurned = false
    takeControl()
    const top = turnDestination(direction)
    if (top === null) return
    // The page turn takes over before the browser's own wheel scroll can also move.
    event.preventDefault()
    burstTurned = true
    glideTo(top)
  }

  let touchStartY = null
  let touchHijacked = false
  let touchTarget = null
  const handleTouchStart = event => {
    if (!mounted || glide.active) {
      touchStartY = null
      return
    }
    touchStartY = event.touches[0]?.clientY ?? null
    touchHijacked = false
    touchTarget = event.target
  }
  const handleTouchMove = event => {
    if (touchStartY === null || !mounted || motionQuery.matches) return
    if (touchHijacked) {
      event.preventDefault()
      return
    }
    if (glide.active) return
    const delta = touchStartY - event.touches[0].clientY
    if (Math.abs(delta) < 12) return
    if (touchTarget?.closest?.(textControls)) return
    const direction = delta > 0 ? 'down' : 'up'
    if (turnDestination(direction) === null) return
    event.preventDefault()
    touchHijacked = true
  }
  const handleTouchEnd = event => {
    if (touchStartY === null || !mounted) {
      touchStartY = null
      touchHijacked = false
      return
    }
    const startY = touchStartY
    const endY = event.changedTouches[0]?.clientY ?? startY
    const delta = startY - endY
    const hijacked = touchHijacked
    touchStartY = null
    touchHijacked = false
    if (!hijacked || Math.abs(delta) < 50 || motionQuery.matches) return
    const direction = delta > 0 ? 'down' : 'up'
    if (glide.active) {
      glide.pending = direction
      return
    }
    takeControl()
    turn(direction)
  }

  const handleKeydown = event => {
    if (!mounted || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    if (!pageKeys.includes(event.key)) return
    if (event.target.closest?.(keyControls)) return
    if (motionQuery.matches) return
    const direction = event.key === 'ArrowDown' || event.key === 'PageDown' ? 'down' : 'up'
    if (glide.active) {
      event.preventDefault()
      glide.pending = direction
      return
    }
    takeControl()
    const top = turnDestination(direction)
    if (top === null) return
    event.preventDefault()
    glideTo(top)
  }

  const scrollToSection = (index, options = {}) => {
    const element = sectionElements[index]
    if (!element) return false
    hasInteracted = true
    killGlide()
    // Freeze the outgoing entry before pushState can associate a pending animation with it.
    stopScroll()
    savePosition()
    scrollDirection.value = index > currentSection.value ? 'down' : 'up'
    const hash = `#${siteSections[index].id}`
    if (options.history !== false && window.location.hash !== hash) registerEntry(index, true, hash)
    else if (currentEntry) currentEntry.target = index
    const top = sectionTop(index)
    if (motionQuery.matches) {
      window.scrollTo(0, top)
      savePosition()
    } else {
      glideTo(top)
    }
    if (options.focus !== false) element.focus({ preventScroll: true })
    return true
  }

  const hashIndex = () => {
    const aliases = { 'about-us': 'about', register: 'platforms', links: 'platforms' }
    const hash = window.location.hash.slice(1)
    return siteSections.findIndex(section => section.id === (aliases[hash] ?? hash))
  }
  const followHash = () => {
    const index = hashIndex()
    if (index >= 0) scrollToSection(index, { behavior: 'instant', focus: false, history: false })
  }
  const restoreEntry = () => {
    killGlide()
    const entry = currentEntry
    const left = entry.left
    const top = entry.target === null ? entry.top : sectionTop(entry.target)
    restoring = true
    const restore = () => window.scrollTo({ left, top, behavior: 'instant' })
    restore()
    // Keep an immutable destination while old compositor frames and fragment handling finish.
    historyFrameId = requestAnimationFrame(() => {
      restore()
      historyFrameId = requestAnimationFrame(() => {
        historyFrameId = null
        restore()
        entry.left = left
        entry.top = top
        if (Math.abs(window.scrollY - top) <= arrivalTolerance) entry.target = null
        restoring = false
        handleScroll()
      })
    })
  }
  const handlePopstate = event => {
    hasInteracted = true
    killGlide()
    savePosition()
    stopScroll()
    traversalUrl = window.location.href
    const entry = entries.get(event.state?.[historyKey])
    if (entry) currentEntry = entry
    else registerEntry(hashIndex() >= 0 ? hashIndex() : null)
    restoreEntry()
  }
  const handleHashchange = () => {
    if (traversalUrl === window.location.href) { traversalUrl = null; return }
    hasInteracted = true
    killGlide()
    savePosition()
    registerEntry(hashIndex() >= 0 ? hashIndex() : null)
    restoreEntry()
  }
  const followInitialHash = () => {
    if (hasInteracted) return
    followHash()
    hasInteracted = false
  }

  onMounted(() => {
    sectionElements = siteSections.map(section => document.getElementById(section.id)).filter(Boolean)
    motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    mounted = true
    previousRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    registerEntry()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: false })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })
    window.addEventListener('keydown', handleKeydown)
    window.addEventListener('popstate', handlePopstate)
    window.addEventListener('hashchange', handleHashchange)
    window.addEventListener('load', followInitialHash, { once: true })
    followInitialHash()
    updateCurrentSection()
  })
  onUnmounted(() => {
    mounted = false
    if (frameId !== null) cancelAnimationFrame(frameId)
    killGlide()
    cancelHistoryFrame()
    clearTimeout(settleTimer)
    window.history.scrollRestoration = previousRestoration
    window.removeEventListener('scroll', handleScroll)
    window.removeEventListener('resize', handleResize)
    window.removeEventListener('wheel', handleWheel)
    window.removeEventListener('touchstart', handleTouchStart)
    window.removeEventListener('touchmove', handleTouchMove)
    window.removeEventListener('touchend', handleTouchEnd)
    window.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('popstate', handlePopstate)
    window.removeEventListener('hashchange', handleHashchange)
    window.removeEventListener('load', followInitialHash)
  })
  return { currentSection, scrollToSection, isScrolling, scrollDirection, isAtTop, isAtBottom }
}
