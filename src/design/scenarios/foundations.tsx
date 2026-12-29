import { Specimen, Specimens } from "../specimens"
import { useTokens } from "../tokens"
import type { ComponentEntry } from "../types"

function Colors() {
  const { light } = useTokens()
  const colors = Object.keys(light).filter((name) => name !== "--radius")
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4">
      {colors.map((name) => (
        <li key={name} className="text-xs">
          <div
            className="mb-1.5 h-14 rounded-lg border"
            style={{ background: `var(${name})` }}
          />
          {name.slice(2)}
        </li>
      ))}
    </ul>
  )
}

const pairs = [
  ["foreground on background", "bg-background text-foreground"],
  ["muted-foreground on background", "bg-background text-muted-foreground"],
  ["muted-foreground on muted", "bg-muted text-muted-foreground"],
  ["primary on background", "bg-background text-primary"],
  ["primary", "bg-primary text-primary-foreground"],
  ["secondary", "bg-secondary text-secondary-foreground"],
  ["accent", "bg-accent text-accent-foreground"],
  ["popover", "bg-popover text-popover-foreground"],
  ["destructive on background", "bg-background text-destructive"],
]

function ColorPairs() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4">
      {pairs.map(([label, className]) => (
        <li key={label} className={`rounded-lg border p-4 ${className}`}>
          <p className="font-medium">Save it for later</p>
          <p className="mt-1 text-xs">{label}</p>
        </li>
      ))}
    </ul>
  )
}

const textStyles = [
  ["Landing title", "text-4xl font-semibold tracking-tight"],
  ["Error page title", "text-3xl font-semibold tracking-tight"],
  ["Page title", "text-xl font-semibold tracking-tight"],
  ["Bookmark title", "text-base leading-snug font-medium"],
  ["Text", "text-sm"],
  ["Secondary text", "text-sm text-muted-foreground"],
  ["Details", "text-xs text-muted-foreground"],
]

function Typography() {
  return (
    <Specimens>
      {textStyles.map(([label, className]) => (
        <Specimen key={label} label={`${label}: ${className}`}>
          <p className={className}>Bookmarks worth coming back to</p>
        </Specimen>
      ))}
    </Specimens>
  )
}

const radii = [
  ["sm", "rounded-sm"],
  ["md", "rounded-md"],
  ["lg", "rounded-lg"],
  ["xl", "rounded-xl"],
  ["2xl", "rounded-2xl"],
  ["4xl", "rounded-4xl"],
]

function Radii() {
  return (
    <div className="flex flex-wrap gap-4">
      {radii.map(([label, className]) => (
        <div key={label} className="text-center text-xs">
          <div className={`mb-1.5 size-24 border bg-accent ${className}`} />
          {label}
        </div>
      ))}
    </div>
  )
}

export const foundations: ComponentEntry[] = [
  {
    id: "colors",
    name: "Colors",
    group: "Foundations",
    source: "src/styles/app.css",
    scenarios: [
      { id: "tokens", name: "Tokens", render: Colors },
      {
        id: "pairs",
        name: "Text on backgrounds",
        note: "The combinations that the app uses, to check their contrast.",
        render: ColorPairs,
      },
    ],
  },
  {
    id: "typography",
    name: "Typography",
    group: "Foundations",
    source: "src/styles/app.css",
    scenarios: [{ id: "styles", name: "Styles", render: Typography }],
  },
  {
    id: "radius",
    name: "Radius",
    group: "Foundations",
    source: "src/styles/app.css",
    scenarios: [{ id: "scale", name: "Scale", render: Radii }],
  },
]
