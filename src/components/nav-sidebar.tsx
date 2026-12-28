"use client"

import { BUILT_IN_TAGS } from "@/lib/top-tags"
import { useTRPC } from "@/lib/trpc"
import { useQuery } from "@tanstack/react-query"
import { cn } from "cn"
import {
  BookmarkIcon,
  BookOpenIcon,
  CirclePlayIcon,
  TagsIcon,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import Logo from "./logo"

const numberFormat = new Intl.NumberFormat("en-US")

function SidebarLink({
  href,
  label,
  count,
  isActive,
  Icon,
}: {
  href: string
  label: string
  count?: number
  isActive: boolean
  Icon: LucideIcon
}) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        isActive
          ? "bg-accent font-medium text-accent-foreground"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count !== undefined && (
        <span className="text-xs tabular-nums">
          {numberFormat.format(count)}
        </span>
      )}
    </Link>
  )
}

export default function NavSidebar({ footer }: { footer: React.ReactNode }) {
  const trpc = useTRPC()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { data: tags } = useQuery(
    trpc.tags.getTagsCount.queryOptions(undefined, { retry: 1 })
  )

  const activeTags =
    pathname === "/"
      ? searchParams.getAll("name").map((name) => name.toLowerCase())
      : []

  const countFor = (name: string) =>
    tags?.find(([tag]) => tag.toLowerCase() === name)?.[1]

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pt-3 pb-2">
        <Link href="/" className="inline-block">
          <Logo className="h-12" />
        </Link>
      </div>
      <nav
        aria-label="Sidebar"
        className="flex-1 space-y-0.5 overflow-y-auto px-2 py-2"
      >
        <SidebarLink
          href="/"
          label="Bookmarks"
          Icon={BookmarkIcon}
          isActive={
            pathname === "/" &&
            !activeTags.some((tag) => BUILT_IN_TAGS.includes(tag))
          }
        />
        <SidebarLink
          href="/?name=reading"
          label="Reading"
          count={countFor("reading")}
          Icon={BookOpenIcon}
          isActive={activeTags.includes("reading")}
        />
        <SidebarLink
          href="/?name=playlist"
          label="Playlist"
          count={countFor("playlist")}
          Icon={CirclePlayIcon}
          isActive={activeTags.includes("playlist")}
        />
        <SidebarLink
          href="/tags"
          label="Tags"
          count={tags?.length}
          Icon={TagsIcon}
          isActive={pathname === "/tags"}
        />
      </nav>
      <div className="border-t p-2">{footer}</div>
    </div>
  )
}
