import type { Competitor } from "@/components/restaurant/restaurant-context"
import { haversineKm } from "@/lib/haversine"

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

type GroqCompetitor = {
  name: string
  estimatedRating?: number
  estimatedReviewCount?: number
  strengths?: string[]
  weaknesses?: string[]
  /** Prefer a geocodable query: "Name, locality, city" */
  searchQuery: string
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

function isRetryableNetworkError(e: unknown): boolean {
  if (!e || typeof e !== "object") return false
  const err = e as Error & { cause?: { code?: string } }
  const code = err.cause?.code
  if (code === "ECONNRESET" || code === "ETIMEDOUT" || code === "ECONNABORTED") return true
  const msg = (err.message || "").toLowerCase()
  if (msg.includes("econnreset") || msg.includes("etimedout") || msg.includes("fetch failed")) return true
  return false
}

/** Retries transient TLS/socket drops (common with Groq/Nominatim under load). */
async function fetchWithRetry(
  url: string,
  init: RequestInit,
  opts?: { retries?: number; baseDelayMs?: number }
): Promise<Response> {
  const retries = opts?.retries ?? 3
  const baseDelayMs = opts?.baseDelayMs ?? 500
  let last: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetch(url, init)
    } catch (e) {
      last = e
      if (attempt === retries || !isRetryableNetworkError(e)) throw e
      await sleep(baseDelayMs * (1 << attempt))
    }
  }
  throw last
}

async function groqSuggestCompetitors(input: {
  restaurantName: string
  lat: number
  lng: number
  location: string
}): Promise<GroqCompetitor[]> {
  const key = process.env.GROQ_API_KEY
  if (!key) {
    throw new Error("GROQ_API_KEY is not set")
  }

  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile"

  const prompt = `You are a local restaurant market analyst.

The user's restaurant is "${input.restaurantName}" at coordinates approximately (${input.lat}, ${input.lng}) near "${input.location}".

List 6 to 8 plausible competing restaurants (same city/area, similar price segment or cuisine) that could realistically exist within 3 km of that point. Use real well-known outlet names where applicable for that area; if uncertain, still give plausible names and a searchQuery that includes neighborhood and city for geocoding.

Return ONLY valid JSON (no markdown):
{
  "competitors": [
    {
      "name": "string",
      "estimatedRating": 3.5,
      "estimatedReviewCount": 200,
      "strengths": ["short"],
      "weaknesses": ["short"],
      "searchQuery": "Restaurant name, neighborhood, city, India"
    }
  ]
}`

  const res = await fetchWithRetry(GROQ_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.35,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    }),
  })

  if (!res.ok) {
    const t = await res.text()
    throw new Error(`Groq ${res.status}: ${t.slice(0, 200)}`)
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  const raw = data.choices?.[0]?.message?.content
  if (!raw) throw new Error("Empty Groq response")

  const parsed = JSON.parse(raw) as { competitors?: GroqCompetitor[] }
  const list = Array.isArray(parsed.competitors) ? parsed.competitors : []
  return list
    .filter((c) => c && typeof c.name === "string" && c.name.trim().length > 0)
    .map((c) => ({
      ...c,
      name: c.name.trim(),
      searchQuery: (c.searchQuery || `${c.name}, ${input.location}`).trim(),
      strengths: Array.isArray(c.strengths) ? c.strengths.slice(0, 3) : [],
      weaknesses: Array.isArray(c.weaknesses) ? c.weaknesses.slice(0, 3) : [],
    }))
}

async function nominatimSearch(
  query: string,
  centerLat: number,
  centerLng: number
): Promise<{ lat: number; lon: number } | null> {
  const km = 3.5
  const dLat = km / 111
  const dLon = km / (111 * Math.cos((centerLat * Math.PI) / 180))
  const minLon = centerLng - dLon
  const minLat = centerLat - dLat
  const maxLon = centerLng + dLon
  const maxLat = centerLat + dLat
  const viewbox = `${minLon},${minLat},${maxLon},${maxLat}`

  const url = new URL("https://nominatim.openstreetmap.org/search")
  url.searchParams.set("q", query)
  url.searchParams.set("format", "json")
  url.searchParams.set("limit", "1")
  url.searchParams.set("viewbox", viewbox)
  url.searchParams.set("bounded", "0")
  url.searchParams.set("addressdetails", "0")

  let res: Response
  try {
    res = await fetchWithRetry(url.toString(), {
      headers: {
        "User-Agent": "MacbuddiesCompetitorDiscovery/1.0 (https://github.com/)",
        Accept: "application/json",
      },
    })
  } catch {
    return null
  }

  if (!res.ok) return null
  let rows: { lat?: string; lon?: string }[]
  try {
    rows = (await res.json()) as { lat?: string; lon?: string }[]
  } catch {
    return null
  }
  const first = rows[0]
  if (!first?.lat || !first?.lon) return null
  const lat = Number(first.lat)
  const lon = Number(first.lon)
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null
  return { lat, lon }
}

function toCompetitor(
  g: GroqCompetitor,
  lat: number,
  lng: number,
  anchorLat: number,
  anchorLng: number
): Competitor {
  const distance = haversineKm(anchorLat, anchorLng, lat, lng)
  const rating = typeof g.estimatedRating === "number" && Number.isFinite(g.estimatedRating) ? g.estimatedRating : 4.0
  const reviewCount =
    typeof g.estimatedReviewCount === "number" && Number.isFinite(g.estimatedReviewCount)
      ? Math.round(g.estimatedReviewCount)
      : 300
  const q = encodeURIComponent(g.name)
  return {
    name: g.name,
    url: `https://www.zomato.com/search?q=${q}`,
    rating: Math.min(5, Math.max(1, rating)),
    reviewCount,
    distance,
    lat,
    lng,
    strengths: g.strengths?.length ? g.strengths : ["Local presence"],
    weaknesses: g.weaknesses?.length ? g.weaknesses : ["—"],
  }
}

export async function discoverCompetitorsNear(input: {
  restaurantName: string
  lat: number
  lng: number
  location: string
}): Promise<{ competitors: Competitor[]; error?: string }> {
  let suggested: GroqCompetitor[]
  try {
    suggested = await groqSuggestCompetitors(input)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return { competitors: [], error: msg }
  }

  if (suggested.length === 0) {
    return { competitors: [], error: "Groq returned no competitors" }
  }

  const out: Competitor[] = []
  const maxKm = 3.2

  for (const g of suggested) {
    if (out.length >= 8) break
    await sleep(1100)
    const geo = await nominatimSearch(g.searchQuery, input.lat, input.lng)
    if (!geo) continue
    const d = haversineKm(input.lat, input.lng, geo.lat, geo.lon)
    if (d > maxKm) continue
    if (out.some((x) => x.name.toLowerCase() === g.name.toLowerCase())) continue
    out.push(toCompetitor(g, geo.lat, geo.lon, input.lat, input.lng))
  }

  out.sort((a, b) => a.distance - b.distance)
  return { competitors: out }
}
