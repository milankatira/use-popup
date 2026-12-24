import { formatRelativeTime } from '@/lib/utils'

interface PopupPreviewProps {
  title: string
  message: string
  imageUrl: string
  timeAgo: number
}

/** The card the embed widget renders, like home/PopupCard. It stays light in both themes, as it does on a customer's site. */
export function PopupPreview({ title, message, imageUrl, timeAgo }: PopupPreviewProps) {
  return (
    <div className="flex w-full max-w-sm items-start gap-3 rounded-xl bg-[#F8F9FB] p-4 text-left shadow-[0_16px_36px_-10px_rgba(0,0,0,0.35)] ring-1 ring-black/10">
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
      )}
      <div className="min-w-0 flex-1">
        <p className="mb-0.5 text-base font-semibold leading-6 text-gray-900 [overflow-wrap:anywhere]">{title || 'Notification'}</p>
        <p className="text-sm leading-5 text-gray-600 [overflow-wrap:anywhere]">{message}</p>
      </div>
      <span className="ml-2 whitespace-nowrap text-sm text-gray-500">{formatRelativeTime(timeAgo)}</span>
    </div>
  )
}
