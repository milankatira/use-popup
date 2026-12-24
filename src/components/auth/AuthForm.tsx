import type { ReactNode } from 'react'
import { ClerkLoading } from '@clerk/nextjs'
import { POPUPS, PopupCard } from '@/components/home/PopupCard'

/** Holds a Clerk form, a placeholder while it loads, and one demo popup where visitors would see it. */
export function AuthForm({ children }: { children: ReactNode }) {
  return (
    <>
      <ClerkLoading>
        <div role="status" className="w-full max-w-[25rem] rounded-2xl border border-rule bg-surface p-8">
          <span className="sr-only">Loading the form</span>
          <div aria-hidden className="space-y-4">
            <div className="mx-auto mb-8 h-6 w-44 rounded-md bg-raised" />
            <div className="h-10 rounded-lg bg-raised" />
            <div className="h-10 rounded-lg bg-raised" />
            <div className="h-10 rounded-lg bg-raised" />
          </div>
        </div>
      </ClerkLoading>
      {children}
      <div aria-hidden className="popup-drop absolute right-5 top-24 hidden w-[320px] [animation-delay:700ms] motion-reduce:animate-none xl:block">
        <PopupCard popup={POPUPS[0]} />
      </div>
    </>
  )
}
