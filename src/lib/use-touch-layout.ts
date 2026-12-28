import { useSyncExternalStore } from "react"

// Phones, and touch screens of any size. The width matches the `md` breakpoint.
const TOUCH_LAYOUT_QUERY = "(width < 48rem), (pointer: coarse)"

function subscribe(onChange: () => void) {
  const query = window.matchMedia(TOUCH_LAYOUT_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** Whether popups should open as a panel at the bottom of the screen. */
export default function useTouchLayout() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(TOUCH_LAYOUT_QUERY).matches,
    () => false
  )
}
