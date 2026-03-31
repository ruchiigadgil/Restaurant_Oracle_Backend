import { writeFileSync, readdirSync, readFileSync } from "fs"
import { join, resolve } from "path"

/**
 * Unified social media mention structure
 * This is what gets vectorized and stored in Supabase
 */
export interface UnifiedSocialMention {
  restaurant_name: string
  instagram_id?: string
  source: "insta" | "reddit" | "discord" | "twitter" | "news" | "google" | "zomato" | "swiggy"
  user_handle: string
  review_snippet: string
  category: string
  sentiment: "compliment" | "complaint" | "neutral" | "positive" | "negative"
  rating: string
  source_date: string // ISO 8601 format
  source_payload: string // JSON stringified metadata
}

/**
 * Instagram scrape format (insta output)
 */
interface InstaScrape {
  caption?: string
  likes?: number
  username?: string
  timestamp?: string
  hashtags?: string[]
  comments?: Array<{ text: string; username: string }>
}

/**
 * Reddit post format
 */
interface RedditPost {
  title?: string
  selftext?: string
  author?: string
  created_utc?: number
  subreddit?: string
  score?: number
  url?: string
}

/**
 * Discord message format
 */
interface DiscordMessage {
  content?: string
  author?: string
  timestamp?: string
  reactions?: Array<{ emoji: string; count: number }>
  channel?: string
}

/**
 * Tweet format
 */
interface Tweet {
  text?: string
  created_at?: string
  author_id?: string
  public_metrics?: { like_count?: number }
}

/**
 * Normalize Instagram scrape to unified format
 */
function normalizeInstagram(
  mentions: InstaScrape[],
  restaurantName: string,
  instagramId?: string
): UnifiedSocialMention[] {
  return mentions.map((m): UnifiedSocialMention => {
    const hasLikes = (m.likes || 0) > 10
    const sentiment =
      (m.caption || "").toLowerCase().includes("love") ||
      (m.caption || "").toLowerCase().includes("best")
        ? "compliment"
        : (m.caption || "").toLowerCase().includes("bad") ||
            (m.caption || "").toLowerCase().includes("hate")
          ? "complaint"
          : "neutral"

    return {
      restaurant_name: restaurantName,
      instagram_id: instagramId,
      source: "insta",
      user_handle: m.username || "unknown",
      review_snippet: m.caption || "",
      category: m.hashtags?.includes("food") ? "food" : "general",
      sentiment,
      rating: (m.likes ? Math.min(5, Math.ceil(m.likes / 20)) : 3).toString(),
      source_date: m.timestamp || new Date().toISOString(),
      source_payload: JSON.stringify({
        likes: m.likes,
        comments_count: m.comments?.length || 0,
        hashtags: m.hashtags,
      }),
    }
  })
}

/**
 * Normalize Reddit posts to unified format
 */
function normalizeReddit(
  posts: RedditPost[],
  restaurantName: string
): UnifiedSocialMention[] {
  return posts.map((p): UnifiedSocialMention => {
    const content = (p.title || "") + " " + (p.selftext || "")
    const isSentimentPositive =
      content.toLowerCase().includes("great") ||
      content.toLowerCase().includes("excellent") ||
      content.toLowerCase().includes("love")
    const isSentimentNegative =
      content.toLowerCase().includes("awful") ||
      content.toLowerCase().includes("terrible") ||
      content.toLowerCase().includes("hate")

    return {
      restaurant_name: restaurantName,
      source: "reddit",
      user_handle: p.author || "anonymous",
      review_snippet: p.title || p.selftext || "",
      category: p.subreddit ? p.subreddit.replace("r/", "") : "general",
      sentiment: isSentimentPositive ? "compliment" : isSentimentNegative ? "complaint" : "neutral",
      rating: (Math.min(5, Math.ceil((p.score || 0) / 10)) || 3).toString(),
      source_date: p.created_utc ? new Date(p.created_utc * 1000).toISOString() : new Date().toISOString(),
      source_payload: JSON.stringify({
        score: p.score,
        subreddit: p.subreddit,
        url: p.url,
      }),
    }
  })
}

/**
 * Normalize Discord messages to unified format
 */
function normalizeDiscord(
  messages: DiscordMessage[],
  restaurantName: string
): UnifiedSocialMention[] {
  return messages.map((m): UnifiedSocialMention => {
    const hasPositiveReactions = (m.reactions || []).some((r) => ["👍", "❤️", "🙌"].includes(r.emoji))
    const hasNegativeReactions = (m.reactions || []).some((r) => ["👎", "😤", "❌"].includes(r.emoji))

    return {
      restaurant_name: restaurantName,
      source: "discord",
      user_handle: m.author || "bot",
      review_snippet: m.content || "",
      category: m.channel ? m.channel.replace("#", "") : "general",
      sentiment: hasPositiveReactions ? "compliment" : hasNegativeReactions ? "complaint" : "neutral",
      rating: "3",
      source_date: m.timestamp || new Date().toISOString(),
      source_payload: JSON.stringify({
        reactions: m.reactions,
        channel: m.channel,
      }),
    }
  })
}

/**
 * Normalize tweets to unified format
 */
function normalizeTweets(tweets: Tweet[], restaurantName: string): UnifiedSocialMention[] {
  return tweets.map((t): UnifiedSocialMention => {
    const isSentimentPositive =
      (t.text || "").toLowerCase().includes("amazing") ||
      (t.text || "").toLowerCase().includes("great") ||
      (t.text || "").toLowerCase().includes("recommend")
    const isSentimentNegative =
      (t.text || "").toLowerCase().includes("terrible") ||
      (t.text || "").toLowerCase().includes("avoid") ||
      (t.text || "").toLowerCase().includes("overpriced")

    return {
      restaurant_name: restaurantName,
      source: "twitter",
      user_handle: t.author_id || "unknown",
      review_snippet: t.text || "",
      category: "social",
      sentiment: isSentimentPositive ? "compliment" : isSentimentNegative ? "complaint" : "neutral",
      rating: (Math.min(5, Math.ceil((t.public_metrics?.like_count || 0) / 10)) || 3).toString(),
      source_date: t.created_at || new Date().toISOString(),
      source_payload: JSON.stringify({
        likes: t.public_metrics?.like_count,
      }),
    }
  })
}

/**
 * Unify multiple social scrape sources into a single JSON file
 * @param restaurantName Name of the restaurant being analyzed
 * @param sources Object containing arrays of scrapes from different sources
 * @param instagramId Optional Instagram handle for the restaurant
 * @returns Array of unified mentions
 */
export function unifySocialScrapes(
  restaurantName: string,
  sources: {
    instagram?: InstaScrape[]
    reddit?: RedditPost[]
    discord?: DiscordMessage[]
    twitter?: Tweet[]
  },
  instagramId?: string
): UnifiedSocialMention[] {
  const mentions: UnifiedSocialMention[] = []

  // Process each source
  if (sources.instagram?.length) {
    mentions.push(...normalizeInstagram(sources.instagram, restaurantName, instagramId))
  }
  if (sources.reddit?.length) {
    mentions.push(...normalizeReddit(sources.reddit, restaurantName))
  }
  if (sources.discord?.length) {
    mentions.push(...normalizeDiscord(sources.discord, restaurantName))
  }
  if (sources.twitter?.length) {
    mentions.push(...normalizeTweets(sources.twitter, restaurantName))
  }

  // Sort by date (newest first)
  mentions.sort((a, b) => new Date(b.source_date).getTime() - new Date(a.source_date).getTime())

  return mentions
}

/**
 * Save unified social scrapes to a JSON file
 * Returns the file path where it was saved
 */
export function saveSocialUnifiedFile(
  restaurantName: string,
  mentions: UnifiedSocialMention[],
  outputDir: string = "data/scrapes"
): string {
  try {
    // Create directory if it doesn't exist
    const dir = resolve(outputDir)
    // Note: In a real scenario, you'd check and create the directory

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").split("T")[0]
    const sanitizedName = restaurantName.toLowerCase().replace(/\s+/g, "_").replace(/[^\w-]/g, "")
    const filename = `social_unified_${sanitizedName}_${timestamp}.json`
    const filePath = join(dir, filename)

    // Write file
    writeFileSync(filePath, JSON.stringify(mentions, null, 2), "utf-8")

    return filePath
  } catch (error) {
    throw new Error(`Failed to save unified social file: ${error}`)
  }
}

/**
 * Load and unify a pre-existing scrapes directory structure
 * Expected structure:
 *   data/scrapes/{restaurant}/instagram.json
 *   data/scrapes/{restaurant}/reddit.json
 *   data/scrapes/{restaurant}/discord.json
 *   data/scrapes/{restaurant}/twitter.json
 */
export function loadAndUnifyFromDirectory(
  restaurantDir: string,
  restaurantName: string,
  instagramId?: string
): UnifiedSocialMention[] {
  const sources: {
    instagram?: InstaScrape[]
    reddit?: RedditPost[]
    discord?: DiscordMessage[]
    twitter?: Tweet[]
  } = {}

  try {
    // Try to load each source file
    const instaPath = join(restaurantDir, "instagram.json")
    if (readdirSync(restaurantDir).includes("instagram.json")) {
      sources.instagram = JSON.parse(readFileSync(instaPath, "utf-8"))
    }

    const redditPath = join(restaurantDir, "reddit.json")
    if (readdirSync(restaurantDir).includes("reddit.json")) {
      sources.reddit = JSON.parse(readFileSync(redditPath, "utf-8"))
    }

    const discordPath = join(restaurantDir, "discord.json")
    if (readdirSync(restaurantDir).includes("discord.json")) {
      sources.discord = JSON.parse(readFileSync(discordPath, "utf-8"))
    }

    const twitterPath = join(restaurantDir, "twitter.json")
    if (readdirSync(restaurantDir).includes("twitter.json")) {
      sources.twitter = JSON.parse(readFileSync(twitterPath, "utf-8"))
    }
  } catch (error) {
    console.error(`Error loading from directory ${restaurantDir}:`, error)
  }

  return unifySocialScrapes(restaurantName, sources, instagramId)
}

/**
 * Merge multiple unified JSON files into one
 * Useful for combining data from multiple scrape runs
 */
export function mergeUnifiedFiles(filePaths: string[]): UnifiedSocialMention[] {
  const allMentions: UnifiedSocialMention[] = []

  for (const filePath of filePaths) {
    try {
      const content = readFileSync(filePath, "utf-8")
      const mentions = JSON.parse(content) as UnifiedSocialMention[]
      allMentions.push(...mentions)
    } catch (error) {
      console.error(`Error reading file ${filePath}:`, error)
    }
  }

  // Remove duplicates (same snippet + source + date)
  const unique = new Map<string, UnifiedSocialMention>()
  for (const mention of allMentions) {
    const key = `${mention.review_snippet}|${mention.source}|${mention.source_date}`
    if (!unique.has(key)) {
      unique.set(key, mention)
    }
  }

  const result = Array.from(unique.values())

  // Sort by date (newest first)
  result.sort((a, b) => new Date(b.source_date).getTime() - new Date(a.source_date).getTime())

  return result
}
