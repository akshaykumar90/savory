import type { AppRouter } from "@/crud/routers/_app"
import type { TagCount } from "@/lib/tag-lookup"
import type { Bookmark } from "@/lib/types"
import { createTRPCClient, TRPCClientError, type TRPCLink } from "@trpc/client"
import type { inferRouterInputs } from "@trpc/server"
import { observable } from "@trpc/server/observable"
import type { Network } from "./types"

type Inputs = inferRouterInputs<AppRouter>

function createError(message: string, code: string, httpStatus: number) {
  return TRPCClientError.from<AppRouter>({
    error: { code: -32000, message, data: { code, httpStatus } },
  } as Parameters<typeof TRPCClientError.from<AppRouter>>[0])
}

/**
 * A tRPC client that keeps everything in memory. The hooks of the app run as
 * usual on top of it, including their optimistic updates and error handling.
 */
export function createFakeBackend(data: {
  bookmarks: Bookmark[]
  tagCounts: TagCount[]
  // Read on every request, so that it can change at any time
  getNetwork: () => Network
}) {
  let bookmarks = structuredClone(data.bookmarks)
  const tagCounts = new Map(data.tagCounts)

  const changeTag = (
    { bookmarkIds, name }: Inputs["tags"]["addTag"],
    change: (tags: string[]) => string[]
  ) => {
    for (const bookmark of bookmarks) {
      if (!bookmarkIds.includes(bookmark.id)) {
        continue
      }
      const newTags = change(bookmark.tags)
      const difference = newTags.length - bookmark.tags.length
      bookmark.tags = newTags
      tagCounts.set(name, (tagCounts.get(name) ?? 0) + difference)
    }
    if ((tagCounts.get(name) ?? 0) <= 0) {
      tagCounts.delete(name)
    }
  }

  const handle = (path: string, input: unknown): unknown => {
    switch (path) {
      case "bookmarks.get": {
        const { id } = input as Inputs["bookmarks"]["get"]
        return bookmarks.find((bookmark) => bookmark.id === id)
      }
      case "bookmarks.create": {
        const { title, url, dateAddedMs } =
          input as Inputs["bookmarks"]["create"]
        const existing = bookmarks.find((bookmark) => bookmark.url === url)
        if (existing) {
          return existing
        }
        const bookmark = {
          id: `new-${bookmarks.length}`,
          title,
          url,
          dateAdded: new Date(dateAddedMs),
          site: new URL(url).hostname,
          tags: [],
        }
        bookmarks.push(bookmark)
        return bookmark
      }
      case "bookmarks.delete": {
        const { bookmarkIds } = input as Inputs["bookmarks"]["delete"]
        bookmarks = bookmarks.filter(({ id }) => !bookmarkIds.includes(id))
        return undefined
      }
      case "tags.getTagsCount":
        return Array.from(tagCounts).sort(([a], [b]) => a.localeCompare(b))
      case "tags.addTag": {
        const tagInput = input as Inputs["tags"]["addTag"]
        changeTag(tagInput, (tags) =>
          tags.includes(tagInput.name) ? tags : [...tags, tagInput.name]
        )
        return undefined
      }
      case "tags.removeTag": {
        const tagInput = input as Inputs["tags"]["removeTag"]
        changeTag(tagInput, (tags) =>
          tags.filter((tag) => tag !== tagInput.name)
        )
        return undefined
      }
      default:
        throw new Error(
          `The fake backend doesn't handle "${path}". Add it to src/explorer/fake-backend.ts.`
        )
    }
  }

  const fakeLink: TRPCLink<AppRouter> =
    () =>
    ({ op }) =>
      observable((observer) => {
        const { latency, fail } = data.getNetwork()
        if (latency === "never") {
          return
        }
        const timeout = setTimeout(() => {
          if (fail && op.type === "mutation") {
            observer.error(
              fail === "unauthorized"
                ? createError("UNAUTHORIZED", "UNAUTHORIZED", 401)
                : createError(
                    "The server is not responding.",
                    "INTERNAL_SERVER_ERROR",
                    500
                  )
            )
            return
          }
          try {
            // Like the real backend, never share objects with the client
            const result = structuredClone(handle(op.path, op.input))
            observer.next({ result: { type: "data", data: result } })
            observer.complete()
          } catch (error) {
            observer.error(TRPCClientError.from<AppRouter>(error as Error))
          }
        }, latency)
        return () => clearTimeout(timeout)
      })

  return createTRPCClient<AppRouter>({ links: [fakeLink] })
}
