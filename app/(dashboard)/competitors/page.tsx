"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import {
  useRestaurant,
  generateMockRestaurantData,
  type Competitor,
  type RestaurantData,
  type SourcedInsight,
  type SourceConfidence,
} from "@/components/restaurant/restaurant-context"
import { pickFiniteCoord } from "@/lib/geo"
import { alignCompetitorsForMap } from "@/lib/map-competitors"
import {
  MapPin,
  Star,
  TrendingUp,
  ExternalLink,
  Plus,
  Navigation,
  Target,
  BarChart3,
  Users,
  Award,
  Shield,
  Package,
  DollarSign,
  Megaphone,
  RefreshCw,
  Sparkles,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

const CompetitorLeafletMap = dynamic(
  () => import("@/components/competitors/competitor-leaflet-map").then((m) => m.CompetitorLeafletMap),
  { ssr: false, loading: () => <div className="h-[400px] w-full animate-pulse rounded-xl bg-muted" /> }
)

/** Prefer Zomato JSON-LD geo from scrape, then top-level lat/lng on RestaurantData */
function getRestaurantAnchor(r: RestaurantData): { lat: number; lng: number } | null {
  const p = r.zomatoScrape?.payload?.restaurant
  const lat = pickFiniteCoord(p?.latitude) ?? pickFiniteCoord(r.lat)
  const lng = pickFiniteCoord(p?.longitude) ?? pickFiniteCoord(r.lng)
  if (lat !== undefined && lng !== undefined) {
    return { lat, lng }
  }
  return null
}

async function discoverCompetitorsClient(
  restaurant: RestaurantData,
  anchor: { lat: number; lng: number },
  signal?: AbortSignal
): Promise<{ competitors: Competitor[]; warning: string | null }> {
  const res = await fetch("/api/competitors/discover", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      restaurantName: restaurant.name,
      lat: anchor.lat,
      lng: anchor.lng,
      location: restaurant.location,
    }),
    signal,
  })
  const data = (await res.json()) as {
    ok?: boolean
    competitors?: Competitor[]
    error?: string
    warning?: string
    note?: string
  }
  if (!res.ok) {
    throw new Error(data.error || res.statusText)
  }
  if (!data.ok || !Array.isArray(data.competitors)) {
    throw new Error("Invalid discover response")
  }
  const msg = data.warning || data.note || null
  return { competitors: data.competitors, warning: msg }
}

// 4P's Components
function ConfidenceBadge({ confidence }: { confidence: SourceConfidence }) {
  const styles = {
    high: "bg-emerald-500/20 text-emerald-400",
    medium: "bg-amber-500/20 text-amber-400",
    low: "bg-red-500/20 text-red-400",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[confidence]}`}>
      {confidence.charAt(0).toUpperCase() + confidence.slice(1)}
    </span>
  )
}

function InsightItem({ insight }: { insight: SourcedInsight }) {
  return (
    <div className="p-3 rounded-lg bg-secondary/50 space-y-2">
      <p className="text-sm text-foreground">{insight.text}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ConfidenceBadge confidence={insight.confidence} />
          <Badge variant="outline" className="text-xs capitalize">{insight.platform}</Badge>
        </div>
        <a 
          href={insight.sourceUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-xs text-primary hover:underline flex items-center gap-1"
        >
          Source <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  )
}

function FourPCard({ 
  title, 
  icon: Icon, 
  insights, 
  color,
  score,
  description,
}: { 
  title: string
  icon: React.ElementType
  insights: SourcedInsight[]
  color: string
  score: number
  description: string
}) {
  return (
    <Card className="framework-card h-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
              <Icon className="w-5 h-5 text-foreground" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold">{title}</CardTitle>
              <CardDescription className="text-xs">{description}</CardDescription>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-foreground">{score}%</div>
            <div className="text-xs text-muted-foreground">Score</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <Progress value={score} className="h-2" />
        </div>
        <ScrollArea className="h-[180px] pr-3">
          <div className="space-y-3">
            {insights.map((insight, idx) => (
              <InsightItem key={idx} insight={insight} />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export default function CompetitorsPage() {
  const { restaurant, setRestaurant } = useRestaurant()
  const [selectedCompetitor, setSelectedCompetitor] = useState<string | null>(null)
  const [radiusFilter, setRadiusFilter] = useState<string>("all")
  const [newCompetitorUrl, setNewCompetitorUrl] = useState("")
  /** undefined = discovery not finished; [] = finished with no geocoded pins (fallback to mock) */
  const [liveCompetitors, setLiveCompetitors] = useState<Competitor[] | undefined>(undefined)
  const [discoverLoading, setDiscoverLoading] = useState(false)
  const [discoverError, setDiscoverError] = useState<string | null>(null)

  const anchor = useMemo(() => (restaurant ? getRestaurantAnchor(restaurant) : null), [restaurant])

  const restaurantRef = useRef(restaurant)
  restaurantRef.current = restaurant
  const anchorRef = useRef(anchor)
  anchorRef.current = anchor

  const discoverKey = useMemo(
    () =>
      `${restaurant?.name ?? ""}|${restaurant?.location ?? ""}|${anchor?.lat ?? ""}|${anchor?.lng ?? ""}`,
    [restaurant?.name, restaurant?.location, anchor?.lat, anchor?.lng]
  )

  const runDiscover = useCallback(async (signal?: AbortSignal) => {
    const r = restaurantRef.current
    const a = anchorRef.current
    if (!r || !a) return
    setDiscoverLoading(true)
    setDiscoverError(null)
    try {
      const { competitors, warning } = await discoverCompetitorsClient(r, a, signal)
      if (signal?.aborted) return
      setLiveCompetitors(competitors)
      setDiscoverError(warning)
    } catch (e) {
      if (signal?.aborted) return
      setDiscoverError(e instanceof Error ? e.message : "Discovery failed")
      setLiveCompetitors([])
    } finally {
      if (!signal?.aborted) setDiscoverLoading(false)
    }
  }, [])

  /** Real-time: Groq + geocoding when coordinates exist; clears live list when name/location/coords change */
  useEffect(() => {
    if (!anchor) {
      setLiveCompetitors(undefined)
      return
    }
    setLiveCompetitors(undefined)
    const ac = new AbortController()
    void runDiscover(ac.signal)
    return () => ac.abort()
  }, [discoverKey, anchor, runDiscover])

  useEffect(() => {
    if (!restaurant) {
      const mockData = generateMockRestaurantData(
        "Paradise Biryani",
        "https://zomato.com/paradise-biryani",
        "Hyderabad, India",
        { 
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], 
          end: new Date().toISOString().split('T')[0] 
        }
      )
      setRestaurant(mockData)
    }
  }, [restaurant, setRestaurant])

  const baseCompetitors = useMemo(() => {
    if (!restaurant) return [] as Competitor[]
    if (anchor && liveCompetitors === undefined) return []
    if (liveCompetitors === undefined) return restaurant.competitors
    if (liveCompetitors.length > 0) return liveCompetitors
    return restaurant.competitors
  }, [liveCompetitors, restaurant, anchor])

  const filteredCompetitors = useMemo(() => {
    if (radiusFilter === "all") return baseCompetitors
    const km = Number.parseFloat(radiusFilter)
    return baseCompetitors.filter((c) => c.distance <= km)
  }, [baseCompetitors, radiusFilter])

  useEffect(() => {
    if (filteredCompetitors.length === 0) {
      setSelectedCompetitor(null)
      return
    }
    setSelectedCompetitor((prev) => {
      if (prev && filteredCompetitors.some((c) => c.name === prev)) return prev
      return filteredCompetitors[0]?.name ?? null
    })
  }, [filteredCompetitors])

  /** Groq + Nominatim pins vs mock rows placed around scraped outlet */
  const hasGeocodedPins = liveCompetitors !== undefined && liveCompetitors.length > 0

  const competitorsForMap = useMemo(() => {
    if (!anchor) return []
    return alignCompetitorsForMap(anchor, filteredCompetitors, hasGeocodedPins)
  }, [anchor, filteredCompetitors, hasGeocodedPins])

  const selectedCompetitorData = baseCompetitors.find((c) => c.name === selectedCompetitor)

  if (!restaurant) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-56px)]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading competitors...</p>
        </div>
      </div>
    )
  }

  // Comparison radar chart data
  const radarData = [
    { metric: 'Rating', you: restaurant.overallRating * 20, competitor: (selectedCompetitorData?.rating || 0) * 20 },
    { metric: 'Reviews', you: Math.min(100, (restaurant.totalReviews / 50)), competitor: Math.min(100, ((selectedCompetitorData?.reviewCount || 0) / 50)) },
    { metric: 'Sentiment', you: restaurant.sentimentScore, competitor: 70 + Math.random() * 15 },
    { metric: 'Service', you: 78, competitor: 72 + Math.random() * 10 },
    { metric: 'Value', you: 82, competitor: 75 + Math.random() * 10 },
    { metric: 'Ambiance', you: 85, competitor: 70 + Math.random() * 15 },
  ]

  // Comparison bar chart data
  const comparisonBarData = baseCompetitors.map((c) => ({
    name: c.name.split(" ")[0],
    rating: c.rating,
    reviews: c.reviewCount / 100,
  }))

  // Add your restaurant to comparison
  comparisonBarData.unshift({
    name: 'You',
    rating: restaurant.overallRating,
    reviews: restaurant.totalReviews / 100,
  })

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Competitor Analysis</h1>
          <p className="text-muted-foreground">
            Competitors refresh from Groq when your outlet location or name changes; map uses OpenStreetMap geocoding.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={radiusFilter} onValueChange={setRadiusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by radius" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Competitors</SelectItem>
              <SelectItem value="1">Within 1 km</SelectItem>
              <SelectItem value="2">Within 2 km</SelectItem>
              <SelectItem value="3">Within 3 km</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Map and Competitors Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Map Visualization */}
        <Card className="framework-card lg:col-span-2">
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <CardTitle className="text-sm font-medium flex items-center gap-2 flex-wrap">
                <Navigation className="w-4 h-4 text-primary" />
                Competitor Map
                {liveCompetitors !== undefined && liveCompetitors.length > 0 && (
                  <Badge variant="secondary" className="text-[10px] gap-1 font-normal">
                    <Sparkles className="w-3 h-3" />
                    Groq + OpenStreetMap
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="text-xs">
                {discoverLoading && anchor && liveCompetitors === undefined
                  ? "Analyzing competitors with Groq…"
                  : `${filteredCompetitors.length} competitors within ${radiusFilter === "all" ? "3" : radiusFilter} km · outlet uses scraped coordinates`}
                {!hasGeocodedPins && anchor && !discoverLoading ? " · competitor pins placed by distance around your location" : ""}
                {discoverLoading && !(anchor && liveCompetitors === undefined) ? " · refreshing…" : ""}
              </CardDescription>
            </div>
            {anchor && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                disabled={discoverLoading}
                onClick={() => {
                  if (!restaurant || !anchor) return
                  void runDiscover()
                }}
              >
                <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${discoverLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            )}
          </CardHeader>
          {discoverError && (
            <div className="px-6 pb-0 text-xs text-amber-600 dark:text-amber-400">{discoverError}</div>
          )}
          <CardContent>
            {(() => {
              const mapAnchor = getRestaurantAnchor(restaurant)
              const mapRadiusKm = radiusFilter === "all" ? 3 : Number.parseFloat(radiusFilter)
              if (!mapAnchor) {
                return (
                  <div className="flex h-[400px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border px-4 text-center text-sm text-muted-foreground">
                    <MapPin className="h-8 w-8 opacity-50" />
                    <p>Set restaurant coordinates (or run a Zomato scrape that returns latitude/longitude) to show the real map.</p>
                  </div>
                )
              }
              return (
                <CompetitorLeafletMap
                  key={`${mapAnchor.lat.toFixed(6)}-${mapAnchor.lng.toFixed(6)}`}
                  restaurantName={restaurant.name}
                  restaurantLat={mapAnchor.lat}
                  restaurantLng={mapAnchor.lng}
                  competitors={competitorsForMap}
                  selectedCompetitor={selectedCompetitor}
                  radiusKm={mapRadiusKm}
                />
              )
            })()}
          </CardContent>
        </Card>

        {/* Add Competitor */}
        <Card className="framework-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Add Competitor</CardTitle>
            <CardDescription className="text-xs">Enter a Zomato URL to add a competitor for comparison</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="https://zomato.com/restaurant-url"
              value={newCompetitorUrl}
              onChange={(e) => setNewCompetitorUrl(e.target.value)}
              className="bg-background/50"
            />
            <Button className="w-full" size="sm" disabled={!newCompetitorUrl}>
              <Plus className="w-4 h-4 mr-2" />
              Add Competitor
            </Button>
            
            <div className="pt-4 border-t border-border">
              <h4 className="text-xs font-medium text-foreground mb-3">Quick Stats</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Avg. Competitor Rating</span>
                  <span className="text-sm font-medium text-foreground">
                    {baseCompetitors.length
                      ? (baseCompetitors.reduce((a, b) => a + b.rating, 0) / baseCompetitors.length).toFixed(1)
                      : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Your Rating</span>
                  <span className="text-sm font-medium text-primary">
                    {restaurant.overallRating.toFixed(1)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Closest Competitor</span>
                  <span className="text-sm font-medium text-foreground">
                    {baseCompetitors.length
                      ? `${Math.min(...baseCompetitors.map((c) => c.distance)).toFixed(1)} km`
                      : "—"}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Groq-identified competitors: strengths + Zomato (below map row) */}
        {hasGeocodedPins && (
          <Card className="framework-card lg:col-span-3">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2 flex-wrap">
                <Sparkles className="w-4 h-4 text-primary" />
                Groq-identified competitors
              </CardTitle>
              <CardDescription className="text-xs">
                Strengths from AI discovery; Zomato opens a search for this outlet name (refine on Zomato if needed).
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-border rounded-lg border border-border/60 bg-secondary/20">
                {filteredCompetitors.map((c, idx) => (
                  <div
                    key={`groq-${c.name}-${c.lat}-${c.lng}-${idx}`}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium text-foreground">{c.name}</h3>
                        <Badge variant="outline" className="text-[10px] font-normal">
                          {c.distance.toFixed(1)} km
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1">
                          <Shield className="w-3 h-3 text-emerald-400" />
                          Strengths
                        </p>
                        <ul className="flex flex-wrap gap-1.5 list-none m-0 p-0">
                          {c.strengths.map((s, i) => (
                            <li key={i}>
                              <Badge
                                variant="outline"
                                className="text-xs font-normal bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                              >
                                {s}
                              </Badge>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-primary hover:bg-secondary sm:self-center"
                    >
                      Open on Zomato
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Detailed Comparison */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview Comparison</TabsTrigger>
          <TabsTrigger value="detailed">Detailed Analysis</TabsTrigger>
          <TabsTrigger value="four-ps">4 P's Marketing Mix</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Rating Comparison Bar Chart */}
            <Card className="framework-card">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Rating Comparison</CardTitle>
                <CardDescription className="text-xs">How you stack up against local competitors</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonBarData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                      <XAxis type="number" domain={[0, 5]} tick={{ fill: '#666', fontSize: 10 }} />
                      <YAxis dataKey="name" type="category" tick={{ fill: '#666', fontSize: 10 }} width={60} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1a1a2e', 
                          border: '1px solid #333',
                          borderRadius: '8px',
                          fontSize: '12px'
                        }} 
                      />
                      <Bar dataKey="rating" fill="#10b981" radius={[0, 4, 4, 0]}>
                        {comparisonBarData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#666'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Radar Comparison */}
            {selectedCompetitorData && (
              <Card className="framework-card">
                <CardHeader>
                  <CardTitle className="text-sm font-medium">
                    Comparison: You vs {selectedCompetitorData.name}
                  </CardTitle>
                  <CardDescription className="text-xs">Multi-dimensional performance comparison</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#333" />
                        <PolarAngleAxis dataKey="metric" tick={{ fill: '#666', fontSize: 10 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#666', fontSize: 8 }} />
                        <Radar name="You" dataKey="you" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
                        <Radar name={selectedCompetitorData.name} dataKey="competitor" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1a1a2e', 
                            border: '1px solid #333',
                            borderRadius: '8px',
                            fontSize: '12px'
                          }} 
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {!selectedCompetitorData && (
              <Card className="framework-card flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium text-foreground mb-2">No competitor to compare</h3>
                  <p className="text-sm text-muted-foreground">
                    Add competitors via discovery or widen your radius filter.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-4">
          {selectedCompetitorData ? (
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Your SWOT vs Competitor */}
              <Card className="framework-card">
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-primary">Your Advantages</CardTitle>
                  <CardDescription className="text-xs">Areas where you outperform {selectedCompetitorData.name}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[200px]">
                    <div className="space-y-2">
                      {restaurant.swot.strengths.slice(0, 4).map((strength, idx) => (
                        <div key={idx} className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                          <p className="text-sm text-foreground">{strength.text}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline" className="text-xs capitalize">{strength.platform}</Badge>
                            <span className="text-xs text-muted-foreground">vs competitor weakness</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card className="framework-card">
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-amber-400">Competitor Advantages</CardTitle>
                  <CardDescription className="text-xs">Areas where {selectedCompetitorData.name} outperforms you</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[200px]">
                    <div className="space-y-2">
                      {selectedCompetitorData.strengths.map((strength, idx) => (
                        <div key={idx} className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                          <p className="text-sm text-foreground">{strength}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">Competitor Strength</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card className="framework-card lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Strategic Recommendations</CardTitle>
                  <CardDescription className="text-xs">Based on competitive analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-secondary/50">
                      <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                        <Target className="w-4 h-4 text-primary" />
                        Defend
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        Maintain your strengths in authentic cuisine and fast delivery to defend against {selectedCompetitorData.name}'s growing presence.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-secondary/50">
                      <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                        Attack
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        Capitalize on competitor weakness in {selectedCompetitorData.weaknesses[0]} by highlighting your superior offering.
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-secondary/50">
                      <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                        <Award className="w-4 h-4 text-amber-400" />
                        Differentiate
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        Focus on unique value propositions that neither you nor competitors currently offer in this market.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="framework-card">
              <CardContent className="py-16 text-center">
                <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No Competitor Selected</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Select a competitor from the cards above to see detailed side-by-side analysis and strategic recommendations.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="four-ps" className="space-y-6">
          {/* 4P's Radar Chart */}
          <Card className="framework-card">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-medium">Marketing Mix Overview</CardTitle>
                  <CardDescription className="text-xs">Visual representation of your 4 P's performance</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                  <span className="text-lg font-semibold text-foreground">
                    Overall Score: {Math.round((85 + 78 + 82 + 75) / 4)}%
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={[
                    { metric: 'Product', value: 85 },
                    { metric: 'Price', value: 78 },
                    { metric: 'Place', value: 82 },
                    { metric: 'Promotion', value: 75 },
                  ]}>
                    <PolarGrid stroke="#333" />
                    <PolarAngleAxis dataKey="metric" tick={{ fill: '#999', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#666', fontSize: 10 }} />
                    <Radar
                      name="Score"
                      dataKey="value"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.3}
                      strokeWidth={2}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1a1a2e', 
                        border: '1px solid #333',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }} 
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* 4 P's Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            <FourPCard
              title="Product"
              icon={Package}
              insights={restaurant.fourPs.product}
              color="bg-emerald-500/20"
              score={85}
              description="Food quality, menu variety, presentation"
            />
            <FourPCard
              title="Price"
              icon={DollarSign}
              insights={restaurant.fourPs.price}
              color="bg-amber-500/20"
              score={78}
              description="Value perception, pricing strategy"
            />
            <FourPCard
              title="Place"
              icon={MapPin}
              insights={restaurant.fourPs.place}
              color="bg-blue-500/20"
              score={82}
              description="Location, ambiance, accessibility"
            />
            <FourPCard
              title="Promotion"
              icon={Megaphone}
              insights={restaurant.fourPs.promotion}
              color="bg-pink-500/20"
              score={75}
              description="Marketing, social media, brand visibility"
            />
          </div>

          {/* Recommendations */}
          <Card className="framework-card">
            <CardHeader>
              <CardTitle className="text-sm font-medium">Optimization Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-secondary/50">
                  <h4 className="font-medium text-emerald-400 mb-2">Product</h4>
                  <p className="text-xs text-muted-foreground">
                    Continue focusing on signature dishes. Consider expanding healthy options based on social trends.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50">
                  <h4 className="font-medium text-amber-400 mb-2">Price</h4>
                  <p className="text-xs text-muted-foreground">
                    Introduce more combo meals to increase perceived value. Review delivery pricing strategy.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50">
                  <h4 className="font-medium text-blue-400 mb-2">Place</h4>
                  <p className="text-xs text-muted-foreground">
                    Address parking concerns. Consider expanding delivery radius to capture more market.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-secondary/50">
                  <h4 className="font-medium text-pink-400 mb-2">Promotion</h4>
                  <p className="text-xs text-muted-foreground">
                    Increase Instagram engagement. Explore influencer partnerships for broader reach.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
