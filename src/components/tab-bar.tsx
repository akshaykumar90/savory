"use client"

import { cn } from "cn"
import {
  BookmarkIcon,
  BookOpenIcon,
  CirclePlayIcon,
  TagsIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"

// The main navigation on phones, in place of the sidebar
export default function TabBar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const isHome = pathname === "/"
  const activeTags = searchParams.getAll("name").map((tag) => tag.toLowerCase())
  const isReading = isHome && activeTags.includes("reading")
  const isPlaylist = isHome && activeTags.includes("playlist")

  const tabs = [
    {
      href: "/",
      label: "Bookmarks",
      Icon: BookmarkIcon,
      isActive: isHome && !isReading && !isPlaylist,
    },
    {
      href: "/?name=reading",
      label: "Reading",
      Icon: BookOpenIcon,
      isActive: isReading,
    },
    {
      href: "/?name=playlist",
      label: "Playlist",
      Icon: CirclePlayIcon,
      isActive: isPlaylist,
    },
    {
      href: "/tags",
      label: "Tags",
      Icon: TagsIcon,
      isActive: pathname === "/tags",
    },
  ]

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 grid h-(--tab-bar-height) grid-cols-4 border-t bg-background/90 px-[env(safe-area-inset-left)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden typing:pointer-events-none typing:opacity-0"
    >
      {tabs.map(({ href, label, Icon, isActive }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive ? "page" : undefined}
          className={cn(
            "flex flex-col items-center justify-center gap-1 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset active:opacity-60",
            isActive ? "text-primary" : "text-muted-foreground"
          )}
        >
          <Icon className="size-5.5" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  )
}
