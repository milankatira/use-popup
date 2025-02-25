'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { createPopup } from '@/actions/popup'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useQueryClient, useMutation } from '@tanstack/react-query'
import { toast } from "sonner"
import { Textarea } from "@/components/ui/textarea"
import { FileUploaderRegular } from '@uploadcare/react-uploader/next'
import '@uploadcare/react-uploader/core.css'
import Image from 'next/image'

interface CreatePopupModalProps {
  isOpen: boolean
  onClose: () => void
  websiteId: string
}

interface PopupInput {
  title: string
  description?: string
  imageUrl?: string
  timeAgo: number
  websiteId: string
}

export function CreatePopupModal({ isOpen, onClose, websiteId }: CreatePopupModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [timeAgo, setTimeAgo] = useState(0)
  const queryClient = useQueryClient()

  const { mutate: createPopupMutation, isPending } = useMutation({
    mutationFn: (data: PopupInput) => {
      return createPopup(data)
    },
    onSuccess: (response: { success: boolean; error?: string }) => {
      if (response.success) {
        queryClient.invalidateQueries({ queryKey: ['popups', websiteId] })
        toast.success('Popup created successfully')
        onClose()
        resetForm()
      } else {
        toast.error(response.error || 'Failed to create popup')
      }
    },
    onError: (error: Error) => {
      toast.error('Failed to create popup')
      console.error('Create popup error:', error)
    }
  })

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setImageUrl('')
    setTimeAgo(0)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) {
      toast.error('Title is required')
      return
    }

    createPopupMutation({
      title,
      description: description.trim() || undefined,
      imageUrl: imageUrl || undefined,
      timeAgo,
      websiteId
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Popup</DialogTitle>
          <DialogDescription>
            Create a new popup for your website visitors
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter popup title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the popup"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timeAgo">Time Ago (ms)</Label>
            <Input
              id="timeAgo"
              type="number"
              value={timeAgo}
              onChange={(e) => setTimeAgo(parseInt(e.target.value) || 0)}
              placeholder="Enter time in milliseconds"
              min={0}
            />
            <p className="text-sm text-muted-foreground">
              Time to wait before showing the popup
            </p>
          </div>

          <div className="space-y-2">
            <Label>Popup Image (Optional)</Label>
            <div className="border rounded-lg p-4">
              {imageUrl && (
                <div className="mb-4">
                  <div className="relative h-[200px] w-full">
                    <Image
                      src={imageUrl}
                      alt="Uploaded preview"
                      fill
                      sizes="(max-width: 768px) 100vw, 500px"
                      className="object-cover rounded-lg"
                    />
                  </div>
                </div>
              )}
              <FileUploaderRegular
                sourceList="local, camera, gdrive, url"
                cameraModes="photo"
                classNameUploader="uc-light uc-gray"
                pubkey="3d53840b5977e8c576db"
                onChange={(info) => {
                  if (info?.isSuccess && info.successEntries?.[0]?.cdnUrl) {
                    setImageUrl(info.successEntries[0].cdnUrl)
                  }
                }}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetForm()
                onClose()
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Creating...' : 'Create Popup'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}