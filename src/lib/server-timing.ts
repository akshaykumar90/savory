import { AsyncLocalStorage } from "node:async_hooks"

// Per-request timing collector, used to log where a request's server time went
// (auth, database, total), e.g.
//
//   auth=4.3ms db=42.6ms (5 calls) total=64.0ms
//
// Durations are wall-clock "busy" time: overlapping timers of the same name
// (e.g. parallel queries) are merged, so a metric never exceeds `total`.

type Metric = {
  total: number
  count: number
  active: number
  startedAt: number
}

const storage = new AsyncLocalStorage<Map<string, Metric>>()

// True until the first request handled by this function instance.
let isColdStart = true

const noop = () => {}

/** Starts a timer for `name` in the current request. No-op outside a request. */
export function startTimer(name: string): () => void {
  const metrics = storage.getStore()
  if (!metrics) {
    return noop
  }

  let metric = metrics.get(name)
  if (!metric) {
    metric = { total: 0, count: 0, active: 0, startedAt: 0 }
    metrics.set(name, metric)
  }
  const m = metric

  m.count++
  if (m.active++ === 0) {
    m.startedAt = performance.now()
  }

  let stopped = false
  return () => {
    if (stopped) return
    stopped = true
    if (--m.active === 0) {
      m.total += performance.now() - m.startedAt
    }
  }
}

/** Times an async operation under `name` in the current request. */
export async function timed<T>(
  name: string,
  fn: () => PromiseLike<T>
): Promise<T> {
  const stop = startTimer(name)
  try {
    return await fn()
  } finally {
    stop()
  }
}

/** Runs `fn` and returns its result plus a one-line summary of its timings. */
export async function measure<T>(
  fn: () => Promise<T>
): Promise<{ result: T; timing: string }> {
  const metrics = new Map<string, Metric>()
  const coldStart = isColdStart
  isColdStart = false

  const start = performance.now()
  const result = await storage.run(metrics, fn)
  const total = performance.now() - start

  const parts: string[] = []
  for (const [name, m] of metrics) {
    const calls = m.count > 1 ? ` (${m.count} calls)` : ""
    parts.push(`${name}=${m.total.toFixed(1)}ms${calls}`)
  }
  parts.push(`total=${total.toFixed(1)}ms`)
  if (coldStart) {
    // Boot time happens before `fn` runs, so it isn't included in `total`.
    parts.push("cold-start")
  }

  return { result, timing: parts.join(" ") }
}
