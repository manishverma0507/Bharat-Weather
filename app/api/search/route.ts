import { NextResponse } from "next/server"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const query = searchParams.get("query")?.trim() ?? ""
  if (!query) {
    return NextResponse.json({ results: [] }, { headers: { "Cache-Control": "no-store" } })
  }

  // Open-Meteo Geocoding restricted to India
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search")
  url.searchParams.set("name", query)
  url.searchParams.set("count", "10")
  url.searchParams.set("language", "en")
  url.searchParams.set("format", "json")
  url.searchParams.set("country", "IN")

  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) {
    return NextResponse.json({ results: [] }, { status: 200 })
  }
  const json = await res.json()

  const results =
    (json?.results ?? []).map((r: any) => ({
      id: String(r.id ?? `${r.name}-${r.latitude}-${r.longitude}`),
      name: r.name,
      admin1: r.admin1 ?? undefined,
      admin2: r.admin2 ?? undefined,
      country: r.country ?? "India",
      latitude: r.latitude,
      longitude: r.longitude,
    })) ?? []

  return NextResponse.json({ results }, { headers: { "Cache-Control": "no-store" } })
}
