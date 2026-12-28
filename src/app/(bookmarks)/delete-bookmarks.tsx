"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { useTRPC } from "@/lib/trpc"
import useDeleteBookmarks from "@/lib/use-delete-bookmarks"
import usePopupState from "@/lib/use-popup-state"
import useTouchLayout from "@/lib/use-touch-layout"
import { selectedBookmarkIdsAtom } from "@/stores/selection"
import { useQueryClient } from "@tanstack/react-query"
import { useResetAtom } from "jotai/utils"
import { useRef } from "react"

export default function DeleteBookmarks({
  bookmarkId,
  trigger,
}: {
  bookmarkId: string | string[]
  trigger: React.ReactElement
}) {
  const trpc = useTRPC()
  const queryClient = useQueryClient()
  const clearSelection = useResetAtom(selectedBookmarkIdsAtom)
  const { isOpen, setIsOpen, onOpenChange, finalFocus } = usePopupState()
  const cancelRef = useRef<HTMLButtonElement>(null)
  const { mutate: deleteBookmarks } = useDeleteBookmarks()
  const isTouchLayout = useTouchLayout()

  const bookmarkIds = Array.isArray(bookmarkId) ? bookmarkId : [bookmarkId]
  const isMultiple = bookmarkIds.length > 1
  const bookmark = queryClient.getQueryData(
    trpc.bookmarks.get.queryKey({ id: bookmarkIds[0] })
  )

  const title = isMultiple
    ? `Delete ${bookmarkIds.length} bookmarks?`
    : "Delete bookmark?"
  const description = isMultiple
    ? "The selected bookmarks will be permanently deleted."
    : `“${bookmark?.title || bookmark?.url}” will be permanently deleted.`

  const handleDelete = () => {
    deleteBookmarks({ bookmarkIds })
    clearSelection()
    setIsOpen(false)
  }

  if (isTouchLayout) {
    return (
      <Drawer open={isOpen} onOpenChange={onOpenChange}>
        <DrawerTrigger render={trigger} />
        <DrawerContent
          role="alertdialog"
          initialFocus={cancelRef}
          finalFocus={finalFocus}
        >
          <div className="grid gap-1.5 px-6 pt-3 pb-6 text-center">
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription className="line-clamp-4 text-balance wrap-anywhere">
              {description}
            </DrawerDescription>
          </div>
          <div className="grid gap-2 px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
            <Button
              className="h-12 bg-destructive text-base text-background hover:bg-destructive/90"
              onClick={handleDelete}
            >
              Delete
            </Button>
            <DrawerClose
              ref={cancelRef}
              render={<Button variant="secondary" className="h-12 text-base" />}
            >
              Cancel
            </DrawerClose>
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent initialFocus={cancelRef} finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription className="line-clamp-4 wrap-anywhere">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel ref={cancelRef}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={handleDelete}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
