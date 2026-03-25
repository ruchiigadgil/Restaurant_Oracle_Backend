import { NextResponse } from "next/server"
import { analyzeBcgMatrixWithGroq } from "@/lib/bcg-groq"

export const runtime = "nodejs"
export const maxDuration = 120

type Body = {
  restaurantName?: string
  location?: string
  menuItems?: { name?: string; category?: string | null; price?: string | null }[]
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 })
  }

  const restaurantName = String(body.restaurantName ?? "").trim()
  const location = String(body.location ?? "").trim()
  if (!restaurantName) {
    return NextResponse.json({ ok: false, error: "restaurantName is required" }, { status: 400 })
  }

  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json(
      { ok: false, error: "GROQ_API_KEY is not set in server environment" },
      { status: 503 }
    )
  }

  const menuItems = Array.isArray(body.menuItems)
    ? body.menuItems
        .map((m) => ({
          name: String(m?.name ?? "").trim(),
          category: m?.category ?? null,
          price: m?.price ?? null,
        }))
        .filter((m) => m.name.length > 0)
    : []

  try {
    const { items, error } = await analyzeBcgMatrixWithGroq({
      restaurantName,
      location: location || "Unknown",
      menuItems: menuItems.length > 0 ? menuItems : undefined,
    })

    if (error && items.length === 0) {
      return NextResponse.json({ ok: false, error }, { status: 502 })
    }

    return NextResponse.json({
      ok: true,
      items,
      ...(error ? { note: error } : {}),
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ ok: false, error: msg }, { status: 502 })
  }
}
