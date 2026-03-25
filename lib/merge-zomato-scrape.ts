import type { RestaurantData } from "@/components/restaurant/restaurant-context"
import type { ZomatoScrapeBundle } from "@/lib/zomato-scrape-types"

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

  return {
    ...mock,
    name: r.name?.trim() || mock.name,
    zomatoUrl: r.url?.trim() || mock.zomatoUrl,
    location: (r.address || "").trim() || mock.location,
    overallRating: rating,
    totalReviews: total,
    zomatoScrape: bundle,
  }
}
