"use client"

import { useEffect, useRef } from "react"

export default function AppHeader({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null)

  // When the keyboard opens, Safari on iPhone moves the visible part of the page
  // down but leaves fixed elements behind. Without this, tapping the search box
  // partway down the page pushes the box itself off the screen.
  useEffect(() => {
    const header = ref.current
    const viewport = window.visualViewport
    if (!header || !viewport) {
      return
    }

    const update = () => {
      // The visible part also moves when zoomed in, which should be left alone
      const isZoomed = viewport.scale > 1.01
      const isTyping = header.contains(document.activeElement)
      const offset = isTyping && !isZoomed ? Math.max(0, viewport.offsetTop) : 0
      header.style.transform = offset ? `translateY(${offset}px)` : ""
    }

    viewport.addEventListener("scroll", update)
    viewport.addEventListener("resize", update)
    header.addEventListener("focusin", update)
    // The next element only becomes active after this event
    const onFocusOut = () => requestAnimationFrame(update)
    header.addEventListener("focusout", onFocusOut)

    return () => {
      viewport.removeEventListener("scroll", update)
      viewport.removeEventListener("resize", update)
      header.removeEventListener("focusin", update)
      header.removeEventListener("focusout", onFocusOut)
    }
  }, [])

  return (
    <header
      ref={ref}
      className="fixed inset-x-0 top-0 z-20 border-b bg-background/85 backdrop-blur-md md:left-(--sidebar-width)"
    >
      {children}
    </header>
  )
}
