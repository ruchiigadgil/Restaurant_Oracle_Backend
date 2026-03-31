import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

type DbRow = {
  id: string
  restaurant_name: string
  source: string
  user_handle: string | null
  review_snippet: string
  sentiment: string | null
  category: string | null
  rating: string | null
  source_date: string | null
  source_payload: Record<string, any> | null
}

type UiReview = {
  id: string
  platform: "google" | "zomato" | "swiggy" | "instagram" | "twitter" | "reddit" | "discord"
  author: string
  rating?: number
  date: string
  content: string
  sentiment: "positive" | "negative" | "neutral"
  responded: boolean
  helpful?: number
  keywords: string[]
}

type UiMention = {
  id: string
  platform: "instagram" | "twitter" | "reddit" | "discord" | "google"
  author: string
  handle: string
  date: string
  content: string
  sentiment: "positive" | "negative" | "neutral"
  engagement: {
    likes: number
    comments: number
    shares: number
  }
  reach: number
}

type FrameworksPayload = {
  fourPs: {
    product: string[]
    price: string[]
    place: string[]
    promotion: string[]
    scores: {
      product: number
      price: number
      place: number
      promotion: number
    }
  }
  pestel: {
    political: string[]
    economic: string[]
    social: string[]
    technological: string[]
    environmental: string[]
    legal: string[]
    summary: {
      favorable: string
      watch: string
    }
  }
  vrio: {
    value: { score: number; insights: string[] }
    rarity: { score: number; insights: string[] }
    imitability: { score: number; insights: string[] }
    organization: { score: number; insights: string[] }
    competitiveAdvantage: "sustained" | "temporary" | "parity" | "disadvantage"
    recommendations: {
      leverage: string
      barriers: string
    }
  }
  ansoff: {
    marketPenetration: string[]
    productDevelopment: string[]
    marketDevelopment: string[]
    diversification: string[]
    recommendation: "penetration" | "productDev" | "marketDev" | "diversification"
    recommendationSummary: {
      title: string
      rationale: string
      potentialUpliftPct: number
      risk: string
      timeline: string
    }
    strategyCards: {
      penetration: string[]
      productDev: string[]
      marketDev: string[]
      diversification: string[]
    }
  }
  mece: {
    categories: Array<{ category: string; issues: string[]; count: number }>
    compliance: {
      mutuallyExclusive: boolean
      collectivelyExhaustive: boolean
    }
  }
  sixSigma: {
    defects: string[]
    variance: number
    sigmaLevel: number
    consistency: "excellent" | "good" | "needs-improvement" | "poor"
    defectRate: number
    dpmo: number
    dmaic: string[]
  }
}

function mapSentiment(sentiment?: string | null): "positive" | "negative" | "neutral" {
  const s = (sentiment || "").toLowerCase()
  if (s === "compliment" || s === "positive") return "positive"
  if (s === "complaint" || s === "negative") return "negative"
  return "neutral"
}

function mapPlatform(source: string): UiReview["platform"] {
  const s = source.toLowerCase()
  if (s === "insta") return "instagram"
  if (s === "google") return "google"
  if (s === "twitter") return "twitter"
  if (s === "reddit") return "reddit"
  if (s === "discord") return "discord"
  if (s === "zomato") return "zomato"
  if (s === "swiggy") return "swiggy"
  return "google"
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 4 && !new Set(["this", "that", "with", "have", "from", "were", "they", "their", "there", "been", "very", "just", "really", "food", "restaurant"]).has(t))
}

function pickKeywords(text: string): string[] {
  const counts: Record<string, number> = {}
  for (const token of tokenize(text)) {
    counts[token] = (counts[token] || 0) + 1
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([k]) => k)
}

function toUiReview(row: DbRow): UiReview {
  const payload = row.source_payload || {}
  const helpful = Number(payload.helpful ?? payload.likes ?? payload.score ?? 0)
  const parsedRating = row.rating ? Number(row.rating) : undefined

  return {
    id: row.id,
    platform: mapPlatform(row.source),
    author: row.user_handle || "anonymous",
    rating: Number.isFinite(parsedRating) ? parsedRating : undefined,
    date: row.source_date || new Date().toISOString(),
    content: row.review_snippet,
    sentiment: mapSentiment(row.sentiment),
    responded: false,
    helpful: Number.isFinite(helpful) ? helpful : 0,
    keywords: pickKeywords(row.review_snippet),
  }
}

function toUiMention(row: DbRow): UiMention {
  const payload = row.source_payload || {}
  const likes = Number(payload.likes ?? payload.like_count ?? payload.score ?? 0)
  const comments = Number(payload.comments_count ?? payload.reply_count ?? 0)
  const shares = Number(payload.retweets ?? payload.retweet_count ?? payload.shares ?? 0)

  return {
    id: row.id,
    platform: mapPlatform(row.source) as UiMention["platform"],
    author: row.user_handle || "anonymous",
    handle: row.user_handle ? `@${row.user_handle.replace(/^@/, "")}` : "@anonymous",
    date: row.source_date || new Date().toISOString(),
    content: row.review_snippet,
    sentiment: mapSentiment(row.sentiment),
    engagement: {
      likes: Number.isFinite(likes) ? likes : 0,
      comments: Number.isFinite(comments) ? comments : 0,
      shares: Number.isFinite(shares) ? shares : 0,
    },
    reach: Math.max(500, (Number.isFinite(likes) ? likes : 0) * 40 + (Number.isFinite(comments) ? comments : 0) * 25),
  }
}

function buildTrendingTopics(rows: DbRow[]) {
  const tokenMap: Record<string, number> = {}
  for (const row of rows) {
    for (const token of tokenize(row.review_snippet)) {
      tokenMap[token] = (tokenMap[token] || 0) + 1
    }
  }

  return Object.entries(tokenMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([topic, mentions], idx) => ({
      topic,
      mentions,
      trend: idx % 3 === 0 ? "up" : idx % 3 === 1 ? "down" : "neutral",
      change: idx % 3 === 0 ? 8 + idx : idx % 3 === 1 ? -(2 + idx) : 1,
    }))
}

async function generateGroqInsights(rows: DbRow[], restaurantName: string) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return {
      summary: `Live insights from ${rows.length} social mentions for ${restaurantName}.`,
      strengths: [],
      weaknesses: [],
      opportunities: [],
      threats: [],
    }
  }

  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile"
  const sample = rows.slice(0, 120).map((r) => ({
    source: r.source,
    sentiment: r.sentiment,
    category: r.category,
    text: r.review_snippet,
  }))

  const prompt = `You are analyzing social listening data for a restaurant.
Restaurant: ${restaurantName}
Rows: ${sample.length}

Data JSON:
${JSON.stringify(sample)}

Return only valid JSON with this exact schema:
{
  "summary": "string (2-3 concise sentences)",
  "strengths": ["string", "string", "string"],
  "weaknesses": ["string", "string", "string"],
  "opportunities": ["string", "string", "string"],
  "threats": ["string", "string", "string"]
}`

  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Groq ${response.status}: ${text.slice(0, 200)}`)
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }

  const content = data.choices?.[0]?.message?.content || "{}"
  const parsed = JSON.parse(content) as {
    summary?: string
    strengths?: string[]
    weaknesses?: string[]
    opportunities?: string[]
    threats?: string[]
  }

  return {
    summary: parsed.summary || `Live insights from ${rows.length} social mentions for ${restaurantName}.`,
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4) : [],
    weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.slice(0, 4) : [],
    opportunities: Array.isArray(parsed.opportunities) ? parsed.opportunities.slice(0, 4) : [],
    threats: Array.isArray(parsed.threats) ? parsed.threats.slice(0, 4) : [],
  }
}

function sampleSnippets(rows: DbRow[], n: number): string[] {
  return rows
    .slice(0, n)
    .map((r) => r.review_snippet)
    .filter(Boolean)
}

function clampScore(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)))
}

function buildFallbackFrameworks(rows: DbRow[]): FrameworksPayload {
  const positives = rows.filter((r) => mapSentiment(r.sentiment) === "positive")
  const negatives = rows.filter((r) => mapSentiment(r.sentiment) === "negative")
  const neutrals = rows.filter((r) => mapSentiment(r.sentiment) === "neutral")

  const total = Math.max(rows.length, 1)
  const positiveRatio = positives.length / total
  const negativeRatio = negatives.length / total
  const baseScore = clampScore(65 + positiveRatio * 35 - negativeRatio * 25)

  const meceCategories = [
    { category: "Service Speed", issues: sampleSnippets(negatives, 3), count: Math.max(1, Math.round(negatives.length * 0.35)) },
    { category: "Food Quality", issues: sampleSnippets(negatives.slice(1), 3), count: Math.max(1, Math.round(negatives.length * 0.3)) },
    { category: "Ambiance", issues: sampleSnippets(neutrals, 2), count: Math.max(1, Math.round(total * 0.12)) },
    { category: "Pricing", issues: sampleSnippets(negatives.slice(2), 2), count: Math.max(1, Math.round(total * 0.1)) },
    { category: "Staff Behavior", issues: sampleSnippets(negatives.slice(3), 2), count: Math.max(1, Math.round(total * 0.08)) },
  ]

  const variance = Number((8 + negativeRatio * 20).toFixed(1))
  const sigmaLevel = Number((Math.max(2.5, Math.min(5.5, 5.2 - negativeRatio * 3.2))).toFixed(1))
  const defectRate = Number((Math.max(0.5, negativeRatio * 100)).toFixed(1))
  const dpmo = Math.round(defectRate * 10000)

  return {
    fourPs: {
      product: sampleSnippets(positives, 4),
      price: sampleSnippets(rows.filter((r) => /price|cost|value|expensive|cheap/i.test(r.review_snippet)), 4),
      place: sampleSnippets(rows.filter((r) => /ambiance|location|parking|seating|crowd|place/i.test(r.review_snippet)), 4),
      promotion: sampleSnippets(rows.filter((r) => /instagram|offer|promo|campaign|ad|discount/i.test(`${r.source} ${r.review_snippet}`)), 4),
      scores: {
        product: baseScore,
        price: clampScore(baseScore - 5),
        place: clampScore(baseScore - 2),
        promotion: clampScore(baseScore - 8),
      },
    },
    pestel: {
      political: sampleSnippets(rows.filter((r) => /regulation|policy|license|government/i.test(r.review_snippet)), 3),
      economic: sampleSnippets(rows.filter((r) => /price|cost|value|inflation|expensive/i.test(r.review_snippet)), 3),
      social: sampleSnippets(rows.filter((r) => /family|friends|trend|community|social/i.test(r.review_snippet)), 3),
      technological: sampleSnippets(rows.filter((r) => /app|delivery|online|tech|digital|qr/i.test(r.review_snippet)), 3),
      environmental: sampleSnippets(rows.filter((r) => /sustainable|eco|waste|packaging|environment/i.test(r.review_snippet)), 3),
      legal: sampleSnippets(rows.filter((r) => /legal|compliance|safety|hygiene|fssai/i.test(r.review_snippet)), 3),
      summary: {
        favorable: "Social demand and digital discovery channels are currently supporting growth.",
        watch: "Monitor pricing sensitivity, consistency complaints, and compliance-related risks.",
      },
    },
    vrio: {
      value: { score: clampScore(baseScore + 6), insights: sampleSnippets(positives, 3) },
      rarity: { score: clampScore(baseScore - 4), insights: sampleSnippets(rows, 3) },
      imitability: { score: clampScore(baseScore - 6), insights: sampleSnippets(rows, 3) },
      organization: { score: clampScore(baseScore - 2), insights: sampleSnippets(rows, 3) },
      competitiveAdvantage:
        baseScore >= 80 ? "sustained" : baseScore >= 70 ? "temporary" : baseScore >= 60 ? "parity" : "disadvantage",
      recommendations: {
        leverage: "Amplify high-sentiment proof points in operations and marketing.",
        barriers: "Codify quality processes to reduce replicability and protect advantage.",
      },
    },
    ansoff: {
      marketPenetration: sampleSnippets(positives, 3),
      productDevelopment: sampleSnippets(rows.filter((r) => /menu|dish|new|option|variety/i.test(r.review_snippet)), 3),
      marketDevelopment: sampleSnippets(rows.filter((r) => /delivery|location|area|office|corporate/i.test(r.review_snippet)), 3),
      diversification: sampleSnippets(rows.filter((r) => /packaged|event|catering|class|franchise/i.test(r.review_snippet)), 3),
      recommendation: "penetration",
      recommendationSummary: {
        title: "Focus on Market Penetration",
        rationale: "Current sentiment suggests the fastest gains come from improving consistency and repeat behavior in existing markets.",
        potentialUpliftPct: 18,
        risk: "Low",
        timeline: "2-4 months",
      },
      strategyCards: {
        penetration: ["Increase repeat-order incentives", "Optimize peak-hour service", "Strengthen review response SLAs"],
        productDev: ["Expand high-demand categories", "Improve low-rated menu items", "Add test-menu pilots"],
        marketDev: ["Extend coverage in nearby clusters", "Target corporate meal demand", "Partner with local communities"],
        diversification: ["Pilot packaged products", "Test catering formats", "Explore adjacent service concepts"],
      },
    },
    mece: {
      categories: meceCategories,
      compliance: {
        mutuallyExclusive: true,
        collectivelyExhaustive: meceCategories.reduce((a, c) => a + c.count, 0) >= Math.max(5, Math.round(total * 0.35)),
      },
    },
    sixSigma: {
      defects: sampleSnippets(negatives, 5),
      variance,
      sigmaLevel,
      consistency: sigmaLevel >= 5 ? "excellent" : sigmaLevel >= 4 ? "good" : sigmaLevel >= 3 ? "needs-improvement" : "poor",
      defectRate,
      dpmo,
      dmaic: [
        "Define top recurring complaint classes",
        "Measure defect frequency by source/time-window",
        "Analyze root causes by category and shift",
        "Improve process bottlenecks in high-defect segments",
        "Control with weekly KPI and alert thresholds",
      ],
    },
  }
}

async function generateGroqFrameworks(rows: DbRow[], restaurantName: string): Promise<FrameworksPayload> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) return buildFallbackFrameworks(rows)

  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile"
  const sample = rows.slice(0, 140).map((r) => ({
    source: r.source,
    sentiment: r.sentiment,
    category: r.category,
    rating: r.rating,
    text: r.review_snippet,
  }))

  const prompt = `You are a restaurant strategy analyst. Use ONLY the provided vector-retrieved social evidence.
Restaurant: ${restaurantName}
Rows: ${sample.length}

Evidence JSON:
${JSON.stringify(sample)}

Return ONLY valid JSON with this exact schema:
{
  "fourPs": {
    "product": ["..."], "price": ["..."], "place": ["..."], "promotion": ["..."],
    "scores": {"product": 0, "price": 0, "place": 0, "promotion": 0}
  },
  "pestel": {
    "political": ["..."], "economic": ["..."], "social": ["..."], "technological": ["..."], "environmental": ["..."], "legal": ["..."],
    "summary": {"favorable": "...", "watch": "..."}
  },
  "vrio": {
    "value": {"score": 0, "insights": ["..."]},
    "rarity": {"score": 0, "insights": ["..."]},
    "imitability": {"score": 0, "insights": ["..."]},
    "organization": {"score": 0, "insights": ["..."]},
    "competitiveAdvantage": "sustained|temporary|parity|disadvantage",
    "recommendations": {"leverage": "...", "barriers": "..."}
  },
  "ansoff": {
    "marketPenetration": ["..."], "productDevelopment": ["..."], "marketDevelopment": ["..."], "diversification": ["..."],
    "recommendation": "penetration|productDev|marketDev|diversification",
    "recommendationSummary": {"title": "...", "rationale": "...", "potentialUpliftPct": 0, "risk": "Low|Medium|High|Very High", "timeline": "..."},
    "strategyCards": {"penetration": ["..."], "productDev": ["..."], "marketDev": ["..."], "diversification": ["..."]}
  },
  "mece": {
    "categories": [{"category": "...", "issues": ["..."], "count": 0}],
    "compliance": {"mutuallyExclusive": true, "collectivelyExhaustive": true}
  },
  "sixSigma": {
    "defects": ["..."], "variance": 0, "sigmaLevel": 0, "consistency": "excellent|good|needs-improvement|poor", "defectRate": 0, "dpmo": 0,
    "dmaic": ["Define...", "Measure...", "Analyze...", "Improve...", "Control..."]
  }
}

Rules:
- Use concise, evidence-grounded statements.
- scores must be integers [0,100].
- Do not include markdown or commentary.`

  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [{ role: "user", content: prompt }],
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Groq frameworks ${response.status}: ${text.slice(0, 200)}`)
  }

  const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> }
  const content = data.choices?.[0]?.message?.content || "{}"
  const parsed = JSON.parse(content) as Partial<FrameworksPayload>
  const fallback = buildFallbackFrameworks(rows)

  return {
    fourPs: {
      product: parsed.fourPs?.product?.slice(0, 6) || fallback.fourPs.product,
      price: parsed.fourPs?.price?.slice(0, 6) || fallback.fourPs.price,
      place: parsed.fourPs?.place?.slice(0, 6) || fallback.fourPs.place,
      promotion: parsed.fourPs?.promotion?.slice(0, 6) || fallback.fourPs.promotion,
      scores: {
        product: clampScore(parsed.fourPs?.scores?.product ?? fallback.fourPs.scores.product),
        price: clampScore(parsed.fourPs?.scores?.price ?? fallback.fourPs.scores.price),
        place: clampScore(parsed.fourPs?.scores?.place ?? fallback.fourPs.scores.place),
        promotion: clampScore(parsed.fourPs?.scores?.promotion ?? fallback.fourPs.scores.promotion),
      },
    },
    pestel: {
      political: parsed.pestel?.political?.slice(0, 5) || fallback.pestel.political,
      economic: parsed.pestel?.economic?.slice(0, 5) || fallback.pestel.economic,
      social: parsed.pestel?.social?.slice(0, 5) || fallback.pestel.social,
      technological: parsed.pestel?.technological?.slice(0, 5) || fallback.pestel.technological,
      environmental: parsed.pestel?.environmental?.slice(0, 5) || fallback.pestel.environmental,
      legal: parsed.pestel?.legal?.slice(0, 5) || fallback.pestel.legal,
      summary: {
        favorable: parsed.pestel?.summary?.favorable || fallback.pestel.summary.favorable,
        watch: parsed.pestel?.summary?.watch || fallback.pestel.summary.watch,
      },
    },
    vrio: {
      value: {
        score: clampScore(parsed.vrio?.value?.score ?? fallback.vrio.value.score),
        insights: parsed.vrio?.value?.insights?.slice(0, 5) || fallback.vrio.value.insights,
      },
      rarity: {
        score: clampScore(parsed.vrio?.rarity?.score ?? fallback.vrio.rarity.score),
        insights: parsed.vrio?.rarity?.insights?.slice(0, 5) || fallback.vrio.rarity.insights,
      },
      imitability: {
        score: clampScore(parsed.vrio?.imitability?.score ?? fallback.vrio.imitability.score),
        insights: parsed.vrio?.imitability?.insights?.slice(0, 5) || fallback.vrio.imitability.insights,
      },
      organization: {
        score: clampScore(parsed.vrio?.organization?.score ?? fallback.vrio.organization.score),
        insights: parsed.vrio?.organization?.insights?.slice(0, 5) || fallback.vrio.organization.insights,
      },
      competitiveAdvantage:
        parsed.vrio?.competitiveAdvantage || fallback.vrio.competitiveAdvantage,
      recommendations: {
        leverage: parsed.vrio?.recommendations?.leverage || fallback.vrio.recommendations.leverage,
        barriers: parsed.vrio?.recommendations?.barriers || fallback.vrio.recommendations.barriers,
      },
    },
    ansoff: {
      marketPenetration:
        parsed.ansoff?.marketPenetration?.slice(0, 5) || fallback.ansoff.marketPenetration,
      productDevelopment:
        parsed.ansoff?.productDevelopment?.slice(0, 5) || fallback.ansoff.productDevelopment,
      marketDevelopment:
        parsed.ansoff?.marketDevelopment?.slice(0, 5) || fallback.ansoff.marketDevelopment,
      diversification: parsed.ansoff?.diversification?.slice(0, 5) || fallback.ansoff.diversification,
      recommendation: parsed.ansoff?.recommendation || fallback.ansoff.recommendation,
      recommendationSummary: {
        title: parsed.ansoff?.recommendationSummary?.title || fallback.ansoff.recommendationSummary.title,
        rationale:
          parsed.ansoff?.recommendationSummary?.rationale || fallback.ansoff.recommendationSummary.rationale,
        potentialUpliftPct: clampScore(
          parsed.ansoff?.recommendationSummary?.potentialUpliftPct ??
            fallback.ansoff.recommendationSummary.potentialUpliftPct,
          1,
          100
        ),
        risk: parsed.ansoff?.recommendationSummary?.risk || fallback.ansoff.recommendationSummary.risk,
        timeline:
          parsed.ansoff?.recommendationSummary?.timeline || fallback.ansoff.recommendationSummary.timeline,
      },
      strategyCards: {
        penetration:
          parsed.ansoff?.strategyCards?.penetration?.slice(0, 5) || fallback.ansoff.strategyCards.penetration,
        productDev:
          parsed.ansoff?.strategyCards?.productDev?.slice(0, 5) || fallback.ansoff.strategyCards.productDev,
        marketDev:
          parsed.ansoff?.strategyCards?.marketDev?.slice(0, 5) || fallback.ansoff.strategyCards.marketDev,
        diversification:
          parsed.ansoff?.strategyCards?.diversification?.slice(0, 5) || fallback.ansoff.strategyCards.diversification,
      },
    },
    mece: {
      categories:
        parsed.mece?.categories?.slice(0, 6).map((c) => ({
          category: c.category,
          issues: c.issues?.slice(0, 5) || [],
          count: Math.max(0, Math.round(c.count || 0)),
        })) || fallback.mece.categories,
      compliance: {
        mutuallyExclusive:
          parsed.mece?.compliance?.mutuallyExclusive ?? fallback.mece.compliance.mutuallyExclusive,
        collectivelyExhaustive:
          parsed.mece?.compliance?.collectivelyExhaustive ?? fallback.mece.compliance.collectivelyExhaustive,
      },
    },
    sixSigma: {
      defects: parsed.sixSigma?.defects?.slice(0, 8) || fallback.sixSigma.defects,
      variance: Number((parsed.sixSigma?.variance ?? fallback.sixSigma.variance).toFixed(1)),
      sigmaLevel: Number((parsed.sixSigma?.sigmaLevel ?? fallback.sixSigma.sigmaLevel).toFixed(1)),
      consistency: parsed.sixSigma?.consistency || fallback.sixSigma.consistency,
      defectRate: Number((parsed.sixSigma?.defectRate ?? fallback.sixSigma.defectRate).toFixed(1)),
      dpmo: Math.max(0, Math.round(parsed.sixSigma?.dpmo ?? fallback.sixSigma.dpmo)),
      dmaic: parsed.sixSigma?.dmaic?.slice(0, 5) || fallback.sixSigma.dmaic,
    },
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const restaurantName = String(body?.restaurantName || "").trim()

    if (!restaurantName) {
      return NextResponse.json({ ok: false, error: "restaurantName is required" }, { status: 400 })
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ""

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ ok: false, error: "Missing Supabase configuration" }, { status: 500 })
    }

    const client = createClient(supabaseUrl, serviceKey)

    const { data, error } = await client
      .from("social_unified_embeddings")
      .select("id, restaurant_name, source, user_handle, review_snippet, sentiment, category, rating, source_date, source_payload")
      .eq("restaurant_name", restaurantName)
      .order("source_date", { ascending: false, nullsFirst: false })
      .limit(300)

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
    }

    const rows = (data || []) as DbRow[]
    if (rows.length === 0) {
      return NextResponse.json({
        ok: true,
        restaurantName,
        rowCount: 0,
        summary: "No vectorized social rows found for this restaurant yet.",
        reviews: [],
        socialMentions: [],
        trendingTopics: [],
        strengths: [],
        weaknesses: [],
        opportunities: [],
        threats: [],
      })
    }

    const reviews = rows.slice(0, 24).map(toUiReview)
    const socialMentions = rows
      .filter((r) => ["insta", "twitter", "reddit", "discord", "google"].includes(r.source))
      .slice(0, 20)
      .map(toUiMention)

    const trendingTopics = buildTrendingTopics(rows)

    let ai
    try {
      ai = await generateGroqInsights(rows, restaurantName)
    } catch (e) {
      ai = {
        summary: `Loaded ${rows.length} social mentions for ${restaurantName}.`,
        strengths: [],
        weaknesses: [],
        opportunities: [],
        threats: [],
        warning: e instanceof Error ? e.message : String(e),
      }
    }

    let frameworks: FrameworksPayload
    try {
      frameworks = await generateGroqFrameworks(rows, restaurantName)
    } catch {
      frameworks = buildFallbackFrameworks(rows)
    }

    return NextResponse.json({
      ok: true,
      restaurantName,
      rowCount: rows.length,
      summary: ai.summary,
      reviews,
      socialMentions,
      trendingTopics,
      strengths: ai.strengths,
      weaknesses: ai.weaknesses,
      opportunities: ai.opportunities,
      threats: ai.threats,
      frameworks,
      sourceBreakdown: rows.reduce<Record<string, number>>((acc, row) => {
        acc[row.source] = (acc[row.source] || 0) + 1
        return acc
      }, {}),
    })
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    )
  }
}
