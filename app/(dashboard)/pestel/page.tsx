"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRestaurant, generateMockRestaurantData, type SourcedInsight, type SourceConfidence } from "@/components/restaurant/restaurant-context"
import {
  Building,
  DollarSign,
  Users,
  Cpu,
  Leaf,
  Scale,
  ExternalLink,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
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

function PESTELCategory({ 
  title, 
  icon: Icon, 
  insights, 
  color,
  impact,
}: { 
  title: string
  icon: React.ElementType
  insights: SourcedInsight[]
  color: string
  impact: "positive" | "negative" | "neutral"
}) {
  return (
    <Card className="framework-card h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
              <Icon className="w-4 h-4 text-foreground" />
            </div>
            {title}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">{insights.length}</Badge>
            {impact === "positive" ? (
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            ) : impact === "negative" ? (
              <TrendingDown className="w-4 h-4 text-red-400" />
            ) : (
              <Minus className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[180px] pr-3">
          <div className="space-y-3">
            {insights.map((insight, idx) => (
              <InsightItem key={idx} insight={insight} />
            ))}
            {insights.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No insights available</p>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export default function PESTELPage() {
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

  const chartData = [
    { name: 'Political', value: restaurant.pestel.political.length, fill: '#ef4444' },
    { name: 'Economic', value: restaurant.pestel.economic.length, fill: '#f59e0b' },
    { name: 'Social', value: restaurant.pestel.social.length, fill: '#10b981' },
    { name: 'Technological', value: restaurant.pestel.technological.length, fill: '#3b82f6' },
    { name: 'Environmental', value: restaurant.pestel.environmental.length, fill: '#8b5cf6' },
    { name: 'Legal', value: restaurant.pestel.legal.length, fill: '#ec4899' },
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">PESTEL Analysis</h1>
          <p className="text-muted-foreground">Macro-environmental factors affecting your restaurant business</p>
        </div>
        <Badge variant="outline" className="w-fit">
          {Object.values(restaurant.pestel).flat().length} Total Insights
        </Badge>
      </div>

      {/* Overview Chart */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Factor Distribution</CardTitle>
          <CardDescription className="text-xs">Number of insights per PESTEL category</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" tick={{ fill: '#666', fontSize: 10 }} />
                <YAxis tick={{ fill: '#666', fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a2e', 
                    border: '1px solid #333',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }} 
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* PESTEL Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        <PESTELCategory
          title="Political"
          icon={Building}
          insights={restaurant.pestel.political}
          color="bg-red-500/20"
          impact="neutral"
        />
        <PESTELCategory
          title="Economic"
          icon={DollarSign}
          insights={restaurant.pestel.economic}
          color="bg-amber-500/20"
          impact="negative"
        />
        <PESTELCategory
          title="Social"
          icon={Users}
          insights={restaurant.pestel.social}
          color="bg-emerald-500/20"
          impact="positive"
        />
        <PESTELCategory
          title="Technological"
          icon={Cpu}
          insights={restaurant.pestel.technological}
          color="bg-blue-500/20"
          impact="positive"
        />
        <PESTELCategory
          title="Environmental"
          icon={Leaf}
          insights={restaurant.pestel.environmental}
          color="bg-purple-500/20"
          impact="positive"
        />
        <PESTELCategory
          title="Legal"
          icon={Scale}
          insights={restaurant.pestel.legal}
          color="bg-pink-500/20"
          impact="neutral"
        />
      </div>

      {/* Summary */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Strategic Implications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <h4 className="font-medium text-emerald-400 mb-2">Favorable Factors</h4>
              <p className="text-sm text-muted-foreground">
                Social trends toward health-conscious dining and technological adoption present growth opportunities. Environmental sustainability efforts are resonating with customers.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <h4 className="font-medium text-amber-400 mb-2">Watch Factors</h4>
              <p className="text-sm text-muted-foreground">
                Economic pressures from rising costs and regulatory compliance requirements need monitoring. Political factors remain stable but subject to change.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
