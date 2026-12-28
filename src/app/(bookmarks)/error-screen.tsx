"use client"

import { Button } from "@/components/ui/button"
import { RotateCwIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import art from "../../assets/meditating.png"
import EmptyState from "./empty-state"

export default function ErrorScreen({ message }: { message: string }) {
  const router = useRouter()

  return (
    <EmptyState
      art={art}
      title="There was an error."
      action={
        <Button size="lg" onClick={() => router.refresh()}>
          <RotateCwIcon aria-hidden="true" /> Retry
        </Button>
      }
    >
      {message}
    </EmptyState>
  )
}
