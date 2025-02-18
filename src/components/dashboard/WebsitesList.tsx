import React from 'react'
import { getWebsites } from '@/actions/website'
import { useQuery } from '@tanstack/react-query'
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import Link from 'next/link'

export function WebsitesList() {

  const { data: websites = [] } = useQuery({
    queryKey: ['websites'],
    queryFn: getWebsites,
  })



  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {websites.map((website) => (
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
      ))}
    </div>
  )
}