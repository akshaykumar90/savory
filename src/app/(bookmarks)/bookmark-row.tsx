"use client"

import TagLink from "@/components/tag-link"
import { Button } from "@/components/ui/button"
import { useTRPC } from "@/lib/trpc"
import {
  selectedBookmarkIdsAtom,
  toggleSelectionAtom,
} from "@/stores/selection"
import { useQuery } from "@tanstack/react-query"
import { cn } from "cn"
import { useAtomValue, useSetAtom } from "jotai"
import { TagIcon, Trash2Icon } from "lucide-react"
import DeleteBookmarks from "./delete-bookmarks"
import TagsPopover from "./tags-popover"

export default function BookmarkRow({ bookmarkId }: { bookmarkId: string }) {
  const trpc = useTRPC()
  const queryOptions = trpc.bookmarks.get.queryOptions(
    {
      id: bookmarkId,
    },
    { enabled: false }
  )
  const { data } = useQuery(queryOptions)

  const selectedBookmarkIds = useAtomValue(selectedBookmarkIdsAtom)
  const isSelecting = selectedBookmarkIds.size > 0
  const toggleSelection = useSetAtom(toggleSelectionAtom)

  if (!data) {
    // Remove bookmark from page when it's deleted
    return null
  }

  const { title, url, site, tags, dateAdded } = data

  const label = title || url
  const selected = selectedBookmarkIds.has(bookmarkId)
  const timestring = dateAdded.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  return (
    <li
      className={cn(
        "group/row relative isolate rounded-xl px-3 pt-0.5 pb-1.5 pointer-coarse:flex pointer-coarse:items-start pointer-coarse:gap-3 pointer-coarse:py-3.5",
        selected && "bg-accent"
      )}
    >
      <div className="flex items-center pointer-coarse:order-last">
        {/* The label covers the whole row while selecting, so that clicking
        anywhere selects it. On touch screens it always does, but stays below the
        links until something is selected. */}
        <label
          title={isSelecting ? undefined : "Select"}
          className={cn(
            "-ml-[5px] grid size-6 shrink-0 cursor-pointer place-items-center pointer-coarse:ml-0 pointer-coarse:size-8 pointer-coarse:after:absolute pointer-coarse:after:inset-0",
            isSelecting
              ? "after:absolute after:inset-0 after:z-20"
              : "opacity-0 transition-opacity group-hover/row:opacity-100 group-has-focus-visible/row:opacity-100 group-has-aria-expanded/row:opacity-100"
          )}
        >
          <span className="sr-only">Select {label}</span>
          <input
            type="checkbox"
            className="size-3.5 cursor-pointer pointer-coarse:size-5 rounded-sm accent-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50 dark:scheme-dark"
            checked={selected}
            onChange={() => toggleSelection(bookmarkId)}
          />
        </label>
        <div
          // Touch screens use the selection bar instead
          className={cn(
            "flex opacity-0 transition-opacity group-has-focus-visible/row:opacity-100 group-hover/row:opacity-100 has-aria-expanded:opacity-100 pointer-coarse:hidden",
            isSelecting && "invisible transition-none *:transition-none"
          )}
        >
          <TagsPopover
            bookmarkId={bookmarkId}
            trigger={
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground"
                aria-label={`Edit tags for ${label}`}
                title="Edit tags"
              >
                <TagIcon className="size-3.5" />
              </Button>
            }
          />
          <DeleteBookmarks
            bookmarkId={bookmarkId}
            trigger={
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground hover:text-destructive"
                aria-label={`Delete ${label}`}
                title="Delete"
              >
                <Trash2Icon className="size-3.5" />
              </Button>
            }
          />
        </div>
      </div>
      <div className="min-w-0 flex-1" inert={isSelecting}>
        <p className="line-clamp-2 text-base leading-snug pointer-coarse:text-[0.9375rem] font-medium text-pretty wrap-anywhere">
          {/* The padding closes the gap between lines, where a tap would miss */}
          <a
            href={url}
            target="_blank"
            rel="noopener"
            className="relative z-10 rounded-sm box-decoration-clone py-0.5 outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {label}
          </a>
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground pointer-coarse:mt-2.5 pointer-coarse:gap-x-2 pointer-coarse:gap-y-3 pointer-coarse:text-[0.8125rem] [&_a]:relative [&_a]:z-10">
          {/* The server may format dates in a different locale or timezone */}
          <time
            dateTime={dateAdded.toISOString()}
            className="mr-1"
            suppressHydrationWarning
          >
            {timestring}
          </time>
          {site && <TagLink name={site} query={{ site }} />}
          {tags.map((tag) => (
            <TagLink key={tag} name={tag} />
          ))}
        </div>
      </div>
    </li>
  )
}
