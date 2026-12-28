"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import usePopupState from "@/lib/use-popup-state"
import {
  CircleHelpIcon,
  LogOutIcon,
  MessageSquareIcon,
  SettingsIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import Link from "next/link"

const mktSiteUrl = process.env.NEXT_PUBLIC_MKT_SITE_URL

const themes = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
]

const itemStyles =
  "flex h-12 items-center gap-3 rounded-lg px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted [&_svg]:size-5 [&_svg]:text-muted-foreground"

// The account menu on phones, in place of the one in the sidebar
export default function AccountDrawer({
  name,
  email,
}: {
  name: string | null
  email: string | null
}) {
  const { theme, setTheme } = useTheme()
  const { isOpen, setIsOpen, onOpenChange, finalFocus } = usePopupState()
  const label = name || email || "Account"

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange}>
      <DrawerTrigger
        aria-label="Account"
        className="-mr-1.5 grid size-11 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar className="size-8">
          <AvatarFallback className="bg-primary font-medium text-primary-foreground">
            {label.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
      </DrawerTrigger>
      <DrawerContent finalFocus={finalFocus}>
        <div className="px-5 pt-2 pb-3">
          <DrawerTitle className="truncate">{label}</DrawerTitle>
          {name && email && (
            <DrawerDescription className="truncate">{email}</DrawerDescription>
          )}
        </div>
        <div className="overflow-y-auto px-2 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
          <Link
            href="/settings"
            className={itemStyles}
            onClick={() => setIsOpen(false)}
          >
            <SettingsIcon /> Settings
          </Link>
          <a
            href={`${mktSiteUrl}/getting-started`}
            target="_blank"
            rel="noopener"
            className={itemStyles}
          >
            <CircleHelpIcon /> Help
          </a>
          <a
            href={`${mktSiteUrl}/feedback`}
            target="_blank"
            rel="noopener"
            className={itemStyles}
          >
            <MessageSquareIcon /> Give feedback
          </a>
          <div
            role="group"
            aria-label="Theme"
            className="mx-3 my-2 grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1"
          >
            {themes.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={theme === value}
                onClick={() => setTheme(value)}
                className="h-10 rounded-lg text-sm font-medium text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
              >
                {label}
              </button>
            ))}
          </div>
          <a href="/auth/logout" className={itemStyles}>
            <LogOutIcon /> Log out
          </a>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
