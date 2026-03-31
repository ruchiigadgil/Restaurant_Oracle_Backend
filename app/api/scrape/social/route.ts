import { NextRequest, NextResponse } from "next/server"
import { mkdirSync, existsSync } from "fs"
import { resolve } from "path"
import {
  unifySocialScrapes,
  saveSocialUnifiedFile,
  UnifiedSocialMention,
} from "@/lib/unify-social-scrapes"

interface UnifyRequest {
  restaurantName: string
  instagramId?: string
  sources: {
    instagram?: Array<{ caption?: string; likes?: number; username?: string; timestamp?: string }>
    reddit?: Array<{ title?: string; selftext?: string; author?: string; created_utc?: number }>
    discord?: Array<{ content?: string; author?: string; timestamp?: string }>
    twitter?: Array<{ text?: string; created_at?: string; author_id?: string }>
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: UnifyRequest = await request.json()

    // Validate required fields
    if (!body.restaurantName) {
      return NextResponse.json({ error: "restaurantName is required" }, { status: 400 })
    }

    if (!body.sources || Object.keys(body.sources).length === 0) {
      return NextResponse.json(
        { error: "At least one source (instagram, reddit, discord, or twitter) is required" },
        { status: 400 }
      )
    }

    // Ensure output directory exists
    const outputDir = resolve("data/scrapes")
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true })
    }

    // Unify the scrapes
    const mentions: UnifiedSocialMention[] = unifySocialScrapes(
      body.restaurantName,
      body.sources,
      body.instagramId
    )

    if (mentions.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: "No valid mentions found in provided sources",
          mentionsProcessed: 0,
        },
        { status: 400 }
      )
    }

    // Save to file
    const filePath = saveSocialUnifiedFile(body.restaurantName, mentions, outputDir)

    return NextResponse.json({
      ok: true,
      restaurantName: body.restaurantName,
      filePath,
      mentionsProcessed: mentions.length,
      sourceBreakdown: {
        instagram: mentions.filter((m) => m.source === "insta").length,
        reddit: mentions.filter((m) => m.source === "reddit").length,
        discord: mentions.filter((m) => m.source === "discord").length,
        twitter: mentions.filter((m) => m.source === "twitter").length,
      },
      sentimentBreakdown: {
        compliment: mentions.filter((m) => m.sentiment === "compliment").length,
        complaint: mentions.filter((m) => m.sentiment === "complaint").length,
        neutral: mentions.filter((m) => m.sentiment === "neutral").length,
      },
    })
  } catch (error) {
    console.error("[/api/scrape/social] Error:", error)
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error during unification",
      },
      { status: 500 }
    )
  }
}

/**
 * GET endpoint returns example request format for documentation
 */
export async function GET() {
  return NextResponse.json({
    description: "Unify social media scrapes from multiple sources into a single JSON file",
    method: "POST",
    exampleRequest: {
      restaurantName: "Ettarra Coffee",
      instagramId: "ettarra_coffee",
      sources: {
        instagram: [
          {
            caption: "Amazing coffee at Ettarra! ☕",
            likes: 250,
            username: "coffee_lover",
            timestamp: "2026-03-26T10:00:00Z",
          },
        ],
        reddit: [
          {
            title: "Best espresso in the city",
            selftext: "Just tried Ettarra Coffee and their espresso is incredible!",
            author: "java_dev",
            created_utc: 1714118400,
          },
        ],
        discord: [
          {
            content: "The ambiance is perfect for working",
            author: "tech_nomad#5678",
            timestamp: "2026-03-26T11:00:00Z",
          },
        ],
        twitter: [
          {
            text: "Ettarra Coffee has the best service ever!",
            created_at: "2026-03-26T12:00:00Z",
            author_id: "user123",
          },
        ],
      },
    },
    exampleResponse: {
      ok: true,
      restaurantName: "Ettarra Coffee",
      filePath: "data/scrapes/social_unified_ettarra_coffee_2026-03-26.json",
      mentionsProcessed: 4,
      sourceBreakdown: {
        instagram: 1,
        reddit: 1,
        discord: 1,
        twitter: 1,
      },
      sentimentBreakdown: {
        compliment: 4,
        complaint: 0,
        neutral: 0,
      },
    },
  })
}
