"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  ChevronsUpDownIcon,
  CircleHelpIcon,
  LogOutIcon,
  MessageSquareIcon,
  SettingsIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import Link from "next/link"

const mktSiteUrl = process.env.NEXT_PUBLIC_MKT_SITE_URL

export default function UserMenu({
  name,
  email,
}: {
  name: string | null
  email: string | null
}) {
  const { theme, setTheme } = useTheme()
  const label = name || email || "Account"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-11 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm transition-colors outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-secondary">
        <Avatar size="sm" className="size-7">
          <AvatarFallback className="bg-primary font-medium text-primary-foreground">
            {label.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <ChevronsUpDownIcon
          className="size-4 text-muted-foreground"
          aria-hidden="true"
        />
        <span className="sr-only">Open user menu</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" className="min-w-52">
        <DropdownMenuItem render={<Link href="/settings" />}>
          <SettingsIcon /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem
          render={
            <a
              href={`${mktSiteUrl}/getting-started`}
              target="_blank"
              rel="noopener"
            />
          }
        >
          <CircleHelpIcon /> Help
        </DropdownMenuItem>
        <DropdownMenuItem
          render={
            <a href={`${mktSiteUrl}/feedback`} target="_blank" rel="noopener" />
          }
        >
          <MessageSquareIcon /> Give feedback
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
            <DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<a href="/auth/logout" />}>
          <LogOutIcon /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
