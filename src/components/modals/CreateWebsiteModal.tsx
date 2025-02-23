import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { createWebsite } from '@/actions/website'
import { useQueryClient, useMutation } from '@tanstack/react-query'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface CreateWebsiteModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CreateWebsiteModal({ isOpen, onClose }: CreateWebsiteModalProps) {
  const [name, setName] = useState('')
  const [domain, setDomain] = useState('')
  const [icon, setIcon] = useState('')
  const [startDelay, setStartDelay] = useState(1200)
  const [messageInterval, setMessageInterval] = useState(2000)
  const [hideAfter, setHideAfter] = useState(26000)
  const queryClient = useQueryClient()

  const { mutate: createWebsiteMutation, isPending } = useMutation({
    mutationFn: createWebsite,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ['websites'] })
        toast.success('Website created successfully')
        onClose()
        resetForm()
      } else {
        toast.error(data.error || 'Failed to create website')
      }
    },
    onError: () => {
      toast.error('Failed to create website')
    }
  })

  const resetForm = () => {
    setName('')
    setDomain('')
    setIcon('')
    setStartDelay(1200)
    setMessageInterval(2000)
    setHideAfter(26000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    createWebsiteMutation({
      name,
      domain,
      startDelay,
      messageInterval,
      hideAfter,
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Website</DialogTitle>
          <DialogDescription>
            Add a new website to your dashboard. Fill in the details below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs defaultValue="general" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="popup">Popup Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Website Name</Label>
                <Input
                  id="name"
                  placeholder="My Awesome Website"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="domain">Domain</Label>
                <Input
                  id="domain"
                  placeholder="example.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="icon">Icon URL (Optional)</Label>
                <Input
                  id="icon"
                  placeholder="https://example.com/icon.png"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                />
              </div>
            </TabsContent>

            <TabsContent value="popup" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="startDelay">Start Delay (ms)</Label>
                <Input
                  id="startDelay"
                  type="number"
                  value={startDelay}
                  onChange={(e) => setStartDelay(Number(e.target.value))}
                  min={0}
                  step={100}
                />
                <p className="text-sm text-muted-foreground">
                  Delay before showing popup
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="messageInterval">Message Interval (ms)</Label>
                <Input
                  id="messageInterval"
                  type="number"
                  value={messageInterval}
                  onChange={(e) => setMessageInterval(Number(e.target.value))}
                  min={500}
                  step={100}
                />
                <p className="text-sm text-muted-foreground">
                  Interval between messages
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="hideAfter">Hide After (ms)</Label>
                <Input
                  id="hideAfter"
                  type="number"
                  value={hideAfter}
                  onChange={(e) => setHideAfter(Number(e.target.value))}
                  min={1000}
                  step={1000}
                />
                <p className="text-sm text-muted-foreground">
                  Auto-hide duration
                </p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Creating...' : 'Create Website'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}