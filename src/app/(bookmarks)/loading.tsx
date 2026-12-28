import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-7 w-40" />
      <Skeleton className="mt-2 h-4 w-24" />
      <div className="mt-6 space-y-1">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="space-y-2 pt-0.5 pb-1.5">
            <div className="h-4" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-2/5" />
          </div>
        ))}
      </div>
    </div>
  )
}
