import type { ZomatoScrapePayload } from "@/lib/zomato-scrape-types"
import type { MenuItemRow, RestaurantRow, ReviewRow } from "@/lib/supabase-tables"

function firstImage(url: string | string[] | null | undefined): string | null {
  if (!url) return null
  return Array.isArray(url) ? url[0] ?? null : url
}

/** Map a scrape payload to rows ready for Supabase insert (after you have restaurant id for children). */
export function mapScrapeToRestaurantRow(
  payload: ZomatoScrapePayload,
  opts: { userLocation?: string; requestedMaxReviews?: number; userId?: string | null }
): RestaurantRow {
  const r = payload.restaurant
  if (!r) {
    throw new Error("Payload has no restaurant")
  }
  return {
    user_id: opts.userId ?? null,
    name: r.name,
    zomato_url: r.url ?? "",
    opening_hours: r.openingHours ?? null,
    address: r.address ?? null,
    street: r.street ?? null,
    locality: r.locality ?? null,
    region: r.region ?? null,
    postal_code: r.postalCode ?? null,
    country: r.country ?? null,
    latitude: r.latitude ?? null,
    longitude: r.longitude ?? null,
    phone: r.phone ?? null,
    price_range: r.priceRange ?? null,
    payment_accepted: r.paymentAccepted ?? null,
    image_url: firstImage(r.imageUrl ?? undefined),
    cuisine: r.cuisine ?? null,
    rating: r.rating ?? null,
    rating_count: r.ratingCount ?? null,
    user_location: opts.userLocation ?? null,
    requested_max_reviews: opts.requestedMaxReviews ?? null,
    scrape_errors: payload.errors ?? {},
    scraped_at: new Date().toISOString(),
  }
}

export function mapScrapeToReviewRows(
  restaurantId: string,
  payload: ZomatoScrapePayload
): ReviewRow[] {
  return payload.reviews.map((rev, i) => ({
    restaurant_id: restaurantId,
    author: rev.author,
    review_url: rev.reviewUrl,
    body: rev.description,
    rating: rev.rating,
    position: i,
  }))
}

export function mapScrapeToMenuItemRows(
  restaurantId: string,
  payload: ZomatoScrapePayload
): MenuItemRow[] {
  return payload.menuItems.map((m, i) => ({
    restaurant_id: restaurantId,
    name: m.name,
    description: m.description,
    category: m.category,
    price: m.price,
    tags: m.tags,
    position: i,
  }))
}
