"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRestaurant, generateMockRestaurantData, type BCGItem } from "@/components/restaurant/restaurant-context"
import {
  Star,
  DollarSign,
  HelpCircle,
  Trash2,
  TrendingUp,
  MessageSquare,
  RefreshCw,
  Sparkles,
} from "lucide-react"
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ZAxis,
} from "recharts"

function BCGQuadrant({
  title,
  icon: Icon,
  items,
  color,
  bgColor,
  description,
  salesMetricLabel,
}: {
  title: string
  icon: React.ElementType
  items: BCGItem[]
  color: string
  bgColor: string
  description: string
  /** "sales index" when from Groq, else "mentions" */
  salesMetricLabel: string
}) {
  return (
    <Card className="framework-card h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg ${bgColor} flex items-center justify-center`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            {title}
          </div>
          <Badge variant="secondary" className="text-xs">{items.length}</Badge>
        </CardTitle>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px] pr-3">
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-secondary/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">{item.name}</span>
                  <Badge variant="outline" className={`text-xs ${color}`}>
                    {item.mentions} {salesMetricLabel}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {item.growth > 0 ? '+' : ''}{item.growth}% growth
                  </span>
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" />
                    {item.marketShare}% share
                  </span>
                </div>
                {item.sources[0] && (
                  <div className="text-xs text-muted-foreground italic">
                    "{item.sources[0].text.slice(0, 60)}..."
                  </div>
                )}
              </div>
            ))}
            {items.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No items in this category</p>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

async function fetchBcgFromGroq(restaurant: {
  name: string
  location: string
  zomatoScrape?: { payload?: { menuItems?: { name?: string | null; category?: string | null; price?: string | null }[] } }
}): Promise<{ items: BCGItem[]; note: string | null }> {
  const menuItems =
    restaurant.zomatoScrape?.payload?.menuItems?.map((m) => ({
      name: String(m?.name ?? "").trim(),
      category: m?.category ?? null,
      price: m?.price ?? null,
    })).filter((m) => m.name.length > 0) ?? []

  const res = await fetch("/api/bcg/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      restaurantName: restaurant.name,
      location: restaurant.location,
      menuItems: menuItems.length > 0 ? menuItems : undefined,
    }),
  })
  const data = (await res.json()) as {
    ok?: boolean
    items?: BCGItem[]
    error?: string
    note?: string
  }
  if (!res.ok || !data.ok || !Array.isArray(data.items)) {
    throw new Error(data.error || "BCG analysis failed")
  }
  return { items: data.items, note: data.note || null }
}

export default function BCGPage() {
  const { restaurant, setRestaurant } = useRestaurant()
  const restaurantRef = useRef(restaurant)
  restaurantRef.current = restaurant
  const [groqMatrix, setGroqMatrix] = useState<BCGItem[] | null>(null)
  const [groqLoading, setGroqLoading] = useState(false)
  const [groqError, setGroqError] = useState<string | null>(null)
  const [groqNote, setGroqNote] = useState<string | null>(null)

  const runGroqBcg = useCallback(async () => {
    const r = restaurantRef.current
    if (!r) return
    setGroqLoading(true)
    setGroqError(null)
    setGroqNote(null)
    try {
      const { items, note } = await fetchBcgFromGroq(r)
      setGroqMatrix(items)
      setGroqNote(note)
    } catch (e) {
      setGroqError(e instanceof Error ? e.message : "BCG analysis failed")
      setGroqMatrix(null)
    } finally {
      setGroqLoading(false)
    }
  }, [])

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

  useEffect(() => {
    if (!restaurant) return
    void runGroqBcg()
  }, [restaurant?.name, restaurant?.location, restaurant?.zomatoScrape?.scrapedAt, runGroqBcg])

  const matrix = useMemo(() => groqMatrix ?? restaurant?.bcgMatrix ?? [], [groqMatrix, restaurant?.bcgMatrix])
  const fromGroq = groqMatrix !== null && groqMatrix.length > 0
  const metricLabel = fromGroq ? "sales index" : "mentions"

  if (!restaurant) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-56px)]">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  const stars = matrix.filter((i) => i.category === "star").slice(0, 3)
  const cashCows = matrix.filter((i) => i.category === "cashCow").slice(0, 3)
  const questionMarks = matrix.filter((i) => i.category === "questionMark").slice(0, 3)
  const dogs = matrix.filter((i) => i.category === "dog").slice(0, 3)

  const scatterData = matrix.map((item) => ({
    x: item.marketShare,
    y: item.growth,
    z: item.mentions,
    name: item.name,
    category: item.category,
  }))

  const COLORS: Record<string, string> = {
    star: '#f59e0b',
    cashCow: '#10b981',
    questionMark: '#8b5cf6',
    dog: '#6b7280',
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">BCG Matrix</h1>
          <p className="text-muted-foreground">
            Top 3 menu items per quadrant by estimated sales (Groq). Bubble size reflects sales index; axes use growth vs
            share.
          </p>
          {groqNote && (
            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">{groqNote}</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="w-fit gap-1">
            <Sparkles className="w-3 h-3" />
            {fromGroq ? "Groq menu + sales" : "Sample data"}
          </Badge>
          <Badge variant="secondary" className="w-fit">
            {matrix.length} items
          </Badge>
          <Button type="button" variant="outline" size="sm" disabled={groqLoading} onClick={() => void runGroqBcg()}>
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${groqLoading ? "animate-spin" : ""}`} />
            Refresh AI
          </Button>
        </div>
      </div>
      {groqError && (
        <p className="text-sm text-destructive">
          {groqError} — showing embedded sample matrix until analysis succeeds.
        </p>
      )}

      {/* Scatter Plot */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Growth-Share Matrix</CardTitle>
          <CardDescription className="text-xs">
            X-axis: Market Share (%) | Y-axis: Growth Rate (%) | Bubble size: {fromGroq ? "Sales index" : "Mentions"}
            {groqLoading ? " · loading…" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis 
                  type="number" 
                  dataKey="x" 
                  name="Market Share" 
                  unit="%" 
                  domain={[0, 50]}
                  tick={{ fill: '#666', fontSize: 10 }}
                  label={{ value: 'Market Share (%)', position: 'bottom', fill: '#666', fontSize: 10 }}
                />
                <YAxis 
                  type="number" 
                  dataKey="y" 
                  name="Growth" 
                  unit="%" 
                  domain={[-20, 100]}
                  tick={{ fill: '#666', fontSize: 10 }}
                  label={{ value: 'Growth (%)', angle: -90, position: 'left', fill: '#666', fontSize: 10 }}
                />
                <ZAxis type="number" dataKey="z" range={[50, 400]} name="Mentions" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a2e', 
                    border: '1px solid #333',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'x' ? `${value}%` : name === 'y' ? `${value}%` : value,
                    name === 'x' ? 'Market Share' : name === 'y' ? 'Growth' : 'Mentions'
                  ]}
                />
                <Scatter data={scatterData}>
                  {scatterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.category]} />
                  ))}
                </Scatter>
                
                {/* Quadrant lines */}
                <line x1="25" y1="0" x2="25" y2="100" stroke="#444" strokeDasharray="5 5" />
                <line x1="0" y1="20" x2="50" y2="20" stroke="#444" strokeDasharray="5 5" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
          
          {/* Legend */}
          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-xs text-muted-foreground">Stars</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-xs text-muted-foreground">Cash Cows</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500" />
              <span className="text-xs text-muted-foreground">Question Marks</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-500" />
              <span className="text-xs text-muted-foreground">Dogs</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* BCG Quadrants */}
      <div className="grid md:grid-cols-2 gap-4">
        <BCGQuadrant
          title="Stars"
          icon={Star}
          items={stars}
          color="text-amber-400"
          bgColor="bg-amber-500/20"
          description="High growth, high market share — top 3 by sales"
          salesMetricLabel={metricLabel}
        />
        <BCGQuadrant
          title="Cash Cows"
          icon={DollarSign}
          items={cashCows}
          color="text-emerald-400"
          bgColor="bg-emerald-500/20"
          description="Low growth, high share — top 3 by sales"
          salesMetricLabel={metricLabel}
        />
        <BCGQuadrant
          title="Question Marks"
          icon={HelpCircle}
          items={questionMarks}
          color="text-purple-400"
          bgColor="bg-purple-500/20"
          description="High growth, low share — top 3 by sales"
          salesMetricLabel={metricLabel}
        />
        <BCGQuadrant
          title="Dogs"
          icon={Trash2}
          items={dogs}
          color="text-gray-400"
          bgColor="bg-gray-500/20"
          description="Low growth, low share — top 3 by sales"
          salesMetricLabel={metricLabel}
        />
      </div>

      {/* Strategic Recommendations */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Menu Strategy Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stars.length > 0 && (
              <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <h4 className="font-medium text-amber-400 mb-2">Stars: {stars.map(s => s.name).join(', ')}</h4>
                <p className="text-sm text-muted-foreground">
                  These are your winning items. Continue investing in quality and promotion. Consider creating variations or combo meals featuring these items.
                </p>
              </div>
            )}
            {cashCows.length > 0 && (
              <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <h4 className="font-medium text-emerald-400 mb-2">Cash Cows: {cashCows.map(s => s.name).join(', ')}</h4>
                <p className="text-sm text-muted-foreground">
                  Reliable revenue generators. Maintain quality but minimize additional investment. Use profits to fund Stars and promising Question Marks.
                </p>
              </div>
            )}
            {questionMarks.length > 0 && (
              <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                <h4 className="font-medium text-purple-400 mb-2">Question Marks: {questionMarks.map(s => s.name).join(', ')}</h4>
                <p className="text-sm text-muted-foreground">
                  These items show growth potential. Analyze customer feedback closely to decide: invest more to capture market share, or pivot the concept.
                </p>
              </div>
            )}
            {dogs.length > 0 && (
              <div className="p-4 rounded-lg bg-gray-500/10 border border-gray-500/20">
                <h4 className="font-medium text-gray-400 mb-2">Dogs: {dogs.map(s => s.name).join(', ')}</h4>
                <p className="text-sm text-muted-foreground">
                  Consider removing or significantly revamping these items. They consume resources without generating proportional returns.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
