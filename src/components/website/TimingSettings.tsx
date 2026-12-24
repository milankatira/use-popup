'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { type getWebsite, updateWebsite } from '@/actions/website'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatTime, parseTime } from './time'

type Website = NonNullable<Awaited<ReturnType<typeof getWebsite>>>
type Field = 'startDelay' | 'messageInterval' | 'hideAfter'
type Draft = Partial<Record<Field, string>>

const SECOND = 1000
const FIELDS: { name: Field; label: string; hint: string }[] = [
  { name: 'startDelay', label: 'First popup appears after', hint: 'Counted from when the page opens.' },
  { name: 'messageInterval', label: 'Time between popups', hint: 'The wait before the next popup appears.' },
  { name: 'hideAfter', label: 'Each popup stays for', hint: 'Then it leaves by itself.' },
]

/** Stored in milliseconds, typed in seconds. */
export function TimingSettings({ website }: { website: Website }) {
  // Only what was typed lives here, so a background refetch never replaces an unsaved edit.
  const [draft, setDraft] = useState<Draft>({})
  const [showErrors, setShowErrors] = useState(false)
  const queryClient = useQueryClient()

  const edited = FIELDS.filter(({ name }) => draft[name] !== undefined).map(({ name }) => ({ name, ms: parseTime(draft[name]!, SECOND) }))
  const changed = edited.filter(({ name, ms }) => ms !== website[name])
  // The widget reads 0 as "not set" and uses its own default, so 0 cannot be offered.
  const invalid = changed.filter(({ ms }) => !ms).map(({ name }) => name)

  const { mutate, isPending, isError, reset } = useMutation({
    networkMode: 'always',
    mutationFn: async ({ data }: { data: Partial<Record<Field, number>>; sent: Draft }) => {
      const result = await updateWebsite(website.id, data)
      if (!result.success || !result.data) throw new Error(result.error)
      return result.data
    },
    onSuccess: (saved, { sent }) => {
      queryClient.setQueryData<Website | null>(['website', website.id], (current) => current && { ...current, ...saved })
      queryClient.invalidateQueries({ queryKey: ['website', website.id] })
      // Keep anything typed while the save was running.
      setDraft((current) => Object.fromEntries(Object.entries(current).filter(([name, text]) => text !== sent[name as Field])))
      toast.success('Timing saved')
    },
    onError: (error) => console.error('Timing was not saved:', error),
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (isPending || !changed.length) return
    setShowErrors(invalid.length > 0)
    if (invalid.length) {
      document.getElementById(invalid[0])?.focus()
      return
    }
    mutate({ data: Object.fromEntries(changed.map(({ name, ms }) => [name, ms])), sent: draft })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {FIELDS.map(({ name, label, hint }) => {
        const hasError = showErrors && invalid.includes(name)
        return (
          <div key={name} className="space-y-2">
            <Label htmlFor={name}>{label}<span className="sr-only">, in seconds</span></Label>
            <div className="relative">
              <Input
                id={name}
                inputMode="decimal"
                autoComplete="off"
                value={draft[name] ?? formatTime(website[name], SECOND)}
                onChange={(event) => {
                  const { value } = event.target
                  setDraft((current) => ({ ...current, [name]: value }))
                  if (isError) reset()
                }}
                aria-invalid={hasError}
                aria-describedby={`${name}-hint${hasError ? ` ${name}-error` : ''}`}
                className="pr-20 tabular-nums"
              />
              <span aria-hidden className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-quiet">seconds</span>
            </div>
            {hasError && <p id={`${name}-error`} className="text-sm text-destructive">Enter a number above 0, such as 1.5.</p>}
            <p id={`${name}-hint`} className="text-sm text-quiet">{hint}</p>
          </div>
        )
      })}
      {isError && (
        <p role="alert" className="text-sm text-destructive">The timing was not saved. Check your connection and try again.</p>
      )}
      <Button type="submit" variant="outline" size="lg" className="w-full" disabled={isPending || !changed.length}>
        {isPending ? 'Saving…' : 'Save timing'}
      </Button>
    </form>
  )
}
