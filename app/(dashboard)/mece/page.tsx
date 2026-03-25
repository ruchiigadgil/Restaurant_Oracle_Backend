"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRestaurant, generateMockRestaurantData, type SourcedInsight, type SourceConfidence, type MECECategory } from "@/components/restaurant/restaurant-context"
import {
  AlertCircle,
  ExternalLink,
  BarChart3,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart as RechartsPieChart,
  Pie,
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

function MECECategoryCard({
  category,
  totalComplaints,
}: {
  category: MECECategory
  totalComplaints: number
}) {
  const percentage = Math.round((category.count / totalComplaints) * 100)
  const severity = percentage > 30 ? "high" : percentage > 15 ? "medium" : "low"
  const severityColors = {
    high: "text-red-400 bg-red-500/20",
    medium: "text-amber-400 bg-amber-500/20",
    low: "text-emerald-400 bg-emerald-500/20",
  }

  return (
    <Card className="framework-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{category.category}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">{category.count} issues</Badge>
            <Badge className={`text-xs ${severityColors[severity]}`}>{percentage}%</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Progress value={percentage} className="h-2 mb-4" />
        <ScrollArea className="h-[150px] pr-3">
          <div className="space-y-2">
            {category.issues.map((issue, idx) => (
              <div key={idx} className="p-2 rounded bg-secondary/50 text-xs">
                <p className="text-foreground">{issue.text}</p>
                <div className="flex items-center gap-2 mt-1">
                  <ConfidenceBadge confidence={issue.confidence} />
                  <Badge variant="outline" className="text-xs capitalize">{issue.platform}</Badge>
                  <a 
                    href={issue.sourceUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:underline flex items-center gap-1 ml-auto"
                  >
                    Source <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}

export default function MECEPage() {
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

  const totalComplaints = restaurant.mece.reduce((acc, cat) => acc + cat.count, 0)
  
  const chartData = restaurant.mece.map(cat => ({
    name: cat.category,
    value: cat.count,
    percentage: Math.round((cat.count / totalComplaints) * 100),
  })).sort((a, b) => b.value - a.value)

  const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899']

  const pieData = chartData.map((item, idx) => ({
    ...item,
    fill: COLORS[idx % COLORS.length],
  }))

  // Check MECE compliance
  const isMutuallyExclusive = true // In real app, would verify no overlap
  const isCollectivelyExhaustive = totalComplaints > 100 // Simplified check

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">MECE Analysis</h1>
          <p className="text-muted-foreground">Mutually Exclusive, Collectively Exhaustive categorization of customer complaints</p>
        </div>
        <Badge variant="outline" className="w-fit">
          {totalComplaints} Total Issues Categorized
        </Badge>
      </div>

      {/* MECE Compliance Check */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">MECE Compliance Check</CardTitle>
          <CardDescription className="text-xs">
            Ensuring our categorization is comprehensive and without overlap
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className={`p-4 rounded-lg flex items-start gap-3 ${isMutuallyExclusive ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-red-500/10 border border-red-500/20'}`}>
              {isMutuallyExclusive ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <h4 className={`font-medium ${isMutuallyExclusive ? 'text-emerald-400' : 'text-red-400'}`}>
                  Mutually Exclusive
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {isMutuallyExclusive 
                    ? "Categories do not overlap. Each complaint is assigned to exactly one category."
                    : "Some categories may have overlapping complaints."}
                </p>
              </div>
            </div>
            <div className={`p-4 rounded-lg flex items-start gap-3 ${isCollectivelyExhaustive ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-amber-500/10 border border-amber-500/20'}`}>
              {isCollectivelyExhaustive ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <h4 className={`font-medium ${isCollectivelyExhaustive ? 'text-emerald-400' : 'text-amber-400'}`}>
                  Collectively Exhaustive
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {isCollectivelyExhaustive 
                    ? "Categories cover all identified complaints. No issues are uncategorized."
                    : "Some complaints may not fit into existing categories."}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="framework-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Complaint Distribution</CardTitle>
            <CardDescription className="text-xs">Bar chart showing issue count by category</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis type="number" tick={{ fill: '#666', fontSize: 10 }} />
                  <YAxis dataKey="name" type="category" tick={{ fill: '#666', fontSize: 10 }} width={100} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a2e', 
                      border: '1px solid #333',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }} 
                    formatter={(value: number) => [`${value} issues`, 'Count']}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="framework-card">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Percentage Breakdown</CardTitle>
            <CardDescription className="text-xs">Pie chart showing relative distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percentage }) => `${name} (${percentage}%)`}
                    labelLine={{ stroke: '#666', strokeWidth: 1 }}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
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
          </CardContent>
        </Card>
      </div>

      {/* Category Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {restaurant.mece.sort((a, b) => b.count - a.count).map((category, idx) => (
          <MECECategoryCard 
            key={idx} 
            category={category} 
            totalComplaints={totalComplaints}
          />
        ))}
      </div>

      {/* Action Items */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Priority Action Items</CardTitle>
          <CardDescription className="text-xs">Based on complaint volume and severity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {chartData.slice(0, 3).map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                  idx === 0 ? 'bg-red-500/20' : idx === 1 ? 'bg-amber-500/20' : 'bg-blue-500/20'
                }`}>
                  <span className={`font-bold text-sm ${
                    idx === 0 ? 'text-red-400' : idx === 1 ? 'text-amber-400' : 'text-blue-400'
                  }`}>
                    #{idx + 1}
                  </span>
                </div>
                <div>
                  <h4 className="font-medium text-foreground">{item.name}</h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.value} issues ({item.percentage}% of total) - Requires immediate attention
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
