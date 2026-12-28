import Logo from "@/components/logo"
import { buttonVariants } from "@/components/ui/button"
import Link from "next/link"

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-20 w-full max-w-5xl items-center px-4">
        <Link href="/">
          <Logo className="h-14" />
        </Link>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-32 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">
          Page not found
        </h1>
        <p className="mt-2 text-muted-foreground">
          We could not find what you were looking for.
        </p>
        <Link href="/" className={`mt-6 ${buttonVariants({ size: "lg" })}`}>
          Go back home
        </Link>
      </main>
    </div>
  )
}
