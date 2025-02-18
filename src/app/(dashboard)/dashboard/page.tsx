'use client'
import React, { useState } from 'react'
import { WebsitesList } from '@/components/dashboard/WebsitesList'
import { CreateWebsiteModal } from '@/components/modals/CreateWebsiteModal'
import { Button } from '@/components/ui/button'
import { PlusCircle } from 'lucide-react'

const DashboardPage = () => {
    const [isModalOpen, setIsModalOpen] = useState(false)

    return (
        <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
            <div className="container mx-auto p-6 flex flex-row gap-10">

                <div className="mt-8">
                    <WebsitesList />
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
                    <div className="space-y-4 text-center md:text-left">
                        <h1 className="text-4xl font-bold tracking-tight">Your Websites</h1>
                        <p className="text-muted-foreground text-lg">
                            Manage all your websites and popups in one place. Create engaging experiences for your visitors.
                        </p>
                        <Button
                            size="lg"
                            onClick={() => setIsModalOpen(true)}
                            className="gap-2"
                        >
                            <PlusCircle className="w-5 h-5" />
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
    )
}

export default DashboardPage