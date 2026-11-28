"use client"

import { useEffect } from "react"

// Logs a page's server-side timings to the browser console.
export function ServerTimingLog({ timing }: { timing: string }) {
  useEffect(() => {
    console.info(
      "[server-timing]",
      window.location.pathname + window.location.search,
      timing
    )
  }, [timing])
  return null
}
