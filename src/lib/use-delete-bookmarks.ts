import { toast } from "@/components/ui/toast"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useTRPC } from "./trpc"

export default function useDeleteBookmarks() {
  const trpc = useTRPC()
  const queryClient = useQueryClient()
  const router = useRouter()

  const mutationOptions = trpc.bookmarks.delete.mutationOptions({
    onMutate: ({ bookmarkIds }: { bookmarkIds: string[] }) => {
      // optimistic update
      const oldValues = bookmarkIds.map((id) => {
        const queryKey = trpc.bookmarks.get.queryKey({ id })
        const bookmark = queryClient.getQueryData(queryKey)
        queryClient.setQueryData(queryKey, null)
        return { queryKey, bookmark }
      })
      return { oldValues }
    },
    onSuccess: (_data, { bookmarkIds }) => {
      toast.add({
        type: "success",
        title:
          bookmarkIds.length > 1
            ? `${bookmarkIds.length} bookmarks deleted`
            : "Bookmark deleted",
      })
      queryClient.invalidateQueries({
        queryKey: trpc.tags.getTagsCount.queryKey(),
      })
      router.refresh()
    },
    onError: (_error, _variables, context) => {
      context?.oldValues.forEach(({ queryKey, bookmark }) => {
        queryClient.setQueryData(queryKey, bookmark)
      })
      toast.add({
        type: "error",
        title: "Couldn't delete",
        description: "Please try again.",
      })
    },
  })

  return useMutation(mutationOptions)
}
