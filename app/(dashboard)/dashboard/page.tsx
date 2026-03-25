"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRestaurant, generateMockRestaurantData, type SourcedInsight, type SourceConfidence } from "@/components/restaurant/restaurant-context"
import { ZomatoScrapeOverview } from "@/components/dashboard/zomato-scrape-overview"
import {
  TrendingUp,
  TrendingDown,
  Star,
  MessageSquare,
  ThumbsUp,
  ExternalLink,
  Target,
  AlertTriangle,
  Lightbulb,
  Shield,
  ArrowRight,
  BarChart3,
  PieChart,
  Globe2,
  Activity,
  ChevronRight,
  Zap,
} from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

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
  color 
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
          <Badge variant="secondary" className="ml-auto text-xs">{insights.length}</Badge>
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

function KPICard({ 
  title, 
  value, 
  change, 
  trend, 
  icon: Icon 
}: { 
  title: string
  value: string
  change?: string
  trend?: "up" | "down" | "neutral"
  icon: React.ElementType
}) {
  return (
    <Card className="framework-card">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {change && (
              <div className={`flex items-center gap-1 text-xs ${
                trend === "up" ? "text-emerald-400" : trend === "down" ? "text-red-400" : "text-muted-foreground"
              }`}>
                {trend === "up" ? <TrendingUp className="w-3 h-3" /> : trend === "down" ? <TrendingDown className="w-3 h-3" /> : null}
                {change}
              </div>
            )}
          </div>
          <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
            <Icon className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function FrameworkPreviewCard({
  title,
  description,
  icon: Icon,
  href,
  color,
  preview,
}: {
  title: string
  description: string
  icon: React.ElementType
  href: string
  color: string
  preview: React.ReactNode
}) {
  return (
    <Link href={href}>
      <Card className="framework-card card-hover group h-full">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
              <Icon className="w-5 h-5 text-foreground" />
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">{title}</h3>
          <p className="text-xs text-muted-foreground mb-4">{description}</p>
          <div className="h-24">
            {preview}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

export default function DashboardPage() {
  const { restaurant, setRestaurant } = useRestaurant()

  // If no restaurant data, generate mock data for demo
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
          <p className="text-muted-foreground">Loading analysis...</p>
        </div>
      </div>
    )
  }

  // Prepare chart data
  const sentimentChartData = restaurant.sentimentTrends.slice(-14).map(t => ({
    date: new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    positive: t.positive,
    negative: t.negative,
    neutral: t.neutral,
  }))

  const platformPieData = restaurant.platformBreakdown.map(p => ({
    name: p.platform,
    value: p.mentions,
    sentiment: p.sentiment,
  }))

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6', '#06b6d4']

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{restaurant.name}</h1>
          <p className="text-muted-foreground">{restaurant.location} • Analysis Period: {restaurant.dateRange.start} to {restaurant.dateRange.end}</p>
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

      {restaurant.zomatoScrape && (
        <ZomatoScrapeOverview bundle={restaurant.zomatoScrape} />
      )}

      {/* SWOT Analysis — after live Zomato data when present */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">SWOT Analysis</h2>
            <p className="text-sm text-muted-foreground">Real-time strategic assessment from all data sources</p>
          </div>
          <Badge variant="outline" className="text-xs">
            {restaurant.swot.strengths.length + restaurant.swot.weaknesses.length + restaurant.swot.opportunities.length + restaurant.swot.threats.length} Insights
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

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
          title="Overall Rating" 
          value={restaurant.overallRating.toFixed(1)} 
          change="+0.2 from last month"
          trend="up"
          icon={Star}
        />
        <KPICard 
          title="Total Reviews" 
          value={restaurant.totalReviews.toLocaleString()} 
          change="+234 this month"
          trend="up"
          icon={MessageSquare}
        />
        <KPICard 
          title="Sentiment Score" 
          value={`${restaurant.sentimentScore}%`} 
          change="+5% vs last month"
          trend="up"
          icon={ThumbsUp}
        />
        <KPICard 
          title="Competitors Tracked" 
          value={restaurant.competitors.length.toString()} 
          change="In 3km radius"
          trend="neutral"
          icon={Target}
        />
      </div>

      {/* Sentiment Trends & Platform Breakdown */}
      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="framework-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Sentiment Trends (Last 14 Days)</CardTitle>
            <CardDescription className="text-xs">Daily breakdown of positive, neutral, and negative mentions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sentimentChartData}>
                  <defs>
                    <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="date" tick={{ fill: '#666', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#666', fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a2e', 
                      border: '1px solid #333',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }} 
                  />
                  <Area type="monotone" dataKey="positive" stroke="#10b981" fillOpacity={1} fill="url(#colorPositive)" />
                  <Area type="monotone" dataKey="negative" stroke="#ef4444" fillOpacity={1} fill="url(#colorNegative)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="framework-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Platform Breakdown</CardTitle>
            <CardDescription className="text-xs">Mentions by data source</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={platformPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {platformPieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a2e', 
                      border: '1px solid #333',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }} 
                  />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {platformPieData.slice(0, 4).map((p, idx) => (
                <div key={p.name} className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx] }} />
                  <span className="text-muted-foreground">{p.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Other Frameworks Preview */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Strategic Frameworks</h2>
            <p className="text-sm text-muted-foreground">Click any card to view detailed analysis</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <FrameworkPreviewCard
            title="PESTEL Analysis"
            description="Macro environment factors"
            icon={Globe2}
            href="/pestel"
            color="bg-blue-500/20"
            preview={
              <div className="space-y-2">
                {['Political', 'Economic', 'Social'].map((factor, idx) => (
                  <div key={factor} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{factor}</span>
                    <Progress value={60 + idx * 10} className="w-16 h-1.5" />
                  </div>
                ))}
              </div>
            }
          />
          <FrameworkPreviewCard
            title="BCG Matrix"
            description="Menu item categorization"
            icon={BarChart3}
            href="/bcg"
            color="bg-pink-500/20"
            preview={
              <div className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={restaurant.bcgMatrix.slice(0, 4)}>
                    <Bar dataKey="mentions" fill="#ec4899" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            }
          />
          <FrameworkPreviewCard
            title="VRIO Framework"
            description="Competitive advantage"
            icon={Shield}
            href="/vrio"
            color="bg-cyan-500/20"
            preview={
              <div className="space-y-2">
                {[
                  { label: 'Value', score: restaurant.vrio.value.score },
                  { label: 'Rarity', score: restaurant.vrio.rarity.score },
                  { label: 'Imitability', score: restaurant.vrio.imitability.score },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="text-foreground font-medium">{item.score}%</span>
                  </div>
                ))}
              </div>
            }
          />
          <FrameworkPreviewCard
            title="Six Sigma"
            description="Quality & consistency"
            icon={Activity}
            href="/six-sigma"
            color="bg-rose-500/20"
            preview={
              <div className="flex flex-col items-center justify-center h-full">
                <div className="text-3xl font-bold text-foreground">{restaurant.sixSigma.sigmaLevel.toFixed(1)}σ</div>
                <div className="text-xs text-muted-foreground capitalize">{restaurant.sixSigma.consistency}</div>
              </div>
            }
          />
        </div>
      </div>

      {/* Recent Mentions */}
      <Card className="framework-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium">Recent Mentions</CardTitle>
              <CardDescription className="text-xs">Latest social mentions across all platforms</CardDescription>
            </div>
            <Button variant="ghost" size="sm" className="text-xs">
              View All <ArrowRight className="w-3 h-3 ml-1" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {restaurant.recentMentions.slice(0, 4).map((mention, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30">
                <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{mention.text}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-xs capitalize">{mention.platform}</Badge>
                    <ConfidenceBadge confidence={mention.confidence} />
                    <span className="text-xs text-muted-foreground">
                      {new Date(mention.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <a 
                  href={mention.sourceUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary/80"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Keywords */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Top Keywords</CardTitle>
          <CardDescription className="text-xs">Most mentioned terms with sentiment scores</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {restaurant.topKeywords.map((keyword, idx) => (
              <Badge 
                key={idx}
                variant="secondary"
                className={`text-xs ${
                  keyword.sentiment >= 70 
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                    : keyword.sentiment >= 50 
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      : 'bg-red-500/20 text-red-400 border-red-500/30'
                }`}
              >
                {keyword.word} ({keyword.count})
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
