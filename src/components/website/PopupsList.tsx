/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { getPopups } from '@/actions/popup'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, Edit, Eye, MoreVertical, Trash, Image as ImageIcon } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatDistanceToNow } from 'date-fns'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Popup, PopupType, Status } from '@prisma/client'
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
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FileUploaderRegular } from '@uploadcare/react-uploader/next'
import '@uploadcare/react-uploader/core.css'

interface PopupWithRelations extends Popup {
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

  const { mutate: updatePopupMutation } = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Popup> }) =>
      updatePopup(id, { ...data, imageUrl: data.imageUrl || undefined, description: data.description || undefined }),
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
              <div className="grid md:grid-cols-4 gap-4">
                <div className="h-[200px] bg-muted rounded-lg"></div>
                <div className="md:col-span-3 space-y-4">
                  <div className="h-6 bg-muted rounded w-1/3"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                  <div className="flex gap-2">
                    <div className="h-5 bg-muted rounded w-20"></div>
                    <div className="h-5 bg-muted rounded w-20"></div>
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
                        <CardContent className="p-0">
                          <div className="grid md:grid-cols-4 gap-4">
                            <div className="relative h-full bg-muted rounded-l-lg overflow-hidden">
                              {popup.imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={popup?.imageUrl}
                                  alt={popup.title}
                                  className='w-20 h-20 object-fill'
                                />
                                      ) : (
                                <div className="flex items-center justify-center h-full">
                                  <ImageIcon className="h-12 w-12 text-muted-foreground/50" />
                                </div>
                              )}
                            </div>

                            <div className="p-6 md:col-span-3">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <CardTitle className="mb-1">{popup.title}</CardTitle>
                                  <CardDescription className="line-clamp-2">
                                    {popup.content}
                                  </CardDescription>
                                </div>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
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

                              <div className="flex flex-wrap gap-4">
                                <Badge
                                  variant={popup.status === 'ACTIVE' ? 'default' : 'secondary'}
                                  className="capitalize"
                                >
                                  {popup.status.toLowerCase()}
                                </Badge>
                                <div className="flex items-center text-sm text-muted-foreground">
                                  <Eye className="mr-1 h-3 w-3" />
                                  {popup.interactions?.length || 0} views
                                </div>
                                <div className="flex items-center text-sm text-muted-foreground">
                                  <Clock className="mr-1 h-3 w-3" />
                                  {formatDistanceToNow(new Date(popup.createdAt), { addSuffix: true })}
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
            e.preventDefault()
            if (!editingPopup) return

            const formData = new FormData(e.target as HTMLFormElement)
            updatePopupMutation({
              id: editingPopup.id,
              data: {
                title: formData.get('title') as string,
                content: formData.get('content') as string,
                description: formData.get('description') as string,
                type: formData.get('type') as PopupType,
                status: formData.get('status') as Status,
                imageUrl: formData.get('imageUrl') as string,
              }
            })
          }} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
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

              <div className="space-y-2 col-span-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  name="description"
                  defaultValue={editingPopup?.description || undefined}
                  placeholder="Brief description of the popup"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Popup Type</Label>
                <Select name="type" defaultValue={editingPopup?.type}>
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
                <Label htmlFor="status">Status</Label>
                <Select name="status" defaultValue={editingPopup?.status}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                    <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                    <SelectItem value="ARCHIVED">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 col-span-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  name="content"
                  defaultValue={editingPopup?.content}
                  placeholder="Enter popup content"
                  required
                  rows={4}
                />
              </div>


              <div className="space-y-2 col-span-2 mt-4">
                <Label>Popup Image</Label>
                <div className="border rounded-lg p-4">
                  {editingPopup?.imageUrl && (
                    <div className="mb-4">
                      <div className="relative h-[200px] w-full">
                     {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                                  src={editingPopup?.imageUrl}
                                  alt={editingPopup.title}
                                  className='w-full h-full object-fill'
                                />
                      </div>
                    </div>
                  )}
                  <input type="hidden" name="imageUrl" id="imageUrl" defaultValue={editingPopup?.imageUrl || undefined} />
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