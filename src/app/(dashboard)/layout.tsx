import type { ReactNode } from 'react'
import { Navbar } from '@/components/layout/Navbar'

export default function DashboardLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="min-h-dvh bg-page text-copy">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-brand px-5 py-3 font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" tabIndex={-1} className="scroll-mt-16 focus:outline-none">
        {children}
      </main>
    </div>
  )
}
