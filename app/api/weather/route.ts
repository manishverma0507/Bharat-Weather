import { NextResponse } from "next/server"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const lat = searchParams.get("lat")
  const lon = searchParams.get("lon")
  if (!lat || !lon) {
    return NextResponse.json({ error: "Missing lat/lon" }, { status: 400 })
  }

  const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast")
  forecastUrl.searchParams.set("latitude", lat)
  forecastUrl.searchParams.set("longitude", lon)
  forecastUrl.searchParams.set(
    "current",
    [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "wind_speed_10m",
      "wind_direction_10m",
      "precipitation",
      "weather_code",
      "uv_index",
      "cloud_cover",
      "visibility",
      "dew_point_2m",
    ].join(","),
  )
  forecastUrl.searchParams.set(
    "daily",
    [
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
      "uv_index_max",
      "wind_speed_10m_max",
      "sunrise",
      "sunset",
      "weather_code",
    ].join(","),
  )
  forecastUrl.searchParams.set(
    "hourly",
    [
      "temperature_2m",
      "relative_humidity_2m",
      "wind_speed_10m",
      "uv_index",
      "visibility",
      "dew_point_2m",
      "cloud_cover",
      "precipitation",
    ].join(","),
  )
  forecastUrl.searchParams.set("forecast_days", "10")
  forecastUrl.searchParams.set("timezone", "auto")

  const airUrl = new URL("https://air-quality-api.open-meteo.com/v1/air-quality")
  airUrl.searchParams.set("latitude", lat)
  airUrl.searchParams.set("longitude", lon)
  airUrl.searchParams.set(
    "hourly",
    ["pm2_5", "pm10", "ozone", "nitrogen_dioxide", "sulphur_dioxide", "european_aqi", "carbon_monoxide"].join(","),
  )

  const [forecastRes, airRes] = await Promise.all([
    fetch(forecastUrl, { cache: "no-store" }),
    fetch(airUrl, { cache: "no-store" }),
  ])

  const forecast = forecastRes.ok ? await forecastRes.json() : null
  const air = airRes.ok ? await airRes.json() : null

  const result = {
    current: forecast?.current ?? {},
    daily: forecast?.daily ?? {},
    hourly: forecast?.hourly ?? {},
    air: air?.hourly ?? {},
  }

  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } })
}
