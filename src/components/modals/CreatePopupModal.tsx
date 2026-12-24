'use client'

import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { PopupFormDialog } from '@/components/website/PopupFormDialog'
import { useApi } from '@/lib/api'

interface CreatePopupModalProps {
  isOpen: boolean
  onClose: () => void
  websiteId: string
}

export function CreatePopupModal({ isOpen, onClose, websiteId }: CreatePopupModalProps) {
  const queryClient = useQueryClient()
  const { createPopup } = useApi()

  return (
    <PopupFormDialog
      open={isOpen}
      onClose={onClose}
      heading="Create popup"
      intro="Write what your visitors will see. Only the title is required."
      submitLabel="Create popup"
      pendingLabel="Creating…"
      save={({ description, imageUrl, ...values }) =>
        createPopup(websiteId, { ...values, description: description || undefined, imageUrl: imageUrl || undefined })
      }
      onSaved={() => {
        queryClient.invalidateQueries({ queryKey: ['popups', websiteId] })
        toast.success('Popup created')
        onClose()
      }}
    />
  )
}
