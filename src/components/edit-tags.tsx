"use client"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { cleanTagName, isSameTag, lookupTags } from "@/lib/tag-lookup"
import useBookmarkTags from "@/lib/use-bookmark-tags"
import { cn } from "cn"
import { PlusIcon } from "lucide-react"
import { useRef, useState } from "react"

// Most rows to show in the list, including the one to create a tag
const MAX_ITEMS = 3

type EditTagsProps = {
  bookmarkId: string | string[]
  pageTags?: string[]
  inputRef?: React.Ref<HTMLInputElement>
  autoFocus?: boolean
  // Whether to suggest tags before anything is typed
  suggestWhenEmpty?: boolean
}

export default function EditTags({
  bookmarkId,
  pageTags = [],
  inputRef,
  autoFocus,
  suggestWhenEmpty = true,
}: EditTagsProps) {
  const bookmarkIds = Array.isArray(bookmarkId) ? bookmarkId : [bookmarkId]

  const [inputValue, setInputValue] = useState("")
  const highlightedTag = useRef<string | undefined>(undefined)

  const {
    tags: bookmarkTags,
    allTags = [],
    addTag,
    removeTag,
    hasError,
  } = useBookmarkTags(bookmarkIds)

  const isPageTag = (tag: string) =>
    pageTags.some((pageTag) => isSameTag(pageTag, tag))

  // Show the tags that the page is filtered by first
  const tags = [
    ...bookmarkTags.filter(isPageTag),
    ...bookmarkTags.filter((tag) => !isPageTag(tag)),
  ]

  const query = cleanTagName(inputValue)
  const isNewTag =
    query !== "" &&
    ![...allTags.map(([tag]) => tag), ...bookmarkTags].some((tag) =>
      isSameTag(tag, query)
    )
  // Tags that are already added are shown as chips. Leaving them out of the list
  // also makes sure that picking a suggestion never removes a tag.
  const matches =
    query !== "" || suggestWhenEmpty
      ? lookupTags(
          allTags.filter(([tag]) => !bookmarkTags.includes(tag)),
          query,
          isNewTag ? MAX_ITEMS - 1 : MAX_ITEMS
        )
      : []
  const items = isNewTag ? [...matches, query] : matches

  const handleValueChange = (
    newTags: string[],
    { reason }: { reason: string }
  ) => {
    // The combobox can clear its value on Escape, which would delete every tag
    if (reason === "escape-key") {
      return
    }
    setInputValue("")
    newTags
      .filter((name) => !bookmarkTags.includes(name))
      .forEach((name) => addTag({ name, bookmarkIds }))
    bookmarkTags
      .filter((name) => !newTags.includes(name))
      .forEach((name) => removeTag({ name, bookmarkIds }))
  }

  // Tab adds the highlighted tag, like Enter. Without any text it moves the focus
  // as usual, so that it's still possible to leave the input.
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (
      e.key !== "Tab" ||
      e.shiftKey ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.nativeEvent.isComposing ||
      query === ""
    ) {
      return
    }
    e.preventDefault()
    const name = highlightedTag.current
    if (name !== undefined && items.includes(name)) {
      setInputValue("")
      addTag({ name, bookmarkIds })
    }
  }

  return (
    <Combobox
      multiple
      inline
      open
      autoHighlight
      items={items}
      filter={null}
      value={tags}
      onValueChange={handleValueChange}
      inputValue={inputValue}
      onInputValueChange={setInputValue}
      onItemHighlighted={(tag) => {
        highlightedTag.current = tag
      }}
    >
      <div className="p-2">
        <ComboboxChips className="min-h-9">
          {tags.map((tag) => (
            <ComboboxChip
              key={tag}
              aria-label={tag}
              className={cn(
                "max-w-full",
                isPageTag(tag) && "bg-accent text-accent-foreground"
              )}
            >
              <span className="truncate">{tag}</span>
            </ComboboxChip>
          ))}
          <ComboboxChipsInput
            ref={inputRef}
            autoFocus={autoFocus}
            onKeyDown={handleKeyDown}
            aria-label="Add a tag"
            placeholder={tags.length > 0 ? "Add a tag" : "Search or add a tag"}
            className="h-6 min-w-24 bg-transparent px-1 text-xs placeholder:text-muted-foreground"
          />
        </ComboboxChips>
        {query !== "" && items.length === 0 && (
          <p className="px-1 pt-2 text-xs text-muted-foreground">
            This tag is already added.
          </p>
        )}
        {hasError && (
          <p role="alert" className="px-1 pt-2 text-xs text-destructive">
            Couldn&apos;t save that change. Please try again.
          </p>
        )}
      </div>
      <ComboboxList className="border-t data-empty:border-t-0">
        {(tag: string) => (
          <ComboboxItem key={tag} value={tag} className="py-1.5 pl-2">
            {isNewTag && tag === query ? (
              <>
                <PlusIcon />
                <span className="truncate">Create &ldquo;{tag}&rdquo;</span>
              </>
            ) : (
              <span className="truncate">{tag}</span>
            )}
          </ComboboxItem>
        )}
      </ComboboxList>
    </Combobox>
  )
}
