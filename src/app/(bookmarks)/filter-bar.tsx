"use client"

import { cn } from "cn"
import { PlusIcon, XIcon } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useState } from "react"

const NUM_SUGGESTIONS = 8

const chipStyles =
  "inline-flex h-7 max-w-full items-center gap-1 rounded-lg px-2 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:h-11 pointer-coarse:px-3.5 [&_svg]:size-3.5 [&_svg]:shrink-0"

function toHref(params: URLSearchParams) {
  params.delete("cursor")
  const search = params.toString()
  return search ? `/?${search}` : "/"
}

function FilterChip({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={`Remove filter: ${label}`}
      className={cn(
        chipStyles,
        "bg-accent font-medium text-accent-foreground hover:bg-accent/70"
      )}
    >
      <span className="truncate">{label}</span>
      <XIcon aria-hidden="true" />
    </Link>
  )
}

function SuggestionChip({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={`Add filter: ${label}`}
      className={cn(
        chipStyles,
        "border border-dashed border-input text-muted-foreground hover:border-solid hover:bg-secondary hover:text-foreground"
      )}
    >
      <PlusIcon aria-hidden="true" />
      <span className="truncate">{label}</span>
    </Link>
  )
}

export default function FilterBar({
  tagDisplayNames,
  suggestedTags,
  suggestUntagged,
}: {
  // Display names of the tags in the URL, in the same order
  tagDisplayNames: string[]
  suggestedTags: string[]
  suggestUntagged: boolean
}) {
  const searchParams = useSearchParams()
  const [showAll, setShowAll] = useState(false)

  const copyParams = () => new URLSearchParams(searchParams.toString())
  const hrefWithout = (key: string) => {
    const params = copyParams()
    params.delete(key)
    return toHref(params)
  }

  const tags = searchParams.getAll("name")
  const query = searchParams.get("q")
  const site = searchParams.get("site")
  const untagged = searchParams.get("untagged")

  const activeFilters = [
    ...(query ? [{ label: `“${query}”`, href: hrefWithout("q") }] : []),
    ...(site ? [{ label: site, href: hrefWithout("site") }] : []),
    ...(untagged ? [{ label: "Untagged", href: hrefWithout("untagged") }] : []),
    ...tags.map((tag, index) => {
      const params = copyParams()
      params.delete("name")
      tags
        .filter((_, otherIndex) => otherIndex !== index)
        .forEach((otherTag) => params.append("name", otherTag))
      return { label: tagDisplayNames[index] ?? tag, href: toHref(params) }
    }),
  ]

  const visibleTags = showAll
    ? suggestedTags
    : suggestedTags.slice(0, NUM_SUGGESTIONS)
  const numHidden = suggestedTags.length - visibleTags.length

  if (
    activeFilters.length === 0 &&
    suggestedTags.length === 0 &&
    !suggestUntagged
  ) {
    return null
  }

  return (
    <div role="group" aria-label="Filters" className="flex flex-wrap gap-2">
      {activeFilters.map(({ label, href }) => (
        <FilterChip key={href} label={label} href={href} />
      ))}
      {suggestUntagged && (
        <SuggestionChip
          label="Untagged"
          href={(() => {
            const params = copyParams()
            params.delete("name")
            params.set("untagged", "1")
            return toHref(params)
          })()}
        />
      )}
      {visibleTags.map((name) => {
        const params = copyParams()
        params.append("name", name)
        return <SuggestionChip key={name} label={name} href={toHref(params)} />
      })}
      {numHidden > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className={cn(
            chipStyles,
            "text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          {numHidden} more
        </button>
      )}
      {activeFilters.length > 1 && (
        <Link
          href="/"
          className={cn(
            chipStyles,
            "text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          Clear all
        </Link>
      )}
    </div>
  )
}
