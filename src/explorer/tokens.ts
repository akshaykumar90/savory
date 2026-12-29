import { useEffect, useState } from "react"
import type { Theme } from "./types"

export type Tokens = Record<Theme, Record<string, string>>

const SELECTORS: Record<string, Theme> = { ":root": "light", ".dark": "dark" }

// `#fff` to `#ffffff`, which is all that color inputs accept
function normalizeColor(value: string) {
  return /^#[0-9a-f]{3}$/i.test(value)
    ? `#${[...value.slice(1)].map((digit) => digit + digit).join("")}`
    : value
}

/** The colors and the radius that `app.css` defines for each theme. */
function readTokens(): Tokens {
  const tokens: Tokens = { light: {}, dark: {} }
  const readRules = (rules: CSSRuleList) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        const theme = SELECTORS[rule.selectorText]
        if (!theme) {
          continue
        }
        for (const property of Array.from(rule.style)) {
          const value = normalizeColor(
            rule.style.getPropertyValue(property).trim()
          )
          if (
            property.startsWith("--") &&
            (value.startsWith("#") || property === "--radius")
          ) {
            tokens[theme][property] = value
          }
        }
      } else if ("cssRules" in rule) {
        readRules(rule.cssRules as CSSRuleList)
      }
    }
  }
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      readRules(sheet.cssRules)
    } catch {
      // Still loading, or from another origin
    }
  }
  return tokens
}

/** Also updates when `app.css` is hot reloaded. */
export function useTokens() {
  const [tokens, setTokens] = useState(readTokens)
  useEffect(() => {
    const update = () => setTokens(readTokens())
    const observer = new MutationObserver(update)
    observer.observe(document.head, { childList: true })
    document.head.addEventListener("load", update, true)
    return () => {
      observer.disconnect()
      document.head.removeEventListener("load", update, true)
    }
  }, [])
  return tokens
}

export function toCss(overrides: Tokens) {
  return Object.entries(SELECTORS)
    .filter(([, theme]) => Object.keys(overrides[theme]).length > 0)
    .map(([selector, theme]) => {
      const lines = Object.entries(overrides[theme]).map(
        ([name, value]) => `  ${name}: ${value};\n`
      )
      return `${selector} {\n${lines.join("")}}`
    })
    .join("\n\n")
}
