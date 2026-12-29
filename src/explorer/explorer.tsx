"use client"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "cn"
import {
  ExternalLinkIcon,
  PaletteIcon,
  RotateCcwIcon,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { useHiddenDevButton } from "./hidden-dev-button"
import PreviewFrame from "./preview-frame"
import { components, findScenario } from "./registry"
import { toCss, useTokens, type Tokens } from "./tokens"
import TokensPanel from "./tokens-panel"
import type { ComponentEntry, Network, Theme, Viewport } from "./types"

const groups: ComponentEntry["group"][] = [
  "Foundations",
  "Primitives",
  "Components",
  "Pages",
  "Extension",
]

const viewports: Record<
  Viewport,
  { width: number; height: number; isTouch: boolean }
> = {
  popup: { width: 276, height: 480, isTouch: false },
  // The part of the screen that Safari leaves for the page
  phone: { width: 390, height: 664, isTouch: true },
  tablet: { width: 820, height: 900, isTouch: true },
  desktop: { width: 1024, height: 640, isTouch: false },
}

const viewportOptions = [
  { value: "auto", label: "Auto" },
  { value: "popup", label: "Popup" },
  { value: "phone", label: "Phone" },
  { value: "tablet", label: "Tablet" },
  { value: "desktop", label: "Desktop" },
]

const themeOptions = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "both", label: "Both" },
]

function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-0.5 rounded-lg bg-muted p-0.5"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="h-7 rounded-md px-2 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function IconButton({
  label,
  Icon,
  ...props
}: { label: string; Icon: LucideIcon } & React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      {...props}
    >
      <Icon />
    </Button>
  )
}

const selectStyles =
  "h-8 rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

function Sidebar({
  current,
  hrefFor,
}: {
  current: string
  hrefFor: (view: string) => string
}) {
  const [filter, setFilter] = useState("")
  const query = filter.trim().toLowerCase()
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listRef.current
      ?.querySelector("[aria-current=page]")
      ?.scrollIntoView({ block: "center" })
  }, [])

  const visible = components.filter(({ name, scenarios }) =>
    [name, ...scenarios.map((scenario) => scenario.name)].some((text) =>
      text.toLowerCase().includes(query)
    )
  )

  return (
    <nav
      aria-label="Components"
      className="flex w-60 shrink-0 flex-col border-r bg-sidebar"
    >
      <div className="space-y-2 border-b p-3">
        <h1 className="px-1 text-sm font-semibold">Component explorer</h1>
        <Input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter components"
          placeholder="Filter components"
        />
      </div>
      <div ref={listRef} className="flex-1 overflow-y-auto p-2">
        {visible.length === 0 && (
          <p className="p-2 text-sm text-muted-foreground">
            No components match your filter.
          </p>
        )}
        {groups.map((group) => {
          const entries = visible.filter((entry) => entry.group === group)
          return (
            entries.length > 0 && (
              <section key={group} className="mb-3">
                <h2 className="px-2 py-1 text-xs text-muted-foreground">
                  {group}
                </h2>
                <ul>
                  {entries.map(({ id, name, scenarios }) => {
                    const isOpen = current.startsWith(`${id}/`)
                    return (
                      <li key={id}>
                        <Link
                          href={hrefFor(`${id}/${scenarios[0].id}`)}
                          className={cn(
                            "block truncate rounded-md px-2 py-1 text-sm outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50",
                            isOpen && "font-medium"
                          )}
                        >
                          {name}
                        </Link>
                        {(isOpen || query !== "") && scenarios.length > 1 && (
                          <ul className="mb-1 ml-2 border-l pl-1.5">
                            {scenarios.map((scenario) => {
                              const view = `${id}/${scenario.id}`
                              return (
                                <li key={view}>
                                  <Link
                                    href={hrefFor(view)}
                                    aria-current={
                                      view === current ? "page" : undefined
                                    }
                                    className="block truncate rounded-md px-2 py-1 text-xs text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground"
                                  >
                                    {scenario.name}
                                  </Link>
                                </li>
                              )
                            })}
                          </ul>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          )
        })}
      </div>
    </nav>
  )
}

export default function Explorer() {
  const searchParams = useSearchParams()
  const [overrides, setOverrides] = useState<Tokens>({ light: {}, dark: {} })
  const [isEditingTokens, setIsEditingTokens] = useState(false)
  const tokens = useTokens()
  useHiddenDevButton()

  const view = searchParams.get("view") ?? "tags-editor/a-few-tags"
  const themeOption = searchParams.get("theme") ?? "light"
  const viewportOption = searchParams.get("viewport") ?? "auto"

  const hrefWith = (changes: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString())
    Object.entries(changes).forEach(([key, value]) => params.set(key, value))
    return `/components?${params.toString().replaceAll("%2F", "/")}`
  }
  const setParam = (key: string, value: string) =>
    window.history.replaceState(null, "", hrefWith({ [key]: value }))

  return (
    <div className="flex h-dvh">
      <Sidebar current={view} hrefFor={(view) => hrefWith({ view })} />
      <Canvas
        // Start over with the network settings of the scenario
        key={view}
        view={view}
        themeOption={themeOption}
        viewportOption={viewportOption}
        setParam={setParam}
        css={toCss(overrides)}
        isEditingTokens={isEditingTokens}
        onToggleTokens={() => setIsEditingTokens(!isEditingTokens)}
      />
      {isEditingTokens && (
        <TokensPanel
          tokens={tokens}
          overrides={overrides}
          onChange={setOverrides}
        />
      )}
    </div>
  )
}

function Canvas({
  view,
  themeOption,
  viewportOption,
  setParam,
  css,
  isEditingTokens,
  onToggleTokens,
}: {
  view: string
  themeOption: string
  viewportOption: string
  setParam: (key: string, value: string) => void
  css: string
  isEditingTokens: boolean
  onToggleTokens: () => void
}) {
  const [resetCount, setResetCount] = useState(0)
  const [network, setNetwork] = useState<Partial<Network>>({})
  const [lastUrl, setLastUrl] = useState<string>()
  const onNavigate = useCallback((url: string) => setLastUrl(url), [])

  const [componentId, scenarioId] = view.split("/")
  const match = findScenario(componentId, scenarioId)
  if (!match) {
    return (
      <main className="flex-1 p-6 text-sm">
        There is no scenario called “{view}”. Pick one from the list.
      </main>
    )
  }
  const { component, scenario } = match

  const viewport =
    viewports[viewportOption as Viewport] ??
    viewports[scenario.viewport ?? "desktop"]
  const themes: Theme[] =
    themeOption === "both"
      ? ["light", "dark"]
      : [themeOption === "dark" ? "dark" : "light"]
  // Phones fit next to each other, larger screens would get tiny
  const isStacked = viewport.width > 500

  const srcFor = (theme: Theme) =>
    `/components/preview/${view}?theme=${theme}${viewport.isTouch ? "&touch=1" : ""}`
  const latency = network.latency ?? scenario.network?.latency ?? 300
  const fail = network.fail ?? scenario.network?.fail ?? false
  // Scenarios can have their own
  const latencies = [0, 300, 2000]
  const ownLatency = scenario.network?.latency
  if (typeof ownLatency === "number" && !latencies.includes(ownLatency)) {
    latencies.push(ownLatency)
    latencies.sort((a, b) => a - b)
  }
  const standaloneUrl = `${srcFor(themes[0])}&latency=${latency}${fail ? `&fail=${fail}` : ""}`

  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2">
        <Choice
          label="Viewport"
          options={viewportOptions}
          value={viewportOption}
          onChange={(value) => setParam("viewport", value)}
        />
        <Choice
          label="Theme"
          options={themeOptions}
          value={themeOption}
          onChange={(value) => setParam("theme", value)}
        />
        <select
          aria-label="Network speed"
          value={latency}
          onChange={(e) =>
            setNetwork({
              ...network,
              latency:
                e.target.value === "never" ? "never" : Number(e.target.value),
            })
          }
          className={selectStyles}
        >
          {latencies.map((ms) => (
            <option key={ms} value={ms}>
              {ms === 0 ? "Instant" : `${ms} ms`}
            </option>
          ))}
          <option value="never">Never responds</option>
        </select>
        <select
          aria-label="Saving changes"
          value={fail || "works"}
          onChange={(e) =>
            setNetwork({
              ...network,
              fail:
                e.target.value === "works"
                  ? false
                  : (e.target.value as Network["fail"]),
            })
          }
          className={selectStyles}
        >
          <option value="works">Saving works</option>
          <option value="server">Saving fails</option>
          <option value="unauthorized">Logged out</option>
        </select>
        <div className="ml-auto flex gap-0.5">
          <IconButton
            label="Reset preview"
            Icon={RotateCcwIcon}
            onClick={() => {
              setLastUrl(undefined)
              setResetCount(resetCount + 1)
            }}
          />
          <a
            href={standaloneUrl}
            target="_blank"
            rel="noopener"
            aria-label="Open preview in a new tab"
            title="Open preview in a new tab"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <ExternalLinkIcon />
          </a>
          <IconButton
            label="Edit tokens"
            Icon={PaletteIcon}
            aria-pressed={isEditingTokens}
            className="aria-pressed:bg-secondary"
            onClick={onToggleTokens}
          />
        </div>
      </div>
      <div className="flex-1 overflow-auto p-4">
        <h2 className="font-medium">
          {component.name}
          {component.scenarios.length > 1 && ` – ${scenario.name}`}
        </h2>
        <p className="text-xs text-muted-foreground">{component.source}</p>
        {scenario.note && (
          <p className="mt-2 max-w-prose text-sm text-pretty text-muted-foreground">
            {scenario.note}
          </p>
        )}
        <div
          className={cn("mt-4 flex gap-4", isStacked && "flex-col")}
          key={resetCount}
        >
          {themes.map((theme) => (
            <PreviewFrame
              key={theme}
              title={`${component.name}, ${scenario.name}, ${theme}`}
              src={srcFor(theme)}
              theme={theme}
              width={viewport.width}
              height={viewport.height}
              css={css}
              network={network}
              onNavigate={onNavigate}
            />
          ))}
        </div>
        {lastUrl !== undefined && (
          <p
            className="mt-3 truncate text-xs text-muted-foreground"
            aria-live="polite"
          >
            Last link followed: <code>{lastUrl}</code>
          </p>
        )}
      </div>
    </main>
  )
}
