import Logo from "@/components/logo"
import { tagStyles } from "@/components/tag-link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "cn"
import { SearchIcon } from "lucide-react"
import Link from "next/link"

const sampleBookmarks = [
  {
    title: "A practical guide to type scales",
    date: "Mar 14, 2026",
    site: "typeguide.example",
    tags: ["design", "typography"],
  },
  {
    title: "Weeknight noodles in twenty minutes",
    date: "Mar 9, 2026",
    site: "kitchen.example",
    tags: ["recipes", "quick"],
  },
  {
    title: "How B-trees keep databases fast",
    date: "Feb 27, 2026",
    site: "systems.example",
    tags: ["database", "reading"],
  },
  {
    title: "Three days in Lisbon on foot",
    date: "Feb 12, 2026",
    site: "citywalks.example",
    tags: ["travel"],
  },
]

function ProductPreview() {
  return (
    <div
      aria-hidden="true"
      className="w-full max-w-2xl rounded-2xl border bg-background p-3 text-left shadow-xl shadow-primary/5 select-none"
    >
      <div className="flex h-9 items-center gap-2 rounded-lg bg-muted px-3 text-sm text-muted-foreground">
        <SearchIcon className="size-4" /> Search bookmarks
      </div>
      <ul className="mt-2">
        {sampleBookmarks.map(({ title, site, date, tags }) => (
          <li key={title} className="px-3 py-2.5">
            <p className="truncate text-base leading-snug font-medium">
              {title}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <span className="mr-1">{date}</span>
              {[site, ...tags].map((tag) => (
                <span key={tag} className={tagStyles}>
                  {tag}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-20 w-full max-w-5xl items-center justify-between px-4">
        <Link href="/">
          <Logo className="h-14" />
        </Link>
        <a
          href="/auth/login"
          className={buttonVariants({ variant: "ghost", size: "lg" })}
        >
          Sign in
        </a>
      </header>
      <main className="flex flex-1 flex-col items-center px-4 pt-12 pb-20 text-center sm:pt-20">
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Start organizing today
        </h1>
        <p className="mt-4 max-w-lg text-lg text-pretty text-muted-foreground">
          Get started for free and re-discover your bookmarks with the power of
          Savory.
        </p>
        <a
          className={cn(buttonVariants(), "mt-8 h-11 px-5 text-base")}
          href="/auth/login?screen_hint=signup"
        >
          Create an account
        </a>
        <p className="mt-4 text-sm text-muted-foreground">
          Already have an account?{" "}
          <a
            href="/auth/login"
            className="text-foreground underline underline-offset-2"
          >
            Sign in
          </a>
        </p>
        <div className="mt-14 flex w-full justify-center">
          <ProductPreview />
        </div>
      </main>
    </div>
  )
}
