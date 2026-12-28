import EditTags from "@/components/edit-tags"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import usePopupState from "@/lib/use-popup-state"
import useTouchLayout from "@/lib/use-touch-layout"
import { useSearchParams } from "next/navigation"
import { useRef } from "react"
import TagsDrawer from "./tags-drawer"

export default function TagsPopover({
  bookmarkId,
  trigger,
  side = "bottom",
  align = "start",
  onDone,
}: {
  bookmarkId: string | string[]
  trigger: React.ReactElement
  side?: "top" | "bottom"
  align?: "start" | "center"
  // Called when finishing with the "Done" button, which only touch screens have
  onDone?: () => void
}) {
  const searchParams = useSearchParams()
  const pageTags = searchParams.getAll("name")
  const { isOpen, setIsOpen, onOpenChange, finalFocus } = usePopupState()
  const inputRef = useRef<HTMLInputElement>(null)
  const isTouchLayout = useTouchLayout()

  if (isTouchLayout) {
    return (
      <TagsDrawer bookmarkId={bookmarkId} trigger={trigger} onDone={onDone} />
    )
  }

  return (
    // Modal, so that clicking outside only closes it and doesn't also select the
    // bookmark that was clicked
    <Popover modal open={isOpen} onOpenChange={onOpenChange}>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        side={side}
        align={align}
        className="w-80 max-w-(--available-width) gap-0 p-0"
        // The tags list inside is always open and swallows the Escape key
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setIsOpen(false)
          }
        }}
        finalFocus={finalFocus}
        // Avoid opening the on-screen keyboard until the input is tapped
        initialFocus={(openType) =>
          openType === "touch" ? true : inputRef.current
        }
      >
        <PopoverTitle className="sr-only">Edit tags</PopoverTitle>
        <EditTags
          bookmarkId={bookmarkId}
          pageTags={pageTags}
          inputRef={inputRef}
        />
      </PopoverContent>
    </Popover>
  )
}
