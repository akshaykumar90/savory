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

async function getLongTitleTab() {
  return {
    title:
      "What we learned from moving a ten year old application to a new database without any downtime, and everything we would do differently if we had to start over again | The Example Engineering Blog",
    url: "https://engineering.example/database-migration",
  }
}

async function getUnbreakableTitleTab() {
  return {
    title: "sixth_international_workshop_hpts_1995_no_phone_numbers.pdf",
    url: "https://papers.example/hpts-1995.pdf",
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

function LongTitle() {
  return (
    <ExtensionPage>
      <PopupContents getCurrentTab={getLongTitleTab} openSavory={openSavory} />
    </ExtensionPage>
  )
}

function UnbreakableTitle() {
  return (
    <ExtensionPage>
      <PopupContents
        getCurrentTab={getUnbreakableTitleTab}
        openSavory={openSavory}
      />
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
        id: "long-title",
        name: "Long title",
        render: LongTitle,
      },
      {
        ...shared,
        id: "unbreakable-title",
        name: "Unbreakable title",
        note: "A file name without spaces has to wrap instead of overflowing.",
        render: UnbreakableTitle,
      },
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
