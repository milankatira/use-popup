'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@clerk/nextjs'
import { useTheme } from 'next-themes'
import { ArrowRight, Moon, Pause, Play, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'

const base =
  'group inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-[15px] font-medium transition-[background-color,box-shadow,transform] duration-200 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-flame'

export const orangeButton = cn(
  base,
  'bg-brand text-white shadow-[inset_0_2px_6px_rgba(241,193,187,0.4),inset_0_-2px_0.5px_rgba(102,29,21,0.4)] hover:bg-[#B04C3C] hover:shadow-[inset_0_2px_6px_rgba(241,193,187,0.4),inset_0_-2px_0.5px_rgba(102,29,21,0.4),0_8px_28px_-6px_rgba(205,98,80,0.45)]'
)
export const plainButton = cn(base, 'bg-surface text-copy shadow-[var(--lp-press)] ring-1 ring-rule hover:bg-raised dark:bg-raised dark:ring-0 dark:hover:bg-[#2C2F34]')

export function Arrow() {
  return <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
}

export function CreateLink({ className, arrow = false }: { className?: string; arrow?: boolean }) {
  const { isSignedIn } = useAuth()

  return (
    <Link href={isSignedIn ? '/dashboard' : '/sign-up'} className={cn(orangeButton, className)}>
      {isSignedIn ? 'Open dashboard' : 'Create a popup'}
      {arrow && <Arrow />}
    </Link>
  )
}

export function SignInLink() {
  const { isSignedIn } = useAuth()
  if (isSignedIn) return null
  return <Link href="/sign-in" className={plainButton}>Sign in</Link>
}

const iconButton =
  'flex h-11 w-11 items-center justify-center rounded-lg text-quiet transition-colors duration-150 hover:bg-copy/10 hover:text-copy focus-visible:outline focus-visible:outline-2 focus-visible:outline-flame'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <button type="button" onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} aria-label="Switch between light and dark" className={iconButton}>
      <Sun className="hidden h-[18px] w-[18px] dark:block" aria-hidden />
      <Moon className="h-[18px] w-[18px] dark:hidden" aria-hidden />
    </button>
  )
}

/** Stops and starts every looping animation on the page. */
export function PauseMotion() {
  const [paused, setPaused] = useState(false)
  const Icon = paused ? Play : Pause

  return (
    <button
      type="button"
      onClick={(event) => {
        event.currentTarget.closest('.landing')?.toggleAttribute('data-paused', !paused)
        setPaused(!paused)
      }}
      aria-label={paused ? 'Play the animations on this page' : 'Pause the animations on this page'}
      className={cn(iconButton, 'motion-reduce:hidden')}
    >
      <Icon className="h-3.5 w-3.5 fill-current" aria-hidden />
    </button>
  )
}
