import type { ReactNode } from 'react'
import Link from 'next/link'
import { Logo } from '@/components/Logo'
import { Backdrop } from '@/components/auth/Backdrop'
import { ThemeToggle } from '@/components/home/buttons'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-page text-copy">
      <Backdrop />
      <header className="mx-auto flex h-20 w-full max-w-[1256px] shrink-0 items-center justify-between px-5">
        <Link href="/" aria-label="usePopup home" className="inline-flex min-h-[44px] items-center rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-flame">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-5 pb-20 pt-6">{children}</main>
    </div>
  )
}
