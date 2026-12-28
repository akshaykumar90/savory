"use client"

import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { SearchIcon } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef } from "react"
import { useDebouncedCallback } from "use-debounce"

export default function SearchBar() {
  const router = useRouter()
  let searchParams = useSearchParams()
  let query = searchParams.get("q") ?? ""
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.ctrlKey || e.metaKey) && inputRef.current) {
        e.preventDefault()
        inputRef.current.focus()
        inputRef.current.select()
      }
    }

    window.addEventListener("keydown", onKeydown)

    return () => {
      window.removeEventListener("keydown", onKeydown)
    }
  }, [])

  const handleSearch = useDebouncedCallback((newQuery: string) => {
    const params = new URLSearchParams(searchParams.toString())

    if (!newQuery) {
      params.delete("cursor")
      params.delete("q")
      router.push(`/?${params.toString()}`)
      return
    }

    let isSearch = !!query
    params.delete("cursor")
    params.set("q", newQuery)
    const url = `/?${params.toString()}`
    if (isSearch) {
      router.replace(url)
    } else {
      router.push(url)
    }
  }, 300)

  useEffect(() => {
    if (query === "" && inputRef.current) {
      inputRef.current.value = ""
    }
  }, [query])

  return (
    <div className="relative flex-1">
      <label htmlFor="search" className="sr-only">
        Search bookmarks
      </label>
      <SearchIcon
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="text"
        defaultValue={query}
        placeholder="Search bookmarks"
        autoComplete="off"
        spellCheck="false"
        id="search"
        name="search"
        className="h-9 border-transparent pointer-coarse:h-11 bg-muted pl-9 sm:pr-14"
        onChange={(e) => handleSearch(e.target.value)}
        ref={inputRef}
      />
      <Kbd className="absolute top-1/2 right-2 hidden -translate-y-1/2 bg-background sm:inline-flex">
        ⌘K
      </Kbd>
    </div>
  )
}
