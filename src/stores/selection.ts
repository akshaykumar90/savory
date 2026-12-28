import { atom } from "jotai"
import { atomWithReset } from "jotai/utils"

export const selectedBookmarkIdsAtom = atomWithReset<Set<string>>(new Set([]))

export const toggleSelectionAtom = atom(
  null,
  (get, set, bookmarkId: string) => {
    set(selectedBookmarkIdsAtom, (prev) => {
      const bookmarkIds = new Set(prev)
      if (!bookmarkIds.delete(bookmarkId)) {
        bookmarkIds.add(bookmarkId)
      }
      return bookmarkIds
    })
  }
)
