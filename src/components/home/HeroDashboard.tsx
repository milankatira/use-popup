import Image from 'next/image'
import { Bell, Code, Globe, MoreVertical, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PauseMotion } from './buttons'
import { POPUPS } from './PopupCard'
import { PopupStream } from './PopupStream'

const WEBSITES = ['Coffee shop', 'Online store', 'Company blog']
const chip = 'inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-md px-3.5 text-[13px] font-medium'

/** The website screen of the dashboard, with popups arriving in its corner. */
export function HeroDashboard() {
  return (
    <div className="stand-up">
      <div className="fade-frame bg-gradient-to-b from-copy/[0.04] to-transparent p-3 sm:p-8">
        <div data-watch className="relative overflow-hidden rounded-[20px] border-[6px] border-raised bg-page p-2 text-left shadow-[0_60px_100px_-50px_rgba(0,0,0,0.55)]">
          <div className="flex h-11 items-center justify-between rounded-md bg-raised pl-4">
            <span aria-hidden className="flex gap-2">
              {[0, 1, 2].map((dot) => <span key={dot} className="h-2.5 w-2.5 rounded-full bg-quiet/50" />)}
            </span>
            <PauseMotion />
          </div>
          <div role="img" aria-label="The usePopup dashboard with the popups of a coffee shop website" className="h-[440px] md:grid md:h-[500px] md:grid-cols-[196px_1fr]">
            <div className="hidden border-r border-rule py-7 pr-4 md:block">
              <p className="mb-6 flex items-center gap-2 px-4 text-[15px] font-medium"><Bell className="h-4 w-4 fill-current text-brand" />usePopup</p>
              {WEBSITES.map((site, i) => (
                <p key={site} className={cn('relative flex items-center gap-3 px-4 py-3 text-sm', i === 0 ? 'font-medium' : 'text-quiet')}>
                  {i === 0 && <span className="absolute inset-y-2 left-0 w-px bg-brand" />}
                  <Globe className={cn('h-4 w-4', i === 0 && 'text-flame')} strokeWidth={1.75} />
                  {site}
                </p>
              ))}
            </div>
            <div className="p-5 md:p-7">
              <p className="text-xl font-medium tracking-[-0.02em]">Coffee shop</p>
              <p className="mt-1 text-sm text-quiet">yoursite.com</p>
              <div className="mt-5 flex gap-2.5">
                <span className={cn(chip, 'bg-brand text-white shadow-[inset_0_2px_6px_rgba(241,193,187,0.4),inset_0_-2px_0.5px_rgba(102,29,21,0.4)]')}><Plus className="h-4 w-4" />Create Popup</span>
                <span className={cn(chip, 'bg-raised shadow-[var(--lp-press)]')}><Code className="h-4 w-4" />Install Script</span>
              </div>
              <div className="mt-7 space-y-3">
                {POPUPS.map((popup) => (
                  <div key={popup.title} className="relative flex items-center gap-4 overflow-hidden rounded-[10px] border border-rule bg-surface p-3 pl-4">
                    <span className="absolute inset-y-3 left-0 w-0.5 bg-brand" />
                    <Image src={popup.image!} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-md object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium">{popup.title}</p>
                      <p className="truncate text-sm text-quiet">{popup.message}</p>
                    </div>
                    <MoreVertical className="h-4 w-4 text-quiet" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div aria-hidden className="absolute right-5 top-[72px] hidden w-[340px] lg:block">
            <PopupStream />
          </div>
        </div>
      </div>
    </div>
  )
}
