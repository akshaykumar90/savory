import { Button } from "@/components/ui/button"
import { cn } from "cn"
import { useState } from "react"
import { toCss, type Tokens } from "./tokens"
import type { Theme } from "./types"

const themes: Theme[] = ["light", "dark"]

export default function TokensPanel({
  tokens,
  overrides,
  onChange,
}: {
  tokens: Tokens
  overrides: Tokens
  onChange: (overrides: Tokens) => void
}) {
  const [theme, setTheme] = useState<Theme>("light")
  const [copyStatus, setCopyStatus] = useState<"copied" | "failed">()

  const css = toCss(overrides)

  const setToken = (name: string, value: string) => {
    setCopyStatus(undefined)
    const changed = { ...overrides[theme], [name]: value }
    if (value === tokens[theme][name]) {
      delete changed[name]
    }
    onChange({ ...overrides, [theme]: changed })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(css)
      setCopyStatus("copied")
    } catch {
      setCopyStatus("failed")
    }
  }

  return (
    <aside
      aria-label="Tokens"
      className="flex w-64 shrink-0 flex-col border-l bg-sidebar"
    >
      <div className="border-b p-3">
        <div role="group" aria-label="Theme to edit" className="flex gap-1">
          {themes.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={theme === value ? "secondary" : "ghost"}
              aria-pressed={theme === value}
              onClick={() => setTheme(value)}
              className="flex-1 capitalize"
            >
              {value}
            </Button>
          ))}
        </div>
      </div>
      <ul className="flex-1 overflow-y-auto p-3">
        {Object.entries(tokens[theme]).map(([name, original]) => {
          const value = overrides[theme][name] ?? original
          const isChanged = value !== original
          const label = name.slice(2)
          return (
            <li key={name} className="flex h-8 items-center gap-2 text-xs">
              {original.startsWith("#") ? (
                <input
                  type="color"
                  aria-label={label}
                  value={value}
                  onChange={(e) => setToken(name, e.target.value)}
                  className="size-6 shrink-0 cursor-pointer"
                />
              ) : (
                <input
                  type="range"
                  aria-label={label}
                  min={0}
                  max={1.5}
                  step={0.0625}
                  value={parseFloat(value)}
                  onChange={(e) => setToken(name, `${e.target.value}rem`)}
                  className="w-16 shrink-0"
                />
              )}
              <span className={cn("flex-1 truncate", isChanged && "font-medium")}>
                {label}
              </span>
              {isChanged ? (
                <button
                  type="button"
                  title={`Reset to ${original}`}
                  onClick={() => setToken(name, original)}
                  className="text-primary underline-offset-2 hover:underline"
                >
                  Reset
                </button>
              ) : (
                <span className="text-muted-foreground tabular-nums">
                  {value}
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {css !== "" && (
        <div className="space-y-2 border-t p-3">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {copyStatus === "copied"
              ? "Copied. Paste the values into src/styles/app.css."
              : copyStatus === "failed"
                ? "Couldn't copy. Select the text instead:"
                : "Changes only show up in the previews until you add them to src/styles/app.css."}
          </p>
          {copyStatus === "failed" && (
            <pre className="max-h-40 overflow-auto rounded-md bg-muted p-2 text-xs">
              {css}
            </pre>
          )}
          <div className="flex gap-2">
            <Button size="sm" onClick={copy}>
              Copy CSS
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onChange({ light: {}, dark: {} })}
            >
              Reset all
            </Button>
          </div>
        </div>
      )}
    </aside>
  )
}
