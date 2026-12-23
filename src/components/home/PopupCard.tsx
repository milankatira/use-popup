import Image from 'next/image'
import { cn } from '@/lib/utils'

export interface DemoPopup {
  title: string
  message: string
  time: string
  image?: string
}

export const POPUPS: DemoPopup[] = [
  { title: 'Fresh roast today', message: 'The new Ethiopian beans are on the shelf.', time: 'now', image: '/landing/beans.jpg' },
  { title: 'Free tasting on Saturday', message: 'Four coffees, from 10 in the morning.', time: '2m', image: '/landing/espresso.jpg' },
  { title: 'Latte class', message: 'Three places left for Thursday evening.', time: '1h', image: '/landing/latte.jpg' },
]

/** Mirrors the card the embed widget renders. It stays light in both themes, as it does on a customer's site. */
export function PopupCard({ popup, className }: { popup: DemoPopup; className?: string }) {
  return (
    <div className={cn('flex w-full max-w-sm items-start gap-3 rounded-xl bg-[#F8F9FB] p-4 text-left shadow-[0_16px_36px_-10px_rgba(0,0,0,0.35)] ring-1 ring-black/10', className)}>
      {popup.image && <Image src={popup.image} alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-lg object-cover" />}
      <div className="min-w-0 flex-1">
        <p className="mb-0.5 break-words text-base font-semibold leading-6 text-gray-900">{popup.title || 'Notification'}</p>
        <p className="break-words text-sm leading-5 text-gray-600">{popup.message}</p>
      </div>
      <span className="ml-2 whitespace-nowrap text-sm text-gray-500">{popup.time}</span>
    </div>
  )
}
