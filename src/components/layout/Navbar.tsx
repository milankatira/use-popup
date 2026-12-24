import Link from 'next/link'
import { UserButton } from '@clerk/nextjs'
import { Logo } from '@/components/Logo'
import { ModeToggle } from '@/components/ui/mode-toggle'

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-page/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1112px] items-center justify-between px-5">
        <Link
          href="/dashboard"
          aria-label="usePopup dashboard"
          className="inline-flex h-11 items-center rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <ModeToggle />
          <UserButton
            afterSignOutUrl="/"
            appearance={{ elements: { userButtonTrigger: { width: '40px', height: '40px', justifyContent: 'center' } } }}
          />
        </div>
      </div>
    </header>
  )
}
