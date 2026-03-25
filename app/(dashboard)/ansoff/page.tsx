"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRestaurant, generateMockRestaurantData, type SourcedInsight, type SourceConfidence } from "@/components/restaurant/restaurant-context"
import {
  Target,
  Package,
  Map,
  Rocket,
  ExternalLink,
  ArrowRight,
  Star,
  TrendingUp,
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

function AnsoffQuadrant({
  title,
  icon: Icon,
  insights,
  color,
  risk,
  description,
  strategies,
  isRecommended,
}: {
  title: string
  icon: React.ElementType
  insights: SourcedInsight[]
  color: string
  risk: "Low" | "Medium" | "High" | "Very High"
  description: string
  strategies: string[]
  isRecommended: boolean
}) {
  const riskColors = {
    "Low": "text-emerald-400",
    "Medium": "text-amber-400",
    "High": "text-orange-400",
    "Very High": "text-red-400",
  }

  return (
    <Card className={`framework-card h-full ${isRecommended ? 'ring-2 ring-primary' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
              <Icon className="w-5 h-5 text-foreground" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                {title}
                {isRecommended && (
                  <Badge className="text-xs bg-primary/20 text-primary border-primary/30">
                    <Star className="w-3 h-3 mr-1 fill-primary" />
                    Recommended
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="text-xs">{description}</CardDescription>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs text-muted-foreground">Risk Level:</span>
          <Badge variant="outline" className={`text-xs ${riskColors[risk]}`}>{risk}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Strategies */}
          <div>
            <h4 className="text-xs font-medium text-muted-foreground mb-2">Suggested Strategies:</h4>
            <ul className="space-y-1">
              {strategies.map((strategy, idx) => (
                <li key={idx} className="text-xs text-foreground flex items-start gap-2">
                  <ArrowRight className="w-3 h-3 mt-0.5 text-primary flex-shrink-0" />
                  {strategy}
                </li>
              ))}
            </ul>
          </div>

          {/* Insights */}
          <div>
            <h4 className="text-xs font-medium text-muted-foreground mb-2">Supporting Insights:</h4>
            <ScrollArea className="h-[120px] pr-3">
              <div className="space-y-2">
                {insights.map((insight, idx) => (
                  <div key={idx} className="p-2 rounded bg-secondary/50 text-xs">
                    <p className="text-foreground">{insight.text}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <ConfidenceBadge confidence={insight.confidence} />
                      <a 
                        href={insight.sourceUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1"
                      >
                        Source <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default function AnsoffPage() {
  const { restaurant, setRestaurant } = useRestaurant()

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

  if (!restaurant) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-56px)]">
        <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ansoff Growth Matrix</h1>
          <p className="text-muted-foreground">Strategic growth options based on market and product analysis</p>
        </div>
      </div>

      {/* Matrix Visual */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Growth Strategy Matrix</CardTitle>
          <CardDescription className="text-xs">
            Recommended strategy based on your current market position and capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Axis Labels */}
            <div className="absolute -left-2 top-1/2 -translate-y-1/2 -rotate-90 text-xs text-muted-foreground whitespace-nowrap">
              Products
            </div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-xs text-muted-foreground">
              Markets
            </div>

            {/* Matrix Grid */}
            <div className="ml-6 grid grid-cols-2 gap-2">
              <div className="text-center text-xs text-muted-foreground py-2">Existing</div>
              <div className="text-center text-xs text-muted-foreground py-2">New</div>
            </div>
            <div className="ml-6 grid grid-cols-2 grid-rows-2 gap-2">
              <div className={`p-4 rounded-lg text-center ${restaurant.ansoff.recommendation === 'penetration' ? 'bg-primary/20 ring-2 ring-primary' : 'bg-secondary/50'}`}>
                <div className="font-medium text-foreground">Market Penetration</div>
                <div className="text-xs text-muted-foreground mt-1">Existing Products × Existing Markets</div>
                <Badge variant="outline" className="text-xs mt-2 text-emerald-400">Low Risk</Badge>
              </div>
              <div className={`p-4 rounded-lg text-center ${restaurant.ansoff.recommendation === 'productDev' ? 'bg-primary/20 ring-2 ring-primary' : 'bg-secondary/50'}`}>
                <div className="font-medium text-foreground">Product Development</div>
                <div className="text-xs text-muted-foreground mt-1">New Products × Existing Markets</div>
                <Badge variant="outline" className="text-xs mt-2 text-amber-400">Medium Risk</Badge>
              </div>
              <div className={`p-4 rounded-lg text-center ${restaurant.ansoff.recommendation === 'marketDev' ? 'bg-primary/20 ring-2 ring-primary' : 'bg-secondary/50'}`}>
                <div className="font-medium text-foreground">Market Development</div>
                <div className="text-xs text-muted-foreground mt-1">Existing Products × New Markets</div>
                <Badge variant="outline" className="text-xs mt-2 text-amber-400">Medium Risk</Badge>
              </div>
              <div className={`p-4 rounded-lg text-center ${restaurant.ansoff.recommendation === 'diversification' ? 'bg-primary/20 ring-2 ring-primary' : 'bg-secondary/50'}`}>
                <div className="font-medium text-foreground">Diversification</div>
                <div className="text-xs text-muted-foreground mt-1">New Products × New Markets</div>
                <Badge variant="outline" className="text-xs mt-2 text-red-400">High Risk</Badge>
              </div>
            </div>

            {/* Axis indicators */}
            <div className="ml-6 flex justify-between text-xs text-muted-foreground mt-1">
              <span>Existing</span>
              <span>New</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Strategy Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <AnsoffQuadrant
          title="Market Penetration"
          icon={Target}
          insights={restaurant.ansoff.marketPenetration}
          color="bg-emerald-500/20"
          risk="Low"
          description="Grow sales of existing products in current markets"
          strategies={[
            "Loyalty program to increase repeat visits",
            "Promotions during off-peak hours",
            "Referral incentives for existing customers",
            "Enhanced delivery coverage in current area",
          ]}
          isRecommended={restaurant.ansoff.recommendation === 'penetration'}
        />
        <AnsoffQuadrant
          title="Product Development"
          icon={Package}
          insights={restaurant.ansoff.productDevelopment}
          color="bg-amber-500/20"
          risk="Medium"
          description="Introduce new products to existing markets"
          strategies={[
            "Healthy menu options based on demand",
            "Seasonal specials and limited editions",
            "Expanded dessert menu",
            "Plant-based alternatives",
          ]}
          isRecommended={restaurant.ansoff.recommendation === 'productDev'}
        />
        <AnsoffQuadrant
          title="Market Development"
          icon={Map}
          insights={restaurant.ansoff.marketDevelopment}
          color="bg-blue-500/20"
          risk="Medium"
          description="Enter new markets with existing products"
          strategies={[
            "Corporate catering services",
            "Expand delivery radius",
            "Open in nearby neighborhoods",
            "Partner with office complexes",
          ]}
          isRecommended={restaurant.ansoff.recommendation === 'marketDev'}
        />
        <AnsoffQuadrant
          title="Diversification"
          icon={Rocket}
          insights={restaurant.ansoff.diversification}
          color="bg-purple-500/20"
          risk="Very High"
          description="New products in new markets"
          strategies={[
            "Ready-to-eat packaged products",
            "Cooking classes / culinary experiences",
            "Franchise model in new cities",
            "Cloud kitchen brands",
          ]}
          isRecommended={restaurant.ansoff.recommendation === 'diversification'}
        />
      </div>

      {/* Recommendation Summary */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            Strategic Recommendation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
            <h4 className="font-semibold text-primary mb-2">
              Focus on Market Penetration
            </h4>
            <p className="text-sm text-muted-foreground mb-4">
              Based on your current strong position and the insights gathered, market penetration offers the best risk-adjusted growth opportunity. Your existing customer base shows high satisfaction, and there's untapped potential in increasing order frequency and capturing more local market share.
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">34%</div>
                <div className="text-xs text-muted-foreground">Potential increase in repeat visits</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">Low</div>
                <div className="text-xs text-muted-foreground">Implementation risk</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-foreground">3-6 mo</div>
                <div className="text-xs text-muted-foreground">Time to see results</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
