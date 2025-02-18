'use client'

import { getWebsite } from '@/actions/website'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Globe, Plus, Code } from 'lucide-react'
import { CreatePopupModal } from '@/components/modals/CreatePopupModal'
import { useState } from 'react'
import { PopupsList } from '@/components/website/PopupsList'

export default function WebsitePage({ params }: { params: { id: string } }) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

    const { data: website, isLoading } = useQuery({
        queryKey: ['website', params.id],
        queryFn: () => getWebsite(params.id),
    })

    if (isLoading) {
        return (
            <div className="container mx-auto p-6 space-y-6">
                <Card className="animate-pulse">
                    <CardHeader>
                        <div className="h-8 bg-muted rounded w-1/4 mb-2"></div>
                        <div className="h-4 bg-muted rounded w-1/3"></div>
                    </CardHeader>
                </Card>
            </div>
        )
    }

    if (!website) {
        return (
            <div className="container mx-auto p-6">
                <Card>
                    <CardContent className="py-12 text-center">
                        <CardTitle className="mb-2">Website not found</CardTitle>
                        <CardDescription>
                            {`    The website you're looking for doesn't exist or you don't have access to it.`}
                        </CardDescription>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="container mx-auto p-6 space-y-6">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{website.name}</h1>
                    <p className="text-muted-foreground flex items-center gap-2 mt-1">
                        <Globe className="w-4 h-4" />
                        {website.domain}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">
                        <Code className="w-4 h-4 mr-2" />
                        Install Script
                    </Button>
                    <Button onClick={() => setIsCreateModalOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Popup
                    </Button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Total Views
                        </CardTitle>
                        <CardDescription className="text-2xl font-bold text-foreground">
                            1,234
                        </CardDescription>
                    </CardHeader>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Active Popups
                        </CardTitle>
                        <CardDescription className="text-2xl font-bold text-foreground">
                            3
                        </CardDescription>
                    </CardHeader>
                </Card>
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Conversion Rate
                        </CardTitle>
                        <CardDescription className="text-2xl font-bold text-foreground">
                            2.4%
                        </CardDescription>
                    </CardHeader>
                </Card>
            </div>

            {/* Main Content */}
            <Tabs defaultValue="popups" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="popups">Popups</TabsTrigger>
                    <TabsTrigger value="analytics">Analytics</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>

                <TabsContent value="popups">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                          <div>
                            <CardTitle>Your Popups</CardTitle>
                            <CardDescription>
                              Manage and track all your popups for {website.name}
                            </CardDescription>
                          </div>
                          <Button onClick={() => setIsCreateModalOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Create Popup
                          </Button>
                        </CardHeader>
                        <CardContent>
                          <PopupsList websiteId={params.id} />
                        </CardContent>
                      </Card>
                </TabsContent>

                <TabsContent value="analytics">
                    <Card>
                        <CardHeader>
                            <CardTitle>Analytics</CardTitle>
                            <CardDescription>
                                View detailed statistics and performance metrics
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            Coming soon...
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="settings">
                    <Card>
                        <CardHeader>
                            <CardTitle>Website Settings</CardTitle>
                            <CardDescription>
                                Manage your website configuration
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            Coming soon...
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
            <CreatePopupModal
              isOpen={isCreateModalOpen}
              onClose={() => setIsCreateModalOpen(false)}
              websiteId={params.id}
            />
        </div>
    )
}