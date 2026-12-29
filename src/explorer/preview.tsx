"use client"

import { makeQueryClient } from "@/app/query-client"
import { Toaster } from "@/components/ui/toast"
import { TRPCProvider, useTRPC } from "@/lib/trpc"
import { selectedBookmarkIdsAtom } from "@/stores/selection"
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query"
import { cn } from "cn"
import { createStore, Provider as JotaiProvider } from "jotai"
import { Component, useEffect, useRef, useState } from "react"
import { createFakeBackend } from "./fake-backend"
import FakeNavigation from "./fake-navigation"
import * as fixtures from "./fixtures"
import { useHiddenDevButton } from "./hidden-dev-button"
import { createPlayHelpers, waitForAnimations } from "./play"
import { findScenario } from "./registry"
import { emulateTouchStyles } from "./touch"
import type {
  Network,
  PreviewMessage,
  Scenario,
  SettingsMessage,
} from "./types"

function postToExplorer(message: PreviewMessage) {
  if (window.parent !== window) {
    window.parent.postMessage(message, window.location.origin)
  }
}

const onNavigate = (url: string) =>
  postToExplorer({ type: "explorer:navigated", url })

function getInitialNetwork(scenario: Scenario): Network {
  const params = new URLSearchParams(window.location.search)
  const latency = params.get("latency")
  const fail = params.get("fail")
  return {
    latency: 300,
    fail: false,
    ...scenario.network,
    ...(latency !== null && {
      latency: latency === "never" ? "never" : Number(latency) || 0,
    }),
    ...((fail === "server" || fail === "unauthorized") && { fail }),
  }
}

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { error?: unknown }
> {
  state: { error?: unknown } = {}

  static getDerivedStateFromError(error: unknown) {
    return { error }
  }

  render() {
    if (this.state.error === undefined) {
      return this.props.children
    }
    return <PreviewError error={this.state.error} />
  }
}

function PreviewError({ error }: { error: unknown }) {
  return (
    <pre
      role="alert"
      className="m-4 rounded-lg border border-destructive p-4 text-xs whitespace-pre-wrap text-destructive"
    >
      {error instanceof Error ? (error.stack ?? error.message) : String(error)}
    </pre>
  )
}

// Fills the cache the way that the pages of the app do on the server
function SeedQueries({
  scenario,
  children,
}: {
  scenario: Scenario
  children: React.ReactNode
}) {
  const trpc = useTRPC()
  const queryClient = useQueryClient()
  useState(() => {
    for (const bookmark of scenario.bookmarks ?? fixtures.bookmarks) {
      queryClient.setQueryData(
        trpc.bookmarks.get.queryKey({ id: bookmark.id }),
        bookmark
      )
    }
    queryClient.setQueryData(
      trpc.tags.getTagsCount.queryKey(),
      scenario.tagCounts ?? fixtures.tagCounts
    )
  })
  return children
}

/**
 * Keeps bookmarks selected until the user changes the selection. The selection
 * bar clears it when unmounting, which also happens when hot reloading it.
 */
function usePinnedSelection(
  store: ReturnType<typeof createStore>,
  selected: string[] | undefined
) {
  useEffect(() => {
    if (!selected) {
      return
    }
    let lastInput = -Infinity
    const onInput = () => {
      lastInput = performance.now()
    }
    const select = () => store.set(selectedBookmarkIdsAtom, new Set(selected))
    select()
    const unsubscribe = store.sub(selectedBookmarkIdsAtom, () => {
      const isByUser = performance.now() - lastInput < 300
      if (store.get(selectedBookmarkIdsAtom).size === 0 && !isByUser) {
        queueMicrotask(select)
      }
    })
    const events = ["pointerdown", "keydown", "click"]
    events.forEach((name) => window.addEventListener(name, onInput, true))
    return () => {
      unsubscribe()
      events.forEach((name) => window.removeEventListener(name, onInput, true))
    }
  }, [store, selected])
}

function ScenarioPreview({ scenario }: { scenario: Scenario }) {
  const networkRef = useRef<Network>(null)
  const [queryClient] = useState(makeQueryClient)
  const [store] = useState(createStore)
  const [trpcClient] = useState(() => {
    networkRef.current = getInitialNetwork(scenario)
    return createFakeBackend({
      bookmarks: scenario.bookmarks ?? fixtures.bookmarks,
      tagCounts: scenario.tagCounts ?? fixtures.tagCounts,
      getNetwork: () => networkRef.current!,
    })
  })
  const [css, setCss] = useState("")
  const [playState, setPlayState] = useState<{
    isDone: boolean
    error?: unknown
  }>({ isDone: false })

  useHiddenDevButton()
  usePinnedSelection(store, scenario.selected)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get("touch") === "1") {
      return emulateTouchStyles()
    }
  }, [])

  useEffect(() => {
    const onMessage = (event: MessageEvent<SettingsMessage>) => {
      if (
        event.origin !== window.location.origin ||
        event.data?.type !== "explorer:settings"
      ) {
        return
      }
      setCss(event.data.css)
      networkRef.current = {
        ...getInitialNetwork(scenario),
        ...event.data.network,
      }
    }
    window.addEventListener("message", onMessage)
    postToExplorer({ type: "explorer:ready" })
    return () => window.removeEventListener("message", onMessage)
  }, [scenario])

  // Only when the page loads, so that hot reloading keeps the current state
  const playRef = useRef(scenario.play)
  useEffect(() => {
    const controller = new AbortController()
    const run = async () => {
      const ui = createPlayHelpers(controller.signal)
      try {
        await ui.wait(50)
        await playRef.current?.(ui)
        await ui.wait(50)
        await waitForAnimations()
        if (!controller.signal.aborted) {
          setPlayState({ isDone: true })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setPlayState({ isDone: true, error })
        }
      }
    }
    run()
    return () => controller.abort()
  }, [])

  const layout = scenario.layout ?? "padded"

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        <JotaiProvider store={store}>
          <FakeNavigation
            initialUrl={scenario.url ?? "/"}
            onNavigate={onNavigate}
          >
            <Toaster>
              <style>{css}</style>
              <SeedQueries scenario={scenario}>
                <div
                  // For scripts that need to wait until the scenario is set up
                  data-preview-ready={playState.isDone || undefined}
                  className={cn(
                    layout === "padded" && "p-6",
                    layout === "centered" &&
                      "grid min-h-dvh place-items-center p-6"
                  )}
                >
                  <ErrorBoundary>
                    <scenario.render />
                  </ErrorBoundary>
                  {playState.error !== undefined && (
                    <PreviewError error={playState.error} />
                  )}
                </div>
              </SeedQueries>
            </Toaster>
          </FakeNavigation>
        </JotaiProvider>
      </TRPCProvider>
    </QueryClientProvider>
  )
}

export default function Preview({
  componentId,
  scenarioId,
}: {
  componentId: string
  scenarioId: string
}) {
  const scenario = findScenario(componentId, scenarioId)?.scenario
  if (!scenario) {
    return (
      <PreviewError
        error={`There is no scenario "${componentId}/${scenarioId}". See /components for all of them.`}
      />
    )
  }
  return <ScenarioPreview scenario={scenario} />
}
