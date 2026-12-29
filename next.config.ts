import type { NextConfig } from "next"
import { PHASE_DEVELOPMENT_SERVER } from "next/constants"

export default function nextConfig(phase: string): NextConfig {
  const pageExtensions = ["tsx", "ts", "jsx", "js"]
  return {
    // Routes ending in `.explorer.tsx` belong to the component explorer. Production
    // builds don't know the extension, which leaves them out.
    pageExtensions:
      phase === PHASE_DEVELOPMENT_SERVER
        ? ["explorer.tsx", ...pageExtensions]
        : pageExtensions,
  }
}
