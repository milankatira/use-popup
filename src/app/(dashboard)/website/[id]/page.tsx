'use client'

import { getWebsite, updateWebsite } from '@/actions/website'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Globe, Plus, Code } from 'lucide-react'
import { CreatePopupModal } from '@/components/modals/CreatePopupModal'
import { useEffect, useState } from 'react'
import { PopupsList } from '@/components/website/PopupsList'
import { toast } from 'sonner'
import { InstallScriptDialog } from '@/components/website/InstallScriptDialog'
import Link from 'next/link'

interface WebsiteSettings {
    startDelay: number;
    messageInterval: number;
    hideAfter: number;
}

export default function WebsitePage({ params }: { params: { id: string } }) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isInstallScriptOpen, setIsInstallScriptOpen] = useState(false)
    const [settings, setSettings] = useState<WebsiteSettings>({
        startDelay: 0,
        messageInterval: 0,
        hideAfter: 0
    })
    const [hasChanges, setHasChanges] = useState(false)
    const queryClient = useQueryClient()

    const { data: website, isLoading } = useQuery({
        queryKey: ['website', params.id],
        queryFn: () => getWebsite(params.id),
    })

    useEffect(() => {
        if (website) {
            setSettings({
                startDelay: website.startDelay || 0,
                messageInterval: website.messageInterval || 0,
                hideAfter: website.hideAfter || 0
            })
        }
    }, [website])

    const { mutate: updateWebsiteMutation, isPending: isUpdating } = useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<WebsiteSettings> }) => updateWebsite(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['website', params.id] })
            toast.success('Website settings updated successfully')
            setHasChanges(false)
        },
        onError: (error) => {
            toast.error('Failed to update website settings')
            console.error('Update error:', error)
        }
    })

    const handleSettingChange = (field: keyof WebsiteSettings, value: string) => {
        const numValue = parseInt(value)
        if (isNaN(numValue) || numValue < 0) return

        setSettings(prev => ({
            ...prev,
            [field]: numValue
        }))
        setHasChanges(true)
    }

    const handleUpdate = () => {
        if (!hasChanges) return
        updateWebsiteMutation({
            id: params.id,
            data: settings
        })
    }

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
                            {`The website you're looking for doesn't exist or you don't have access to it.`}
                        </CardDescription>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <>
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
                        <Button
                            variant="outline"
                            onClick={() => setIsInstallScriptOpen(true)}
                        >
                            <Code className="w-4 h-4 mr-2" />
                            Install Script
                        </Button>
                        <Button onClick={() => setIsCreateModalOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Create Popup
                        </Button>
                        <Link href={`/preview/website/${params.id}`}>
                            <Button variant="outline">
                                Preview
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex flex-col sm:flex-row justify-between gap-4 lg:gap-40 sm:gap-10">
                    {/* Settings Panel - Left Side */}
                    <Card className='w-full'>
                        <CardHeader>
                            <CardTitle>Website Settings</CardTitle>
                            <CardDescription>
                                Configure your popup display settings
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="startDelay">Start Delay (ms)</Label>
                                <Input
                                    id="startDelay"
                                    type="number"
                                    value={settings.startDelay}
                                    onChange={(e) => handleSettingChange('startDelay', e.target.value)}
                                    placeholder="Enter start delay"
                                    min={0}
                                />
                                <p className="text-sm text-muted-foreground">
                                    Delay before showing the first popup
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="messageInterval">Message Interval (ms)</Label>
                                <Input
                                    id="messageInterval"
                                    type="number"
                                    value={settings.messageInterval}
                                    onChange={(e) => handleSettingChange('messageInterval', e.target.value)}
                                    placeholder="Enter message interval"
                                    min={0}
                                />
                                <p className="text-sm text-muted-foreground">
                                    Time between consecutive popups
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="hideAfter">Hide After (ms)</Label>
                                <Input
                                    id="hideAfter"
                                    type="number"
                                    value={settings.hideAfter}
                                    onChange={(e) => handleSettingChange('hideAfter', e.target.value)}
                                    placeholder="Enter hide after duration"
                                    min={0}
                                />
                                <p className="text-sm text-muted-foreground">
                                    Time before popup auto-hides
                                </p>
                            </div>

                            <Button
                                className="w-full mt-4"
                                onClick={handleUpdate}
                                disabled={isUpdating || !hasChanges}
                            >
                                {isUpdating ? 'Updating...' : 'Update Settings'}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Popups List - Right Side */}
                    <Card className="w-full">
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
                </div>

                <CreatePopupModal
                    isOpen={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                    websiteId={params.id}
                />

                <InstallScriptDialog
                    isOpen={isInstallScriptOpen}
                    onClose={() => setIsInstallScriptOpen(false)}
                    websiteId={params.id}
                />
            </div>
        </>
    )
}