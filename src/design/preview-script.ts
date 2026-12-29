import { TOUCH_QUERIES } from "./touch"

// Runs before React starts, because next-themes and `useTouchLayout` read these
// right away.
//
// The theme is kept in memory instead of in local storage. Otherwise previews
// would change each other's theme, and the one of the real app.
export const previewScript = `(() => {
  const params = new URLSearchParams(window.location.search)

  let theme = params.get("theme") === "dark" ? "dark" : "light"
  const { getItem, setItem } = Storage.prototype
  Storage.prototype.getItem = function (key) {
    return key === "theme" ? theme : getItem.call(this, key)
  }
  Storage.prototype.setItem = function (key, value) {
    if (key === "theme") theme = String(value)
    else setItem.call(this, key, value)
  }
  window.addEventListener("storage", (e) => {
    if (e.key === "theme") e.stopImmediatePropagation()
  })
  const root = document.documentElement
  root.classList.remove("light", "dark")
  root.classList.add(theme)
  root.style.colorScheme = theme

  if (params.get("touch") === "1") {
    const matchMedia = window.matchMedia.bind(window)
    const queries = ${JSON.stringify(TOUCH_QUERIES)}
    window.matchMedia = (query) =>
      matchMedia(
        queries.reduce((result, [from, to]) => result.replaceAll(from, to), query)
      )
  }
})()`
