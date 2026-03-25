"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRestaurant, generateMockRestaurantData, type SourcedInsight, type SourceConfidence } from "@/components/restaurant/restaurant-context"
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  ExternalLink,
  Target,
  Gauge,
} from "lucide-react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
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

function SigmaGauge({ level }: { level: number }) {
  const getColor = (level: number) => {
    if (level >= 5) return { color: "text-emerald-400", bg: "bg-emerald-500/20", label: "World Class" }
    if (level >= 4) return { color: "text-blue-400", bg: "bg-blue-500/20", label: "Good" }
    if (level >= 3) return { color: "text-amber-400", bg: "bg-amber-500/20", label: "Average" }
    return { color: "text-red-400", bg: "bg-red-500/20", label: "Needs Work" }
  }

  const config = getColor(level)
  const percentage = Math.min((level / 6) * 100, 100)

  return (
    <div className="text-center">
      <div className={`relative w-40 h-40 mx-auto ${config.bg} rounded-full flex items-center justify-center`}>
        <div className="absolute inset-2 rounded-full bg-background flex items-center justify-center">
          <div>
            <div className={`text-4xl font-bold ${config.color}`}>{level.toFixed(1)}σ</div>
            <div className="text-xs text-muted-foreground">{config.label}</div>
          </div>
        </div>
        <svg className="absolute inset-0 -rotate-90" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            r="70"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-border"
          />
          <circle
            cx="80"
            cy="80"
            r="70"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={`${percentage * 4.4} 440`}
            className={config.color}
          />
        </svg>
      </div>
      <div className="mt-4 grid grid-cols-6 gap-1 max-w-xs mx-auto">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className={`h-2 rounded ${i <= Math.floor(level) ? config.bg : 'bg-border'}`}
          />
        ))}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground mt-1 max-w-xs mx-auto">
        <span>1σ</span>
        <span>6σ</span>
      </div>
    </div>
  )
}

function DefectCard({ defect }: { defect: SourcedInsight }) {
  return (
    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 space-y-2">
      <div className="flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-foreground">{defect.text}</p>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ConfidenceBadge confidence={defect.confidence} />
          <Badge variant="outline" className="text-xs capitalize">{defect.platform}</Badge>
        </div>
        <a 
          href={defect.sourceUrl} 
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

export default function SixSigmaPage() {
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

  // Generate variance trend data
  const varianceData = Array.from({ length: 14 }, (_, i) => {
    const baseVariance = restaurant.sixSigma.variance
    const variation = (Math.random() - 0.5) * 5
    return {
      day: new Date(Date.now() - (13 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      variance: Math.max(0, baseVariance + variation),
      ucl: baseVariance + 10, // Upper Control Limit
      lcl: Math.max(0, baseVariance - 10), // Lower Control Limit
      target: baseVariance,
    }
  })

  const consistencyConfig = {
    excellent: { color: "text-emerald-400", bg: "bg-emerald-500/20", icon: CheckCircle2 },
    good: { color: "text-blue-400", bg: "bg-blue-500/20", icon: CheckCircle2 },
    "needs-improvement": { color: "text-amber-400", bg: "bg-amber-500/20", icon: AlertTriangle },
    poor: { color: "text-red-400", bg: "bg-red-500/20", icon: AlertTriangle },
  }

  const config = consistencyConfig[restaurant.sixSigma.consistency]
  const ConsistencyIcon = config.icon

  // Calculate metrics
  const defectRate = 3.2 // percentage
  const dpmo = Math.round(defectRate * 10000) // Defects per million opportunities

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Six Sigma Analysis</h1>
          <p className="text-muted-foreground">Quality and consistency analysis using sentiment variance</p>
        </div>
      </div>

      {/* Main Metrics */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Sigma Level Gauge */}
        <Card className="framework-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Sigma Level</CardTitle>
            <CardDescription className="text-xs">Overall quality performance indicator</CardDescription>
          </CardHeader>
          <CardContent>
            <SigmaGauge level={restaurant.sixSigma.sigmaLevel} />
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <Card className="framework-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Key Metrics</CardTitle>
            <CardDescription className="text-xs">Quality performance indicators</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-lg bg-secondary/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Defect Rate</span>
                <span className="text-sm font-medium text-foreground">{defectRate}%</span>
              </div>
              <Progress value={100 - defectRate} className="h-2" />
            </div>
            
            <div className="p-3 rounded-lg bg-secondary/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">DPMO</span>
                <span className="text-sm font-medium text-foreground">{dpmo.toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground">Defects per million opportunities</p>
            </div>

            <div className="p-3 rounded-lg bg-secondary/50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Variance</span>
                <span className="text-sm font-medium text-foreground">{restaurant.sixSigma.variance.toFixed(1)}%</span>
              </div>
              <p className="text-xs text-muted-foreground">Sentiment score standard deviation</p>
            </div>
          </CardContent>
        </Card>

        {/* Consistency Assessment */}
        <Card className="framework-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Consistency Assessment</CardTitle>
            <CardDescription className="text-xs">Based on review sentiment variance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`p-6 rounded-xl ${config.bg} text-center`}>
              <ConsistencyIcon className={`w-12 h-12 mx-auto mb-3 ${config.color}`} />
              <h3 className={`text-xl font-bold capitalize ${config.color}`}>
                {restaurant.sixSigma.consistency.replace('-', ' ')}
              </h3>
              <p className="text-xs text-muted-foreground mt-2">
                {restaurant.sixSigma.consistency === 'excellent' && "Your service and food quality are highly consistent."}
                {restaurant.sixSigma.consistency === 'good' && "Good consistency with minor variations."}
                {restaurant.sixSigma.consistency === 'needs-improvement' && "Noticeable inconsistencies that need attention."}
                {restaurant.sixSigma.consistency === 'poor' && "Significant quality control issues detected."}
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Target Sigma</span>
                <span className="text-foreground">4.0σ</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Current Gap</span>
                <span className={restaurant.sixSigma.sigmaLevel >= 4 ? "text-emerald-400" : "text-amber-400"}>
                  {restaurant.sixSigma.sigmaLevel >= 4 ? "+" : ""}{(restaurant.sixSigma.sigmaLevel - 4).toFixed(1)}σ
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Variance Control Chart */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Variance Control Chart</CardTitle>
          <CardDescription className="text-xs">
            14-day sentiment variance with control limits (UCL: Upper Control Limit, LCL: Lower Control Limit)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={varianceData}>
                <defs>
                  <linearGradient id="varianceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="day" tick={{ fill: '#666', fontSize: 10 }} />
                <YAxis tick={{ fill: '#666', fontSize: 10 }} domain={[0, 40]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a2e', 
                    border: '1px solid #333',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }} 
                />
                <ReferenceLine y={varianceData[0].ucl} stroke="#ef4444" strokeDasharray="5 5" label={{ value: 'UCL', fill: '#ef4444', fontSize: 10 }} />
                <ReferenceLine y={varianceData[0].target} stroke="#10b981" strokeDasharray="5 5" label={{ value: 'Target', fill: '#10b981', fontSize: 10 }} />
                <ReferenceLine y={varianceData[0].lcl} stroke="#ef4444" strokeDasharray="5 5" label={{ value: 'LCL', fill: '#ef4444', fontSize: 10 }} />
                <Area 
                  type="monotone" 
                  dataKey="variance" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#varianceGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Detected Defects */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            Detected Defects
          </CardTitle>
          <CardDescription className="text-xs">
            Quality issues identified from customer feedback analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px] pr-3">
            <div className="space-y-3">
              {restaurant.sixSigma.defects.map((defect, idx) => (
                <DefectCard key={idx} defect={defect} />
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* DMAIC Recommendations */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">DMAIC Improvement Framework</CardTitle>
          <CardDescription className="text-xs">Six Sigma improvement methodology</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-5 gap-4">
            {[
              { letter: "D", title: "Define", desc: "Service speed and food consistency are primary concerns" },
              { letter: "M", title: "Measure", desc: "Track order accuracy and wait times systematically" },
              { letter: "A", title: "Analyze", desc: "Root cause: kitchen workflow during peak hours" },
              { letter: "I", title: "Improve", desc: "Implement prep optimization and staff scheduling" },
              { letter: "C", title: "Control", desc: "Monitor KPIs daily, conduct weekly reviews" },
            ].map((step, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-secondary/50 text-center">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-2">
                  <span className="font-bold text-primary">{step.letter}</span>
                </div>
                <h4 className="font-medium text-foreground text-sm">{step.title}</h4>
                <p className="text-xs text-muted-foreground mt-1">{step.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
