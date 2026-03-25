import { NextResponse } from "next/server"
import { discoverCompetitorsNear } from "@/lib/discover-competitors"

export const runtime = "nodejs"
export const maxDuration = 120

type Body = {
  restaurantName?: string
  lat?: number
  lng?: number
  location?: string
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })
  }

  const restaurantName = String(body.restaurantName ?? "").trim()
  const lat = Number(body.lat)
  const lng = Number(body.lng)
  const location = String(body.location ?? "").trim()

  if (!restaurantName || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json(
      { ok: false, error: "restaurantName, lat, and lng are required" },
      { status: 400 }
    )
  }

  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json(
      { ok: false, error: "GROQ_API_KEY is not set in server environment" },
      { status: 503 }
    )
  }

  try {
    const { competitors, error } = await discoverCompetitorsNear({
      restaurantName,
      lat,
      lng,
      location: location || "Unknown",
    })

    return NextResponse.json({
      ok: true,
      competitors,
      ...(error && competitors.length === 0 ? { warning: error } : {}),
      ...(error && competitors.length > 0 ? { note: error } : {}),
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    const hint =
      /econnreset|fetch failed|etimedout/i.test(msg)
        ? " (transient network error — try again)"
        : ""
    return NextResponse.json(
      { ok: false, error: `Discovery failed: ${msg}${hint}` },
      { status: 502 }
    )
  }
}
