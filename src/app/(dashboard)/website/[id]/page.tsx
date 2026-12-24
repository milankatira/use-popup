'use client'

import { use, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, Code, Eye, Plus, RotateCw } from 'lucide-react'
import { CreatePopupModal } from '@/components/modals/CreatePopupModal'
import { Button } from '@/components/ui/button'
import { InstallScriptDialog } from '@/components/website/InstallScriptDialog'
import { PopupsList } from '@/components/website/PopupsList'
import { TimingSettings } from '@/components/website/TimingSettings'
import { useApi } from '@/lib/api'

const wrap = 'mx-auto w-full max-w-[1112px] px-5 py-6 sm:py-8'
const columns = 'mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8'
const panel = 'rounded-2xl border border-rule bg-surface p-5 sm:p-6'
const h2 = 'text-lg font-medium tracking-[-0.02em]'

function BackLink() {
  return (
    <Link href="/dashboard" className="-ml-2 inline-flex h-11 items-center gap-2 rounded-lg px-2 text-sm text-quiet transition-colors duration-150 hover:text-copy focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
      <ArrowLeft className="h-4 w-4" aria-hidden />
      All websites
    </Link>
  )
}

function Notice({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className={wrap}>
      <div className="mt-6 flex flex-col items-center rounded-2xl border border-rule bg-surface px-6 py-16 text-center">
        <h1 className="text-xl font-medium tracking-[-0.02em]">{title}</h1>
        <p className="mb-6 mt-1.5 max-w-[44ch] text-pretty text-sm leading-6 text-quiet">{text}</p>
        {children}
      </div>
    </div>
  )
}

function LoadingScreen() {
  return (
    <div className={wrap} role="status">
      <span className="sr-only">Loading website</span>
      <div aria-hidden className="motion-safe:animate-pulse">
        <div className="mt-3 h-4 w-28 rounded bg-raised" />
        <div className="mt-6 h-8 w-56 max-w-full rounded bg-raised" />
        <div className="mt-3 h-4 w-40 rounded bg-raised" />
        <div className={columns}>
          <div className="space-y-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-[82px] rounded-[10px] border border-rule bg-surface" />)}
          </div>
          <div className={`${panel} space-y-6`}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-2.5">
                <div className="h-4 w-2/3 rounded bg-raised" />
                <div className="h-11 rounded-lg bg-raised" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function WebsitePage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params = use(paramsPromise)
  const { getWebsite } = useApi()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isInstallOpen, setIsInstallOpen] = useState(false)

  const { data: website, isPending, isError, refetch } = useQuery({
    queryKey: ['website', params.id],
    queryFn: () => getWebsite(params.id),
  })

  if (isPending) return <LoadingScreen />

  if (isError && !website) {
    return (
      <Notice title="This website did not load" text="Check your connection, then try again.">
        <Button variant="outline" size="lg" onClick={() => refetch()}>
          <RotateCw aria-hidden />
          Try again
        </Button>
      </Notice>
    )
  }

  if (!website) {
    return (
      <Notice title="Website not found" text="It may have been deleted, or it belongs to another account.">
        <Button asChild variant="outline" size="lg">
          <Link href="/dashboard">
            <ArrowLeft aria-hidden />
            Back to all websites
          </Link>
        </Button>
      </Notice>
    )
  }

  return (
    <div className={wrap}>
      <BackLink />
      <div className="mt-2 flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="min-w-0">
          <h1 className="truncate text-[28px] font-medium leading-tight tracking-[-0.025em] sm:text-[32px]" title={website.name}>{website.name}</h1>
          <p className="mt-1 truncate text-[15px] text-quiet" title={website.domain}>{website.domain}</p>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:flex">
          <Button size="lg" className="col-span-2" onClick={() => setIsCreateOpen(true)}>
            <Plus aria-hidden />
            Create popup
          </Button>
          <Button size="lg" variant="outline" onClick={() => setIsInstallOpen(true)}>
            <Code aria-hidden />
            Install
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={`/preview/website/${params.id}`}>
              <Eye aria-hidden />
              Preview
            </Link>
          </Button>
        </div>
      </div>

      <div className={columns}>
        <section aria-labelledby="popups-heading" className="min-w-0">
          <h2 id="popups-heading" className={`${h2} mb-4`}>Popups</h2>
          <PopupsList websiteId={params.id} />
        </section>
        <section aria-labelledby="timing-heading" className={panel}>
          <h2 id="timing-heading" className={h2}>Timing</h2>
          <p className="mb-6 mt-1 text-sm text-quiet">Applies to every popup on this website.</p>
          <TimingSettings key={website.id} website={website} />
        </section>
      </div>

      <CreatePopupModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} websiteId={params.id} />
      <InstallScriptDialog isOpen={isInstallOpen} onClose={() => setIsInstallOpen(false)} websiteId={params.id} />
    </div>
  )
}
