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

  // Writable computed: setting volume.value syncs to gain node
  const volume = computed({
    get: () => _volume.value,
    set: (val) => {
      _volume.value = val
      if (gainNode) {
        gainNode.gain.value = val
      }
    }
  })

  // --- Internal state ---
  let audioContext = null
  let analyserNode = null
  let gainNode = null
  let sourceNode = null
  let audioBuffer = null
  let rAFId = null
  let isCleanedUp = false
  let playbackStartTime = 0
  let playbackStartOffset = 0

  // --- AudioContext initialization (lazy, must be called from user gesture) ---
  async function initAudio() {
    if (audioContext) return

    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)()

      analyserNode = audioContext.createAnalyser()
      analyserNode.fftSize = FFT_SIZE

      gainNode = audioContext.createGain()
      gainNode.gain.value = _volume.value

      analyserNode.connect(gainNode)
      gainNode.connect(audioContext.destination)
    } catch (err) {
      audioContext = null
      analyserNode = null
      gainNode = null
      throw new Error(`Failed to initialize AudioContext: ${err.message}`)
    }
  }

  // --- Track loading ---
  async function loadTrack(url) {
    if (!audioContext) {
      throw new Error('AudioContext not initialized. Call initAudio() first.')
    }

    stopPlayback()

    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch audio from ${url}`)
      }

      const arrayBuffer = await response.arrayBuffer()
      const decodedBuffer = await audioContext.decodeAudioData(arrayBuffer)

      duration.value = decodedBuffer.duration
      currentTime.value = 0
      audioData.value = new Uint8Array(FREQUENCY_BIN_COUNT)
      waveformData.value = new Uint8Array(FREQUENCY_BIN_COUNT)

      audioBuffer = decodedBuffer
    } catch (err) {
      duration.value = 0
      currentTime.value = 0
      throw new Error(`Failed to load track: ${err.message}`)
    }
  }

  // --- Internal: stop current playback and clean up source ---
  function stopPlayback() {
    if (rAFId) {
      cancelAnimationFrame(rAFId)
      rAFId = null
    }

    if (sourceNode) {
      try {
        sourceNode.stop()
        sourceNode.disconnect()
      } catch {
        // Source may have already stopped
      }
      sourceNode = null
    }

    isPlaying.value = false
  }

  // --- Playback controls ---
  async function play() {
    if (!audioContext || !analyserNode) {
      throw new Error('AudioContext not initialized. Call initAudio() first.')
    }

    if (!audioBuffer) {
      throw new Error('No track loaded. Call loadTrack() first.')
    }

    if (isPlaying.value) return

    // Resume context if suspended (autoplay policy)
    if (audioContext.state === 'suspended') {
      await audioContext.resume()
    }

    // Create a fresh buffer source (each can only start once)
    const newSource = audioContext.createBufferSource()
    newSource.buffer = audioBuffer
    newSource.connect(analyserNode)

    const offset = currentTime.value
    newSource.start(0, offset)

    sourceNode = newSource
    isPlaying.value = true

    playbackStartTime = audioContext.currentTime
    playbackStartOffset = offset

    sourceNode.onended = () => {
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
    if (!isPlaying.value || !audioContext) return

    // Capture current position before stopping
    currentTime.value = playbackStartOffset + (audioContext.currentTime - playbackStartTime)

    stopPlayback()
  }

  async function toggle() {
    if (isPlaying.value) {
      pause()
    } else {
      await play()
    }
  }

  function seek(time) {
    const clampedTime = Math.max(0, Math.min(time, duration.value))
    currentTime.value = clampedTime

    if (isPlaying.value && audioContext) {
      const wasPlaying = isPlaying.value
      stopPlayback()

      if (wasPlaying && audioBuffer) {
        const newSource = audioContext.createBufferSource()
        newSource.buffer = audioBuffer
        newSource.connect(analyserNode)
        newSource.start(0, clampedTime)

        sourceNode = newSource
        isPlaying.value = true

        playbackStartTime = audioContext.currentTime
        playbackStartOffset = clampedTime

        sourceNode.onended = () => {
          if (isPlaying.value) {
            isPlaying.value = false
            currentTime.value = duration.value
            cancelAnimationFrame(rAFId)
            rAFId = null
          }
        }

        startAnimationLoop()
      }
    }
  }

  // --- Animation frame loop ---
  function startAnimationLoop() {
    function tick() {
      if (!analyserNode || !isPlaying.value) return

      analyserNode.getByteFrequencyData(audioData.value)
      analyserNode.getByteTimeDomainData(waveformData.value)

      if (audioContext) {
        const elapsed = audioContext.currentTime - playbackStartTime
        currentTime.value = playbackStartOffset + elapsed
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

    if (sourceNode) {
      try { sourceNode.disconnect() } catch { /* already disconnected */ }
      sourceNode = null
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

    audioBuffer = null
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
