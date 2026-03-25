import type { Competitor } from "@/components/restaurant/restaurant-context"
import { haversineKm } from "@/lib/haversine"

/** Destination point given start (deg), distance (km), bearing (radians, clockwise from north). */
export function destinationFromKm(
  lat: number,
  lng: number,
  distanceKm: number,
  bearingRad: number
): { lat: number; lng: number } {
  const R = 6371
  const δ = distanceKm / R
  const φ1 = (lat * Math.PI) / 180
  const λ1 = (lng * Math.PI) / 180
  const φ2 = Math.asin(Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(bearingRad))
  const λ2 =
    λ1 +
    Math.atan2(
      Math.sin(bearingRad) * Math.sin(δ) * Math.cos(φ1),
      Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2)
    )
  let lat2 = (φ2 * 180) / Math.PI
  let lng2 = (λ2 * 180) / Math.PI
  if (lng2 > 180) lng2 -= 360
  if (lng2 < -180) lng2 += 360
  return { lat: lat2, lng: lng2 }
}

/**
 * Map pins: either keep geocoded discovery coords (Groq + Nominatim) or place mock competitors
 * around the real outlet using each row's `distance` (km) so markers match the 3 km circle.
 */
export function alignCompetitorsForMap(
  anchor: { lat: number; lng: number },
  competitors: Competitor[],
  fromGeocodedDiscovery: boolean
): Competitor[] {
  if (competitors.length === 0) return []

  if (fromGeocodedDiscovery) {
    return competitors.map((c) => ({
      ...c,
      distance: haversineKm(anchor.lat, anchor.lng, c.lat, c.lng),
    }))
  }

  const n = competitors.length
  return competitors.map((c, i) => {
    const km = Math.min(Math.max(c.distance, 0.12), 2.95)
    const bearing = (i / n) * 2 * Math.PI - Math.PI / 2
    const { lat, lng } = destinationFromKm(anchor.lat, anchor.lng, km, bearing)
    const d = haversineKm(anchor.lat, anchor.lng, lat, lng)
    return { ...c, lat, lng, distance: d }
  })
}
