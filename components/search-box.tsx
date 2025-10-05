"use client"

import { useMemo, useState } from "react"
import useSWR from "swr"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, MapPin, Search } from "lucide-react"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export type PlaceResult = {
  id: string
  name: string
  admin1?: string
  admin2?: string
  country: string
  latitude: number
  longitude: number
}

export default function SearchBox({
  onSelect,
}: {
  onSelect: (p: PlaceResult) => void
}) {
  const [value, setValue] = useState("")
  const [focus, setFocus] = useState(false)

  const q = useDebounced(value, 250)
  const { data, isLoading } = useSWR<{ results: PlaceResult[] }>(
    q.length >= 2 ? `/api/search?query=${encodeURIComponent(q)}` : null,
    fetcher,
  )

  const results = data?.results ?? []

  return (
    <div className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setTimeout(() => setFocus(false), 150)}
        placeholder="Search states, districts, villages across India (e.g., Pune, Koraput, Amini)..."
        className="h-11 pl-9"
        aria-label="Search places in India"
      />

      {(focus || value.length > 0) && (
        <Card
          className={cn(
            "absolute left-0 right-0 z-10 mt-2 overflow-hidden border-primary/10",
            results.length === 0 && !isLoading && "hidden",
          )}
          role="listbox"
          aria-label="Search suggestions"
        >
          <ul className="max-h-80 divide-y overflow-auto">
            {isLoading && (
              <li className="flex items-center gap-2 p-3 text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                Searching places…
              </li>
            )}
            {results.map((r) => (
              <li
                key={r.id}
                className="cursor-pointer p-3 outline-none transition-colors hover:bg-accent/60 focus:bg-accent/60"
                onMouseDown={() => {
                  onSelect(r)
                  setValue([r.name, r.admin2, r.admin1].filter(Boolean).join(", "))
                }}
                role="option"
                aria-selected="false"
              >
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 text-primary" />
                  <div className="flex-1">
                    <div className="leading-tight font-medium">{r.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {[r.admin2, r.admin1, r.country].filter(Boolean).join(", ")}
                    </div>
                  </div>
                  <Badge variant="secondary">
                    {r.latitude.toFixed(2)}, {r.longitude.toFixed(2)}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = useState(value)
  useMemo(() => {
    const t = setTimeout(() => setV(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return v
}
