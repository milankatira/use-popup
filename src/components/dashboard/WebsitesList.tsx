import type { ReactNode } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, Globe, Plus, RotateCw } from 'lucide-react'
import { getWebsites } from '@/actions/website'
import { Button } from '@/components/ui/button'

interface VisitorStat {
  count: number;
  date: string;
}

interface Website {
  id: string;
  name: string;
  domain: string;
  visitorStats?: VisitorStat[];
}

interface WebsitesResponse {
  success: boolean;
  data: Website[];
  error?: string;
}

interface WebsitesListProps {
  onAddWebsite: () => void
}

const row = 'flex items-center gap-4 rounded-[10px] border border-rule bg-surface p-3 pr-4'

function Notice({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-rule bg-surface px-6 py-14 text-center">
      <h2 className="text-lg font-medium tracking-[-0.02em]">{title}</h2>
      <p className="mb-6 mt-1.5 max-w-[42ch] text-pretty text-sm leading-6 text-quiet">{text}</p>
      {children}
    </div>
  )
}

export function WebsitesList({ onAddWebsite }: WebsitesListProps) {
  const { data: response, isPending, isError, refetch } = useQuery<WebsitesResponse>({
    queryKey: ['websites'],
    queryFn: async (): Promise<WebsitesResponse> => {
      const response = await getWebsites();
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch websites');
      }
      return {
        success: response.success,
        data: response.data || [],
        error: response.error
      } as WebsitesResponse;
    },
  })

  if (isPending) {
    return (
      <div role="status">
        <span className="sr-only">Loading your websites</span>
        <div aria-hidden className="space-y-3 motion-safe:animate-pulse">
          {[0, 1, 2].map((i) => (
            <div key={i} className={row}>
              <div className="h-12 w-12 shrink-0 rounded-md bg-raised" />
              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="h-4 w-2/5 max-w-[180px] rounded bg-raised" />
                <div className="h-3.5 w-3/5 max-w-[240px] rounded bg-raised" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // A failed background refresh keeps showing the websites already loaded.
  if (isError && !response) {
    return (
      <div role="alert">
        <Notice title="Your websites did not load" text="Check your connection, then try again.">
          <Button variant="outline" onClick={() => refetch()}>
            <RotateCw aria-hidden />
            Try again
          </Button>
        </Notice>
      </div>
    )
  }

  const websites = response?.data ?? []

  if (!websites.length) {
    return (
      <Notice title="No websites yet" text="Add a website, then write the popups its visitors will see.">
        <Button variant="outline" onClick={onAddWebsite}>
          <Plus aria-hidden />
          Add website
        </Button>
      </Notice>
    )
  }

  return (
    <ul className="space-y-3">
      {websites.map((website) => {
        const visitors = website.visitorStats?.[0]?.count

        return (
          <li key={website.id}>
            <Link
              href={`/website/${website.id}`}
              className={`${row} group transition-colors duration-150 hover:bg-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-raised">
                <Globe className="h-5 w-5 text-flame" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium" title={website.name}>{website.name}</span>
                <span className="block truncate text-sm text-quiet" title={website.domain}>{website.domain}</span>
              </span>
              {visitors !== undefined && (
                <span className="shrink-0 text-sm tabular-nums text-quiet">
                  {visitors.toLocaleString()} {visitors === 1 ? 'visitor' : 'visitors'}
                </span>
              )}
              <ChevronRight className="h-4 w-4 shrink-0 text-quiet transition-colors duration-150 group-hover:text-copy" aria-hidden />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
