/**
 * Shared utility helpers for the AkiroMusic website.
 */

/**
 * Truncate text to a maximum length, appending ellipsis if needed.
 * @param {string} text - The text to truncate
 * @param {number} maxLength - Maximum character length (default 120)
 * @returns {string} Truncated text with ellipsis or original
 */
export function truncateText(text, maxLength = 120) {
  if (!text || text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + '…'
}

/**
 * Format a duration in seconds to MM:SS display string.
 * @param {number} seconds
 * @returns {string} Formatted duration (e.g. "3:45")
 */
export function formatDuration(seconds) {
  if (!seconds || !isFinite(seconds)) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

/**
 * Format a label with year extracted from an ISO date string.
 * @param {string} label - The original label string
 * @param {string} [dateString] - Optional ISO date to append year
 * @returns {string} Formatted label
 */
export function formatLabel(label, dateString) {
  if (!label) return ''
  if (!dateString) return label
  const year = new Date(dateString).getFullYear()
  return isNaN(year) ? label : `${label} · ${year}`
}

/**
 * Debounce a function call.
 * @param {Function} fn - Function to debounce
 * @param {number} ms - Milliseconds delay
 * @returns {Function} Debounced function
 */
export function debounce(fn, ms = 300) {
  let timer = null
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
      timer = null
    }, ms)
  }
}

/**
 * Clamp a number between min and max.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

/**
 * Convert a hex color string to rgba with the given opacity.
 * @param {string} hex - Hex color (e.g. '#FFB800')
 * @param {number} opacity - 0 to 1
 * @returns {string} rgba() string
 */
export function hexToRgba(hex, opacity = 1) {
  const h = hex.replace('#', '')
  const r = parseInt(h.substring(0, 2), 16)
  const g = parseInt(h.substring(2, 4), 16)
  const b = parseInt(h.substring(4, 6), 16)
  if (isNaN(r) || isNaN(g) || isNaN(b)) return `rgba(255, 184, 0, ${opacity})`
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}
