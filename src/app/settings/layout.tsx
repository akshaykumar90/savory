import AppShell from "@/components/app-shell"
import Providers from "../(bookmarks)/providers"

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <Providers>
      <AppShell>{children}</AppShell>
    </Providers>
  )
}
