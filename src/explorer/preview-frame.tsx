import { useEffect, useRef, useState } from "react"
import type {
  Network,
  PreviewMessage,
  SettingsMessage,
  Theme,
} from "./types"

export default function PreviewFrame({
  title,
  src,
  theme,
  width,
  height,
  css,
  network,
  onNavigate,
}: {
  title: string
  src: string
  theme: Theme
  width: number
  height: number
  css: string
  network: Partial<Network>
  onNavigate: (url: string) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [availableWidth, setAvailableWidth] = useState(width)

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return
    }
    const observer = new ResizeObserver(([entry]) =>
      setAvailableWidth(entry.contentRect.width)
    )
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const sendSettings = () => {
      const message: SettingsMessage = { type: "explorer:settings", css, network }
      frameRef.current?.contentWindow?.postMessage(
        message,
        window.location.origin
      )
    }
    const onMessage = (event: MessageEvent<PreviewMessage>) => {
      if (event.source !== frameRef.current?.contentWindow) {
        return
      }
      if (event.data?.type === "explorer:ready") {
        sendSettings()
      } else if (event.data?.type === "explorer:navigated") {
        onNavigate(event.data.url)
      }
    }
    sendSettings()
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [css, network, onNavigate])

  // The preview keeps its real width, so that breakpoints work as expected. If
  // there isn't enough space, it's only drawn smaller.
  const scale = Math.min(1, availableWidth / width)

  return (
    <div ref={containerRef} className="min-w-0 flex-1" style={{ maxWidth: width }}>
      <p className="mb-1.5 flex justify-between text-xs text-muted-foreground">
        <span className="capitalize">{theme}</span>
        <span className="tabular-nums">
          {width} × {height}
          {scale < 1 && ` at ${Math.round(scale * 100)}%`}
        </span>
      </p>
      <div
        className="overflow-hidden rounded-lg border"
        style={{ height: height * scale }}
      >
        <iframe
          ref={frameRef}
          title={title}
          src={src}
          className="origin-top-left"
          style={{ width, height, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  )
}
