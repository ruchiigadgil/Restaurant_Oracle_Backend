import type { BCGItem, SourcedInsight } from "@/components/restaurant/restaurant-context"

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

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

function groqSourceInsight(): SourcedInsight {
  return {
    text: "BCG placement and sales ranking estimated by AI from menu and restaurant context.",
    source: "Groq",
    sourceUrl: "",
    confidence: "medium",
    platform: "zomato",
    date: new Date().toISOString().split("T")[0],
  }
}

type GroqRow = {
  name?: string
  estimatedSalesRelative?: number
  growth?: number
  marketShare?: number
}

type GroqBcgPayload = {
  stars?: GroqRow[]
  cashCows?: GroqRow[]
  questionMarks?: GroqRow[]
  dogs?: GroqRow[]
}

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n))
}

function normalizeRow(r: GroqRow, category: BCGItem["category"]): BCGItem | null {
  const name = typeof r.name === "string" ? r.name.trim() : ""
  if (!name) return null
  const sales = typeof r.estimatedSalesRelative === "number" && Number.isFinite(r.estimatedSalesRelative)
    ? r.estimatedSalesRelative
    : 50
  const growth = typeof r.growth === "number" && Number.isFinite(r.growth) ? r.growth : 10
  const marketShare = typeof r.marketShare === "number" && Number.isFinite(r.marketShare) ? r.marketShare : 15
  return {
    name,
    category,
    mentions: Math.round(clamp(sales, 0, 100) * 8 + 20),
    growth: Math.round(clamp(growth, -30, 120) * 10) / 10,
    marketShare: Math.round(clamp(marketShare, 1, 60) * 10) / 10,
    sources: [groqSourceInsight()],
  }
}

function takeTop3BySales(rows: GroqRow[], category: BCGItem["category"]): BCGItem[] {
  const scored = rows
    .map((r) => ({
      r,
      s: typeof r.estimatedSalesRelative === "number" && Number.isFinite(r.estimatedSalesRelative) ? r.estimatedSalesRelative : 0,
    }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
  const out: BCGItem[] = []
  for (const { r } of scored) {
    const item = normalizeRow(r, category)
    if (item) out.push(item)
  }
  return out
}

export async function analyzeBcgMatrixWithGroq(input: {
  restaurantName: string
  location: string
  menuItems?: { name: string; category?: string | null; price?: string | null }[]
}): Promise<{ items: BCGItem[]; error?: string }> {
  const key = process.env.GROQ_API_KEY
  if (!key) {
    return { items: [], error: "GROQ_API_KEY is not set" }
  }

  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile"

  const menuLines =
    input.menuItems && input.menuItems.length > 0
      ? input.menuItems
          .map((m) => {
            const n = (m.name ?? "").trim()
            if (!n) return null
            const bits = [n, m.category ? `(${m.category})` : "", m.price ? m.price : ""].filter(Boolean).join(" ")
            return bits
          })
          .filter(Boolean)
          .join("\n")
      : "(no menu scraped — infer a realistic menu for this outlet type and location)"

  const prompt = `You are a restaurant revenue analyst building a BCG growth-share matrix by estimated SALES (not buzz).

Restaurant: "${input.restaurantName}"
Location: "${input.location}"

Menu (one item per line; use only these names when provided, otherwise invent plausible dishes that fit the brand):
${menuLines}

Rules:
- BCG quadrants: Stars (high growth, high share), Cash cows (low growth, high share), Question marks (high growth, low share), Dogs (low growth, low share).
- "Share" is relative share of THIS restaurant's menu sales (sum ~100% across all items you output).
- For EACH quadrant, pick exactly the TOP 3 menu items by estimated relative SALES among items that belong in that quadrant (if fewer than 3 dishes fit a quadrant, return fewer).
- estimatedSalesRelative: 0-100 within that quadrant for ordering (higher = more sales in that quadrant).
- growth: plausible YoY menu sales growth % for that item (-20 to 100).
- marketShare: that item's share of total restaurant food sales % (roughly 5-45).

Return ONLY valid JSON (no markdown):
{
  "stars": [ { "name": "string", "estimatedSalesRelative": 0, "growth": 0, "marketShare": 0 } ],
  "cashCows": [ ... ],
  "questionMarks": [ ... ],
  "dogs": [ ... ]
}`

  let res: Response
  try {
    res = await fetchWithRetry(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.25,
        response_format: { type: "json_object" },
        messages: [{ role: "user", content: prompt }],
      }),
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return { items: [], error: msg }
  }

  if (!res.ok) {
    const t = await res.text()
    return { items: [], error: `Groq ${res.status}: ${t.slice(0, 200)}` }
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[]
  }
  const raw = data.choices?.[0]?.message?.content
  if (!raw) return { items: [], error: "Empty Groq response" }

  let parsed: GroqBcgPayload
  try {
    parsed = JSON.parse(raw) as GroqBcgPayload
  } catch {
    return { items: [], error: "Invalid JSON from Groq" }
  }

  const stars = takeTop3BySales(Array.isArray(parsed.stars) ? parsed.stars : [], "star")
  const cashCows = takeTop3BySales(Array.isArray(parsed.cashCows) ? parsed.cashCows : [], "cashCow")
  const questionMarks = takeTop3BySales(Array.isArray(parsed.questionMarks) ? parsed.questionMarks : [], "questionMark")
  const dogs = takeTop3BySales(Array.isArray(parsed.dogs) ? parsed.dogs : [], "dog")

  const items = [...stars, ...cashCows, ...questionMarks, ...dogs]
  if (items.length === 0) {
    return { items: [], error: "Groq returned no BCG items" }
  }
  return { items }
}
