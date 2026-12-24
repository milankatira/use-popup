'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Website } from '@prisma/client'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface ExtendedWebsite extends Website {
  startDelay: number
  messageInterval: number
  hideAfter: number
}

export function WebsiteSettings({ website }: { website: ExtendedWebsite }) {
  const [name, setName] = useState(website.name)
  const [domain, setDomain] = useState(website.domain)
  const [startDelay, setStartDelay] = useState(website.startDelay)
  const [messageInterval, setMessageInterval] = useState(website.messageInterval)
  const [hideAfter, setHideAfter] = useState(website.hideAfter)
  const queryClient = useQueryClient()

  const { mutate: updateSettings, isPending } = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/websites/${website.id}/settings`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          domain,
          startDelay,
          messageInterval,
          hideAfter,
        }),
      })
      if (!response.ok) {
        throw new Error('Failed to update settings')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['website', website.id] })
      toast.success('Website settings updated successfully')
    },
    onError: () => {
      toast.error('Failed to update website settings')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="popup">Popup Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Website Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="domain">Domain</Label>
                <Input
                  id="domain"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  required
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="popup">
          <Card>
            <CardHeader>
              <CardTitle>Popup Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Start Delay (ms)</Label>
                <Input
                  type="number"
                  value={startDelay}
                  onChange={(e) => setStartDelay(parseInt(e.target.value))}
                  min={0}
                  step={100}
                  required
                />
                <p className="text-sm text-muted-foreground">Delay before showing popup</p>
              </div>
              <div className="space-y-2">
                <Label>Message Interval (ms)</Label>
                <Input
                  type="number"
                  value={messageInterval}
                  onChange={(e) => setMessageInterval(parseInt(e.target.value))}
                  min={500}
                  step={100}
                  required
                />
                <p className="text-sm text-muted-foreground">Interval between messages</p>
              </div>
              <div className="space-y-2">
                <Label>Hide After (ms)</Label>
                <Input
                  type="number"
                  value={hideAfter}
                  onChange={(e) => setHideAfter(parseInt(e.target.value))}
                  min={1000}
                  step={1000}
                  required
                />
                <p className="text-sm text-muted-foreground">Auto-hide duration</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <div className="flex justify-end mt-4">
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Saving Changes...' : 'Save Changes'}
          </Button>
        </div>
      </Tabs>
    </form>
  )
}