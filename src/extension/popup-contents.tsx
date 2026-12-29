import EditTags from "@/components/edit-tags"
import { Button } from "@/components/ui/button"
import useNewBookmark from "@/lib/use-new-bookmark"
import { CircleCheckIcon, CircleXIcon, LoaderCircleIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

type PopupContentsProps = {
  getCurrentTab: () => Promise<{ url?: string; title?: string } | undefined>
  openSavory: () => void
}

// Everything in the popup, without using the browser's extension APIs. That way
// the component explorer can render it on a normal page.
export default function PopupContents(props: PopupContentsProps) {
  return (
    <div className="w-[260px] p-2">
      <SaveCurrentTab {...props} />
    </div>
  )
}

function SaveCurrentTab({ getCurrentTab, openSavory }: PopupContentsProps) {
  const {
    isPending,
    isIdle,
    data: bookmark,
    error,
    mutate: addBookmark,
  } = useNewBookmark()

  useEffect(() => {
    const saveCurrentTab = async () => {
      const tab = await getCurrentTab()
      if (tab && tab.url) {
        addBookmark({
          dateAddedMs: Date.now(),
          title: tab.title ?? "",
          url: tab.url,
        })
      }
    }
    saveCurrentTab()
  }, [addBookmark, getCurrentTab])

  if (isPending || isIdle) {
    return (
      <div className="flex min-h-[136px] items-center justify-center">
        <LoaderCircleIcon
          className="size-5 animate-spin text-primary"
          aria-label="Saving"
        />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-3">
        {error.data?.httpStatus === 401 ? (
          <LoginError openSavory={openSavory} />
        ) : (
          <GenericError message={error.message} />
        )}
      </div>
    )
  }

  return <SavedBookmark bookmark={bookmark} openSavory={openSavory} />
}

function SavedBookmark({
  bookmark,
  openSavory,
}: {
  bookmark: NonNullable<ReturnType<typeof useNewBookmark>["data"]>
  openSavory: () => void
}) {
  const [isEditingTags, setIsEditingTags] = useState(false)
  const editTagsButtonRef = useRef<HTMLButtonElement>(null)
  // Checked once, so that the message doesn't change while the popup is open
  const [isOldBookmark] = useState(
    () => Date.now() > bookmark.dateAdded.getTime() + 10 * 1000
  )

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (
      e.key === "Escape" &&
      isEditingTags &&
      // Escape can also cancel text that is being composed
      !e.nativeEvent.isComposing
    ) {
      // Otherwise the browser closes the whole popup
      e.preventDefault()
      setIsEditingTags(false)
      editTagsButtonRef.current?.focus()
    }
  }

  return (
    <div className="space-y-2" onKeyDown={handleKeyDown}>
      <div className="flex gap-2.5 rounded-xl bg-accent p-3.5">
        <CircleCheckIcon
          className="size-5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h1 className="text-sm font-medium text-accent-foreground">
            {isOldBookmark ? "Already saved" : "Added to Savory"}
          </h1>
          <p className="mt-1 line-clamp-2 text-xs wrap-anywhere text-muted-foreground">
            {isOldBookmark
              ? `Last added on ${bookmark.dateAdded.toLocaleDateString(
                  undefined,
                  {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  }
                )}`
              : bookmark.title || bookmark.url}
          </p>
          <div className="mt-3 flex gap-2">
            <Button
              ref={editTagsButtonRef}
              variant="outline"
              size="sm"
              aria-expanded={isEditingTags}
              onClick={() => setIsEditingTags(!isEditingTags)}
            >
              Add tags
            </Button>
            <Button variant="outline" size="sm" onClick={openSavory}>
              Open Savory
            </Button>
          </div>
        </div>
      </div>
      {isEditingTags && (
        <div className="overflow-hidden rounded-xl border">
          <EditTags
            bookmarkId={bookmark.id}
            autoFocus
            suggestWhenEmpty={false}
          />
        </div>
      )}
    </div>
  )
}

function LoginError({ openSavory }: { openSavory: () => void }) {
  return (
    <div>
      <h1 className="font-medium">Log in to Savory</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        To add this tab to Savory, you need to log in or create a new account.
      </p>
      <Button size="lg" className="mt-4" onClick={openSavory}>
        Log in
      </Button>
    </div>
  )
}

function GenericError({ message }: { message: string }) {
  return (
    <div className="flex gap-2.5">
      <CircleXIcon
        className="mt-0.5 size-5 shrink-0 text-destructive"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <h1 className="text-sm font-medium">
          There was an error adding to Savory
        </h1>
        <p className="mt-1 text-sm wrap-anywhere text-muted-foreground">
          {message}
        </p>
      </div>
    </div>
  )
}
