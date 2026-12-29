import { useEffect } from "react"

/**
 * Hides the floating button of the Next.js dev tools, which covers a corner of
 * the page. Its error messages still show up.
 */
export function useHiddenDevButton() {
  useEffect(() => {
    const hide = () => {
      const root = document.querySelector("nextjs-portal")?.shadowRoot
      if (!root) {
        return false
      }
      const style = document.createElement("style")
      style.textContent = "#devtools-indicator { display: none !important }"
      root.append(style)
      return true
    }
    if (hide()) {
      return
    }
    const observer = new MutationObserver(() => {
      if (hide()) {
        observer.disconnect()
      }
    })
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    })
    return () => observer.disconnect()
  }, [])
}
