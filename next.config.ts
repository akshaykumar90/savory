import type { NextConfig } from "next"
import { PHASE_DEVELOPMENT_SERVER } from "next/constants"

export default function nextConfig(phase: string): NextConfig {
  const pageExtensions = ["tsx", "ts", "jsx", "js"]
  return {
    // Routes ending in `.design.tsx` belong to the design explorer. Production
    // builds don't know the extension, which leaves them out.
    pageExtensions:
      phase === PHASE_DEVELOPMENT_SERVER
        ? ["design.tsx", ...pageExtensions]
        : pageExtensions,
  }
}
