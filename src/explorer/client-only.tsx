"use client"

import dynamic from "next/dynamic"

// Nothing here benefits from rendering on the server, and it would have to match
// the browser's date format, screen size and theme.
export const ClientPreview = dynamic(() => import("./preview"), { ssr: false })
export const ClientExplorer = dynamic(() => import("./explorer"), {
  ssr: false,
})
