type SeedBookmark = {
  title: string
  url: string
  tags: string[]
  dateAdded: Date
}

const FIRST_DATE = new Date("2026-03-14T12:00:00Z").getTime()
const DAY = 24 * 60 * 60 * 1000

// Several sites and tags with many bookmarks each, to combine filters.
const topics = [
  {
    site: "typeguide.example",
    tags: ["design", "typography"],
    subjects: ["type scales", "variable fonts", "line height", "font pairing"],
  },
  {
    site: "kitchen.example",
    tags: ["recipes", "cooking"],
    subjects: [
      "weeknight noodles",
      "sourdough bread",
      "roast vegetables",
      "miso soup",
    ],
  },
  {
    site: "systems.example",
    tags: ["database", "Engineering"],
    subjects: ["B-trees", "write-ahead logs", "query planners", "clock skew"],
  },
  {
    site: "citywalks.example",
    tags: ["travel", "walking"],
    subjects: ["Lisbon", "Kyoto", "Edinburgh", "Mexico City"],
  },
  {
    site: "interface.example",
    tags: ["design", "accessibility", "frontend"],
    subjects: ["settings pages", "focus styles", "form errors", "dark mode"],
  },
]

const formats = [
  { title: "A practical guide to", slug: "guide", tags: ["reading"] },
  { title: "What everyone gets wrong about", slug: "myths", tags: ["todo"] },
  {
    title: "Notes from a year of",
    slug: "notes",
    tags: ["reading", "favorites"],
  },
  { title: "The short history of", slug: "history", tags: [] },
  { title: "Ten questions about", slug: "questions", tags: ["todo", "quick"] },
  { title: "Getting started with", slug: "start", tags: ["quick"] },
]

const generated = formats.flatMap((format) =>
  [0, 1, 2, 3].flatMap((index) =>
    topics.map((topic) => {
      const subject = topic.subjects[index]
      const slug = subject.toLowerCase().replaceAll(" ", "-")
      return {
        title: `${format.title} ${subject}`,
        url: `https://${topic.site}/${format.slug}/${slug}`,
        tags: [...topic.tags, ...format.tags],
      }
    }),
  ),
)

// Unusual bookmarks come first, so they are on the first page.
const unusual = [
  {
    title: "A bookmark without any tags",
    url: "https://untagged.example/",
    tags: [],
  },
  {
    title:
      "A very long title that keeps going well past the point where any reasonable headline would have stopped, to show how rows wrap or truncate",
    url: "https://long.example/a/deeply/nested/path/that/also/keeps/going?with=a&few=query&parameters=too",
    tags: ["reading"],
  },
  {
    title: "Everything we learned from redesigning a settings page",
    url: "https://interface.example/case-study",
    tags: [
      "design",
      "accessibility",
      "frontend",
      "forms",
      "case study",
      "research",
      "patterns",
      "work",
      "a much longer tag than most people would ever write",
    ],
  },
  {
    title: "日本語のタイトル & <b>special</b> “characters” 🎌",
    url: "https://unicode.example/%E6%97%A5%E6%9C%AC",
    tags: ["日本語", "c++"],
  },
  {
    title: "",
    url: "https://untitled.example/page",
    tags: ["todo"],
  },
]

export const seedBookmarks: SeedBookmark[] = [...unusual, ...generated].map(
  (bookmark, index) => ({
    ...bookmark,
    dateAdded: new Date(FIRST_DATE - index * DAY),
  }),
)
