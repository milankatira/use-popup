'use client'
import React, { useState } from 'react'
import { WebsitesList } from '@/components/dashboard/WebsitesList'
import { CreateWebsiteModal } from '@/components/modals/CreateWebsiteModal'
import { Button } from '@/components/ui/button'
import { PlusCircle } from 'lucide-react'

const DashboardPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false)

    return (
        <>
            <div className="container py-6 mx-auto">
                <div className="flex justify-between items-start gap-6">
                    {/* Main Content */}
                    <div className="flex-1 max-w-2xl">
                        <h1 className="text-3xl font-bold tracking-tight mb-4">Your Websites</h1>
                        <p className="text-muted-foreground mb-8">
                            Manage all your websites and popups in one place.
                        </p>
                        <WebsitesList />
                    </div>

                    {/* Right Sidebar */}
                    <div className="w-72 sticky top-20">
                        <div className="rounded-lg border bg-card p-6">
                            <h3 className="font-semibold mb-4">Quick Actions</h3>
                            <Button
                                onClick={() => setIsModalOpen(true)}
                                className="w-full gap-2"
                            >
                                <PlusCircle className="w-4 h-4" />
                                Add New Website
                            </Button>
                        </div>
                    </div>
                </div>

                <CreateWebsiteModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                />
            </div>
        </>
    )
}

export default DashboardPage