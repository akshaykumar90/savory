import type { Bookmark } from "@/lib/types"
import type { TagCount } from "@/lib/tag-lookup"
import type { PlayHelpers } from "./play"

export type Viewport = "popup" | "phone" | "tablet" | "desktop"
export type Theme = "light" | "dark"

export type Network = {
  // Milliseconds until the fake backend responds
  latency: number | "never"
  // How changes fail. Loading data always works.
  fail: false | "server" | "unauthorized"
}

export type Scenario = {
  // Part of the URL
  id: string
  name: string
  // What to pay attention to
  note?: string
  render: React.ComponentType
  // What the preview is sized to by default. Phones and tablets also get the
  // styles for touch screens. The default is "desktop".
  viewport?: Viewport
  // The default is "padded"
  layout?: "padded" | "centered" | "fullscreen"
  // The page that the component thinks it's on
  url?: string
  bookmarks?: Bookmark[]
  tagCounts?: TagCount[]
  // Ids of the selected bookmarks
  selected?: string[]
  network?: Partial<Network>
  // Interactions to get to the state, such as opening a popup
  play?: (ui: PlayHelpers) => Promise<void>
}

export type ComponentEntry = {
  // Part of the URL
  id: string
  name: string
  group: "Foundations" | "Primitives" | "Components" | "Pages" | "Extension"
  // Where to edit it
  source: string
  scenarios: Scenario[]
}

// Sent by a preview to the explorer around it
export type PreviewMessage =
  | { type: "explorer:ready" }
  | { type: "explorer:navigated"; url: string }

// Sent by the explorer to its previews
export type SettingsMessage = {
  type: "explorer:settings"
  css: string
  network: Partial<Network>
}
