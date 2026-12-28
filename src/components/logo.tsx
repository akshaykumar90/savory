import { cn } from "cn"
import Image from "next/image"
import logoDark from "../assets/logo_dark.svg"
import logoLight from "../assets/logo_light.svg"

export default function Logo({ className }: { className?: string }) {
  // Only one of the two is visible. Lazy loading skips fetching the hidden one.
  return (
    <>
      <Image
        className={cn("w-auto dark:hidden", className)}
        src={logoLight}
        loading="lazy"
        alt="Savory"
      />
      <Image
        className={cn("hidden w-auto dark:block", className)}
        src={logoDark}
        loading="lazy"
        alt="Savory"
      />
    </>
  )
}
