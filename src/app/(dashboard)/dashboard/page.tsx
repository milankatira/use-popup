'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { WebsitesList } from '@/components/dashboard/WebsitesList'
import { CreateWebsiteModal } from '@/components/modals/CreateWebsiteModal'
import { Button } from '@/components/ui/button'

export default function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const openModal = () => setIsModalOpen(true)

  return (
    <div className="mx-auto w-full max-w-[1112px] px-5 py-8 sm:py-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-medium leading-tight tracking-[-0.025em] sm:text-[32px]">Websites</h1>
          <p className="mt-1.5 text-[15px] text-quiet">Choose a website to edit its popups.</p>
        </div>
        <Button size="lg" onClick={openModal} className="w-full sm:w-auto">
          <Plus aria-hidden />
          Add website
        </Button>
      </div>

      <div className="mt-8">
        <WebsitesList onAddWebsite={openModal} />
      </div>

      <CreateWebsiteModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}
