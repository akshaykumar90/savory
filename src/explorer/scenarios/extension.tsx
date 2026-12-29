import EditTags from "@/components/edit-tags"
import PopupContents from "@/extension/popup-contents"
import type { ComponentEntry, Scenario } from "../types"

async function getNewTab() {
  return {
    title: "The quiet art of naming things",
    url: "https://essays.example/naming",
  }
}

async function getSavedTab() {
  return {
    title: "A practical guide to type scales",
    url: "https://typeguide.example/scales",
  }
}

const openSavory = () => {}

// The extension doesn't load the app's font
function ExtensionPage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`:root { --font-geist: "not loaded" !important }`}</style>
      {children}
    </>
  )
}

function NewBookmark() {
  return (
    <ExtensionPage>
      <PopupContents getCurrentTab={getNewTab} openSavory={openSavory} />
    </ExtensionPage>
  )
}

function SavedBookmark() {
  return (
    <ExtensionPage>
      <PopupContents getCurrentTab={getSavedTab} openSavory={openSavory} />
    </ExtensionPage>
  )
}

const shared = {
  viewport: "popup",
  layout: "fullscreen",
} satisfies Partial<Scenario>

export const extension: ComponentEntry[] = [
  {
    id: "extension-popup",
    name: "Popup",
    group: "Extension",
    source: "src/extension/popup-contents.tsx",
    scenarios: [
      { ...shared, id: "added", name: "Added", render: NewBookmark },
      {
        ...shared,
        id: "already-saved",
        name: "Already saved",
        render: SavedBookmark,
      },
      {
        ...shared,
        id: "editing-tags",
        name: "Editing tags",
        render: SavedBookmark,
        note: "Tags are only suggested after typing.",
        play: (ui) => ui.click("Add tags"),
      },
      {
        ...shared,
        id: "tag-suggestions",
        name: "Tag suggestions",
        render: SavedBookmark,
        play: async (ui) => {
          await ui.click("Add tags")
          await ui.type("add a tag", "de")
        },
      },
      {
        ...shared,
        id: "saving",
        name: "Saving",
        network: { latency: "never" },
        render: NewBookmark,
      },
      {
        ...shared,
        id: "logged-out",
        name: "Logged out",
        network: { fail: "unauthorized" },
        render: NewBookmark,
      },
      {
        ...shared,
        id: "error",
        name: "Error",
        network: { fail: "server" },
        render: NewBookmark,
      },
    ],
  },
  {
    id: "edit-tags",
    name: "Edit tags",
    group: "Extension",
    source: "src/components/edit-tags.tsx",
    scenarios: [
      {
        id: "inline",
        name: "Inline",
        note: "The editor on its own, without a popup around it.",
        viewport: "popup",
        render: () => (
          <ExtensionPage>
            <div className="overflow-hidden rounded-xl border">
              <EditTags bookmarkId="type-scales" />
            </div>
          </ExtensionPage>
        ),
      },
    ],
  },
]
