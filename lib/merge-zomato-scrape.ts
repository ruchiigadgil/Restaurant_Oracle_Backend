import type { RestaurantData } from "@/components/restaurant/restaurant-context"
import type { ZomatoScrapeBundle } from "@/lib/zomato-scrape-types"
import { pickFiniteCoord } from "@/lib/geo"

export function mergeZomatoScrapeIntoRestaurant(
  mock: RestaurantData,
  bundle: ZomatoScrapeBundle
): RestaurantData {
  const { payload } = bundle
  const r = payload.restaurant
  if (!r) {
    return { ...mock, zomatoScrape: bundle }
  }

  const rating =
    typeof r.rating === "number" && !Number.isNaN(r.rating)
      ? r.rating
      : mock.overallRating
  const total =
    typeof r.ratingCount === "number" && !Number.isNaN(r.ratingCount)
      ? r.ratingCount
      : mock.totalReviews

  const scrapedLat = pickFiniteCoord(r.latitude)
  const scrapedLng = pickFiniteCoord(r.longitude)

  return {
    ...mock,
    name: r.name?.trim() || mock.name,
    zomatoUrl: r.url?.trim() || mock.zomatoUrl,
    location: (r.address || "").trim() || mock.location,
    overallRating: rating,
    totalReviews: total,
    zomatoScrape: bundle,
    /** Map / Supabase: prefer JSON-LD geo from Zomato page over mock defaults */
    lat: scrapedLat !== undefined ? scrapedLat : mock.lat,
    lng: scrapedLng !== undefined ? scrapedLng : mock.lng,
  }
}
