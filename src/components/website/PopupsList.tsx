/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { getPopups } from '@/actions/popup'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Edit, MoreVertical, Trash, Image as ImageIcon } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { useState, useEffect } from 'react'
import { cn, formatRelativeTime } from '@/lib/utils'
import { Popup } from '@prisma/client'
import { updatePopup, deletePopup } from '@/actions/popup'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { FileUploaderRegular } from '@uploadcare/react-uploader/next'
import '@uploadcare/react-uploader/core.css'

import { ReactNode } from 'react';


interface PopupWithRelations extends Popup {
  [x: string]: ReactNode | any; // Allow both ReactNode and any types
  interactions?: any[];
  website?: any;
}

export function PopupsList({ websiteId }: { websiteId: string }) {
  const [items, setItems] = useState<PopupWithRelations[]>([])
  const [editingPopup, setEditingPopup] = useState<PopupWithRelations | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [popupToDelete, setPopupToDelete] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { data: popups = [], isLoading } = useQuery({
    queryKey: ['popups', websiteId],
    queryFn: () => getPopups(websiteId),
  })

  useEffect(() => {
    if (popups?.length) {
      setItems(popups)
    }
  }, [popups])

  // Update the mutation type
  const { mutate: updatePopupMutation } = useMutation({
    mutationFn: ({ id, data }: {
      id: string;
      data: {
        title: string;
        description?: string;
        imageUrl?: string;
        timeAgo: number;
      }
    }) => updatePopup(id, data),
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ['popups', websiteId] })
        toast.success('Popup updated successfully')
        setEditingPopup(null)
      } else {
        toast.error(data.error || 'Failed to update popup')
      }
    },
  })

  const { mutate: deletePopupMutation } = useMutation({
    mutationFn: deletePopup,
    onSuccess: (data) => {
      if (data.success) {
        queryClient.invalidateQueries({ queryKey: ['popups', websiteId] })
        toast.success('Popup deleted successfully')
        setIsDeleteDialogOpen(false)
        setPopupToDelete(null)
      } else {
        toast.error(data.error || 'Failed to delete popup')
      }
    },
  })

  const handleEdit = (popup: PopupWithRelations) => {
    setEditingPopup(popup)
  }

  const handleDelete = (popup: PopupWithRelations) => {
    setPopupToDelete(popup.id)
    setIsDeleteDialogOpen(true)
  }

  const onDragEnd = (result: any) => {
    if (!result.destination) return

    const newItems = Array.from(items)
    const [reorderedItem] = newItems.splice(result.source.index, 1)
    newItems.splice(result.destination.index, 0, reorderedItem)

    setItems(newItems)
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex flex-row gap-4">
                <div className="h-12 w-12 bg-muted rounded-lg"></div>
                <div className="min-w-0">
                  <CardTitle className="text-base w-10 h-4  bg-muted rounded"></CardTitle>
                  <CardDescription className="line-clamp-1 w-12  h-4  bg-muted rounded mt-2">

                  </CardDescription>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0 ml-auto">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <span className='w-10  h-4  bg-muted rounded'></span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!items.length) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <ImageIcon className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
          <CardTitle className="mb-2">No popups yet</CardTitle>
          <CardDescription>
            Create your first popup to start engaging with your visitors
          </CardDescription>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="popups">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="space-y-4"
            >
              {items.map((popup, index) => (
                <Draggable key={popup.id} draggableId={popup.id} index={index}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className={cn(
                        "transition-all duration-200",
                        snapshot.isDragging ? "scale-105 rotate-1" : ""
                      )}
                    >
                      <Card className="hover:shadow-lg">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <div className="flex-shrink-0 w-16 h-16 bg-muted rounded-lg overflow-hidden">
                              {popup.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={popup?.imageUrl}
                                  alt={popup.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="flex items-center justify-center h-full">
                                  <ImageIcon className="h-6 w-6 text-muted-foreground/50" />
                                </div>
                              )}
                            </div>

                            <div className="flex-grow min-w-0">
                              <div className="flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                  <CardTitle className="text-base truncate">{popup.title}</CardTitle>
                                  <CardDescription className="line-clamp-1">
                                    {popup?.description}
                                  </CardDescription>
                                </div>
                                <div className="flex items-center gap-4 flex-shrink-0">



                                  <div className="flex items-center text-sm text-muted-foreground">
                                    <span>{formatRelativeTime(popup.timeAgo)}</span>
                                  </div>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <MoreVertical className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem onClick={() => handleEdit(popup)}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => handleDelete(popup)} className="text-destructive">
                                        <Trash className="mr-2 h-4 w-4" />
                                        Delete
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <Dialog open={!!editingPopup} onOpenChange={() => setEditingPopup(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Popup</DialogTitle>
            <DialogDescription>
              Make changes to your popup here
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!editingPopup) return;

            const formData = new FormData(e.target as HTMLFormElement);
            const description = formData.get('description') as string;

            updatePopupMutation({
              id: editingPopup.id,
              data: {
                title: formData.get('title') as string,
                description: description.trim() === '' ? '' : description, // Ensure blank string is saved
                imageUrl: formData.get('imageUrl') as string || undefined,
                timeAgo: parseInt(formData.get('timeAgo') as string) || 0,
              }
            });
          }} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Title field */}
              <div className="space-y-2 col-span-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={editingPopup?.title}
                  placeholder="Enter popup title"
                  required
                />
              </div>

              {/* Description field */}
              <div className="space-y-2 col-span-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Input
                  id="description"
                  name="description"
                  defaultValue={editingPopup?.description || ''}
                  placeholder="Brief description of the popup"
                />
              </div>

              {/* Type field */}



              {/* Time Ago field */}
              <div className="space-y-2 col-span-2">
                <Label htmlFor="timeAgo">Delay (ms)</Label>
                <Input
                  id="timeAgo"
                  name="timeAgo"
                  type="number"
                  defaultValue={editingPopup?.timeAgo || 0}
                  placeholder="Enter delay in milliseconds"
                  min={0}
                />
                <p className="text-sm text-muted-foreground">
                  Time to wait before showing the popup
                </p>
              </div>


              {/* Image field */}
              <div className="space-y-2 col-span-2">
                <Label>Popup Image (Optional)</Label>
                <div className="border rounded-lg p-4">
                  {editingPopup?.imageUrl && (
                    <div className="mb-4">
                      <div className="relative h-[200px] w-full">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={editingPopup.imageUrl}
                          alt={editingPopup.title}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      </div>
                    </div>
                  )}
                  <input type="hidden" name="imageUrl" id="imageUrl" defaultValue={editingPopup?.imageUrl || ''} />
                  <FileUploaderRegular
                    sourceList="local, camera, gdrive, url"
                    cameraModes="photo"
                    classNameUploader="uc-dark uc-gray mt-20"
                    pubkey="3d53840b5977e8c576db"
                    onChange={(info) => {
                      if (info?.isSuccess && info.successEntries?.[0]?.cdnUrl) {
                        const imageUrlInput = document.getElementById('imageUrl') as HTMLInputElement
                        if (imageUrlInput) {
                          imageUrlInput.value = info.successEntries[0].cdnUrl
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" type="button" onClick={() => setEditingPopup(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Popup</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this popup? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (popupToDelete) {
                  deletePopupMutation(popupToDelete)
                }
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}