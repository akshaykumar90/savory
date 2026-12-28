import { cn } from "cn"
import Link from "next/link"

export const tagStyles =
  "inline-flex max-w-full items-center rounded-md bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground"

export default function TagLink({
  name,
  query = { name },
}: {
  name: string
  // What the bookmarks are filtered by when clicking the tag
  query?: Record<string, string>
}) {
  return (
    <Link
      href={{ pathname: "/", query }}
      prefetch={false}
      className={cn(
        tagStyles,
        // On touch screens, taps just above and below the tag count too
        "pointer-coarse:relative pointer-coarse:px-2.5 pointer-coarse:py-1 pointer-coarse:text-[0.8125rem] pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0",
        "transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      )}
    >
      <span className="truncate">{name}</span>
    </Link>
  )
}
