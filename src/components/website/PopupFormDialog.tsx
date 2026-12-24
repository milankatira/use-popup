'use client'

import { useId, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useTheme } from 'next-themes'
import { FileUploaderRegular } from '@uploadcare/react-uploader/next'
import '@uploadcare/react-uploader/core.css'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { PopupPreview } from './PopupPreview'
import { formatTime, parseTime } from './time'

export interface PopupValues {
  title: string
  description: string
  imageUrl: string
  /** Milliseconds. */
  timeAgo: number
}

interface PopupFormProps {
  initial?: PopupValues
  submitLabel: string
  pendingLabel: string
  /** Resolves with success: false, or rejects, when nothing was saved. */
  save: (values: PopupValues) => Promise<{ success: boolean; error?: string }>
  onSaved: () => void
}

interface PopupFormDialogProps extends PopupFormProps {
  open: boolean
  onClose: () => void
  onCloseAutoFocus?: (event: Event) => void
  heading: string
  intro: string
}

const UNITS = [
  { value: '3600000', label: 'hours' },
  { value: '60000', label: 'minutes' },
  { value: '1000', label: 'seconds' },
]
const EMPTY: PopupValues = { title: '', description: '', imageUrl: '', timeAgo: 0 }
const largestUnit = (ms: number) => (ms > 0 && UNITS.find(({ value }) => ms % Number(value) === 0)?.value) || (ms > 0 ? '1000' : '60000')

export function PopupFormDialog({ open, onClose, onCloseAutoFocus, heading, intro, ...form }: PopupFormDialogProps) {
  const [isSaving, setIsSaving] = useState(false)

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !isSaving) onClose() }}>
      <DialogContent
        className="sm:max-w-[820px]"
        onCloseAutoFocus={onCloseAutoFocus}
        // A click beside the dialog should not throw away what was typed.
        onInteractOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          // Escape closes the picture uploader first when it is open on top of the form.
          const uploader = document.querySelector<HTMLDialogElement>('uc-modal dialog[open]')
          if (!uploader) return
          event.preventDefault()
          uploader.close()
        }}
      >
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription>{intro}</DialogDescription>
        </DialogHeader>
        <PopupForm {...form} onCancel={onClose} onSavingChange={setIsSaving} />
      </DialogContent>
    </Dialog>
  )
}

function PopupForm({ initial = EMPTY, submitLabel, pendingLabel, save, onSaved, onCancel, onSavingChange }: PopupFormProps & { onCancel: () => void; onSavingChange: (saving: boolean) => void }) {
  const id = useId()
  const { resolvedTheme } = useTheme()
  const [title, setTitle] = useState(initial.title)
  const [description, setDescription] = useState(initial.description)
  const [imageUrl, setImageUrl] = useState(initial.imageUrl)
  const [unit, setUnit] = useState(() => largestUnit(initial.timeAgo))
  const [age, setAge] = useState(() => formatTime(initial.timeAgo, Number(unit)))
  const [isUploading, setIsUploading] = useState(false)
  const [invalid, setInvalid] = useState<'title' | 'age' | null>(null)
  const uploader = useRef<{ getAPI: () => { removeAllFiles: () => void } } | null>(null)
  const uploadArea = useRef<HTMLDivElement>(null)

  // An empty field counts as 0, which the popup shows as "now".
  const timeAgo = age.trim() ? parseTime(age, Number(unit)) : 0

  const { mutate, isPending, isError } = useMutation({
    networkMode: 'always',
    mutationFn: async (values: PopupValues) => {
      const result = await save(values)
      if (!result.success) throw new Error(result.error)
    },
    onMutate: () => onSavingChange(true),
    onSettled: () => onSavingChange(false),
    onSuccess: onSaved,
    onError: (error) => console.error('Popup was not saved:', error),
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (isPending || isUploading) return
    const problem = !title.trim() ? 'title' : timeAgo === null ? 'age' : null
    setInvalid(problem)
    if (problem || timeAgo === null) {
      document.getElementById(`${id}-${problem}`)?.focus()
      return
    }
    mutate({ title: title.trim(), description: description.trim(), imageUrl, timeAgo })
  }

  const removeImage = () => {
    setImageUrl('')
    uploader.current?.getAPI().removeAllFiles()
    uploadArea.current?.focus()
  }

  return (
    <>
      <div className="grid min-w-0 gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
        <figure className="min-w-0 self-start rounded-[14px] border border-rule bg-page p-4 md:sticky md:top-0 md:order-last">
          <figcaption className="mb-3 text-sm text-quiet">Preview</figcaption>
          <PopupPreview title={title} message={description} imageUrl={imageUrl} timeAgo={timeAgo ?? 0} />
        </figure>

        <div className="min-w-0 space-y-5">
          <form id={`${id}-form`} onSubmit={submit} noValidate className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor={`${id}-title`}>Title</Label>
              <Input
                id={`${id}-title`}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Fresh roast today"
                autoComplete="off"
                required
                aria-invalid={invalid === 'title'}
                aria-describedby={invalid === 'title' ? `${id}-title-error` : undefined}
              />
              {invalid === 'title' && <p id={`${id}-title-error`} className="text-sm text-destructive">Enter a title. Every popup needs one.</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${id}-message`}>Message (optional)</Label>
              <Textarea
                id={`${id}-message`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="The new Ethiopian beans are on the shelf."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor={`${id}-age`}>How long ago</Label>
              <div className="flex gap-2">
                <Input
                  id={`${id}-age`}
                  inputMode="decimal"
                  value={age}
                  onChange={(event) => setAge(event.target.value)}
                  placeholder="0"
                  autoComplete="off"
                  aria-invalid={invalid === 'age'}
                  aria-describedby={`${id}-age-hint${invalid === 'age' ? ` ${id}-age-error` : ''}`}
                  className="min-w-0 flex-1"
                />
                <Select value={unit} onValueChange={setUnit}>
                  <SelectTrigger aria-label="Unit of time" className="h-11 w-32 shrink-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[...UNITS].reverse().map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {invalid === 'age' && <p id={`${id}-age-error`} className="text-sm text-destructive">Enter a number, such as 5. The longest time is 596 hours.</p>}
              <p id={`${id}-age-hint`} className="text-pretty text-sm leading-6 text-quiet">
                The age written on the popup, such as 2m or 1h. Enter 0 to show “now”. It does not delay the popup.
              </p>
            </div>
          </form>

          {/* Outside the form, so buttons and the link field in the uploader cannot submit it. */}
          <div ref={uploadArea} role="group" aria-labelledby={`${id}-image`} tabIndex={-1} className="space-y-2 focus:outline-none">
            <p id={`${id}-image`} className="text-sm font-medium leading-none">Picture (optional)</p>
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-rule bg-page p-3">
              {imageUrl && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl} alt="Current picture" className="h-14 w-14 shrink-0 rounded-md object-cover" />
                  <Button type="button" variant="ghost" onClick={removeImage}>Remove picture</Button>
                </>
              )}
              <FileUploaderRegular
                apiRef={(provider) => { uploader.current = provider }}
                sourceList="local, camera, gdrive, url"
                cameraModes="photo"
                multiple={false}
                imgOnly
                classNameUploader={`${resolvedTheme === 'light' ? 'uc-light' : 'uc-dark'} uc-gray [--uc-font-family:inherit] [--uc-simple-btn-font-family:inherit] [--uc-simple-btn-padding:12px_16px]`}
                pubkey="3d53840b5977e8c576db"
                onChange={(info) => {
                  setIsUploading(info.isUploading)
                  const url = info.isSuccess && info.successEntries[0]?.cdnUrl
                  if (url) setImageUrl(url)
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {isError && (
        <p role="alert" className="text-sm text-destructive">
          The popup was not saved. Check your connection and try again. If it still fails, copy your text, reload the page and sign in again.
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" size="lg" onClick={onCancel} disabled={isPending}>Cancel</Button>
        <Button type="submit" form={`${id}-form`} size="lg" disabled={isPending || isUploading}>
          {isPending ? pendingLabel : isUploading ? 'Uploading picture…' : submitLabel}
        </Button>
      </DialogFooter>
    </>
  )
}
