/** Prisma stores these as 32-bit integers, and browser timers stop at the same limit. */
const MAX_MS = 2_147_483_647

/** Turns typed text such as "1.2" into whole milliseconds, or null when it is not a usable number. */
export function parseTime(text: string, unitMs: number): number | null {
  const value = text.trim().replace(',', '.')
  if (!/^(\d+\.?\d*|\.\d+)$/.test(value)) return null
  const ms = Math.round(Number(value) * unitMs)
  return ms <= MAX_MS ? ms : null
}

export const formatTime = (ms: number, unitMs: number) => String(ms / unitMs)
