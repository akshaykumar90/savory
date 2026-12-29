import { auth0 } from "@/lib/auth0"
import type { NextRequest } from "next/server"

export async function middleware(request: NextRequest) {
  return await auth0.middleware(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - components (the component explorer, which only exists in development and has to
     *   work without the Auth0 environment variables)
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|components(?:/|$)).*)",
  ],
}
