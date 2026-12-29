// Browsers only match these on a real touch screen. Previews of phones replace
// them with queries that always, or never, match.
export const TOUCH_QUERIES = [
  ["(pointer: coarse)", "(min-width: 0px)"],
  ["(hover: hover)", "(max-width: 0px)"],
]

function toTouchQuery(query: string) {
  return TOUCH_QUERIES.reduce(
    (result, [from, to]) => result.replaceAll(from, to),
    query
  )
}

function patchRules(rules: CSSRuleList) {
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSMediaRule) {
      const query = toTouchQuery(rule.media.mediaText)
      if (query !== rule.media.mediaText) {
        rule.media.mediaText = query
      }
    }
    if ("cssRules" in rule) {
      patchRules(rule.cssRules as CSSRuleList)
    }
  }
}

function patchStyleSheets() {
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      patchRules(sheet.cssRules)
    } catch {
      // Still loading, or from another origin
    }
  }
}

/** Applies the styles for touch screens, also after the CSS is hot reloaded. */
export function emulateTouchStyles() {
  patchStyleSheets()
  const observer = new MutationObserver(patchStyleSheets)
  observer.observe(document.head, { childList: true, subtree: true })
  // The load event of stylesheets doesn't bubble
  document.head.addEventListener("load", patchStyleSheets, true)
  return () => {
    observer.disconnect()
    document.head.removeEventListener("load", patchStyleSheets, true)
  }
}
