"use client"

import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRestaurant, generateMockRestaurantData, type SourcedInsight, type SourceConfidence } from "@/components/restaurant/restaurant-context"
import {
  Gem,
  Sparkles,
  Shield,
  Building2,
  Trophy,
  ExternalLink,
  Check,
  X,
  AlertTriangle,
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

function VRIODimension({
  title,
  icon: Icon,
  score,
  insights,
  color,
  description,
  question,
}: {
  title: string
  icon: React.ElementType
  score: number
  insights: SourcedInsight[]
  color: string
  description: string
  question: string
}) {
  const getScoreLabel = (score: number) => {
    if (score >= 80) return { label: "Strong", color: "text-emerald-400" }
    if (score >= 60) return { label: "Moderate", color: "text-amber-400" }
    return { label: "Weak", color: "text-red-400" }
  }

  const scoreInfo = getScoreLabel(score)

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
            <div className={`text-xs ${scoreInfo.color}`}>{scoreInfo.label}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="text-xs text-muted-foreground mb-2 italic">"{question}"</div>
            <Progress value={score} className="h-3" />
          </div>
          
          <ScrollArea className="h-[150px] pr-3">
            <div className="space-y-2">
              {insights.map((insight, idx) => (
                <div key={idx} className="p-2 rounded bg-secondary/50 text-sm">
                  <p className="text-foreground text-xs">{insight.text}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <ConfidenceBadge confidence={insight.confidence} />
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
              ))}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  )
}

function CompetitiveAdvantageResult({ advantage }: { advantage: "sustained" | "temporary" | "parity" | "disadvantage" }) {
  const configs = {
    sustained: {
      title: "Sustained Competitive Advantage",
      description: "Your restaurant has resources and capabilities that are valuable, rare, hard to imitate, and well-organized. This positions you for long-term success in the market.",
      color: "bg-emerald-500/20 border-emerald-500/30",
      textColor: "text-emerald-400",
      icon: Trophy,
    },
    temporary: {
      title: "Temporary Competitive Advantage",
      description: "You have valuable and rare resources, but competitors may be able to imitate them over time. Focus on building barriers to imitation.",
      color: "bg-amber-500/20 border-amber-500/30",
      textColor: "text-amber-400",
      icon: AlertTriangle,
    },
    parity: {
      title: "Competitive Parity",
      description: "Your resources are valuable but not rare. You're performing at industry standard but have room to differentiate.",
      color: "bg-blue-500/20 border-blue-500/30",
      textColor: "text-blue-400",
      icon: Shield,
    },
    disadvantage: {
      title: "Competitive Disadvantage",
      description: "Your current resources and capabilities are not creating sufficient value. Urgent strategic action is needed.",
      color: "bg-red-500/20 border-red-500/30",
      textColor: "text-red-400",
      icon: X,
    },
  }

  const config = configs[advantage]
  const Icon = config.icon

  return (
    <Card className={`framework-card border ${config.color}`}>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-xl ${config.color} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-6 h-6 ${config.textColor}`} />
          </div>
          <div>
            <h3 className={`text-lg font-semibold ${config.textColor} mb-2`}>{config.title}</h3>
            <p className="text-sm text-muted-foreground">{config.description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function VRIOTable({ vrio }: { vrio: any }) {
  const rows = [
    { dimension: "Value", score: vrio.value.score },
    { dimension: "Rarity", score: vrio.rarity.score },
    { dimension: "Imitability", score: vrio.imitability.score },
    { dimension: "Organization", score: vrio.organization.score },
  ]

  const getResult = (score: number) => score >= 60

  return (
    <Card className="framework-card">
      <CardHeader>
        <CardTitle className="text-sm font-medium">VRIO Assessment Summary</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 text-muted-foreground font-medium">Dimension</th>
                <th className="text-center py-2 text-muted-foreground font-medium">Score</th>
                <th className="text-center py-2 text-muted-foreground font-medium">Result</th>
                <th className="text-left py-2 text-muted-foreground font-medium">Implication</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={row.dimension} className="border-b border-border/50">
                  <td className="py-3 font-medium text-foreground">{row.dimension}</td>
                  <td className="py-3 text-center">
                    <Badge variant="secondary" className="text-xs">{row.score}%</Badge>
                  </td>
                  <td className="py-3 text-center">
                    {getResult(row.score) ? (
                      <Check className="w-5 h-5 text-emerald-400 mx-auto" />
                    ) : (
                      <X className="w-5 h-5 text-red-400 mx-auto" />
                    )}
                  </td>
                  <td className="py-3 text-xs text-muted-foreground">
                    {row.dimension === "Value" && (getResult(row.score) 
                      ? "Enables exploitation of opportunities"
                      : "Need to develop valuable capabilities")}
                    {row.dimension === "Rarity" && (getResult(row.score)
                      ? "Not widely possessed by competitors"
                      : "Available to competitors as well")}
                    {row.dimension === "Imitability" && (getResult(row.score)
                      ? "Difficult for competitors to copy"
                      : "Competitors can replicate easily")}
                    {row.dimension === "Organization" && (getResult(row.score)
                      ? "Well-positioned to capture value"
                      : "Organizational alignment needed")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export default function VRIOPage() {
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
          <h1 className="text-2xl font-bold text-foreground">VRIO Framework</h1>
          <p className="text-muted-foreground">Assess your restaurant's competitive advantage potential</p>
        </div>
      </div>

      {/* Competitive Advantage Result */}
      <CompetitiveAdvantageResult advantage={restaurant.vrio.competitiveAdvantage} />

      {/* VRIO Summary Table */}
      <VRIOTable vrio={restaurant.vrio} />

      {/* VRIO Dimensions */}
      <div className="grid md:grid-cols-2 gap-4">
        <VRIODimension
          title="Value"
          icon={Gem}
          score={restaurant.vrio.value.score}
          insights={restaurant.vrio.value.insights}
          color="bg-emerald-500/20"
          description="Does your resource enable you to exploit opportunities or neutralize threats?"
          question="Do customers perceive unique value in what you offer?"
        />
        <VRIODimension
          title="Rarity"
          icon={Sparkles}
          score={restaurant.vrio.rarity.score}
          insights={restaurant.vrio.rarity.insights}
          color="bg-amber-500/20"
          description="Is the resource controlled by only a small number of competitors?"
          question="Do few other restaurants possess this capability?"
        />
        <VRIODimension
          title="Imitability"
          icon={Shield}
          score={restaurant.vrio.imitability.score}
          insights={restaurant.vrio.imitability.insights}
          color="bg-blue-500/20"
          description="Is it difficult or costly for competitors to imitate your resource?"
          question="Would competitors face cost disadvantages in obtaining this resource?"
        />
        <VRIODimension
          title="Organization"
          icon={Building2}
          score={restaurant.vrio.organization.score}
          insights={restaurant.vrio.organization.insights}
          color="bg-purple-500/20"
          description="Is your restaurant organized to exploit this resource?"
          question="Are processes and structures aligned to capture full value?"
        />
      </div>

      {/* Strategic Recommendations */}
      <Card className="framework-card">
        <CardHeader>
          <CardTitle className="text-sm font-medium">Strategic Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <h4 className="font-medium text-emerald-400 mb-2">Leverage Strengths</h4>
              <p className="text-sm text-muted-foreground">
                Your authentic recipe heritage and trained staff are key VRIO assets. Continue investing in what makes you unique and communicate these differentiators clearly to customers.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <h4 className="font-medium text-amber-400 mb-2">Build Barriers</h4>
              <p className="text-sm text-muted-foreground">
                Focus on making your advantages harder to imitate through proprietary processes, exclusive supplier relationships, and strong brand recognition.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
