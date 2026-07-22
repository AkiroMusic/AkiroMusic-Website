import { ref, computed, onUnmounted } from 'vue'

const FFT_SIZE = 256
const FREQUENCY_BIN_COUNT = FFT_SIZE / 2

export function useAudioEngine() {
  // --- Reactive state ---
  const isPlaying = ref(false)
  const _volume = ref(0.8)
  const currentTime = ref(0)
  const duration = ref(0)
  const audioData = ref(new Uint8Array(FREQUENCY_BIN_COUNT))
  const waveformData = ref(new Uint8Array(FREQUENCY_BIN_COUNT))

  // Writable computed: setting volume.value syncs to audio element
  const volume = computed({
    get: () => _volume.value,
    set: (val) => {
      _volume.value = val
      if (audioEl) {
        audioEl.volume = val
      }
    }
  })

  // --- Internal state ---
  let audioContext = null
  let analyserNode = null
  let gainNode = null
  let mediaSource = null
  let audioEl = null
  let rAFId = null
  let isCleanedUp = false

  // --- AudioContext initialization (lazy, must be called from user gesture) ---
  async function initAudio() {
    if (audioContext) return

    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)()

      analyserNode = audioContext.createAnalyser()
      analyserNode.fftSize = FFT_SIZE

      gainNode = audioContext.createGain()
      gainNode.gain.value = 1.0 // Pass-through: volume controlled by audioEl

      analyserNode.connect(gainNode)
      gainNode.connect(audioContext.destination)
    } catch (err) {
      audioContext = null
      analyserNode = null
      gainNode = null
      throw new Error(`Failed to initialize AudioContext: ${err.message}`)
    }
  }

  // --- Track loading (streaming — starts playing as soon as buffer is ready) ---
  async function loadTrack(url) {
    if (!audioContext) {
      throw new Error('AudioContext not initialized. Call initAudio() first.')
    }

    stopPlayback()

    // Destroy previous audio element
    if (audioEl) {
      audioEl.pause()
      audioEl.removeAttribute('src')
      audioEl.load()
      audioEl = null
    }

    if (mediaSource) {
      try { mediaSource.disconnect() } catch { /* already disconnected */ }
      mediaSource = null
    }

    // Create a new <audio> element for streaming
    audioEl = new Audio()
    audioEl.preload = 'auto'
    audioEl.volume = _volume.value

    // Connect to Web Audio API for visualizer data
    mediaSource = audioContext.createMediaElementSource(audioEl)
    mediaSource.connect(analyserNode)

    // Load metadata for duration
    return new Promise((resolve, reject) => {
      audioEl.addEventListener('loadedmetadata', () => {
        duration.value = audioEl.duration
        currentTime.value = 0
        audioData.value = new Uint8Array(FREQUENCY_BIN_COUNT)
        waveformData.value = new Uint8Array(FREQUENCY_BIN_COUNT)
        resolve()
      }, { once: true })

      audioEl.addEventListener('error', (e) => {
        reject(new Error(`Failed to load track: ${audioEl.error?.message || e.message}`))
      }, { once: true })

      audioEl.src = url
      audioEl.load()
    })
  }

  // --- Internal: stop current playback ---
  function stopPlayback() {
    if (rAFId) {
      cancelAnimationFrame(rAFId)
      rAFId = null
    }

    if (audioEl) {
      audioEl.pause()
    }

    isPlaying.value = false
  }

  // --- Playback controls ---
  async function play() {
    if (!audioContext || !analyserNode) {
      throw new Error('AudioContext not initialized. Call initAudio() first.')
    }

    if (!audioEl) {
      throw new Error('No track loaded. Call loadTrack() first.')
    }

    if (isPlaying.value) return

    // Resume context if suspended (autoplay policy)
    if (audioContext.state === 'suspended') {
      await audioContext.resume()
    }

    await audioEl.play()
    isPlaying.value = true

    // When track ends naturally
    audioEl.onended = () => {
      if (isPlaying.value) {
        isPlaying.value = false
        currentTime.value = duration.value
        cancelAnimationFrame(rAFId)
        rAFId = null
      }
    }

    startAnimationLoop()
  }

  function pause() {
    if (!isPlaying.value || !audioEl) return

    audioEl.pause()
    isPlaying.value = false

    if (rAFId) {
      cancelAnimationFrame(rAFId)
      rAFId = null
    }
  }

  async function toggle() {
    if (isPlaying.value) {
      pause()
    } else {
      await play()
    }
  }

  function seek(time) {
    if (!audioEl) return

    const clampedTime = Math.max(0, Math.min(time, duration.value))
    audioEl.currentTime = clampedTime
    currentTime.value = clampedTime
  }

  // --- Animation frame loop (reads analyser data) ---
  function startAnimationLoop() {
    function tick() {
      if (!analyserNode || !isPlaying.value) return

      analyserNode.getByteFrequencyData(audioData.value)
      analyserNode.getByteTimeDomainData(waveformData.value)

      // Sync currentTime from audio element
      if (audioEl) {
        currentTime.value = audioEl.currentTime
      }

      rAFId = requestAnimationFrame(tick)
    }

    rAFId = requestAnimationFrame(tick)
  }

  // --- Cleanup ---
  function cleanup() {
    if (isCleanedUp) return
    isCleanedUp = true

    stopPlayback()

    if (audioEl) {
      audioEl.pause()
      audioEl.removeAttribute('src')
      audioEl.load()
      audioEl = null
    }

    if (mediaSource) {
      try { mediaSource.disconnect() } catch { /* already disconnected */ }
      mediaSource = null
    }

    if (analyserNode) {
      try { analyserNode.disconnect() } catch { /* already disconnected */ }
      analyserNode = null
    }

    if (gainNode) {
      try { gainNode.disconnect() } catch { /* already disconnected */ }
      gainNode = null
    }

    if (audioContext) {
      audioContext.close().catch(() => {})
      audioContext = null
    }

    currentTime.value = 0
    duration.value = 0
    audioData.value = new Uint8Array(FREQUENCY_BIN_COUNT)
    waveformData.value = new Uint8Array(FREQUENCY_BIN_COUNT)
  }

  // Auto-cleanup on component unmount
  onUnmounted(() => {
    cleanup()
  })

  return {
    isPlaying,
    volume,
    currentTime,
    duration,
    audioData,
    waveformData,
    initAudio,
    loadTrack,
    play,
    pause,
    toggle,
    seek,
    cleanup
  }
}
