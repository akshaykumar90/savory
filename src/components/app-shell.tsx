import { getUser } from "@/db/queries/user"
import { Suspense } from "react"
import AccountDrawer from "./account-drawer"
import AppFrame from "./app-frame"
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

export default function AppShell({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <AppFrame
      userMenu={
        <Suspense fallback={<Skeleton className="h-11 w-full" />}>
          <CurrentUserMenu />
        </Suspense>
      }
      accountDrawer={
        <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
          <CurrentUserDrawer />
        </Suspense>
      }
    >
      {children}
    </AppFrame>
  )
}
