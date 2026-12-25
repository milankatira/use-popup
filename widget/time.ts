/** Turns milliseconds into a short label: now, 5s, 12m or 3h. */
export function formatRelativeTime(ms: number) {
  const seconds = Math.floor(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (ms < 1000) return 'now'
  if (seconds < 60) return `${seconds}s`
  if (minutes < 60) return `${minutes}m`
  return `${hours}h`
}
