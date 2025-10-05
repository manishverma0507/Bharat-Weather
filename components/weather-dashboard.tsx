"use client"

import type React from "react"

import useSWR from "swr"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { PlaceResult } from "./search-box"
import { getWeatherIcon, weatherCodeLabel, windDirLabel } from "@/lib/weather"
import { CloudRain, Droplets, Gauge, Sun, Wind, Thermometer, Eye, Sunrise, Sunset, Activity } from "lucide-react"
import ForecastChart from "./forecast-chart"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton" // skeletons for loading

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type WeatherResponse = {
  current: {
    time: string
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    precipitation: number
    wind_speed_10m: number
    wind_direction_10m: number
    cloud_cover: number
    uv_index: number
    weather_code: number
    visibility?: number
    dew_point_2m?: number
  }
  daily: {
    time: string[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    precipitation_sum: number[]
    uv_index_max: number[]
    wind_speed_10m_max: number[]
    sunrise: string[]
    sunset: string[]
    weather_code: number[]
  }
  air?: {
    time: string[]
    pm2_5?: number[]
    pm10?: number[]
    ozone?: number[]
    nitrogen_dioxide?: number[]
    sulphur_dioxide?: number[]
    european_aqi?: number[]
  }
}

export default function WeatherDashboard({ place }: { place: PlaceResult | null }) {
  const { data, isLoading } = useSWR<WeatherResponse>(
    place ? `/api/weather?lat=${place.latitude}&lon=${place.longitude}` : null,
    fetcher,
    { revalidateOnFocus: false },
  )

  if (!place) {
    return (
      <Card className="p-8 text-center border-dashed">
        <p className="text-muted-foreground">
          Search for a state, district, or village to see real-time conditions and a 10-day forecast.
        </p>
      </Card>
    )
  }

  if (isLoading) {
    return (
      <div className="grid gap-6">
        <Card className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-1 h-4 w-56" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-6 w-28 rounded-full" />
              <Skeleton className="h-6 w-36 rounded-full" />
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <Card className="p-4">
              <Skeleton className="h-10 w-24" />
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </Card>
            <Card className="p-4">
              <Skeleton className="h-28 w-full" />
            </Card>
            <Card className="p-4">
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-4 w-full" />
                ))}
              </div>
            </Card>
          </div>
          <div className="mt-4 grid gap-2 md:grid-cols-2">
            <Card className="p-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="mb-2 h-5 w-full last:mb-0" />
              ))}
            </Card>
          </div>
        </Card>
      </div>
    )
  }

  const Icon = getWeatherIcon(data?.current?.weather_code ?? 0)

  const aqi = data?.air?.european_aqi?.at(-1)
  const aqiBadge =
    aqi == null
      ? { label: "N/A", tone: "secondary" as const }
      : aqi <= 20
        ? { label: "Good", tone: "secondary" as const }
        : aqi <= 40
          ? { label: "Fair", tone: "secondary" as const }
          : aqi <= 60
            ? { label: "Moderate", tone: "default" as const }
            : aqi <= 80
              ? { label: "Poor", tone: "destructive" as const }
              : { label: "Very Poor", tone: "destructive" as const }

  return (
    <div className="grid gap-6">
      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="animate-in fade-in slide-in-from-left-1">
            <h2 className="text-pretty text-xl font-semibold">{place.name}</h2>
            <p className="text-sm text-muted-foreground">
              {[place.admin2, place.admin1, place.country].filter(Boolean).join(", ")}
            </p>
          </div>

          <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-1">
            <Badge variant={aqiBadge.tone} className="rounded-full">
              AQI: {aqi ?? "N/A"} • {aqiBadge.label}
            </Badge>
            <Badge variant="secondary" className="rounded-full">
              {new Date(data?.current?.time ?? Date.now()).toLocaleString()}
            </Badge>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="relative overflow-hidden rounded-lg border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
            <div className="absolute -right-2 -top-2 text-primary/20">
              <Icon className="size-16 animate-in fade-in duration-700" />
            </div>
            <div className="flex items-baseline gap-3">
              <div className="text-5xl font-semibold leading-none">
                {Math.round(data?.current?.temperature_2m ?? 0)}°
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">
                  Feels like {Math.round(data?.current?.apparent_temperature ?? 0)}°
                </div>
                <div className="text-sm">{weatherCodeLabel(data?.current?.weather_code ?? 0)}</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              <KPI
                icon={Droplets}
                label="Humidity"
                value={`${Math.round(data?.current?.relative_humidity_2m ?? 0)}%`}
                className="animate-in fade-in slide-in-from-bottom-1"
              />
              <KPI
                icon={Wind}
                label="Wind"
                value={`${Math.round(data?.current?.wind_speed_10m ?? 0)} km/h ${windDirLabel(data?.current?.wind_direction_10m ?? 0)}`}
                className="animate-in fade-in slide-in-from-bottom-1 delay-100"
              />
              <KPI
                icon={CloudRain}
                label="Precip"
                value={`${data?.current?.precipitation ?? 0} mm`}
                className="animate-in fade-in slide-in-from-bottom-1 delay-150"
              />
              <KPI
                icon={Sun}
                label="UV"
                value={(data?.current?.uv_index ?? 0).toFixed(1)}
                className="animate-in fade-in slide-in-from-bottom-1 delay-200"
              />
            </div>
          </div>

          <div className="rounded-lg border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-3 flex items-center gap-2">
              <Thermometer className="size-4 text-primary" />
              <div className="font-medium">10-day forecast</div>
            </div>
            <ForecastChart
              days={(data?.daily?.time ?? []).map((t, i) => ({
                date: t,
                max: data?.daily?.temperature_2m_max?.[i] ?? 0,
                min: data?.daily?.temperature_2m_min?.[i] ?? 0,
                precip: data?.daily?.precipitation_sum?.[i] ?? 0,
              }))}
            />
          </div>

          <div className="rounded-lg border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-3 flex items-center gap-2">
              <Activity className="size-4 text-primary" />
              <div className="font-medium">Air quality</div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <KPI icon={Gauge} label="AQI (EU)" value={aqi ?? "N/A"} />
              <KPI icon={CloudRain} label="PM2.5" value={fmt(data?.air?.pm2_5?.at(-1))} />
              <KPI icon={CloudRain} label="PM10" value={fmt(data?.air?.pm10?.at(-1))} />
              <KPI icon={CloudRain} label="Ozone" value={fmt(data?.air?.ozone?.at(-1))} />
            </div>
            <Separator className="my-3" />
            <div className="grid grid-cols-2 gap-3 text-sm">
              <KPI icon={Eye} label="Visibility" value={fmt(data?.current?.visibility)} />
              <KPI icon={Droplets} label="Dew point" value={fmt(data?.current?.dew_point_2m, "°")} />
              <KPI icon={Sunrise} label="Sunrise" value={fmtTime(data?.daily?.sunrise?.[0])} />
              <KPI icon={Sunset} label="Sunset" value={fmtTime(data?.daily?.sunset?.[0])} />
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-2 md:grid-cols-2">
          <DailyList daily={data?.daily} />
        </div>
      </Card>
    </div>
  )
}

function KPI({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string | React.ReactNode
  value: string | number | null | undefined
  className?: string
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Icon className="size-4 text-primary" />
      <div className="text-muted-foreground">{label}</div>
      <div className="ml-auto font-medium">{value ?? "—"}</div>
    </div>
  )
}

function DailyList({ daily }: { daily?: WeatherResponse["daily"] }) {
  if (!daily) return null
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="mb-2 text-sm font-medium">Next 10 days</div>
      <ul className="divide-y">
        {daily.time.map((t, i) => {
          const code = daily.weather_code[i] ?? 0
          const Icon = getWeatherIcon(code)
          return (
            <li key={t} className="flex items-center gap-3 py-2">
              <div className="w-28 text-sm text-muted-foreground">
                {new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
              </div>
              <Icon className="size-4 text-primary" />
              <div className="text-sm text-muted-foreground">{weatherCodeLabel(code)}</div>
              <div className="ml-auto text-sm">
                <span className="font-medium">{Math.round(daily.temperature_2m_max[i])}°</span>
                <span className="mx-1 text-muted-foreground">/</span>
                <span className="text-muted-foreground">{Math.round(daily.temperature_2m_min[i])}°</span>
              </div>
              <Badge variant="secondary" className="ml-2">
                {Math.round(daily.precipitation_sum[i])} mm
              </Badge>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function fmt(n?: number | null, suffix = "") {
  if (n == null || Number.isNaN(n)) return "N/A"
  return `${Number(n).toFixed(0)}${suffix}`
}
function fmtTime(iso?: string) {
  if (!iso) return "—"
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}
