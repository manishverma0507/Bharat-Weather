"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, BarChart, Bar } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

export default function ForecastChart({
  days,
}: {
  days: { date: string; max: number; min: number; precip: number }[]
}) {
  const data = days.map((d) => ({
    day: new Date(d.date).toLocaleDateString(undefined, { weekday: "short" }),
    max: d.max,
    min: d.min,
    precip: d.precip,
  }))

  return (
    <div className="grid gap-3">
      {/* Temperature area chart */}
      <div className="h-28">
        <ChartContainer
          className="h-full rounded-md border bg-card"
          config={{
            max: { label: "Max °C", color: "hsl(var(--color-primary))" },
            min: { label: "Min °C", color: "hsl(var(--color-muted-foreground))" },
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="maxFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--color-primary))" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(var(--color-primary))" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} />
              <YAxis hide />
              <ChartTooltip cursor={{ strokeOpacity: 0.2 }}>
                <ChartTooltipContent />
              </ChartTooltip>
              <Area
                type="monotone"
                dataKey="max"
                stroke="hsl(var(--color-primary))"
                fill="url(#maxFill)"
                strokeWidth={2}
                dot={false}
                isAnimationActive
              />
              <Area
                type="monotone"
                dataKey="min"
                stroke="hsl(var(--color-muted-foreground))"
                fill="transparent"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                dot={false}
                isAnimationActive
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* Precip bar chart */}
      <div className="h-16">
        <ChartContainer
          className="h-full rounded-md border bg-card"
          config={{
            precip: { label: "Precip (mm)", color: "hsl(var(--color-accent))" },
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="day" tickLine={false} axisLine={false} />
              <YAxis hide />
              <ChartTooltip cursor={{ fillOpacity: 0.08 }}>
                <ChartTooltipContent />
              </ChartTooltip>
              <Bar dataKey="precip" fill="hsl(var(--color-accent))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  )
}
