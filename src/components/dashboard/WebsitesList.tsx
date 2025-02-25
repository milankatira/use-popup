import React from 'react'
import { getWebsites } from '@/actions/website'
import { useQuery } from '@tanstack/react-query'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Globe, Users, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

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
  const { data: response, isLoading } = useQuery<WebsitesResponse>({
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

  const websites = response?.success ? response.data : [];

  if (isLoading) {
    return (
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-2">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-muted rounded w-1/2"></div>
            </CardHeader>
          </Card>
        ))}
      </div>
    )
  }

  if (!websites.length) {
    return (
      <Card className="col-span-full p-12 text-center">
        <CardContent className="space-y-4">
          <Globe className="w-12 h-12 text-muted-foreground/50 mx-auto" />
          <CardTitle>No websites yet</CardTitle>
          <CardDescription>
            Add your first website to get started with popups
          </CardDescription>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-2">
      {websites.map((website) => (
        <Link key={website.id} href={`/website/${website.id}`}>
          <Card className={cn(
            "group hover:shadow-lg transition-all duration-300",
            "hover:border-primary/50 hover:-translate-y-1"
          )}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <CardTitle className="group-hover:text-primary transition-colors">
                    {website.name}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    {website.domain}
                  </CardDescription>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground/50 group-hover:text-primary transition-colors" />
              </div>
              {website.visitorStats?.[0] && (
                <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4" />
                  <span>{website.visitorStats[0].count} visitors</span>
                </div>
              )}
            </CardHeader>
          </Card>
        </Link>
      ))}
    </div>
  )
}