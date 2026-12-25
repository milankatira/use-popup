'use client'

import { useRef, useState } from 'react'
import type { Popup } from '@prisma/client'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Image as ImageIcon, MoreVertical, Pencil, RotateCw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { deletePopup, getPopups, updatePopup } from '@/actions/popup'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { formatRelativeTime } from '@/lib/utils'
import { PopupFormDialog } from './PopupFormDialog'

const row = 'relative flex items-center gap-4 overflow-hidden rounded-[10px] border border-rule bg-surface p-3 pl-4'
const notice = 'flex flex-col items-center rounded-2xl border border-rule bg-surface px-6 py-14 text-center'
const menuId = (popupId: string) => `popup-menu-${popupId}`

export function PopupsList({ websiteId }: { websiteId: string }) {
  // The popup stays set while its dialog fades out, so the text does not vanish early.
  const [selected, setSelected] = useState<Popup | null>(null)
  const [dialog, setDialog] = useState<'edit' | 'delete' | null>(null)
  const container = useRef<HTMLDivElement>(null)
  const queryClient = useQueryClient()
  const queryKey = ['popups', websiteId]

  const { data: popups, isPending, isError, refetch } = useQuery({
    queryKey,
    queryFn: () => getPopups(websiteId),
  })

  const deletion = useMutation({
    networkMode: 'always',
    mutationFn: async (id: string) => {
      const result = await deletePopup(id)
      if (!result.success) throw new Error(result.error)
    },
    onSuccess: (_, id) => {
      queryClient.setQueryData<Popup[]>(queryKey, (current) => current?.filter((popup) => popup.id !== id))
      queryClient.invalidateQueries({ queryKey })
      toast.success('Popup deleted')
      setDialog(null)
    },
    onError: (error) => console.error('Popup was not deleted:', error),
  })

  const open = (popup: Popup, next: 'edit' | 'delete') => {
    deletion.reset()
    setSelected(popup)
    setDialog(next)
  }

  // The menu item that opened the dialog is gone by now, so focus goes back to the menu button.
  const restoreFocus = (event: Event) => {
    event.preventDefault()
    const button = selected && document.getElementById(menuId(selected.id))
    ;(button || container.current)?.focus()
  }

  const renderList = () => {
    if (isPending) {
      return (
        <div role="status">
          <span className="sr-only">Loading popups</span>
          <div aria-hidden className="space-y-3 motion-safe:animate-pulse">
            {[0, 1, 2].map((i) => (
              <div key={i} className={row}>
                <div className="h-14 w-14 shrink-0 rounded-md bg-raised" />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="h-4 w-2/5 max-w-[180px] rounded bg-raised" />
                  <div className="h-3.5 w-3/5 max-w-[260px] rounded bg-raised" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    if (isError && !popups) {
      return (
        <div role="alert" className={notice}>
          <h3 className="text-lg font-medium tracking-[-0.02em]">Your popups did not load</h3>
          <p className="mb-6 mt-1.5 text-sm leading-6 text-quiet">Check your connection, then try again.</p>
          <Button variant="outline" onClick={() => refetch()}>
            <RotateCw aria-hidden />
            Try again
          </Button>
        </div>
      )
    }

    if (!popups?.length) {
      return (
        <div className={notice}>
          <h3 className="text-lg font-medium tracking-[-0.02em]">No popups yet</h3>
          <p className="mt-1.5 max-w-[42ch] text-pretty text-sm leading-6 text-quiet">
            Choose “Create popup” to write the first one. Visitors see it once the code is on your website.
          </p>
        </div>
      )
    }

    return (
      <ul className="space-y-3">
        {popups.map((popup) => (
          <li key={popup.id} className={row}>
            <span aria-hidden className="absolute inset-y-3 left-0 w-0.5 bg-brand" />
            {popup.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={popup.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-md object-cover" />
            ) : (
              <span aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-raised">
                <ImageIcon className="h-5 w-5 text-quiet" strokeWidth={1.75} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium" title={popup.title}>{popup.title}</p>
              {popup.description && <p className="truncate text-sm text-quiet" title={popup.description}>{popup.description}</p>}
            </div>
            <span className="shrink-0 text-sm tabular-nums text-quiet">
              <span className="sr-only">Age shown: </span>
              {formatRelativeTime(popup.timeAgo)}
            </span>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button id={menuId(popup.id)} variant="ghost" size="icon" className="shrink-0" aria-label={`Actions for ${popup.title}`}>
                  <MoreVertical aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem className="min-h-10" onSelect={() => open(popup, 'edit')}>
                  <Pencil aria-hidden />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem className="min-h-10 text-destructive focus:text-destructive" onSelect={() => open(popup, 'delete')}>
                  <Trash2 aria-hidden />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div ref={container} tabIndex={-1} className="focus:outline-none">
      {renderList()}

      {selected && (
        <PopupFormDialog
          key={selected.id}
          open={dialog === 'edit'}
          onClose={() => setDialog(null)}
          onCloseAutoFocus={restoreFocus}
          heading="Edit popup"
          intro="Visitors see the new version the next time they load a page."
          submitLabel="Save changes"
          pendingLabel="Saving…"
          initial={{
            title: selected.title,
            description: selected.description ?? '',
            imageUrl: selected.imageUrl ?? '',
            timeAgo: selected.timeAgo,
          }}
          // An empty imageUrl has to be sent as '': Prisma skips undefined and would keep the old picture.
          save={(values) => updatePopup(selected.id, values)}
          onSaved={() => {
            queryClient.invalidateQueries({ queryKey })
            toast.success('Popup saved')
            setDialog(null)
          }}
        />
      )}

      <Dialog open={dialog === 'delete'} onOpenChange={(next) => { if (!next && !deletion.isPending) setDialog(null) }}>
        <DialogContent className="sm:max-w-[440px]" onCloseAutoFocus={restoreFocus}>
          <DialogHeader>
            <DialogTitle>Delete this popup?</DialogTitle>
            <DialogDescription className="leading-6 [overflow-wrap:anywhere]">
              “{selected?.title}” will stop showing on your website. You cannot undo this.
            </DialogDescription>
          </DialogHeader>
          {deletion.isError && (
            <p role="alert" className="text-sm text-destructive">The popup was not deleted. Check your connection and try again.</p>
          )}
          <DialogFooter>
            <Button variant="outline" size="lg" disabled={deletion.isPending} onClick={() => setDialog(null)}>Cancel</Button>
            <Button variant="destructive" size="lg" disabled={deletion.isPending} onClick={() => selected && deletion.mutate(selected.id)}>
              {deletion.isPending ? 'Deleting…' : 'Delete popup'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
