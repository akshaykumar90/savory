import { ClientExplorer } from "@/design/client-only"
import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Design explorer – Savory",
}

export default function DesignPage() {
  return (
    <Suspense>
      <ClientExplorer />
    </Suspense>
  )
}
