import Image, { type ImageProps } from "next/image"

export default function EmptyState({
  art,
  title,
  children,
  action,
}: {
  art: ImageProps["src"]
  title: string
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center px-4 py-16 text-center">
      <Image
        className="w-56 opacity-80 dark:hue-rotate-180 dark:invert"
        src={art}
        alt=""
      />
      <h2 className="mt-8 font-medium">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-pretty text-muted-foreground">
        {children}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
