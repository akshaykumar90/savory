"use client"

import { Button } from "@/components/ui/button"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"

export default function Pagination({
  label,
  nextCursor,
  prevCursor,
  showLabels = false,
}: {
  label: string
  nextCursor?: string
  prevCursor?: string
  showLabels?: boolean
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()

  if (!nextCursor && !prevCursor) {
    return null
  }

  const goTo = (cursor: string | undefined) => {
    if (!cursor) {
      return
    }
    const params = new URLSearchParams(searchParams.toString())
    params.set("cursor", cursor)
    startTransition(() => router.push(`/?${params.toString()}`))
  }

  const size = showLabels ? "lg" : "icon"
  const buttonStyles = showLabels
    ? "pointer-coarse:h-11 pointer-coarse:px-4"
    : "pointer-coarse:size-11"

  return (
    <nav aria-label={label} className="flex shrink-0 gap-2">
      <Button
        variant="outline"
        size={size}
        className={buttonStyles}
        disabled={!prevCursor || pending}
        onClick={() => goTo(prevCursor)}
      >
        <ChevronLeftIcon aria-hidden="true" />
        <span className={showLabels ? undefined : "sr-only"}>Previous</span>
      </Button>
      <Button
        variant="outline"
        size={size}
        className={buttonStyles}
        disabled={!nextCursor || pending}
        onClick={() => goTo(nextCursor)}
      >
        <span className={showLabels ? undefined : "sr-only"}>Next</span>
        <ChevronRightIcon aria-hidden="true" />
      </Button>
    </nav>
  )
}
