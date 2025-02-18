'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { createPopup } from '@/actions/popup'
import { PopupType, Status } from '@prisma/client'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"

import { FileUploaderRegular } from '@uploadcare/react-uploader/next'
import '@uploadcare/react-uploader/core.css'
import Image from 'next/image'

interface CreatePopupModalProps {
  isOpen: boolean
  onClose: () => void
  websiteId: string
}

export function CreatePopupModal({ isOpen, onClose, websiteId }: CreatePopupModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<PopupType>('NOTIFICATION')
  const [content, setContent] = useState('')
  const [startDelay, setStartDelay] = useState(500)
  const [messageInterval, setMessageInterval] = useState(1000)
  const [hideAfter, setHideAfter] = useState(20000)
  const queryClient = useQueryClient()
  const [imageUrl, setImageUrl] = useState('')
  console.log(imageUrl,"imageUrl")

  const { mutate: createPopupMutation, isPending } = useMutation({
    mutationFn: createPopup,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ['popups', websiteId] })
        toast.success('Popup created successfully')
        onClose()
        resetForm()
      } else {
        toast.error(data.error || 'Failed to create popup')
      }
    },
    onError: () => {
      toast.error('Failed to create popup')
    }
  })

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setType('NOTIFICATION')
    setContent('')
    setStartDelay(500)
    setMessageInterval(1000)
    setHideAfter(20000)
    setImageUrl('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createPopupMutation({
      title,
      content,
      description,
      type,
      status: 'ACTIVE' as Status,
      startDelay,
      messageInterval,
      hideAfter,
      websiteId,
      imageUrl,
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
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the popup"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Popup Type</Label>
            <Select value={type} onValueChange={(value: PopupType) => setType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select popup type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NOTIFICATION">Notification</SelectItem>
                <SelectItem value="ALERT">Alert</SelectItem>
                <SelectItem value="REMINDER">Reminder</SelectItem>
                <SelectItem value="ANALYTICS">Analytics</SelectItem>
                <SelectItem value="CUSTOM">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter popup content"
              required
              rows={4}
            />
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Start Delay (ms)</Label>
              <Slider
                value={[startDelay]}
                onValueChange={([value]) => setStartDelay(value)}
                min={0}
                max={5000}
                step={100}
              />
              <p className="text-sm text-muted-foreground">{startDelay}ms</p>
            </div>
            <div className="space-y-2">
              <Label>Message Interval (ms)</Label>
              <Slider
                value={[messageInterval]}
                onValueChange={([value]) => setMessageInterval(value)}
                min={500}
                max={5000}
                step={100}
              />
              <p className="text-sm text-muted-foreground">{messageInterval}ms</p>
            </div>
            <div className="space-y-2">
              <Label>Hide After (ms)</Label>
              <Slider
                value={[hideAfter]}
                onValueChange={([value]) => setHideAfter(value)}
                min={1000}
                max={60000}
                step={1000}
              />
              <p className="text-sm text-muted-foreground">{hideAfter}ms</p>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Popup Image</Label>
            <div className="border rounded-lg p-4">
              {imageUrl && (
                <div className="mb-4">
                  <div className="relative h-[200px] w-full mb-4">
                    <Image
                      src={imageUrl}
                      alt="Uploaded preview"
                      // fill
                      // sizes="(max-width: 768px) 100vw, 500px"
                      // priority
                      width={200}
                      height={200}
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
                    const cdnUrl = info.successEntries[0].cdnUrl
                    setImageUrl(cdnUrl)
                  }
                }}
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" type="button" onClick={onClose}>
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