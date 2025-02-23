import React from 'react'
import { getWebsites } from '@/actions/website'
import { useQuery } from '@tanstack/react-query'
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import Link from 'next/link'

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

export function WebsitesList() {
  const { data: response } = useQuery<WebsitesResponse>({
    queryKey: ['websites'],
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    queryFn: getWebsites,
  })
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const websites = response?.success ? response.data : [];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {websites.length > 0 ? (

        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        websites.map((website) => (
          <Link key={website.id} href={`/website/${website.id}`}>
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{website.name}</CardTitle>
                    <CardDescription>{website.domain}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {website.visitorStats?.[0] && (
                      <span className="text-sm text-muted-foreground">
                        {website.visitorStats[0].count} visitors
                      </span>
                    )}
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))
      ) : (
        <div className="col-span-full text-center text-muted-foreground">
          No websites found
        </div>
      )}
    </div>
  )
}