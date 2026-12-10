import { ref, computed, onUnmounted } from 'vue'

const FFT_SIZE = 256
const FREQUENCY_BIN_COUNT = FFT_SIZE / 2
const LOAD_TIMEOUT_MS = 30000

export function useAudioEngine() {
  const isPlaying = ref(false)
  const isLoading = ref(false)
  const error = ref(null)
  const currentTrackUrl = ref('')
  const currentTrack = ref(null)
  const currentTime = ref(0)
  const duration = ref(0)
  const audioData = ref(new Uint8Array(FREQUENCY_BIN_COUNT))
  const waveformData = ref(new Uint8Array(FREQUENCY_BIN_COUNT).fill(128))
  const storedVolume = ref(0.8)

  let audioContext = null
  let analyserNode = null
  let gainNode = null
  let activeTrack = null
  let playAttempt = null
  let playbackWanted = false
  let animationId = null
  let disposed = false

  const volume = computed({
    get: () => storedVolume.value,
    set: (value) => {
      const number = Number(value)
      if (!Number.isFinite(number)) return
      storedVolume.value = Math.max(0, Math.min(1, number))
      if (activeTrack) activeTrack.element.volume = storedVolume.value
    }
  })

  function isCurrent(track) {
    return !disposed && activeTrack === track
  }

  function resetAnalysis() {
    audioData.value = new Uint8Array(FREQUENCY_BIN_COUNT)
    waveformData.value = new Uint8Array(FREQUENCY_BIN_COUNT).fill(128)
  }

  function stopAnalysis() {
    if (animationId !== null) cancelAnimationFrame(animationId)
    animationId = null
  }

  function syncTime(track) {
    if (!isCurrent(track)) return
    const time = track.element.currentTime
    currentTime.value = Number.isFinite(time) ? Math.max(0, time) : 0
  }

  function canAnalyse() {
    return !disposed && activeTrack && analyserNode && isPlaying.value &&
      !isLoading.value && !activeTrack.element.paused &&
      (typeof document === 'undefined' || !document.hidden)
  }

  function analyse() {
    animationId = null
    if (!canAnalyse()) return
    analyserNode.getByteFrequencyData(audioData.value)
    analyserNode.getByteTimeDomainData(waveformData.value)
    syncTime(activeTrack)
    syncAnalysis()
  }

  function syncAnalysis() {
    if (!canAnalyse()) stopAnalysis()
    else if (animationId === null) animationId = requestAnimationFrame(analyse)
  }

  function disconnect(node) {
    try { node?.disconnect() } catch { /* A released node may already be disconnected. */ }
  }

  function closeContext(context) {
    try { Promise.resolve(context?.close()).catch(() => {}) } catch { /* Already closed. */ }
  }

  function ensureAudio() {
    if (disposed) return false
    if (audioContext) return true
    let context
    let analyser
    let gain
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (!AudioContextClass) throw new Error('Audio playback is unavailable in this browser.')
      context = new AudioContextClass()
      analyser = context.createAnalyser()
      analyser.fftSize = FFT_SIZE
      gain = context.createGain()
      gain.gain.value = 1
      analyser.connect(gain)
      gain.connect(context.destination)
      audioContext = context
      analyserNode = analyser
      gainNode = gain
      return true
    } catch (cause) {
      disconnect(analyser)
      disconnect(gain)
      closeContext(context)
      error.value = cause?.message || 'Unable to initialize audio playback.'
      return false
    }
  }

  async function initAudio() {
    return ensureAudio()
  }

  function finishPlay(attempt, success) {
    if (!attempt || attempt.settled) return
    attempt.settled = true
    if (playAttempt === attempt) playAttempt = null
    attempt.resolve(success)
  }

  function settleLoad(track, success) {
    if (track.timeout !== null) clearTimeout(track.timeout)
    track.timeout = null
    if (track.resolveLoad) {
      track.resolveLoad(success)
      track.resolveLoad = null
    }
  }

  // Release listeners before resetting src: the browser may dispatch abort/pause events.
  function releaseTrack() {
    const track = activeTrack
    activeTrack = null
    playbackWanted = false
    finishPlay(playAttempt, false)
    stopAnalysis()
    if (track) {
      settleLoad(track, false)
      track.listeners.forEach(([name, listener]) => track.element.removeEventListener(name, listener))
      track.element.pause()
      disconnect(track.source)
      track.element.removeAttribute('src')
      track.element.load()
    }
    isPlaying.value = false
    isLoading.value = false
    currentTrackUrl.value = ''
    currentTrack.value = null
    currentTime.value = 0
    duration.value = 0
    resetAnalysis()
  }

  function failTrack(track, message) {
    if (!isCurrent(track)) return
    releaseTrack()
    error.value = message
  }

  // Every load owns its element and completion promise; superseded loads resolve false.
  function loadTrack(url) {
    if (disposed) return Promise.resolve(false)
    releaseTrack()
    error.value = null
    if (typeof url !== 'string' || !url.trim()) {
      error.value = 'Choose a valid audio track.'
      return Promise.resolve(false)
    }

    let track
    try {
      const element = new Audio()
      element.preload = 'metadata'
      element.volume = storedVolume.value
      track = { element, source: null, listeners: [], loaded: false, timeout: null, resolveLoad: null }
      const result = new Promise((resolve) => { track.resolveLoad = resolve })
      activeTrack = track
      currentTrackUrl.value = url.trim()
      currentTrack.value = { url: currentTrackUrl.value, title: '', artist: '', cover: '' }
      isLoading.value = true

      const listen = (name, handler) => {
        const listener = () => { if (isCurrent(track)) handler() }
        track.listeners.push([name, listener])
        element.addEventListener(name, listener)
      }
      const updateDuration = () => {
        duration.value = Number.isFinite(element.duration) ? Math.max(0, element.duration) : 0
      }
      listen('loadedmetadata', () => {
        track.loaded = true
        updateDuration()
        syncTime(track)
        isLoading.value = playbackWanted && !isPlaying.value
        settleLoad(track, true)
      })
      listen('durationchange', updateDuration)
      listen('timeupdate', () => syncTime(track))
      listen('playing', () => {
        if (!playbackWanted) { element.pause(); return }
        isPlaying.value = true
        isLoading.value = false
        syncAnalysis()
      })
      listen('waiting', () => {
        isLoading.value = playbackWanted
        syncAnalysis()
      })
      listen('pause', () => {
        if (!element.paused) return
        playbackWanted = false
        finishPlay(playAttempt, false)
        isPlaying.value = false
        isLoading.value = !track.loaded
        syncTime(track)
        stopAnalysis()
        resetAnalysis()
      })
      listen('ended', () => {
        playbackWanted = false
        finishPlay(playAttempt, false)
        isPlaying.value = false
        isLoading.value = false
        currentTime.value = duration.value
        stopAnalysis()
        resetAnalysis()
      })
      listen('error', () => {
        failTrack(track, element.error?.message || 'Unable to load or decode this audio track.')
      })
      track.timeout = setTimeout(() => {
        failTrack(track, 'The audio track took too long to load. Please try again.')
      }, LOAD_TIMEOUT_MS)
      element.src = currentTrackUrl.value
      element.load()
      return result
    } catch (cause) {
      if (track && isCurrent(track)) failTrack(track, cause?.message || 'Unable to load this audio track.')
      else error.value = cause?.message || 'Unable to load this audio track.'
      return Promise.resolve(false)
    }
  }

  function play() {
    const track = activeTrack
    if (disposed || !track) return Promise.resolve(false)
    if (playAttempt) return playAttempt.promise
    if (isPlaying.value && playbackWanted) return Promise.resolve(true)

    const attempt = { settled: false, resolve: null, promise: null }
    attempt.promise = new Promise((resolve) => { attempt.resolve = resolve })
    playAttempt = attempt
    playbackWanted = true
    isLoading.value = true
    error.value = null

    const failed = (cause) => {
      if (!isCurrent(track) || playAttempt !== attempt) return
      playbackWanted = false
      // Invalidate before pause so its event cannot settle or overwrite this failure.
      finishPlay(attempt, false)
      track.element.pause()
      isPlaying.value = false
      isLoading.value = !track.loaded
      stopAnalysis()
      resetAnalysis()
      error.value = cause?.message || 'Unable to start playback. Please try again.'
    }
    const pending = []
    try {
      if (!ensureAudio()) throw new Error(error.value)
      if (!track.source) {
        track.source = audioContext.createMediaElementSource(track.element)
        track.source.connect(analyserNode)
      }
      // Both calls stay inside the user gesture, including on browsers with strict autoplay rules.
      if (audioContext.state === 'suspended') pending.push(audioContext.resume())
      pending.push(track.element.play())
      Promise.all(pending).then(() => {
        if (!isCurrent(track) || playAttempt !== attempt) {
          if (!isCurrent(track) || !playbackWanted) track.element.pause()
          return
        }
        isPlaying.value = true
        isLoading.value = false
        syncTime(track)
        syncAnalysis()
        finishPlay(attempt, true)
      }).catch(failed)
    } catch (cause) {
      pending.forEach((promise) => Promise.resolve(promise).catch(() => {}))
      failed(cause)
    }
    return attempt.promise
  }

  function pause() {
    playbackWanted = false
    finishPlay(playAttempt, false)
    if (activeTrack) {
      activeTrack.element.pause()
      syncTime(activeTrack)
    }
    isPlaying.value = false
    isLoading.value = !!activeTrack && !activeTrack.loaded
    stopAnalysis()
    resetAnalysis()
    return true
  }

  function toggle() {
    if (playbackWanted || isPlaying.value) return Promise.resolve(pause())
    return play()
  }

  function seek(time) {
    const number = Number(time)
    if (!activeTrack?.loaded || !Number.isFinite(number) || duration.value <= 0) return false
    const target = Math.max(0, Math.min(number, duration.value))
    try {
      activeTrack.element.currentTime = target
      currentTime.value = target
      return true
    } catch {
      return false
    }
  }

  // Passing a URL is optional for legacy callers; it guards metadata from stale callers.
  function _setTrackInfo(info, expectedUrl = info?.url || currentTrackUrl.value) {
    if (!currentTrack.value || !info || expectedUrl !== currentTrackUrl.value) return false
    const next = { ...currentTrack.value }
    for (const key of ['title', 'artist', 'cover']) {
      if (info[key] !== undefined) next[key] = String(info[key] ?? '')
    }
    currentTrack.value = next
    return true
  }

  function cleanup() {
    if (disposed) return
    releaseTrack()
    disposed = true
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', syncAnalysis)
    disconnect(analyserNode)
    disconnect(gainNode)
    closeContext(audioContext)
    analyserNode = null
    gainNode = null
    audioContext = null
    error.value = null
  }

  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', syncAnalysis)
  onUnmounted(cleanup)

  return {
    isPlaying, isLoading, error, currentTrackUrl, currentTrack,
    volume, currentTime, duration, audioData, waveformData,
    initAudio, loadTrack, play, pause, toggle, seek, cleanup, _setTrackInfo,
    get _trackInfo() { return currentTrack.value }
  }
}
