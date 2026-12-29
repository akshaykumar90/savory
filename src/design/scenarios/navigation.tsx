import AccountDrawer from "@/components/account-drawer"
import AppHeader from "@/components/app-header"
import NavSidebar from "@/components/nav-sidebar"
import SearchBar from "@/components/search-bar"
import TabBar from "@/components/tab-bar"
import UserMenu from "@/components/user-menu"
import { user } from "../fixtures"
import type { ComponentEntry } from "../types"

function SidebarNavigation() {
  return (
    <div className="h-dvh w-60 border-r bg-sidebar">
      <NavSidebar footer={<UserMenu {...user} />} />
    </div>
  )
}

export const navigation: ComponentEntry[] = [
  {
    id: "app-header",
    name: "App header",
    group: "Components",
    source: "src/components/app-header.tsx",
    scenarios: [
      {
        id: "default",
        name: "Default",
        note: "Scroll to see the page behind it.",
        viewport: "phone",
        layout: "fullscreen",
        render: () => (
          <div className="px-4 pt-20">
            <AppHeader>
              <div className="flex h-14 items-center px-4">
                <SearchBar />
              </div>
            </AppHeader>
            {Array.from({ length: 40 }, (_, index) => (
              <p key={index} className="py-2 font-medium">
                Line {index + 1}
              </p>
            ))}
          </div>
        ),
      },
    ],
  },
  {
    id: "search-bar",
    name: "Search bar",
    group: "Components",
    source: "src/components/search-bar.tsx",
    scenarios: [
      {
        id: "empty",
        name: "Empty",
        render: () => (
          <div className="flex max-w-2xl">
            <SearchBar />
          </div>
        ),
      },
      {
        id: "with-query",
        name: "With query",
        url: "/?q=type+scales",
        render: () => (
          <div className="flex max-w-2xl">
            <SearchBar />
          </div>
        ),
      },
    ],
  },
  {
    id: "nav-sidebar",
    name: "Sidebar",
    group: "Components",
    source: "src/components/nav-sidebar.tsx",
    scenarios: [
      {
        id: "bookmarks",
        name: "On bookmarks",
        layout: "fullscreen",
        render: SidebarNavigation,
      },
      {
        id: "reading",
        name: "On reading",
        layout: "fullscreen",
        url: "/?name=reading",
        render: SidebarNavigation,
      },
      {
        id: "tags",
        name: "On tags",
        layout: "fullscreen",
        url: "/tags",
        render: SidebarNavigation,
      },
    ],
  },
  {
    id: "tab-bar",
    name: "Tab bar",
    group: "Components",
    source: "src/components/tab-bar.tsx",
    scenarios: [
      {
        id: "default",
        name: "Default",
        note: "Only phones have it. Tap a tab to make it active.",
        viewport: "phone",
        render: TabBar,
      },
    ],
  },
  {
    id: "user-menu",
    name: "User menu",
    group: "Components",
    source: "src/components/user-menu.tsx",
    scenarios: [
      {
        id: "open",
        name: "Open",
        note: "Changing the theme only affects this preview.",
        layout: "centered",
        render: () => (
          <div className="w-56">
            <UserMenu {...user} />
          </div>
        ),
        play: (ui) => ui.click("Open user menu"),
      },
      {
        id: "long-email",
        name: "Long email, no name",
        layout: "centered",
        render: () => (
          <div className="w-56">
            <UserMenu
              name={null}
              email="a.very.long.email.address@subdomain.example.com"
            />
          </div>
        ),
      },
    ],
  },
  {
    id: "account-drawer",
    name: "Account drawer",
    group: "Components",
    source: "src/components/account-drawer.tsx",
    scenarios: [
      {
        id: "open",
        name: "Open",
        note: "Changing the theme only affects this preview.",
        viewport: "phone",
        render: () => <AccountDrawer {...user} />,
        play: (ui) => ui.click("Account"),
      },
    ],
  },
]
