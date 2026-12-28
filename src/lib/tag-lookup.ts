const MAX_SUGGESTIONS = 50

export type TagCount = [string, number]

export function cleanTagName(name: string) {
  return name.trim().replace(/\s+/g, " ")
}

export function isSameTag(a: string, b: string) {
  return a.toLowerCase() === b.toLowerCase()
}

// Tags matching the query. Exact matches come first, then tags starting with
// the query, then the rest. Each group is sorted by how often the tag is used.
export function lookupTags(
  tags: TagCount[],
  query: string,
  limit = MAX_SUGGESTIONS
): string[] {
  const searchQuery = query.toLowerCase()

  const rank = (tag: string) => {
    const candidate = tag.toLowerCase()
    if (candidate === searchQuery) return 0
    if (candidate.startsWith(searchQuery)) return 1
    return 2
  }

  return tags
    .filter(([tag]) => tag.toLowerCase().includes(searchQuery))
    .sort(([a, freqA], [b, freqB]) => rank(a) - rank(b) || freqB - freqA)
    .slice(0, limit)
    .map(([tag]) => tag)
}
