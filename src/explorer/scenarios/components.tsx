import BookmarkRow from "@/app/(bookmarks)/bookmark-row"
import DeleteBookmarks from "@/app/(bookmarks)/delete-bookmarks"
import EmptyState from "@/app/(bookmarks)/empty-state"
import ErrorScreen from "@/app/(bookmarks)/error-screen"
import FilterBar from "@/app/(bookmarks)/filter-bar"
import Loading from "@/app/(bookmarks)/loading"
import Pagination from "@/app/(bookmarks)/pagination"
import SelectionBar from "@/app/(bookmarks)/selection-bar"
import TagFilter from "@/app/(bookmarks)/tags/tag-filter"
import EditProfile from "@/app/settings/edit-profile"
import emptyArt from "@/assets/reflecting.png"
import Logo from "@/components/logo"
import TagLink from "@/components/tag-link"
import { Button } from "@/components/ui/button"
import { useSearchParams } from "next/navigation"
import { tagCounts, user } from "../fixtures"
import { Specimen, Specimens } from "../specimens"
import type { ComponentEntry, Scenario } from "../types"

function Rows({ ids }: { ids: string[] }) {
  return (
    <ul className="mx-auto max-w-2xl">
      {ids.map((id) => (
        <BookmarkRow key={id} bookmarkId={id} />
      ))}
    </ul>
  )
}

function DeleteButton({ bookmarkId }: { bookmarkId: string | string[] }) {
  return (
    <DeleteBookmarks
      bookmarkId={bookmarkId}
      trigger={<Button variant="outline">Delete…</Button>}
    />
  )
}

// Follows the URL, like the page does
function Filters({
  suggestedTags = [],
  suggestUntagged = false,
}: {
  suggestedTags?: string[]
  suggestUntagged?: boolean
}) {
  const tags = useSearchParams().getAll("name")
  return (
    <FilterBar
      tagDisplayNames={tags}
      suggestedTags={suggestedTags.filter((tag) => !tags.includes(tag))}
      suggestUntagged={suggestUntagged}
    />
  )
}

const manyTags = tagCounts.map(([tag]) => tag)

function Paginations({
  nextCursor,
  prevCursor,
}: {
  nextCursor?: string
  prevCursor?: string
}) {
  return (
    <Specimens>
      <Specimen label="Top of the page">
        <Pagination
          label="Pagination"
          nextCursor={nextCursor}
          prevCursor={prevCursor}
        />
      </Specimen>
      <Specimen label="Bottom of the page">
        <Pagination
          label="Pagination, bottom"
          nextCursor={nextCursor}
          prevCursor={prevCursor}
          showLabels
        />
      </Specimen>
    </Specimens>
  )
}

function Profile({
  updateUser,
}: {
  updateUser: React.ComponentProps<typeof EditProfile>["updateUser"]
}) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border p-5 sm:p-6">
      <EditProfile
        userCreatedAt={new Date("2024-05-02T12:00:00Z")}
        fullName={user.name}
        email={user.email}
        updateUser={updateUser}
      />
    </div>
  )
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function saveUser() {
  await wait(600)
  return null
}

async function failToSaveUser(): Promise<null> {
  await wait(600)
  throw new Error("The server is not responding.")
}

// Both the desktop and the phone version of a scenario
function withTouch(scenario: Scenario): Scenario[] {
  return [
    scenario,
    {
      ...scenario,
      id: `${scenario.id}-touch`,
      name: `${scenario.name}, touch`,
      viewport: "phone",
    },
  ]
}

export const components: ComponentEntry[] = [
  {
    id: "bookmark-row",
    name: "Bookmark row",
    group: "Components",
    source: "src/app/(bookmarks)/bookmark-row.tsx",
    scenarios: [
      ...withTouch({
        id: "default",
        name: "Default",
        note: "With a mouse, hovering over a row shows its actions.",
        render: () => <Rows ids={["type-scales", "noodles", "b-trees"]} />,
      }),
      {
        id: "actions",
        name: "Actions visible",
        note: "What hovering over a row looks like, on every row.",
        render: () => (
          <div className="[&_.opacity-0]:opacity-100">
            <Rows ids={["type-scales", "noodles"]} />
          </div>
        ),
      },
      ...withTouch({
        id: "selected",
        name: "Selected",
        render: () => <Rows ids={["type-scales", "noodles", "b-trees"]} />,
        selected: ["noodles"],
      }),
      {
        id: "edge-cases",
        name: "Long and missing content",
        render: () => (
          <Rows ids={["long-title", "no-title", "many-tags", "untagged"]} />
        ),
      },
    ],
  },
  {
    id: "delete-bookmarks",
    name: "Delete bookmarks",
    group: "Components",
    source: "src/app/(bookmarks)/delete-bookmarks.tsx",
    scenarios: [
      ...withTouch({
        id: "one",
        name: "One bookmark",
        render: () => <DeleteButton bookmarkId="type-scales" />,
        play: (ui) => ui.click("Delete…"),
      }),
      ...withTouch({
        id: "several",
        name: "Several bookmarks",
        render: () => (
          <DeleteButton bookmarkId={["type-scales", "noodles", "b-trees"]} />
        ),
        play: (ui) => ui.click("Delete…"),
      }),
      {
        id: "long-title",
        name: "Long title",
        render: () => <DeleteButton bookmarkId="long-title" />,
        play: (ui) => ui.click("Delete…"),
      },
      {
        id: "fails",
        name: "Deleting fails",
        note: "Confirm to see the bookmark come back with an error.",
        network: { latency: 600, fail: "server" },
        render: () => (
          <>
            <Rows ids={["type-scales"]} />
            <DeleteButton bookmarkId="type-scales" />
          </>
        ),
        play: (ui) => ui.click("Delete…"),
      },
    ],
  },
  {
    id: "selection-bar",
    name: "Selection bar",
    group: "Components",
    source: "src/app/(bookmarks)/selection-bar.tsx",
    scenarios: withTouch({
      id: "default",
      name: "Default",
      note: "On phones it covers the tab bar.",
      render: () => (
        <>
          <Rows ids={["type-scales", "noodles", "b-trees"]} />
          <SelectionBar />
        </>
      ),
      selected: ["type-scales", "noodles"],
    }),
  },
  {
    id: "filter-bar",
    name: "Filter bar",
    group: "Components",
    source: "src/app/(bookmarks)/filter-bar.tsx",
    scenarios: [
      ...withTouch({
        id: "one-tag",
        name: "One tag",
        url: "/?name=design",
        render: () => <Filters suggestedTags={manyTags.slice(1, 6)} />,
      }),
      {
        id: "all-filters",
        name: "All kinds of filters",
        url: "/?q=type+scales&site=typeguide.example&name=design&name=typography",
        render: () => <Filters suggestedTags={["reading"]} />,
      },
      {
        id: "many-suggestions",
        name: "Many suggestions",
        url: "/?name=design",
        render: () => <Filters suggestedTags={manyTags} />,
      },
      {
        id: "site",
        name: "Site",
        url: "/?site=typeguide.example",
        render: () => (
          <Filters suggestedTags={["design", "reading"]} suggestUntagged />
        ),
      },
    ],
  },
  {
    id: "pagination",
    name: "Pagination",
    group: "Components",
    source: "src/app/(bookmarks)/pagination.tsx",
    scenarios: [
      ...withTouch({
        id: "middle",
        name: "Middle page",
        render: () => <Paginations nextCursor="next" prevCursor="prev" />,
      }),
      {
        id: "first",
        name: "First page",
        render: () => <Paginations nextCursor="next" />,
      },
      {
        id: "last",
        name: "Last page",
        render: () => <Paginations prevCursor="prev" />,
      },
    ],
  },
  {
    id: "tag-link",
    name: "Tag link",
    group: "Components",
    source: "src/components/tag-link.tsx",
    scenarios: withTouch({
      id: "default",
      name: "Default",
      render: () => (
        <div className="flex max-w-xs flex-wrap gap-1.5">
          <TagLink name="design" />
          <TagLink name="case study" />
          <TagLink name="typeguide.example" query={{ site: "typeguide.example" }} />
          <TagLink name="a much longer tag than most people would ever write" />
        </div>
      ),
    }),
  },
  {
    id: "tag-filter",
    name: "Tag filter",
    group: "Components",
    source: "src/app/(bookmarks)/tags/tag-filter.tsx",
    scenarios: [
      ...withTouch({
        id: "default",
        name: "Default",
        render: () => <TagFilter tags={tagCounts} />,
      }),
      {
        id: "no-matches",
        name: "No matches",
        render: () => <TagFilter tags={tagCounts} />,
        play: (ui) => ui.type("Filter tags", "xyz"),
      },
      {
        id: "no-tags",
        name: "No tags",
        render: () => <TagFilter tags={[]} />,
      },
    ],
  },
  {
    id: "edit-profile",
    name: "Edit profile",
    group: "Components",
    source: "src/app/settings/edit-profile.tsx",
    scenarios: [
      ...withTouch({
        id: "default",
        name: "Default",
        render: () => <Profile updateUser={saveUser} />,
      }),
      {
        id: "saving",
        name: "Saving",
        render: () => <Profile updateUser={() => new Promise(() => {})} />,
        play: (ui) => ui.click("Update"),
      },
      {
        id: "save-fails",
        name: "Save fails",
        render: () => <Profile updateUser={failToSaveUser} />,
        play: async (ui) => {
          await ui.type("Name", "Robin Changed")
          await ui.click("Update")
          await ui.wait(700)
        },
      },
    ],
  },
  {
    id: "empty-state",
    name: "Empty state",
    group: "Components",
    source: "src/app/(bookmarks)/empty-state.tsx",
    scenarios: [
      {
        id: "with-action",
        name: "With action",
        render: () => (
          <EmptyState
            art={emptyArt}
            title="No bookmarks found."
            action={<Button size="lg">View all bookmarks</Button>}
          >
            Try a different search or remove a filter.
          </EmptyState>
        ),
      },
      {
        id: "without-action",
        name: "Without action",
        render: () => (
          <EmptyState art={emptyArt} title="Your reading list is empty.">
            Add the &quot;reading&quot; tag to any saved item and it will show up
            here!
          </EmptyState>
        ),
      },
    ],
  },
  {
    id: "error-screen",
    name: "Error screen",
    group: "Components",
    source: "src/app/(bookmarks)/error-screen.tsx",
    scenarios: [
      {
        id: "default",
        name: "Default",
        render: () => <ErrorScreen message="The server is not responding." />,
      },
    ],
  },
  {
    id: "loading",
    name: "Loading",
    group: "Components",
    source: "src/app/(bookmarks)/loading.tsx",
    scenarios: [
      {
        id: "default",
        name: "Default",
        render: () => (
          <div className="mx-auto max-w-2xl">
            <Loading />
          </div>
        ),
      },
    ],
  },
  {
    id: "logo",
    name: "Logo",
    group: "Components",
    source: "src/components/logo.tsx",
    scenarios: [
      {
        id: "default",
        name: "Default",
        render: () => (
          <Specimens>
            <Specimen label="Sidebar">
              <Logo className="h-12" />
            </Specimen>
            <Specimen label="Landing page">
              <Logo className="h-14" />
            </Specimen>
          </Specimens>
        ),
      },
    ],
  },
]
