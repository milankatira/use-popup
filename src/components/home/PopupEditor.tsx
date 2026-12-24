'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { orangeButton } from './buttons'
import { POPUPS, PopupCard, type DemoPopup } from './PopupCard'

const PICTURES = [
  { label: 'Latte', src: '/landing/latte.jpg' },
  { label: 'Beans', src: '/landing/beans.jpg' },
  { label: 'Espresso', src: '/landing/espresso.jpg' },
  { label: 'No picture', src: '' },
]
const VISIBLE_MS = 6000
const field = 'h-12 w-full rounded-[10px] border border-quiet/60 bg-page px-4 text-base text-copy focus-visible:border-flame focus-visible:outline focus-visible:outline-2 focus-visible:outline-flame'

export function PopupEditor() {
  const [popup, setPopup] = useState<DemoPopup>({ ...POPUPS[2], time: 'now' })
  const [sent, setSent] = useState<{ popup: DemoPopup; key: number } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const update = (change: Partial<DemoPopup>) => setPopup((prev) => ({ ...prev, ...change }))

  useEffect(() => () => clearTimeout(timer.current), [])

  const send = (event: React.FormEvent) => {
    event.preventDefault()
    clearTimeout(timer.current)
    setSent((prev) => ({ popup, key: (prev?.key ?? 0) + 1 }))
    timer.current = setTimeout(() => setSent(null), VISIBLE_MS)
  }

  return (
    <form onSubmit={send} className="space-y-5">
      <div>
        <label htmlFor="demo-title" className="mb-2 block font-medium">Title</label>
        <input id="demo-title" value={popup.title} onChange={(e) => update({ title: e.target.value })} maxLength={60} required autoComplete="off" className={field} />
      </div>
      <div>
        <label htmlFor="demo-message" className="mb-2 block font-medium">Message</label>
        <input id="demo-message" value={popup.message} onChange={(e) => update({ message: e.target.value })} maxLength={120} autoComplete="off" className={field} />
      </div>
      <fieldset>
        <legend className="mb-2 font-medium">Picture</legend>
        <div className="flex gap-3">
          {PICTURES.map(({ label, src }) => (
            <label key={label} className="cursor-pointer">
              <input type="radio" name="demo-picture" checked={(popup.image ?? '') === src} onChange={() => update({ image: src || undefined })} className="peer sr-only" />
              <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg border border-rule bg-raised text-sm text-quiet ring-brand ring-offset-2 ring-offset-surface peer-checked:ring-2 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-copy">
                {src ? <Image src={src} alt={label} width={56} height={56} className="h-full w-full object-cover" /> : <><span aria-hidden>None</span><span className="sr-only">{label}</span></>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" className={cn(orangeButton, 'w-full')}>Show it on this page</button>

      {/* Same corner and offsets the widget uses on a customer's site. */}
      <div role="status" className="pointer-events-none fixed right-[15px] top-5 z-50 !mt-0 w-[calc(100%-30px)] max-w-sm">
        {sent && <div key={sent.key} className="popup-drop"><PopupCard popup={sent.popup} /></div>}
      </div>
    </form>
  )
}
