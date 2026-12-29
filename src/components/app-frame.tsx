import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import AppHeader from "./app-header"
import NavSidebar from "./nav-sidebar"
import SearchBar from "./search-bar"
import TabBar from "./tab-bar"

// The layout around every page, without fetching any data. The component explorer
// renders it with a made up user.
export default function AppFrame({
  userMenu,
  accountDrawer,
  children,
}: Readonly<{
  // Shown at the bottom of the sidebar
  userMenu: React.ReactNode
  // Shown in the header on phones, which don't have a sidebar
  accountDrawer: React.ReactNode
  children: React.ReactNode
}>) {
  return (
    <div className="isolate min-h-dvh md:pl-60">
      {/* The sidebar and the header are fixed instead of sticky, so that they
      stay in place when the page bounces at the end of a scroll */}
      <aside className="fixed inset-y-0 left-0 hidden w-(--sidebar-width) border-r bg-sidebar pl-[env(safe-area-inset-left)] md:block">
        <Suspense>
          <NavSidebar footer={userMenu} />
        </Suspense>
      </aside>
      {/* The padding is the height of the header */}
      <div className="pt-14">
        <AppHeader>
          <div className="mx-auto flex h-14 max-w-2xl items-center gap-2 px-4">
            <Link
              href="/"
              className="relative shrink-0 after:absolute after:-inset-1.5 md:hidden"
            >
              <Image
                src="/icon48.png"
                alt="Savory"
                width={32}
                height={32}
                className="size-8"
              />
            </Link>
            <Suspense>
              <SearchBar />
            </Suspense>
            <div className="md:hidden">{accountDrawer}</div>
          </div>
        </AppHeader>
        <main className="mx-auto max-w-2xl px-4 pt-6 pb-[calc(var(--tab-bar-height)+2rem)] md:pb-24">
          {children}
        </main>
      </div>
      <Suspense>
        <TabBar />
      </Suspense>
    </div>
  )
}
