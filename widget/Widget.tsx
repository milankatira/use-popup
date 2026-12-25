import { useEffect, useState } from 'react'
import { fetchWebsite, type Popup, type Website } from './api'
import { formatRelativeTime } from './time'

// Used when the website has no timing saved.
const DEFAULT_START_DELAY = 1000
const DEFAULT_INTERVAL = 2000
const DEFAULT_HIDE_AFTER = 26000

export function Widget({ projectId }: { projectId: string }) {
  const [website, setWebsite] = useState<Website | null>(null)
  const [visiblePopups, setVisiblePopups] = useState<Popup[]>([])

  // Load the popups once.
  useEffect(() => {
    if (!projectId) return
    // On failure show nothing, so the customer's website is not disturbed.
    fetchWebsite(projectId).then(setWebsite).catch(() => {})
  }, [projectId])

  // Show the popups one by one, then hide each after its time is up.
  useEffect(() => {
    if (!website?.popups.length) return
    const { popups } = website
    const hideTimers: ReturnType<typeof setTimeout>[] = []

    const showPopup = (popup: Popup) => {
      setVisiblePopups((shown) => [...shown, popup])
      hideTimers.push(setTimeout(() => {
        setVisiblePopups((shown) => shown.filter((p) => p.id !== popup.id))
      }, website.hideAfter || DEFAULT_HIDE_AFTER))
    }

    // The first popup has its own delay.
    const startTimer = setTimeout(() => showPopup(popups[0]), website.startDelay || DEFAULT_START_DELAY)

    // The rest follow at a fixed interval.
    let next = 1
    const interval = setInterval(() => {
      if (next < popups.length) showPopup(popups[next++])
      else clearInterval(interval)
    }, website.messageInterval || DEFAULT_INTERVAL)

    return () => {
      clearTimeout(startTimer)
      clearInterval(interval)
      hideTimers.forEach(clearTimeout)
    }
  }, [website])

  if (!website?.popups.length) return null

  return (
    // Fixed to the top right of the customer's page.
    <div className="fixed top-5 right-[15px] items-end w-full flex flex-col gap-2 z-50">
      {visiblePopups.map((popup) => (
        <PopupCard key={popup.id} popup={popup} />
      ))}
    </div>
  )
}

/** One notification card. */
function PopupCard({ popup }: { popup: Popup }) {
  return (
    <div
      className="w-full rounded-lg shadow-lg p-4 max-w-sm"
      style={{
        borderRadius: '12px',
        backgroundColor: 'rgba(248, 249, 251, 0.85)',
        // Blurs the website behind the card.
        backdropFilter: 'blur(8px)',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      }}
    >
      <div className="flex items-start gap-3">
        {/* The image is optional. */}
        {popup.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- next/image does not work outside Next.js
          <img src={popup.imageUrl} alt={popup.title ?? ''} className="w-12 h-12 rounded-lg object-cover" />
        )}
        <div className="flex-1 min-w-0">
          <h4 className="text-base font-semibold text-gray-900 mb-0.5">{popup.title || 'Notification'}</h4>
          <p className="text-sm text-gray-600 mb-0">{popup.description || ''}</p>
        </div>
        <span className="text-sm text-gray-500 whitespace-nowrap ml-2">{formatRelativeTime(popup.timeAgo)}</span>
      </div>
    </div>
  )
}
