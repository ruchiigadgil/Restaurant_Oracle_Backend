import { execSync } from "child_process"
import { readFileSync, readdirSync, existsSync } from "fs"
import { resolve } from "path"
import { NextRequest, NextResponse } from "next/server"

/**
 * POST /api/unify/social
 *
 * Orchestrates all social media scrapers and unifies their outputs.
 * This endpoint runs the complete pipeline:
 * 1. Executes run_all_scrapers.py to run all 4 scrapers (Instagram, Reddit, Twitter, Google)
 * 2. Executes unify_all_socials.py to normalize and combine outputs
 * 3. Returns statistics about the unified data
 *
 * RequestBody:
 * {
 *   "restaurantName": "Shiv Sagar",
 *   "instagramId": "shiv_sagar_official" (optional),
 *   "skipScraping": false (optional - if true, only unifies existing files)
 * }
 *
 * Response:
 * {
 *   "ok": true,
 *   "jsonPath": "data/scrapes/social_unified_shiv_sagar_2026-03-26.json",
 *   "mentionsProcessed": 152,
 *   "sourceBreakdown": {
 *     "insta": 45,
 *     "reddit": 38,
 *     "discord": 32,
 *     "twitter": 28,
 *     "google": 9
 *   },
 *   "scrapersRun": ["instagram", "reddit_discord", "twitter", "googlemaps"],
 *   "message": "Successfully ran scrapers and unified 152 mentions from 5 sources"
 * }
 */

interface UnifyRequest {
  restaurantName: string
  instagramId?: string
  skipScraping?: boolean
}

interface UnifyResponse {
  ok: boolean
  error?: string
  jsonPath?: string | null
  mentionsProcessed: number
  sourceBreakdown: Record<string, number>
  scrapersRun?: string[]
  message?: string
}

export async function POST(request: NextRequest): Promise<NextResponse<UnifyResponse>> {
  try {
    const data: UnifyRequest = await request.json()

    if (!data.restaurantName) {
      return NextResponse.json(
        {
          ok: false,
          error: "restaurantName is required",
          sourceBreakdown: {},
          mentionsProcessed: 0,
        },
        { status: 400 }
      )
    }

    const restaurantName = data.restaurantName.trim()
    const instagramId = data.instagramId?.trim()
    const skipScraping = data.skipScraping ?? false
    const scrapeDir = resolve("data/scrapes")

    let scrapersRun: string[] = []

    // STEP 1: Run the orchestrator to execute all scrapers
    if (!skipScraping) {
      try {
        const orchestratorPath = resolve("run_all_scrapers.py")

        if (!existsSync(orchestratorPath)) {
          console.warn("[unify/social] Orchestrator not found, continuing with unifier only")
        } else {
          console.log(`[unify/social] Running orchestrator: ${orchestratorPath}`)
          console.log(
            `[unify/social] Restaurant: ${restaurantName}, Instagram: ${instagramId || "N/A"}`
          )

          const cmd = instagramId
            ? `python "${orchestratorPath}" "${restaurantName}" "${instagramId}"`
            : `python "${orchestratorPath}" "${restaurantName}"`

          try {
            execSync(cmd, {
              cwd: resolve("."),
              stdio: "inherit",
              timeout: 300000, // 5 minutes for all scrapers
            })

            scrapersRun = ["instagram", "reddit_discord", "twitter", "googlemaps"]
            console.log("[unify/social] Scrapers executed successfully")
          } catch (error: any) {
            console.warn("[unify/social] Scraper execution error:", error.message)
            // Continue anyway - we'll try to unify what we have
          }
        }
      } catch (error: any) {
        console.warn("[unify/social] Orchestrator error (continuing):", error.message)
      }
    }

    // STEP 2: Only run unifier directly in skipScraping mode.
    // Normal flow already runs unifier inside run_all_scrapers.py.
    if (skipScraping) {
      try {
        const unifierPath = resolve("unify_all_socials.py")

        if (!existsSync(unifierPath)) {
          return NextResponse.json(
            {
              ok: false,
              error: "unify_all_socials.py not found",
              sourceBreakdown: {},
              mentionsProcessed: 0,
              scrapersRun,
            },
            { status: 500 }
          )
        }

        let instagramFile = "none"
        let redditFile = "none"
        let discordFile = "none"
        let twitterFile = "none"
        let googleFile = "none"

        if (existsSync(scrapeDir)) {
          const files = readdirSync(scrapeDir)
          const pick = (patterns: RegExp[]) =>
            files.find(
              (f) =>
                f.endsWith(".json") &&
                !f.startsWith("social_unified_") &&
                patterns.some((p) => p.test(f))
            )

          const instagramMatch = pick([/instagram/i, /insta/i])
          const redditMatch = pick([/reddit/i])
          const discordMatch = pick([/discord/i])
          const twitterMatch = pick([/twitter/i, /tweet/i, /^x_/i])
          const googleMatch = pick([/google/i])

          instagramFile = instagramMatch ? resolve(scrapeDir, instagramMatch) : "none"
          redditFile = redditMatch ? resolve(scrapeDir, redditMatch) : "none"
          discordFile = discordMatch ? resolve(scrapeDir, discordMatch) : "none"
          twitterFile = twitterMatch ? resolve(scrapeDir, twitterMatch) : "none"
          googleFile = googleMatch ? resolve(scrapeDir, googleMatch) : "none"
        }

        const cmd = [
          `python "${unifierPath}"`,
          `"${restaurantName}"`,
          instagramId ? `"${instagramId}"` : "none",
          instagramFile !== "none" ? `"${instagramFile}"` : "none",
          redditFile !== "none" ? `"${redditFile}"` : "none",
          discordFile !== "none" ? `"${discordFile}"` : "none",
          twitterFile !== "none" ? `"${twitterFile}"` : "none",
          googleFile !== "none" ? `"${googleFile}"` : "none",
        ].join(" ")

        console.log("[unify/social] Skip-scraping unifier command:", cmd)

        execSync(cmd, {
          cwd: resolve("."),
          timeout: 60000,
        })
      } catch (error: any) {
        console.warn("[unify/social] Skip-scraping unifier execution had issues:", error.message)
      }
    }

    // STEP 3: Find and parse the unified output file for this restaurant
    let latestFile: string | undefined
    let jsonPath: string | undefined
    const restaurantSlug = restaurantName.toLowerCase().replace(/\s+/g, "_")
    const expectedPrefix = `social_unified_${restaurantSlug}_`

    try {
      if (existsSync(scrapeDir)) {
        const unifiedFiles = readdirSync(scrapeDir)
          .filter((f) => f.startsWith(expectedPrefix) && f.endsWith(".json"))
          .sort()
          .reverse()

        if (unifiedFiles.length > 0) {
          latestFile = unifiedFiles[0]
          jsonPath = `data/scrapes/${latestFile}`
          console.log(`[unify/social] Found unified file: ${latestFile}`)
        }
      }
    } catch (err) {
      console.warn("[unify/social] Error scanning scrape directory:", err)
    }

    // STEP 4: Parse and return statistics
    if (!jsonPath || !latestFile) {
      console.log("[unify/social] No unified file found")
      return NextResponse.json({
        ok: true,
        jsonPath: null,
        mentionsProcessed: 0,
        sourceBreakdown: {},
        scrapersRun,
        message: "No social media data was unified (check scraper outputs)",
      })
    }

    // Read and parse the unified output
    const fullPath = resolve(jsonPath)
    const fileContent = readFileSync(fullPath, "utf-8")

    let mentions: any[] = []
    try {
      mentions = JSON.parse(fileContent)
      if (!Array.isArray(mentions)) {
        mentions = []
      }
    } catch (parseErr) {
      console.warn("[unify/social] Error parsing unified JSON:", parseErr)
      mentions = []
    }

    // Count by source
    const sourceBreakdown: Record<string, number> = {
      insta: 0,
      reddit: 0,
      discord: 0,
      twitter: 0,
      google: 0,
    }

    mentions.forEach((m: any) => {
      const source = m.source || "unknown"
      if (source in sourceBreakdown) {
        sourceBreakdown[source]++
      }
    })

    const totalMentions = mentions.length

    console.log("[unify/social] Success:", {
      jsonPath,
      mentionsProcessed: totalMentions,
      sourceBreakdown,
    })

    return NextResponse.json({
      ok: true,
      jsonPath,
      mentionsProcessed: totalMentions,
      sourceBreakdown,
      scrapersRun,
      message: `Successfully unified ${totalMentions} mentions from ${
        Object.values(sourceBreakdown).filter((c) => c > 0).length
      } sources`,
    })
  } catch (error: any) {
    console.error("[unify/social] Unexpected error:", error.message)
    return NextResponse.json(
      {
        ok: false,
        error: error.message || "Failed to unify social scrapes",
        sourceBreakdown: {},
        mentionsProcessed: 0,
      },
      { status: 500 }
    )
  }
}
