"use client"

// Next.js doesn't export these. They are what `usePathname`, `useSearchParams`
// and `useRouter` read from, so check here first if those break after upgrading.
import { AppRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime"
import {
  PathnameContext,
  SearchParamsContext,
} from "next/dist/shared/lib/hooks-client-context.shared-runtime"
import { useMemo, useState } from "react"

/**
 * Makes components think that they're on another page. Following a link changes
 * the URL that they see, without leaving the preview.
 */
export default function FakeNavigation({
  initialUrl,
  onNavigate,
  children,
}: {
  initialUrl: string
  onNavigate: (url: string) => void
  children: React.ReactNode
}) {
  const [currentUrl, setCurrentUrl] = useState(initialUrl)
  const { pathname, search } = new URL(currentUrl, "http://preview.invalid")
  const searchParams = useMemo(() => new URLSearchParams(search), [search])

  const router = useMemo(() => {
    const navigate = (url: string) => {
      setCurrentUrl(url)
      onNavigate(url)
    }
    return {
      push: navigate,
      replace: navigate,
      refresh: () => {},
      back: () => {},
      forward: () => {},
      prefetch: () => {},
    }
  }, [onNavigate])

  const handleClick = (e: React.MouseEvent) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[href]")
    if (!link) {
      return
    }
    // Links from Next.js skip their own navigation because of this
    e.preventDefault()
    const url = new URL(link.href)
    const isInApp =
      url.origin === window.location.origin &&
      link.target !== "_blank" &&
      !url.pathname.startsWith("/auth/")
    if (isInApp) {
      router.push(url.pathname + url.search)
    } else {
      onNavigate(link.getAttribute("href") ?? "")
    }
  }

  return (
    <AppRouterContext.Provider value={router}>
      <PathnameContext.Provider value={pathname}>
        <SearchParamsContext.Provider value={searchParams}>
          <div className="contents" onClickCapture={handleClick}>
            {children}
          </div>
        </SearchParamsContext.Provider>
      </PathnameContext.Provider>
    </AppRouterContext.Provider>
  )
}
