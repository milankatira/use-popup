import Link from 'next/link'
import { Logo } from '@/components/Logo'
import { Backdrop } from '@/components/auth/Backdrop'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-dvh flex-col items-center justify-center bg-page px-5 py-16 text-center text-copy">
      <Backdrop />
      <Logo />
      <h1 className="mt-10 text-balance text-[34px] font-medium leading-[1.2] tracking-[-0.025em] sm:text-[48px]">This page does not exist</h1>
      <p className="mt-4 max-w-[44ch] text-pretty leading-7 text-quiet">The link may be old, or the address may have a typo.</p>
      <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:flex-row">
        <Button size="lg" asChild><Link href="/dashboard">Open dashboard</Link></Button>
        <Button size="lg" variant="outline" asChild><Link href="/">Go to the home page</Link></Button>
      </div>
    </main>
  )
}
