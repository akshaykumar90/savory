import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { cleanTagName, isSameTag, lookupTags } from "@/lib/tag-lookup"
import useBookmarkTags from "@/lib/use-bookmark-tags"
import usePopupState from "@/lib/use-popup-state"
import { cn } from "cn"
import { CheckIcon, PlusIcon, SearchIcon, XIcon } from "lucide-react"
import { useRef, useState } from "react"

function TagRow({
  label,
  isAdded = false,
  onClick,
}: {
  label: string
  isAdded?: boolean
  onClick: () => void
}) {
  const Icon = isAdded ? CheckIcon : PlusIcon
  return (
    <li>
      <button
        type="button"
        aria-pressed={isAdded}
        // Keep the focus where it is, so that the keyboard doesn't open or close
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClick}
        className="flex h-12 w-full items-center justify-between gap-3 px-4 text-left text-base outline-none focus-visible:bg-accent active:bg-muted"
      >
        <span className={cn("truncate", isAdded && "font-medium text-primary")}>
          {label}
        </span>
        <Icon
          className={cn(
            "size-5 shrink-0",
            isAdded ? "text-primary" : "text-muted-foreground"
          )}
          aria-hidden="true"
        />
      </button>
    </li>
  )
}

function TagsEditor({
  bookmarkIds,
  inputRef,
  onDone,
}: {
  bookmarkIds: string[]
  inputRef: React.Ref<HTMLInputElement>
  onDone?: () => void
}) {
  const [inputValue, setInputValue] = useState("")
  const listRef = useRef<HTMLUListElement>(null)
  const {
    tags,
    allTags = [],
    addTag,
    removeTag,
    hasError,
  } = useBookmarkTags(bookmarkIds)

  const query = cleanTagName(inputValue)
  const matches = lookupTags(allTags, query)
  const findTag = (name: string) =>
    [...tags, ...allTags.map(([tag]) => tag)].find((tag) =>
      isSameTag(tag, name)
    )
  const findAdded = (name: string) => tags.find((tag) => isSameTag(tag, name))

  const clearQuery = () => {
    setInputValue("")
    listRef.current?.scrollTo(0, 0)
  }

  const add = (name: string) => {
    if (!findAdded(name)) {
      addTag({ name, bookmarkIds })
    }
    if (query !== "") {
      clearQuery()
    }
  }

  return (
    <>
      <div className="flex h-12 shrink-0 items-center justify-between pl-4">
        <DrawerTitle>Edit tags</DrawerTitle>
        <DrawerClose
          onClick={onDone}
          className="h-12 px-4 text-base font-medium text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          Done
        </DrawerClose>
      </div>
      <form
        className="relative mx-4 shrink-0"
        // The return key adds exactly what was typed
        onSubmit={(e) => {
          e.preventDefault()
          if (query !== "") {
            add(findTag(query) ?? query)
          }
        }}
      >
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value)
            listRef.current?.scrollTo(0, 0)
          }}
          aria-label="Search or add a tag"
          placeholder="Search or add a tag"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck="false"
          enterKeyHint="done"
          className="h-11 w-full rounded-lg bg-secondary pr-11 pl-10 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        {inputValue !== "" && (
          <button
            type="button"
            aria-label="Clear"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clearQuery}
            className="absolute top-0 right-0 grid size-11 place-items-center text-muted-foreground"
          >
            <XIcon className="size-5" aria-hidden="true" />
          </button>
        )}
      </form>
      {/* A single line, so that adding a tag doesn't move the list below */}
      <ul
        role="list"
        aria-label="Added tags"
        data-base-ui-swipe-ignore="x"
        className="no-scrollbar flex h-16 shrink-0 items-center gap-2 overflow-x-auto border-b px-4"
      >
        {tags.length === 0 && (
          <li className="text-sm text-muted-foreground">No tags yet</li>
        )}
        {tags.map((tag) => (
          <li key={tag} className="shrink-0">
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => removeTag({ name: tag, bookmarkIds })}
              className="flex h-11 max-w-60 items-center gap-1.5 rounded-full bg-accent pr-3 pl-4 text-sm font-medium text-accent-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:opacity-70"
            >
              <span className="truncate">{tag}</span>
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      {hasError && (
        <p role="alert" className="shrink-0 px-4 pt-3 text-sm text-destructive">
          Couldn&apos;t save that change. Please try again.
        </p>
      )}
      <ul
        ref={listRef}
        role="list"
        aria-label="All tags"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-1 pb-[calc(var(--drawer-keyboard-inset,0px)+env(safe-area-inset-bottom)+0.5rem)]"
      >
        {query !== "" && !findTag(query) && (
          <TagRow label={`Create “${query}”`} onClick={() => add(query)} />
        )}
        {matches.map((tag) => {
          const addedTag = findAdded(tag)
          return (
            <TagRow
              key={tag}
              label={tag}
              isAdded={!!addedTag}
              onClick={() =>
                addedTag ? removeTag({ name: addedTag, bookmarkIds }) : add(tag)
              }
            />
          )
        })}
      </ul>
    </>
  )
}

// The tag editor for touch screens
export default function TagsDrawer({
  bookmarkId,
  trigger,
  onDone,
}: {
  bookmarkId: string | string[]
  trigger: React.ReactElement
  onDone?: () => void
}) {
  const { isOpen, onOpenChange, finalFocus } = usePopupState()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerTrigger render={trigger} />
      <DrawerContent
        className="h-dvh"
        finalFocus={finalFocus}
        // Avoid opening the on-screen keyboard until the input is tapped
        initialFocus={() =>
          window.matchMedia("(pointer: coarse)").matches
            ? true
            : inputRef.current
        }
      >
        <TagsEditor
          bookmarkIds={Array.isArray(bookmarkId) ? bookmarkId : [bookmarkId]}
          inputRef={inputRef}
          onDone={onDone}
        />
      </DrawerContent>
    </Drawer>
  )
}
