import AppShell from "@/components/app-shell"
import Providers from "./providers"

export default function AppLayout({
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
