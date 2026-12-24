import React, { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useApi } from '@/lib/api'

interface CreateWebsiteModalProps {
  isOpen: boolean
  onClose: () => void
}

type Timing = Record<'startDelay' | 'messageInterval' | 'hideAfter', string>

// Typed in seconds and kept as text, so a field can be cleared. Saved in milliseconds.
const DEFAULT_TIMING: Timing = { startDelay: '1.2', messageInterval: '2', hideAfter: '26' }

const TIMING_FIELDS: { id: keyof Timing; label: string; hint: string; min: number }[] = [
  // The widget reads 0 as "not set" and uses its own default, so 0 cannot be offered.
  { id: 'startDelay', label: 'First popup appears after', hint: 'Seconds from when the page opens.', min: 0.1 },
  { id: 'messageInterval', label: 'Time between popups', hint: 'Seconds, at least 0.5.', min: 0.5 },
  { id: 'hideAfter', label: 'Each popup stays for', hint: 'Seconds, at least 1.', min: 1 },
]

const toMilliseconds = (seconds: string) => Math.round(Number(seconds) * 1000)

export function CreateWebsiteModal({ isOpen, onClose }: CreateWebsiteModalProps) {
  const [name, setName] = useState('')
  const [domain, setDomain] = useState('')
  const [timing, setTiming] = useState(DEFAULT_TIMING)
  const queryClient = useQueryClient()
  const { createWebsite } = useApi()

  const { mutate: createWebsiteMutation, isPending } = useMutation({
    mutationFn: createWebsite,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ['websites'] })
        toast.success('Website added')
        onClose()
        resetForm()
      } else {
        toast.error(data.error || 'The website was not added. Try again.')
      }
    },
    onError: () => {
      toast.error('The website was not added. Try again.')
    }
  })

  const resetForm = () => {
    setName('')
    setDomain('')
    setTiming(DEFAULT_TIMING)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createWebsiteMutation({
      name,
      domain,
      startDelay: toMilliseconds(timing.startDelay),
      messageInterval: toMilliseconds(timing.messageInterval),
      hideAfter: toMilliseconds(timing.hideAfter),
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add website</DialogTitle>
          <DialogDescription>Name the website you want to show popups on.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="min-w-0 space-y-6">
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Coffee shop"
                autoComplete="off"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-describedby="name-hint"
                required
              />
              <p id="name-hint" className="text-[13px] text-quiet">Shown in your dashboard.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="domain">Domain</Label>
              <Input
                id="domain"
                placeholder="yoursite.com"
                inputMode="url"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                aria-describedby="domain-hint"
                required
              />
              <p id="domain-hint" className="text-[13px] text-quiet">The address without https://.</p>
            </div>
          </div>

          <fieldset className="min-w-0 border-t border-rule pt-5">
            <legend className="float-left w-full text-[15px] font-medium tracking-[-0.01em]">Popup timing</legend>
            <div className="clear-both space-y-4 pt-4">
              {TIMING_FIELDS.map(({ id, label, hint, min }) => (
                <div key={id} className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <Label htmlFor={id}>{label}</Label>
                    <p id={`${id}-hint`} className="mt-1 text-[13px] leading-5 text-quiet">{hint}</p>
                  </div>
                  <Input
                    id={id}
                    type="number"
                    inputMode="decimal"
                    className="w-24 shrink-0 tabular-nums"
                    value={timing[id]}
                    onChange={(e) => setTiming((current) => ({ ...current, [id]: e.target.value }))}
                    min={min}
                    step={0.1}
                    aria-describedby={`${id}-hint`}
                    required
                  />
                </div>
              ))}
            </div>
          </fieldset>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Adding…' : 'Add website'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
