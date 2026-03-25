"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import { useRestaurant, generateMockRestaurantData, type Competitor, type SourcedInsight, type SourceConfidence } from "@/components/restaurant/restaurant-context"
import {
  MapPin,
  Star,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  ExternalLink,
  Plus,
  Navigation,
  Target,
  BarChart3,
  Users,
  Award,
  AlertTriangle,
  Shield,
  Package,
  DollarSign,
  Megaphone,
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

function CompetitorMapVisualization({ 
  restaurant, 
  competitors, 
  selectedCompetitor 
}: { 
  restaurant: { name: string; lat?: number; lng?: number }
  competitors: Competitor[]
  selectedCompetitor: string | null
}) {
  // Simple visual map representation
  const maxDistance = Math.max(...competitors.map(c => c.distance), 3)
  
  return (
    <div className="relative w-full h-[400px] bg-secondary/30 rounded-xl overflow-hidden">
      {/* Grid lines */}
      <div className="absolute inset-0 opacity-20">
        {[1, 2, 3].map(i => (
          <div 
            key={i}
            className="absolute border border-border rounded-full"
            style={{
              width: `${(i / 3) * 100}%`,
              height: `${(i / 3) * 100}%`,
              top: `${50 - (i / 3) * 50}%`,
              left: `${50 - (i / 3) * 50}%`,
            }}
          />
        ))}
      </div>

      {/* Distance labels */}
      <div className="absolute top-1/2 right-4 transform -translate-y-1/2 text-xs text-muted-foreground">
        <div className="space-y-12">
          <div>1 km</div>
          <div>2 km</div>
          <div>3 km</div>
        </div>
      </div>

      {/* Your restaurant (center) */}
      <div 
        className="absolute w-6 h-6 rounded-full bg-primary border-2 border-primary-foreground transform -translate-x-1/2 -translate-y-1/2 z-10 glow-primary"
        style={{ top: '50%', left: '50%' }}
      >
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
          <Badge variant="default" className="text-xs">{restaurant.name}</Badge>
        </div>
      </div>

      {/* Competitors */}
      {competitors.map((competitor, idx) => {
        const angle = (idx / competitors.length) * 2 * Math.PI - Math.PI / 2
        const distance = (competitor.distance / maxDistance) * 40 // 40% from center
        const x = 50 + Math.cos(angle) * distance
        const y = 50 + Math.sin(angle) * distance
        const isSelected = selectedCompetitor === competitor.name

        return (
          <div
            key={competitor.name}
            className={`absolute w-5 h-5 rounded-full transform -translate-x-1/2 -translate-y-1/2 transition-all cursor-pointer ${
              isSelected 
                ? 'bg-amber-500 scale-125 z-20' 
                : 'bg-secondary hover:bg-secondary/80 z-10'
            }`}
            style={{ top: `${y}%`, left: `${x}%` }}
          >
            <div className={`absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap transition-opacity ${
              isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}>
              <span className="text-xs text-foreground bg-card px-2 py-0.5 rounded border border-border">
                {competitor.name}
              </span>
            </div>
          </div>
        )
      })}

      {/* Legend */}
      <div className="absolute bottom-4 left-4 flex items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-muted-foreground">Your Restaurant</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-secondary" />
          <span className="text-muted-foreground">Competitors</span>
        </div>
      </div>
    </div>
  )
}

function CompetitorCard({ 
  competitor, 
  yourRating,
  isSelected,
  onSelect,
}: { 
  competitor: Competitor
  yourRating: number
  isSelected: boolean
  onSelect: () => void
}) {
  const ratingDiff = competitor.rating - yourRating
  
  return (
    <Card 
      className={`framework-card card-hover cursor-pointer transition-all ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      onClick={onSelect}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-foreground">{competitor.name}</h3>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
              <MapPin className="w-3 h-3" />
              {competitor.distance.toFixed(1)} km away
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-semibold text-foreground">{competitor.rating.toFixed(1)}</span>
            </div>
            <div className={`text-xs flex items-center justify-end gap-1 ${
              ratingDiff > 0 ? 'text-red-400' : ratingDiff < 0 ? 'text-emerald-400' : 'text-muted-foreground'
            }`}>
              {ratingDiff > 0 ? (
                <><TrendingUp className="w-3 h-3" /> +{ratingDiff.toFixed(1)}</>
              ) : ratingDiff < 0 ? (
                <><TrendingDown className="w-3 h-3" /> {ratingDiff.toFixed(1)}</>
              ) : (
                'Same'
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <Badge variant="secondary" className="text-xs">
            <MessageSquare className="w-3 h-3 mr-1" />
            {competitor.reviewCount.toLocaleString()} reviews
          </Badge>
        </div>

        <div className="space-y-2">
          <div>
            <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-400" /> Strengths
            </div>
            <div className="flex flex-wrap gap-1">
              {competitor.strengths.slice(0, 2).map((s, idx) => (
                <Badge key={idx} variant="outline" className="text-xs bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
                  {s}
                </Badge>
              ))}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-amber-400" /> Weaknesses
            </div>
            <div className="flex flex-wrap gap-1">
              {competitor.weaknesses.slice(0, 2).map((w, idx) => (
                <Badge key={idx} variant="outline" className="text-xs bg-amber-500/10 border-amber-500/30 text-amber-400">
                  {w}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <a 
          href={competitor.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-center gap-2 text-xs text-primary hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          View on Zomato <ExternalLink className="w-3 h-3" />
        </a>
      </CardContent>
    </Card>
  )
}

export default function CompetitorsPage() {
  const { restaurant, setRestaurant } = useRestaurant()
  const [selectedCompetitor, setSelectedCompetitor] = useState<string | null>(null)
  const [radiusFilter, setRadiusFilter] = useState<string>("all")
  const [newCompetitorUrl, setNewCompetitorUrl] = useState("")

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
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading competitors...</p>
        </div>
      </div>
    )
  }

  const filteredCompetitors = radiusFilter === "all" 
    ? restaurant.competitors 
    : restaurant.competitors.filter(c => c.distance <= parseFloat(radiusFilter))

  const selectedCompetitorData = restaurant.competitors.find(c => c.name === selectedCompetitor)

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
  const comparisonBarData = restaurant.competitors.map(c => ({
    name: c.name.split(' ')[0],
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
          <p className="text-muted-foreground">Real-time competitor tracking and benchmarking within your area</p>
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
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Navigation className="w-4 h-4 text-primary" />
              Competitor Map
            </CardTitle>
            <CardDescription className="text-xs">
              {filteredCompetitors.length} competitors within {radiusFilter === "all" ? "3" : radiusFilter} km radius
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CompetitorMapVisualization 
              restaurant={{ name: restaurant.name }}
              competitors={filteredCompetitors}
              selectedCompetitor={selectedCompetitor}
            />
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
                    {(restaurant.competitors.reduce((a, b) => a + b.rating, 0) / restaurant.competitors.length).toFixed(1)}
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
                    {Math.min(...restaurant.competitors.map(c => c.distance)).toFixed(1)} km
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Competitor Cards */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Competitors ({filteredCompetitors.length})</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredCompetitors.map((competitor) => (
            <CompetitorCard
              key={competitor.name}
              competitor={competitor}
              yourRating={restaurant.overallRating}
              isSelected={selectedCompetitor === competitor.name}
              onSelect={() => setSelectedCompetitor(
                selectedCompetitor === competitor.name ? null : competitor.name
              )}
            />
          ))}
        </div>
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
                  <h3 className="font-medium text-foreground mb-2">Select a Competitor</h3>
                  <p className="text-sm text-muted-foreground">
                    Click on a competitor card above to see detailed comparison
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
