import { appRouter } from "@/crud/routers/_app"
import { createTRPCContext } from "@/crud/trpc"
import { measure } from "@/lib/server-timing"
import { fetchRequestHandler } from "@trpc/server/adapters/fetch"

const handler = async (req: Request) => {
  const { result, timing } = await measure(() =>
    fetchRequestHandler({
      endpoint: "/api/trpc",
      req,
      router: appRouter,
      createContext: createTRPCContext,
    })
  )
  console.log(
    `[server-timing] ${req.method} ${new URL(req.url).pathname}: ${timing}`
  )
  return result
}

export { handler as GET, handler as POST }
