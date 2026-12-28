import {
  getBookmarks,
  getDrillDownTags,
  getTagDisplayNames,
  getTagsCount,
  searchBookmarks,
} from "@/db/queries/bookmark"
import type { CursorType } from "@/lib/types"
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query"
import { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import emptyArt from "../../assets/reflecting.png"
import { trpc } from "../trpc-server"
import BookmarkRow from "./bookmark-row"
import EmptyState from "./empty-state"
import ErrorScreen from "./error-screen"
import FilterBar from "./filter-bar"
import Pagination from "./pagination"
import { RefreshOnFocus } from "./refresh-on-focus"
import SelectionBar from "./selection-bar"
import { WaitForMutations } from "./wait-for-mutations"
import { getUser } from "@/db/queries/user"
import { db } from "@/db/drizzle"
import { measure } from "@/lib/server-timing"
import { ServerTimingLog } from "@/components/server-timing-log"
import { buttonVariants } from "@/components/ui/button"

const mktSiteUrl = process.env.NEXT_PUBLIC_MKT_SITE_URL

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams
}): Promise<Metadata> {
  let { name: urlName, site: urlSite, q: urlQuery } = await searchParams

  const tags = !urlName ? [] : Array.isArray(urlName) ? urlName : [urlName]
  const site = Array.isArray(urlSite) ? urlSite[0] : urlSite
  const query = Array.isArray(urlQuery) ? urlQuery[0] : urlQuery

  // Get user's preferred display names for tags
  let tagDisplayNames = tags
  const user = await getUser()
  if (user && tags.length > 0) {
    tagDisplayNames = await getTagDisplayNames(db, user.id, tags)
  }

  const filters = [site, ...tagDisplayNames].filter((x) => !!x)

  const titleArray = []

  if (query) {
    titleArray.push(`Search results for ${query}`)
  }

  if (filters.length) {
    titleArray.push(filters.join(", "))
  }

  const titlePrefix = titleArray.join(" in ")

  let title = "Savory"
  if (titlePrefix) {
    title = `${titlePrefix} – ${title}`
  }

  return {
    title,
  }
}

function EmptyReading() {
  return (
    <EmptyState art={emptyArt} title="Your reading list is empty.">
      Add the &quot;reading&quot; tag to any saved item and it will show up
      here!
    </EmptyState>
  )
}

function EmptyPlaylist() {
  return (
    <EmptyState art={emptyArt} title="Your playlist is empty.">
      Add the &quot;playlist&quot; tag to any saved item and it will show up
      here!
    </EmptyState>
  )
}

export default async function TagPage(props: { searchParams: SearchParams }) {
  const { result, timing } = await measure(() => renderTagPage(props))
  console.log(`[server-timing] bookmarks page: ${timing}`)
  return (
    <>
      {result}
      <ServerTimingLog timing={timing} />
    </>
  )
}

async function renderTagPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  let {
    name: urlName,
    site: urlSite,
    cursor: urlCursor,
    untagged: urlUntagged,
    q: urlQuery,
  } = await searchParams

  const tags = !urlName ? [] : Array.isArray(urlName) ? urlName : [urlName]
  const site = Array.isArray(urlSite) ? urlSite[0] : urlSite
  const query = Array.isArray(urlQuery) ? urlQuery[0] : urlQuery
  const cursor = Array.isArray(urlCursor) ? urlCursor[0] : urlCursor
  const untagged = Array.isArray(urlUntagged)
    ? Boolean(urlUntagged[0])
    : Boolean(urlUntagged)

  const user = await getUser()
  if (!user) {
    redirect("/landing")
  }

  const routeHasOneTag = (name: string) => {
    if (site || query || cursor) {
      return false
    }
    if (tags.length === 0 || tags.length > 1) {
      return false
    }
    return tags[0].toLowerCase() === name
  }

  const queryClient = new QueryClient()

  const commonArgs = {
    userId: user.id,
    num: 25,
    ...(site && { site }),
    ...(tags.length && { tags }),
    ...(untagged && { untagged }),
  }

  let tagsResponse, bookmarksResponse, drillDownTagsResponse

  try {
    if (query) {
      // Search page
      let searchCursor: Date | undefined
      if (cursor) {
        const isoString = Buffer.from(cursor, "base64").toString("utf-8")
        searchCursor = new Date(isoString)
      }
      let arr = await Promise.all([
        getTagsCount(db, user.id),
        searchBookmarks(db, {
          ...commonArgs,
          query,
          cursor: searchCursor,
        }),
        getDrillDownTags(db, user.id, tags, site, query),
      ])
      tagsResponse = arr[0]
      bookmarksResponse = arr[1]
      drillDownTagsResponse = arr[2]
    } else if (tags.length || site) {
      // Tag page
      let bookmarksCursor: Date | undefined
      if (cursor) {
        const isoString = Buffer.from(cursor, "base64").toString("utf-8")
        bookmarksCursor = new Date(isoString)
      }
      let arr = await Promise.all([
        getTagsCount(db, user.id),
        getBookmarks(db, {
          ...commonArgs,
          cursor: bookmarksCursor,
        }),
        getDrillDownTags(db, user.id, tags, site),
      ])
      tagsResponse = arr[0]
      bookmarksResponse = arr[1]
      drillDownTagsResponse = arr[2]
    } else {
      // Home page
      let bookmarksCursor: Date | undefined
      if (cursor) {
        const isoString = Buffer.from(cursor, "base64").toString("utf-8")
        bookmarksCursor = new Date(isoString)
      }
      let arr = await Promise.all([
        getTagsCount(db, user.id),
        getBookmarks(db, {
          ...commonArgs,
          cursor: bookmarksCursor,
        }),
      ])
      tagsResponse = arr[0]
      bookmarksResponse = arr[1]
    }
  } catch (error) {
    const wrappedError =
      error instanceof Error ? error : new Error(JSON.stringify(error))
    return <ErrorScreen message={wrappedError.message} />
  }

  if (bookmarksResponse.total === 0) {
    // Special empty states
    if (routeHasOneTag("reading")) {
      return <EmptyReading />
    } else if (routeHasOneTag("playlist")) {
      return <EmptyPlaylist />
    }
  }

  bookmarksResponse.bookmarks.forEach((bookmark) => {
    queryClient.setQueryData(
      trpc.bookmarks.get.queryKey({ id: bookmark.id }),
      bookmark
    )
  })

  queryClient.setQueryData(trpc.tags.getTagsCount.queryKey(), tagsResponse)

  const numTotal = bookmarksResponse.total

  // Bookmarks can't be filtered by both "untagged" and a tag
  const drillTags = (untagged ? [] : (drillDownTagsResponse ?? []))
    // Sort the search results by decreasing tag frequency
    .sort(({ count: freq1 }, { count: freq2 }) => {
      return -(freq1 - freq2)
    })
    .map((tag) => tag.displayName)

  const suggestUntagged =
    !!site && tags.length === 0 && !untagged && numTotal > 0

  // Get user's preferred display names for tags
  const tagDisplayNames =
    tags.length > 0 ? await getTagDisplayNames(db, user.id, tags) : []

  const hasFilters = tags.length > 0 || !!site || !!query || untagged

  let heading = "Bookmarks"
  if (query) {
    heading = "Search results"
  } else if (tagDisplayNames.length > 0) {
    heading = tagDisplayNames.join(", ")
  } else if (site) {
    heading = site
  } else if (untagged) {
    heading = "Untagged"
  }

  const nextCursor =
    bookmarksResponse.nextCursor && encodeCursor(bookmarksResponse.nextCursor)
  const prevCursor =
    bookmarksResponse.prevCursor && encodeCursor(bookmarksResponse.prevCursor)

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight">
            {heading}
          </h1>
          <p className="text-sm text-muted-foreground">
            {numTotal.toLocaleString("en-US")}{" "}
            {numTotal === 1 ? "bookmark" : "bookmarks"}
          </p>
        </div>
        <Pagination
          label="Pagination"
          nextCursor={nextCursor}
          prevCursor={prevCursor}
        />
      </div>
      <div className="mt-4 empty:hidden">
        <FilterBar
          // Collapse the suggestions again when the filters change
          key={JSON.stringify([tags, site, query, untagged])}
          tagDisplayNames={tagDisplayNames}
          suggestedTags={drillTags}
          suggestUntagged={suggestUntagged}
        />
      </div>
      {numTotal > 0 ? (
        <>
          <ul className="-mx-3 mt-4">
            {bookmarksResponse.bookmarks.map((bookmark) => (
              <BookmarkRow key={bookmark.id} bookmarkId={bookmark.id} />
            ))}
          </ul>
          <div className="mt-6 flex justify-center">
            <Pagination
              label="Pagination, bottom"
              nextCursor={nextCursor}
              prevCursor={prevCursor}
              showLabels
            />
          </div>
        </>
      ) : hasFilters ? (
        <EmptyState
          art={emptyArt}
          title="No bookmarks found."
          action={
            <Link href="/" className={buttonVariants({ size: "lg" })}>
              View all bookmarks
            </Link>
          }
        >
          Try a different search or remove a filter.
        </EmptyState>
      ) : (
        <EmptyState
          art={emptyArt}
          title="You have no bookmarks yet."
          action={
            <a
              href={`${mktSiteUrl}/getting-started`}
              target="_blank"
              rel="noopener"
              className={buttonVariants({ size: "lg" })}
            >
              Get started
            </a>
          }
        >
          Everything you save with Savory will show up here.
        </EmptyState>
      )}
      <SelectionBar />
      <RefreshOnFocus />
      <WaitForMutations />
    </HydrationBoundary>
  )
}

function encodeCursor(cursor: CursorType) {
  if (cursor.type === "bookmarks") {
    const buffer = Buffer.from(cursor.cursorDate.toISOString(), "utf-8")
    return buffer.toString("base64")
  } else if (cursor.type === "search") {
    const buffer = Buffer.from(cursor.cursorDate.toISOString(), "utf-8")
    return buffer.toString("base64")
  }
}
