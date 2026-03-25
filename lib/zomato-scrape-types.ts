/**
 * Shapes returned by POST /api/scrape/zomato — aligned with future Supabase tables:
 * - restaurants (one row per scrape)
 * - reviews (FK restaurant)
 * - menu_items (FK restaurant)
 */

export interface ZomatoScrapeRestaurant {
  type?: string | null
  name: string | null
  url: string | null
  openingHours: string | null
  address: string | null
  street?: string | null
  locality?: string | null
  region?: string | null
  postalCode?: string | null
  country?: string | null
  latitude?: number | null
  longitude?: number | null
  phone?: string | null
  priceRange?: string | null
  paymentAccepted?: string | null
  imageUrl?: string | string[] | null
  cuisine?: string | null
  rating?: number | null
  ratingCount?: number | null
}

export interface ZomatoScrapeReview {
  author: string | null
  reviewUrl: string | null
  description: string | null
  rating: number | null
}

export interface ZomatoScrapeMenuItem {
  name: string | null
  description: string | null
  category: string | null
  price: string | null
  tags: string | null
}

export interface ZomatoScrapePayload {
  ok: boolean
  restaurant: ZomatoScrapeRestaurant | null
  reviews: ZomatoScrapeReview[]
  menuItems: ZomatoScrapeMenuItem[]
  errors: Record<string, string>
}

/** Attached to RestaurantData when a live scrape has run */
export interface ZomatoScrapeBundle {
  scrapedAt: string
  payload: ZomatoScrapePayload
  /** Location string the user entered on the landing form */
  userLocation?: string
  /** Max reviews requested for the scrape */
  requestedMaxReviews?: number
}

export const ZOMATO_SCRAPE_STORAGE_KEY = "zomato_scrape_payload_v1"

export function persistZomatoScrapeForSupabase(payload: ZomatoScrapePayload) {
  if (typeof window === "undefined") return
  try {
    sessionStorage.setItem(ZOMATO_SCRAPE_STORAGE_KEY, JSON.stringify(payload))
  } catch {
    // ignore quota / private mode
  }
}
