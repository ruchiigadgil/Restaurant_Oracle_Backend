"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRestaurant, generateMockRestaurantData, type BCGItem } from "@/components/restaurant/restaurant-context"
import {
  Star,
  DollarSign,
  HelpCircle,
  Trash2,
  TrendingUp,
  MessageSquare,
  ExternalLink,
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
}: {
  title: string
  icon: React.ElementType
  items: BCGItem[]
  color: string
  bgColor: string
  description: string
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
                    {item.mentions} mentions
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

export default function BCGPage() {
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

  const stars = restaurant.bcgMatrix.filter(i => i.category === 'star')
  const cashCows = restaurant.bcgMatrix.filter(i => i.category === 'cashCow')
  const questionMarks = restaurant.bcgMatrix.filter(i => i.category === 'questionMark')
  const dogs = restaurant.bcgMatrix.filter(i => i.category === 'dog')

  const scatterData = restaurant.bcgMatrix.map(item => ({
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
          <p className="text-muted-foreground">Menu item categorization based on mentions, growth rate, and market share</p>
        </div>
        <Badge variant="outline" className="w-fit">
          {restaurant.bcgMatrix.length} Menu Items Analyzed
        </Badge>
      </div>

      {/* Scatter Plot */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Growth-Share Matrix</CardTitle>
          <CardDescription className="text-xs">
            X-axis: Market Share (%) | Y-axis: Growth Rate (%) | Bubble size: Mentions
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
          description="High growth, high market share - invest to maintain"
        />
        <BCGQuadrant
          title="Cash Cows"
          icon={DollarSign}
          items={cashCows}
          color="text-emerald-400"
          bgColor="bg-emerald-500/20"
          description="Low growth, high market share - maintain & harvest"
        />
        <BCGQuadrant
          title="Question Marks"
          icon={HelpCircle}
          items={questionMarks}
          color="text-purple-400"
          bgColor="bg-purple-500/20"
          description="High growth, low market share - invest or divest"
        />
        <BCGQuadrant
          title="Dogs"
          icon={Trash2}
          items={dogs}
          color="text-gray-400"
          bgColor="bg-gray-500/20"
          description="Low growth, low market share - consider removing"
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
