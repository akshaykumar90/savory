/** Variations next to each other, each with a label. */
export function Specimens({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-6">{children}</div>
}

/** Also useful to compare a new version of a component with the current one. */
export function Specimen({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h2 className="mb-2 text-xs text-muted-foreground">{label}</h2>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </section>
  )
}
