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

interface CreateWebsiteModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CreateWebsiteModal({ isOpen, onClose }: CreateWebsiteModalProps) {
  const [name, setName] = useState('')
  const [domain, setDomain] = useState('')
  const queryClient = useQueryClient()

  const { mutate: createWebsiteMutation, isPending } = useMutation({
    mutationFn: createWebsite,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ['websites'] })
        toast.success('Website created successfully')
        onClose()
        setName('')
        setDomain('')
      } else {
        toast.error(data.error || 'Failed to create website')
      }
    },
    onError: () => {
      toast.error('Failed to create website')
    }
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    createWebsiteMutation({ name, domain })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Website</DialogTitle>
          <DialogDescription>
            Add a new website to your dashboard. Fill in the details below.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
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
          <div className="flex justify-end space-x-2">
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