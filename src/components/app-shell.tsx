import { getUser } from "@/db/queries/user"
import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import AccountDrawer from "./account-drawer"
import AppHeader from "./app-header"
import NavSidebar from "./nav-sidebar"
import SearchBar from "./search-bar"
import TabBar from "./tab-bar"
import { Skeleton } from "./ui/skeleton"
import UserMenu from "./user-menu"

async function CurrentUserMenu() {
  const user = await getUser()
  if (!user) {
    return null
  }
  return <UserMenu name={user.fullName} email={user.email} />
}

async function CurrentUserDrawer() {
  const user = await getUser()
  if (!user) {
    return null
  }
  return <AccountDrawer name={user.fullName} email={user.email} />
}

function Sidebar() {
  return (
    <Suspense>
      <NavSidebar
        footer={
          <Suspense fallback={<Skeleton className="h-11 w-full" />}>
            <CurrentUserMenu />
          </Suspense>
        }
      />
    </Suspense>
  )
}

export default function AppShell({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="isolate min-h-dvh md:pl-60">
      {/* The sidebar and the header are fixed instead of sticky, so that they
      stay in place when the page bounces at the end of a scroll */}
      <aside className="fixed inset-y-0 left-0 hidden w-(--sidebar-width) border-r bg-sidebar pl-[env(safe-area-inset-left)] md:block">
        <Sidebar />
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
            <div className="md:hidden">
              <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
                <CurrentUserDrawer />
              </Suspense>
            </div>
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
