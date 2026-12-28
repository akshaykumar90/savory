"use client"

import { Button } from "@/components/ui/button"
import { selectedBookmarkIdsAtom } from "@/stores/selection"
import { cn } from "cn"
import { useAtomValue } from "jotai"
import { useResetAtom } from "jotai/utils"
import { CheckIcon, TagIcon, Trash2Icon } from "lucide-react"
import { useEffect } from "react"
import DeleteBookmarks from "./delete-bookmarks"
import TagsPopover from "./tags-popover"

// On phones the actions look like the tabs that they cover
const buttonStyles =
  "max-md:h-full max-md:flex-1 max-md:flex-col max-md:gap-1 max-md:rounded-none max-md:text-xs max-md:[&_svg]:size-5.5 md:pointer-coarse:h-11 md:pointer-coarse:px-4"

export default function SelectionBar() {
  const selectedBookmarkIds = useAtomValue(selectedBookmarkIdsAtom)
  const clearSelection = useResetAtom(selectedBookmarkIdsAtom)
  const isSelecting = selectedBookmarkIds.size > 0

  // Clear the selection when leaving the page
  useEffect(() => () => clearSelection(), [clearSelection])

  useEffect(() => {
    if (!isSelecting) {
      return
    }
    const onKeyDown = (e: KeyboardEvent) => {
      // Escape closes an open popup first
      const isPopupOpen = document.querySelector(
        "[data-open]:is([role=dialog], [role=alertdialog], [role=menu])"
      )
      if (e.key === "Escape" && !isPopupOpen) {
        clearSelection()
      }
    }
    // Capture, to run before the popup handles the key and closes
    window.addEventListener("keydown", onKeyDown, true)
    return () => window.removeEventListener("keydown", onKeyDown, true)
  }, [isSelecting, clearSelection])

  if (!isSelecting) {
    return null
  }

  const bookmarkIds = Array.from(selectedBookmarkIds)

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center md:bottom-[max(1rem,env(safe-area-inset-bottom))] md:left-(--sidebar-width) md:px-4 max-md:typing:opacity-0">
      <div
        role="toolbar"
        aria-label="Selected bookmarks"
        className="pointer-events-auto max-md:typing:pointer-events-none flex animate-in items-center bg-popover text-popover-foreground duration-200 fade-in-0 slide-in-from-bottom-4 max-md:h-(--tab-bar-height) max-md:w-full max-md:border-t max-md:pb-[env(safe-area-inset-bottom)] md:gap-1 md:rounded-2xl md:border md:p-1.5 md:shadow-lg"
      >
        <span
          className="px-2 text-center text-sm whitespace-nowrap tabular-nums max-md:flex-1 max-md:font-medium"
          aria-live="polite"
        >
          {bookmarkIds.length} selected
        </span>
        <TagsPopover
          bookmarkId={bookmarkIds}
          side="top"
          align="center"
          onDone={clearSelection}
          trigger={
            <Button variant="ghost" size="lg" className={buttonStyles}>
              <TagIcon /> Edit tags
            </Button>
          }
        />
        <DeleteBookmarks
          bookmarkId={bookmarkIds}
          trigger={
            <Button
              variant="ghost"
              size="lg"
              className={cn(
                buttonStyles,
                "text-destructive hover:text-destructive"
              )}
            >
              <Trash2Icon /> Delete
            </Button>
          }
        />
        <Button
          variant="ghost"
          size="lg"
          className={buttonStyles}
          onClick={clearSelection}
        >
          <CheckIcon className="md:hidden" /> Done
        </Button>
      </div>
    </div>
  )
}
