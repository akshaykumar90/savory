import BookmarkRow from "@/app/(bookmarks)/bookmark-row"
import FilterBar from "@/app/(bookmarks)/filter-bar"
import Pagination from "@/app/(bookmarks)/pagination"
import SelectionBar from "@/app/(bookmarks)/selection-bar"
import TagFilter from "@/app/(bookmarks)/tags/tag-filter"
import Landing from "@/app/landing/page"
import NotFound from "@/app/not-found"
import AccountDrawer from "@/components/account-drawer"
import AppFrame from "@/components/app-frame"
import UserMenu from "@/components/user-menu"
import { bookmarks, tagCounts, user } from "../fixtures"
import type { ComponentEntry, Scenario } from "../types"

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <AppFrame
      userMenu={<UserMenu {...user} />}
      accountDrawer={<AccountDrawer {...user} />}
    >
      {children}
    </AppFrame>
  )
}

// The real page loads its data on the server, so its layout is repeated here
function BookmarksPage() {
  return (
    <Frame>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight">
            design
          </h1>
          <p className="text-sm text-muted-foreground">214 bookmarks</p>
        </div>
        <Pagination label="Pagination" nextCursor="next" />
      </div>
      <div className="mt-4">
        <FilterBar
          tagDisplayNames={["design"]}
          suggestedTags={["typography", "reading", "css"]}
          suggestUntagged={false}
        />
      </div>
      <ul className="-mx-3 mt-4">
        {bookmarks.map(({ id }) => (
          <BookmarkRow key={id} bookmarkId={id} />
        ))}
      </ul>
      <div className="mt-6 flex justify-center">
        <Pagination
          label="Pagination, bottom"
          nextCursor="next"
          showLabels
        />
      </div>
      <SelectionBar />
    </Frame>
  )
}

function TagsPage() {
  return (
    <Frame>
      <TagFilter tags={tagCounts} />
    </Frame>
  )
}

function onDesktopAndPhone(scenario: Partial<Scenario>): Scenario[] {
  const shared = { layout: "fullscreen" as const, render: () => null }
  return [
    { ...shared, ...scenario, id: "desktop", name: "Desktop" },
    {
      ...shared,
      ...scenario,
      id: "phone",
      name: "Phone",
      viewport: "phone",
    },
  ]
}

export const pages: ComponentEntry[] = [
  {
    id: "bookmarks-page",
    name: "Bookmarks",
    group: "Pages",
    source: "src/app/(bookmarks)/page.tsx, src/components/app-frame.tsx",
    scenarios: onDesktopAndPhone({
      url: "/?name=design",
      note: "Select bookmarks, edit their tags or delete them to try how everything works together.",
      render: BookmarksPage,
    }),
  },
  {
    id: "tags-page",
    name: "Tags",
    group: "Pages",
    source: "src/app/(bookmarks)/tags/tag-filter.tsx",
    scenarios: onDesktopAndPhone({ url: "/tags", render: TagsPage }),
  },
  {
    id: "landing-page",
    name: "Landing",
    group: "Pages",
    source: "src/app/landing/page.tsx",
    scenarios: onDesktopAndPhone({ url: "/landing", render: Landing }),
  },
  {
    id: "not-found-page",
    name: "Not found",
    group: "Pages",
    source: "src/app/not-found.tsx",
    scenarios: onDesktopAndPhone({ render: NotFound }),
  },
]
