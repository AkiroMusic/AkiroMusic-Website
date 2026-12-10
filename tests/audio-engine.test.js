import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('../src/composables/useAudioEngine.js', import.meta.url), 'utf8')
  .replace(/^import .* from 'vue'\r?\n/, '')
  .replace('export function useAudioEngine', 'function useAudioEngine')

function deferred() {
  let resolve, reject
  const promise = new Promise((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}

function createHarness(t) {
  const elements = []
  const frames = new Map()
  const timers = new Map()
  const document = new EventTarget()
  document.hidden = false
  let nextId = 0
  let context

  class Media extends EventTarget {
    constructor() {
      super()
      this.paused = true
      this.currentTime = 0
      this.duration = NaN
      this.readyState = 0
      this.playCount = 0
      elements.push(this)
    }
    load() {}
    removeAttribute(name) { delete this[name] }
    pause() {
      this.paused = true
      this.dispatchEvent(new Event('pause'))
    }
    play() {
      this.playCount++
      this.paused = false
      return this.playResult || Promise.resolve()
    }
    metadata(duration = 180) {
      this.duration = duration
      this.readyState = 1
      this.dispatchEvent(new Event('loadedmetadata'))
    }
    fail() {
      this.error = { code: 3, message: 'Media decode failed' }
      this.dispatchEvent(new Event('error'))
    }
  }

  class AudioContext {
    constructor() { this.state = 'running'; context = this }
    createAnalyser() {
      return {
        connect() {}, disconnect() {},
        getByteFrequencyData(data) { data.fill(100) },
        getByteTimeDomainData(data) { data.fill(128) }
      }
    }
    createGain() { return { gain: {}, connect() {}, disconnect() {} } }
    createMediaElementSource() { return { connect() {}, disconnect() {} } }
    resume() { return this.resumeResult || Promise.resolve() }
    close() { this.state = 'closed'; return Promise.resolve() }
  }

  const audio = runInNewContext(`${source}\nuseAudioEngine()`, {
    ref: (value) => ({ value }),
    computed: ({ get, set }) => ({ get value() { return get() }, set value(value) { set(value) } }),
    onUnmounted() {},
    Audio: Media,
    window: { AudioContext },
    document,
    Uint8Array,
    requestAnimationFrame: (callback) => { const id = nextId++; frames.set(id, callback); return id },
    cancelAnimationFrame: (id) => frames.delete(id),
    setTimeout: (callback) => { const id = nextId++; timers.set(id, callback); return id },
    clearTimeout: (id) => timers.delete(id)
  })
  t.after(() => audio.cleanup())
  return {
    audio, elements, frames, document,
    get context() { return context },
    frame() {
      const pending = [...frames.values()]
      frames.clear()
      pending.forEach((callback) => callback())
    },
    expireLoads() {
      const pending = [...timers.values()]
      timers.clear()
      pending.forEach((callback) => callback())
    }
  }
}

async function ready(h, url = '/music/a.mp3') {
  await h.audio.initAudio()
  const loading = h.audio.loadTrack(url)
  h.elements.at(-1).metadata()
  return loading
}

test('loading is on demand and replacement settles the old request without stale state', async (t) => {
  const h = createHarness(t)
  await h.audio.initAudio()
  assert.equal(h.elements.length, 0)
  const first = h.audio.loadTrack('/music/a.mp3')
  const old = h.elements[0]
  assert.equal(old.preload, 'metadata')
  const second = h.audio.loadTrack('/music/b.mp3')
  h.elements[1].metadata(240)
  old.metadata(999)
  old.fail()
  assert.equal(await first, false)
  assert.equal(await second, true)
  assert.equal(h.audio.currentTrackUrl.value, '/music/b.mp3')
  assert.equal(h.audio.duration.value, 240)
  assert.equal(h.audio.isLoading.value, false)
  assert.equal(h.audio.error.value, null)
})

test('concurrent play requests share playback and keep only one analysis frame', async (t) => {
  const h = createHarness(t)
  await ready(h)
  const result = deferred()
  h.elements[0].playResult = result.promise
  const first = h.audio.play()
  const second = h.audio.play()
  result.resolve()
  await Promise.all([first, second])
  assert.equal(h.elements[0].playCount, 1)
  assert.equal(h.frames.size, 1)
  assert.equal(await first, true)
  assert.equal(await second, true)
  h.frame()
  assert.equal(h.frames.size, 1)
  h.audio.pause()
  assert.equal(h.frames.size, 0)
})

test('pausing cancels a pending play and ignores its late rejection', async (t) => {
  const h = createHarness(t)
  await ready(h)
  const result = deferred()
  h.elements[0].playResult = result.promise
  const playing = h.audio.play()
  h.audio.pause()
  result.reject(new Error('Playback interrupted'))
  assert.equal(await playing, false)
  assert.equal(h.audio.isPlaying.value, false)
  assert.equal(h.audio.isLoading.value, false)
  assert.equal(h.audio.error.value, null)
  assert.equal(h.frames.size, 0)
})

test('a late context resume cannot play a replacement track', async (t) => {
  const h = createHarness(t)
  await ready(h)
  const resume = deferred()
  h.context.state = 'suspended'
  h.context.resumeResult = resume.promise
  const playing = h.audio.play()
  const loading = h.audio.loadTrack('/music/b.mp3')
  h.elements[1].metadata(240)
  resume.resolve()
  assert.equal(await playing, false)
  assert.equal(await loading, true)
  assert.equal(h.audio.currentTrackUrl.value, '/music/b.mp3')
  assert.equal(h.elements[1].playCount, 0)
  assert.equal(h.audio.isPlaying.value, false)
  assert.equal(h.frames.size, 0)
})

test('fatal media errors clear the selected track and playback state after metadata', async (t) => {
  const h = createHarness(t)
  await ready(h)
  h.audio._setTrackInfo({ title: 'First track', artist: 'AkiroMusic' })
  await h.audio.play()
  h.elements[0].fail()
  assert.equal(h.audio.currentTrack.value, null)
  assert.equal(h.audio.currentTrackUrl.value, '')
  assert.equal(h.audio.duration.value, 0)
  assert.equal(h.audio.currentTime.value, 0)
  assert.equal(h.audio.isPlaying.value, false)
  assert.equal(h.audio.isLoading.value, false)
  assert.ok(h.audio.error.value)
  assert.equal(h.frames.size, 0)
  assert.equal(await ready(h, '/music/b.mp3'), true)
  assert.equal(h.audio.error.value, null)
})

test('blocked playback resolves false and a subsequent user retry succeeds', async (t) => {
  const h = createHarness(t)
  await ready(h)
  h.elements[0].playResult = Promise.reject(new Error('Not allowed'))
  assert.equal(await h.audio.play(), false)
  assert.equal(h.audio.isPlaying.value, false)
  assert.equal(h.audio.isLoading.value, false)
  assert.ok(h.audio.error.value)
  h.elements[0].playResult = Promise.resolve()
  assert.equal(await h.audio.play(), true)
  assert.equal(h.audio.error.value, null)
})

test('a rejected context resume stops media and clears playback loading state', async (t) => {
  const h = createHarness(t)
  await ready(h)
  h.context.state = 'suspended'
  h.context.resumeResult = Promise.reject(new Error('Resume blocked'))
  assert.equal(await h.audio.play(), false)
  assert.equal(h.elements[0].paused, true)
  assert.equal(h.audio.isPlaying.value, false)
  assert.equal(h.audio.isLoading.value, false)
  assert.ok(h.audio.error.value)
  assert.equal(h.frames.size, 0)
})

test('a media error during loading settles both load and pending playback false', async (t) => {
  const h = createHarness(t)
  await h.audio.initAudio()
  const loading = h.audio.loadTrack('/music/a.mp3')
  const result = deferred()
  h.elements[0].playResult = result.promise
  const playing = h.audio.play()
  h.elements[0].fail()
  result.reject(new Error('Media failed'))
  assert.equal(await loading, false)
  assert.equal(await playing, false)
  assert.equal(h.audio.currentTrackUrl.value, '')
  assert.equal(h.audio.isLoading.value, false)
  assert.ok(h.audio.error.value)
})

test('toggle cancels startup rather than issuing another play', async (t) => {
  const h = createHarness(t)
  await ready(h)
  const result = deferred()
  h.elements[0].playResult = result.promise
  const first = h.audio.toggle()
  assert.equal(await h.audio.toggle(), true)
  result.resolve()
  assert.equal(await first, false)
  assert.equal(h.audio.isPlaying.value, false)
  assert.equal(h.elements[0].paused, true)
})

test('hidden documents suspend analysis and visible documents restart one loop', async (t) => {
  const h = createHarness(t)
  await ready(h)
  await h.audio.play()
  h.document.hidden = true
  h.document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(h.frames.size, 0)
  h.document.hidden = false
  h.document.dispatchEvent(new Event('visibilitychange'))
  h.document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(h.frames.size, 1)
})

test('cleanup settles a pending load and prevents later state resurrection', async (t) => {
  const h = createHarness(t)
  await h.audio.initAudio()
  const loading = h.audio.loadTrack('/music/a.mp3')
  h.audio.cleanup()
  h.elements[0].metadata()
  assert.equal(await loading, false)
  assert.equal(h.audio.currentTrackUrl.value, '')
  assert.equal(h.audio.isLoading.value, false)
  assert.equal(await h.audio.loadTrack('/music/b.mp3'), false)
  assert.equal(h.elements.length, 1)
})

test('stalled metadata loads fail cleanly instead of staying pending', async (t) => {
  const h = createHarness(t)
  await h.audio.initAudio()
  const loading = h.audio.loadTrack('/music/a.mp3')
  h.expireLoads()
  assert.equal(await loading, false)
  assert.equal(h.audio.currentTrack.value, null)
  assert.equal(h.audio.isLoading.value, false)
  assert.ok(h.audio.error.value)
})

test('stale track info cannot overwrite the current track and controls reject invalid numbers', async (t) => {
  const h = createHarness(t)
  await ready(h, '/music/b.mp3')
  h.audio._setTrackInfo({ url: '/music/b.mp3', title: 'Current' })
  h.audio._setTrackInfo({ url: '/music/a.mp3', title: 'Stale' })
  assert.equal(h.audio.currentTrack.value.title, 'Current')
  h.audio.volume.value = 5
  assert.equal(h.elements[0].volume, 1)
  h.audio.volume.value = NaN
  assert.equal(h.audio.volume.value, 1)
  h.audio.seek(Infinity)
  assert.equal(h.audio.currentTime.value, 0)
  h.audio.seek(999)
  assert.equal(h.audio.currentTime.value, 180)
})
