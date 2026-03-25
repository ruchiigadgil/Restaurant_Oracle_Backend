"use client"

import { useEffect, useMemo } from "react"
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap } from "react-leaflet"
import L from "leaflet"
import type { Competitor } from "@/components/restaurant/restaurant-context"
import "leaflet/dist/leaflet.css"

function fixLeafletDefaultIcons() {
  const proto = L.Icon.Default.prototype as L.Icon.Default & { _getIconUrl?: unknown }
  delete proto._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  })
}

function FitMapToPoints({ points }: { points: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) {
      map.setView(points[0], 14)
      return
    }
    const b = L.latLngBounds(points)
    map.fitBounds(b, { padding: [40, 40], maxZoom: 15 })
  }, [map, points])
  return null
}

function outletMarkerIcon() {
  return L.divIcon({
    className: "leaflet-marker-outlet",
    html: `<div style="width:20px;height:20px;background:#15803d;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35)"></div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  })
}

function competitorMarkerIcon(selected: boolean) {
  return L.divIcon({
    className: "leaflet-marker-competitor",
    html: `<div style="width:15px;height:15px;background:${selected ? "#22c55e" : "#86efac"};border-radius:50%;border:2px solid ${selected ? "#166534" : "#fff"};box-shadow:0 1px 5px rgba(0,0,0,0.3);transform:scale(${selected ? 1.2 : 1})"></div>`,
    iconSize: [15, 15],
    iconAnchor: [7, 7],
  })
}

export function CompetitorLeafletMap({
  restaurantName,
  restaurantLat,
  restaurantLng,
  competitors,
  selectedCompetitor,
  radiusKm = 3,
}: {
  restaurantName: string
  restaurantLat: number
  restaurantLng: number
  competitors: Competitor[]
  selectedCompetitor: string | null
  radiusKm?: number
}) {
  useEffect(() => {
    fixLeafletDefaultIcons()
  }, [])

  const center: [number, number] = [restaurantLat, restaurantLng]

  const boundsPoints = useMemo(() => {
    const pts: [number, number][] = [[restaurantLat, restaurantLng]]
    for (const c of competitors) {
      if (typeof c.lat === "number" && typeof c.lng === "number") {
        pts.push([c.lat, c.lng])
      }
    }
    return pts
  }, [restaurantLat, restaurantLng, competitors])

  const outletIcon = useMemo(() => outletMarkerIcon(), [])

  return (
    <div className="relative z-0 h-[400px] w-full overflow-hidden rounded-xl [&_.leaflet-container]:h-full [&_.leaflet-container]:w-full [&_.leaflet-container]:bg-muted">
      <MapContainer center={center} zoom={13} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitMapToPoints points={boundsPoints} />
        <Circle
          center={center}
          radius={radiusKm * 1000}
          pathOptions={{
            color: "#22c55e",
            fillColor: "#22c55e",
            fillOpacity: 0.08,
            weight: 2,
          }}
        />
        <Marker position={center} icon={outletIcon}>
          <Popup>
            <span className="font-semibold text-emerald-800">{restaurantName}</span>
            <div className="text-xs text-muted-foreground">Your outlet</div>
          </Popup>
        </Marker>
        {competitors.map((c, idx) => (
          <Marker
            key={`${c.name}-${c.lat.toFixed(5)}-${c.lng.toFixed(5)}-${idx}`}
            position={[c.lat, c.lng]}
            icon={competitorMarkerIcon(selectedCompetitor === c.name)}
          >
            <Popup>
              <span className="font-medium">{c.name}</span>
              <div className="text-xs text-muted-foreground">{c.distance.toFixed(1)} km · ★ {c.rating.toFixed(1)}</div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
