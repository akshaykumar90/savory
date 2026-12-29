import { ClientExplorer } from "@/explorer/client-only"
import type { Metadata } from "next"
import { Suspense } from "react"

export const metadata: Metadata = {
  title: "Component explorer – Savory",
}

export default function ComponentsPage() {
  return (
    <Suspense>
      <ClientExplorer />
    </Suspense>
  )
}
