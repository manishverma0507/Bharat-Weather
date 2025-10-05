"use client"

import { useState } from "react"
import { Cloud, Sun, Wind, Droplets, Sparkles } from "lucide-react"
import SearchBox, { type PlaceResult } from "./search-box"
import WeatherDashboard from "./weather-dashboard"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function WeatherApp() {
  const [selected, setSelected] = useState<PlaceResult | null>(null)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-pretty text-3xl font-semibold tracking-tight">Bharat Weather</h1>
          <div className="hidden items-center gap-2 md:flex text-primary">
            <Sun className="size-5 animate-in zoom-in" />
            <Cloud className="size-5 animate-in fade-in slide-in-from-top-1 delay-100" />
            <Wind className="size-5 animate-in fade-in slide-in-from-top-1 delay-200" />
            <Droplets className="size-5 animate-in fade-in slide-in-from-top-1 delay-300" />
            <Sparkles className="size-5 animate-in fade-in slide-in-from-top-1 delay-500" />
          </div>
        </div>
        <div className="mt-1 flex items-center gap-2">
          <p className="text-muted-foreground">
            Real-time and 10-day forecasts for every state, district, and village in India.
          </p>
          <Badge variant="secondary" className="hidden md:inline-flex">
            Powered by Open‑Meteo
          </Badge>
        </div>
      </header>

      <Card className="mb-6 p-4 border-primary/10 transition-all duration-300 hover:border-primary/30 hover:shadow-sm">
        <SearchBox onSelect={setSelected} />
      </Card>

      <WeatherDashboard place={selected} />
    </div>
  )
}
