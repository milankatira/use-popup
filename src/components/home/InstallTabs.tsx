'use client'

import { useState } from 'react'
import { ClipboardPaste, Globe, PenLine } from 'lucide-react'
import { cn } from '@/lib/utils'
import { InstallCode } from './InstallCode'
import { POPUPS, PopupCard } from './PopupCard'

const STEPS = [
  { title: 'Add your website', text: 'Give it a name and a domain. It gets its own project ID.', icon: Globe },
  { title: 'Write your popups', text: 'Only the title is required. The message and picture are up to you.', icon: PenLine },
  { title: 'Paste the code', text: 'Put it just before the closing body tag, then publish your site.', icon: ClipboardPaste },
]

function StepVisual({ step }: { step: number }) {
  if (step === 2) return <InstallCode />
  if (step === 1) {
    return (
      <div aria-hidden className="mx-auto max-w-sm space-y-2">
        {POPUPS.map((popup, i) => (
          <div key={popup.title} className="popup-drop" style={{ animationDelay: `${150 + i * 140}ms` }}><PopupCard popup={popup} /></div>
        ))}
      </div>
    )
  }
  return (
    <div aria-hidden className="mx-auto max-w-sm rounded-[14px] border border-rule bg-page p-6">
      {[['Website name', 'Coffee shop'], ['Domain', 'yoursite.com']].map(([label, value]) => (
        <div key={label} className="mb-4">
          <p className="mb-2 text-sm text-quiet">{label}</p>
          <p className="rounded-[10px] border border-rule bg-surface px-4 py-2.5">{value}</p>
        </div>
      ))}
      <p className="mt-6 rounded-lg bg-brand py-2.5 text-center text-[15px] font-medium text-white">Create Website</p>
    </div>
  )
}

export function InstallTabs() {
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const { title, text, icon: Icon } = STEPS[active]

  return (
    <div data-watch>
      <div className="grid min-h-[460px] items-center gap-10 overflow-hidden rounded-2xl border border-rule bg-surface bg-[radial-gradient(60%_90%_at_100%_0%,rgba(205,98,80,0.2),transparent)] p-6 sm:p-10 lg:grid-cols-[4fr_5fr] lg:p-20">
        <div key={`text-${active}`} className="hero-in">
          <span className="flex h-20 w-20 items-center justify-center rounded-full border border-rule bg-raised/60 text-flame"><Icon className="h-7 w-7" strokeWidth={1.5} aria-hidden /></span>
          <h3 className="mt-10 text-[32px] font-medium leading-[1.2] tracking-[-0.02em] sm:text-[40px]"><span className="fade-text">{title}</span></h3>
          <p className="mt-3 max-w-[42ch] text-pretty text-base leading-7 text-quiet">{text}</p>
        </div>
        <div key={`visual-${active}`} className="hero-in min-w-0 [animation-delay:90ms]"><StepVisual step={active} /></div>
      </div>
      <div className="mt-10 grid md:grid-cols-3">
        {STEPS.map((step, i) => (
          <button
            key={step.title}
            type="button"
            aria-pressed={i === active}
            onClick={() => {
              setActive(i)
              setAuto(false)
            }}
            className="group relative flex items-center gap-4 py-6 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame"
          >
            <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-rule">
              {i === active && (
                <span onAnimationEnd={() => setActive((i + 1) % STEPS.length)} className={cn('block h-full bg-brand', auto && 'loop fill-line')} />
              )}
            </span>
            <span className={cn('flex h-10 w-10 items-center justify-center rounded-full border border-rule transition-colors duration-300', i === active ? 'bg-brand text-white' : 'bg-raised/60 text-quiet')}>
              <step.icon className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden />
            </span>
            <span className={cn('text-xl font-medium tracking-[-0.02em] transition-colors duration-300', i !== active && 'text-quiet group-hover:text-copy')}>{step.title}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
