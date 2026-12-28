const NUM_TOP_TAGS = 8

// These have their own links in the navigation
export const BUILT_IN_TAGS = ["reading", "playlist"]

export function getTopTags(tags: [string, number][]) {
  return tags
    .filter(([name]) => !BUILT_IN_TAGS.includes(name.toLowerCase()))
    .sort(([, a], [, b]) => b - a)
    .slice(0, NUM_TOP_TAGS)
}
