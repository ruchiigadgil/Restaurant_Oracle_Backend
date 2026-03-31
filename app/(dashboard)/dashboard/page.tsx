"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRestaurant, generateMockRestaurantData, type SourcedInsight, type SourceConfidence } from "@/components/restaurant/restaurant-context"
import { ZomatoScrapeOverview } from "@/components/dashboard/zomato-scrape-overview"
import {
  ExternalLink,
  Target,
  AlertTriangle,
  Lightbulb,
  Shield,
  Zap,
} from "lucide-react"

function ConfidenceBadge({ confidence }: { confidence: SourceConfidence }) {
  const styles = {
    high: "confidence-high",
    medium: "confidence-medium",
    low: "confidence-low",
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles[confidence]}`}>
      {confidence.charAt(0).toUpperCase() + confidence.slice(1)}
    </span>
  )
}

function InsightCard({ insight, type }: { insight: SourcedInsight; type: "strength" | "weakness" | "opportunity" | "threat" }) {
  const colors = {
    strength: "border-l-emerald-500",
    weakness: "border-l-red-500",
    opportunity: "border-l-blue-500",
    threat: "border-l-amber-500",
  }

  return (
    <div className={`p-3 rounded-lg bg-secondary/50 border-l-2 ${colors[type]} space-y-2`}>
      <p className="text-sm text-foreground">{insight.text}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ConfidenceBadge confidence={insight.confidence} />
          <span className="text-xs text-muted-foreground">{insight.platform}</span>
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

function SWOTQuadrant({
  title,
  icon: Icon,
  insights,
  type,
  color,
}: {
  title: string
  icon: React.ElementType
  insights: SourcedInsight[]
  type: "strength" | "weakness" | "opportunity" | "threat"
  color: string
}) {
  return (
    <Card className="framework-card h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
            <Icon className="w-4 h-4 text-foreground" />
          </div>
          {title}
          <Badge variant="secondary" className="ml-auto text-xs">
            {insights.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px] pr-3">
          <div className="space-y-3">
            {insights.map((insight, idx) => (
              <InsightCard key={idx} insight={insight} type={type} />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const { restaurant, setRestaurant } = useRestaurant()
  const liveSwotLoadedRef = useRef<string | null>(null)

  useEffect(() => {
    if (!restaurant) {
      const mockData = generateMockRestaurantData(
        "Paradise Biryani",
        "https://zomato.com/paradise-biryani",
        "Hyderabad, India",
        {
          start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          end: new Date().toISOString().split("T")[0],
        }
      )
      setRestaurant(mockData)
    }
  }, [restaurant, setRestaurant])

  useEffect(() => {
    if (!restaurant?.name) return
    if (liveSwotLoadedRef.current === restaurant.name) return

    const toInsight = (
      text: string,
      type: "strength" | "weakness" | "opportunity" | "threat"
    ): SourcedInsight => ({
      text,
      source: "Groq Social Insights",
      sourceUrl: "",
      confidence: type === "strength" || type === "weakness" ? "high" : "medium",
      platform: "google",
      date: new Date().toISOString(),
    })

    const loadLiveSwot = async () => {
      try {
        const res = await fetch("/api/social/insights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ restaurantName: restaurant.name }),
        })
        const data = await res.json()
        if (!res.ok || !data?.ok) return

        const strengths = Array.isArray(data.strengths)
          ? data.strengths.slice(0, 4).map((t: string) => toInsight(t, "strength"))
          : []
        const weaknesses = Array.isArray(data.weaknesses)
          ? data.weaknesses.slice(0, 4).map((t: string) => toInsight(t, "weakness"))
          : []
        const opportunities = Array.isArray(data.opportunities)
          ? data.opportunities.slice(0, 4).map((t: string) => toInsight(t, "opportunity"))
          : []
        const threats = Array.isArray(data.threats)
          ? data.threats.slice(0, 4).map((t: string) => toInsight(t, "threat"))
          : []

        if (strengths.length || weaknesses.length || opportunities.length || threats.length) {
          liveSwotLoadedRef.current = restaurant.name
          setRestaurant({
            ...restaurant,
            swot: {
              strengths: strengths.length ? strengths : restaurant.swot.strengths,
              weaknesses: weaknesses.length ? weaknesses : restaurant.swot.weaknesses,
              opportunities: opportunities.length ? opportunities : restaurant.swot.opportunities,
              threats: threats.length ? threats : restaurant.swot.threats,
            },
          })
        }
      } catch {
        // Keep existing context values as fallback.
      }
    }

    void loadLiveSwot()
  }, [restaurant?.name, setRestaurant])

  if (!restaurant) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-56px)]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading analysis...</p>
        </div>
      </div>
    )
  }

  const scrapedName = restaurant.zomatoScrape?.payload.restaurant?.name?.trim()
  const headlineName = scrapedName || restaurant.name
  const headlineLocation =
    restaurant.zomatoScrape?.payload.restaurant?.address?.trim() ||
    restaurant.zomatoScrape?.userLocation?.trim() ||
    restaurant.location

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-foreground">{headlineName}</h1>
            {restaurant.zomatoScrape && (
              <Badge className="text-xs bg-emerald-600/90 hover:bg-emerald-600/90">Live Zomato data</Badge>
            )}
          </div>
          <p className="text-muted-foreground">
            {headlineLocation} • Analysis period: {restaurant.dateRange.start} to {restaurant.dateRange.end}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <a href={restaurant.zomatoUrl} target="_blank" rel="noopener noreferrer">
              View on Zomato <ExternalLink className="w-3 h-3 ml-2" />
            </a>
          </Button>
          <Button size="sm" asChild>
            <Link href="/actions">
              <Zap className="w-4 h-4 mr-2" />
              View Actions
            </Link>
          </Button>
        </div>
      </div>

      {restaurant.zomatoScrape && <ZomatoScrapeOverview bundle={restaurant.zomatoScrape} />}

      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">SWOT Analysis</h2>
            <p className="text-sm text-muted-foreground">Real-time strategic assessment from all data sources</p>
          </div>
          <Badge variant="outline" className="text-xs">
            {restaurant.swot.strengths.length +
              restaurant.swot.weaknesses.length +
              restaurant.swot.opportunities.length +
              restaurant.swot.threats.length}{" "}
            Insights
          </Badge>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <SWOTQuadrant
            title="Strengths"
            icon={Shield}
            insights={restaurant.swot.strengths}
            type="strength"
            color="bg-emerald-500/20"
          />
          <SWOTQuadrant
            title="Weaknesses"
            icon={AlertTriangle}
            insights={restaurant.swot.weaknesses}
            type="weakness"
            color="bg-red-500/20"
          />
          <SWOTQuadrant
            title="Opportunities"
            icon={Lightbulb}
            insights={restaurant.swot.opportunities}
            type="opportunity"
            color="bg-blue-500/20"
          />
          <SWOTQuadrant
            title="Threats"
            icon={Target}
            insights={restaurant.swot.threats}
            type="threat"
            color="bg-amber-500/20"
          />
        </div>
      </div>
    </div>
  )
}
