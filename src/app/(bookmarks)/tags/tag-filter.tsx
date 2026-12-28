"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getTopTags } from "@/lib/top-tags"
import Link from "next/link"
import { useState } from "react"

type TagCount = [string, number]
type SortOrder = "name" | "count"

const sortOptions: { value: SortOrder; label: string }[] = [
  { value: "name", label: "A–Z" },
  { value: "count", label: "Most used" },
]

export default function TagFilter({ tags }: { tags: TagCount[] }) {
  const [filterValue, setFilterValue] = useState("")
  const [sortOrder, setSortOrder] = useState<SortOrder>("name")

  const topTags = getTopTags(tags)
  const filteredTags = tags.filter(([name]) =>
    name.toLowerCase().includes(filterValue.trim().toLowerCase())
  )
  if (sortOrder === "count") {
    // Tags are already sorted by name
    filteredTags.sort(([, a], [, b]) => b - a)
  }

  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight">Tags</h1>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {filteredTags.length.toLocaleString("en-US")}{" "}
        {filteredTags.length === 1 ? "tag" : "tags"}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Input
          type="text"
          value={filterValue}
          onChange={(e) => setFilterValue(e.target.value)}
          autoComplete="off"
          name="filter-tags"
          id="filter-tags"
          aria-label="Filter tags"
          placeholder="Filter tags&hellip;"
          className="h-9 min-w-40 flex-1 pointer-coarse:h-11"
        />
        <div
          role="group"
          aria-label="Sort tags"
          className="flex gap-0.5 rounded-lg bg-muted p-0.5"
        >
          {sortOptions.map(({ value, label }) => (
            <Button
              key={value}
              variant="ghost"
              aria-pressed={sortOrder === value}
              onClick={() => setSortOrder(value)}
              className="text-muted-foreground pointer-coarse:h-10 pointer-coarse:px-3.5 aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      {/* Saves scrolling through the long list on phones */}
      {topTags.length > 0 && filterValue === "" && sortOrder === "name" && (
        <section className="mt-5 md:hidden">
          <h2 className="text-sm font-medium text-muted-foreground">
            Top tags
          </h2>
          <ul role="list" className="mt-2 flex flex-wrap gap-2">
            {topTags.map(([name]) => (
              <li key={name} className="max-w-full">
                <Link
                  href={{ pathname: "/", query: { name } }}
                  prefetch={false}
                  className="flex h-11 items-center rounded-full bg-secondary px-4 text-sm font-medium text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:opacity-70"
                >
                  <span className="truncate">{name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {filteredTags.length === 0 && (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {tags.length === 0
            ? "Tags you add to your bookmarks will show up here."
            : "No tags match your filter."}
        </p>
      )}
      <ul
        role="list"
        className="-mx-3 mt-4 grid gap-x-2 sm:grid-cols-2 lg:grid-cols-3"
      >
        {filteredTags.map(([name, count]) => (
          <li key={name} className="min-w-0">
            <Link
              href={{ pathname: "/", query: { name } }}
              prefetch={false}
              className="flex h-10 items-center justify-between gap-3 rounded-lg px-3 text-sm pointer-coarse:h-12 pointer-coarse:text-base transition-colors outline-none hover:bg-muted hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="truncate">{name}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {count.toLocaleString("en-US")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
