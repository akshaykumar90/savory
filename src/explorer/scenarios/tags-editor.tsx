import TagsPopover from "@/app/(bookmarks)/tags-popover"
import { Button } from "@/components/ui/button"
import { TagIcon } from "lucide-react"
import type { ComponentEntry, Scenario } from "../types"

// The same states for both editors. `TagsPopover` picks the one that fits the
// screen, so changing the viewport in the explorer switches between them.
function createScenarios(shared: Partial<Scenario>): Scenario[] {
  const open: Scenario["play"] = (ui) => ui.click("Edit tags")

  const createScenario = (
    id: string,
    name: string,
    bookmarkId: string | string[],
    options: Partial<Scenario> = {}
  ): Scenario => ({
    id,
    name,
    render: () => (
      <div className="flex justify-center">
        <TagsPopover
          bookmarkId={bookmarkId}
          align="center"
          trigger={
            <Button variant="outline">
              <TagIcon /> Edit tags
            </Button>
          }
        />
      </div>
    ),
    play: open,
    ...shared,
    ...options,
  })

  return [
    createScenario("a-few-tags", "A few tags", "type-scales"),
    createScenario("no-tags", "No tags", "untagged"),
    createScenario("many-tags", "Many and long tags", "many-tags"),
    createScenario("suggestions", "Suggestions", "noodles", {
      note: "Exact matches come first, then tags that start with the text, then the rest by how often they're used.",
      play: async (ui) => {
        await ui.click("Edit tags")
        await ui.type("add a tag", "de")
      },
    }),
    createScenario("create-tag", "Create a tag", "noodles", {
      play: async (ui) => {
        await ui.click("Edit tags")
        await ui.type("add a tag", "weeknight dinners")
      },
    }),
    createScenario("long-new-tag", "Create a long tag", "noodles", {
      play: async (ui) => {
        await ui.click("Edit tags")
        await ui.type(
          "add a tag",
          "things to cook when there is almost nothing left in the fridge"
        )
      },
    }),
    createScenario("already-added", "Tag is already added", "noodles", {
      play: async (ui) => {
        await ui.click("Edit tags")
        await ui.type("add a tag", "recipes")
      },
    }),
    createScenario("filtered-page", "On a page filtered by tag", "type-scales", {
      note: "The popover highlights the tag that the page is filtered by and shows it first.",
      url: "/?name=typography",
    }),
    createScenario("several-bookmarks", "Several bookmarks", [
      "type-scales",
      "noodles",
      "b-trees",
    ]),
    createScenario("first-tag", "First tag ever", "untagged", {
      tagCounts: [],
    }),
    createScenario("slow-save", "Slow save", "type-scales", {
      note: "Changes show up right away, before the backend responds.",
      network: { latency: 2000 },
    }),
    createScenario("save-fails", "Save fails", "type-scales", {
      note: "The new tag shows up right away, and is removed again when saving fails.",
      network: { latency: 600, fail: "server" },
      play: async (ui) => {
        await ui.click("Edit tags")
        await ui.type("add a tag", "weeknight dinners")
        await ui.click("Create “weeknight dinners”")
        await ui.wait(700)
      },
    }),
  ]
}

export const tagsEditor: ComponentEntry[] = [
  {
    id: "tags-editor",
    name: "Tags editor",
    group: "Components",
    source: "src/components/edit-tags.tsx, src/app/(bookmarks)/tags-popover.tsx",
    scenarios: createScenarios({}),
  },
  {
    id: "tags-editor-touch",
    name: "Tags editor, touch",
    group: "Components",
    source: "src/app/(bookmarks)/tags-drawer.tsx",
    scenarios: createScenarios({ viewport: "phone" }),
  },
]
