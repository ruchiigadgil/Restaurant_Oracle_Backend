"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Search, 
  TrendingUp, 
  BarChart3, 
  Target, 
  Zap, 
  Globe2, 
  Shield, 
  ArrowRight,
  Building2,
  MapPin,
  Calendar,
  Link2,
  Sparkles,
  ChevronRight,
  Activity,
  PieChart,
  LineChart,
  Users,
  MessageSquare
} from "lucide-react"
import { RestaurantProvider, useRestaurant, generateMockRestaurantData } from "@/components/restaurant/restaurant-context"
import { mergeZomatoScrapeIntoRestaurant } from "@/lib/merge-zomato-scrape"
import type { ZomatoScrapePayload } from "@/lib/zomato-scrape-types"
import { persistZomatoScrapeForSupabase } from "@/lib/zomato-scrape-types"
import { toast } from "sonner"

function LandingContent() {
  const router = useRouter()
  const { setRestaurant, setIsLoading, setAnalysisProgress, isLoading, analysisProgress } = useRestaurant()
  
  const [formData, setFormData] = useState({
    restaurantName: "",
    zomatoUrl: "",
    location: "",
    startDate: "",
    endDate: "",
  })
  const [maxReviews, setMaxReviews] = useState(50)

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleGenerateInsights = async () => {
    if (!formData.restaurantName || !formData.zomatoUrl || !formData.location) {
      return
    }

    setIsLoading(true)
    setAnalysisProgress(0)

    const dateRange = {
      start:
        formData.startDate ||
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      end: formData.endDate || new Date().toISOString().split("T")[0],
    }

    setAnalysisProgress(8)
    let scrapePayload: ZomatoScrapePayload | null = null
    try {
      const res = await fetch("/api/scrape/zomato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: formData.zomatoUrl.trim(),
          maxReviews: Math.min(200, Math.max(1, Number(maxReviews) || 50)),
          sort: "popular",
          includeMenu: true,
          includeReviews: true,
        }),
      })
      const raw = (await res.json()) as ZomatoScrapePayload & { error?: string }
      if (res.ok && raw && raw.restaurant) {
        scrapePayload = {
          ok: Boolean(raw.ok),
          restaurant: raw.restaurant,
          reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
          menuItems: Array.isArray(raw.menuItems) ? raw.menuItems : [],
          errors: raw.errors && typeof raw.errors === "object" ? raw.errors : {},
        }
        persistZomatoScrapeForSupabase(scrapePayload)
        const errKeys = Object.keys(scrapePayload.errors)
        if (errKeys.length) {
          toast.message("Zomato scrape partially completed", {
            description: errKeys.map((k) => `${k}: ${scrapePayload!.errors[k]}`).join(" · "),
          })
        } else {
          toast.success("Zomato data scraped", {
            description: `${scrapePayload.reviews.length} reviews · ${scrapePayload.menuItems.length} menu rows`,
          })
        }
      } else {
        toast.warning("Zomato scraper unavailable — using demo data", {
          description: raw?.error || res.statusText || "Check Python and Zomato-Scraper/requirements.txt",
        })
      }
    } catch (e) {
      toast.warning("Could not reach scrape API — using demo data", {
        description: e instanceof Error ? e.message : String(e),
      })
    }

    const progressSteps = [
      { progress: 25, label: "Connecting to data sources..." },
      { progress: 40, label: "Scraping Zomato reviews..." },
      { progress: 55, label: "Analyzing Google Maps data..." },
      { progress: 65, label: "Processing social media mentions..." },
      { progress: 78, label: "Running sentiment analysis..." },
      { progress: 90, label: "Generating strategic frameworks..." },
      { progress: 100, label: "Finalizing insights..." },
    ]

    for (const step of progressSteps) {
      await new Promise((resolve) => setTimeout(resolve, 420))
      setAnalysisProgress(step.progress)
    }

    const mock = generateMockRestaurantData(
      formData.restaurantName,
      formData.zomatoUrl,
      formData.location,
      dateRange
    )

    if (scrapePayload) {
      const bundle = {
        scrapedAt: new Date().toISOString(),
        payload: scrapePayload,
        userLocation: formData.location.trim(),
        requestedMaxReviews: Math.min(200, Math.max(1, Number(maxReviews) || 50)),
      }
      setRestaurant(mergeZomatoScrapeIntoRestaurant(mock, bundle))
    } else {
      setRestaurant(mock)
    }

    setIsLoading(false)
    router.push("/dashboard")
  }

  const frameworks = [
    { name: "SWOT", description: "Strengths, Weaknesses, Opportunities & Threats analysis", icon: Target, color: "text-emerald-400" },
    { name: "PESTEL", description: "Political, Economic, Social, Tech, Environmental & Legal factors", icon: Globe2, color: "text-blue-400" },
    { name: "4 P's", description: "Product, Price, Place & Promotion marketing mix", icon: PieChart, color: "text-amber-400" },
    { name: "BCG Matrix", description: "Categorize menu items by growth & market share", icon: BarChart3, color: "text-pink-400" },
    { name: "VRIO", description: "Value, Rarity, Imitability & Organization assessment", icon: Shield, color: "text-cyan-400" },
    { name: "Ansoff Matrix", description: "Growth strategy recommendations", icon: TrendingUp, color: "text-purple-400" },
    { name: "MECE Analysis", description: "Mutually Exclusive, Collectively Exhaustive complaints", icon: LineChart, color: "text-orange-400" },
    { name: "Six Sigma", description: "Service & food consistency defect analysis", icon: Activity, color: "text-rose-400" },
  ]

  const dataSources = [
    { name: "Zomato", type: "Reviews & Ratings" },
    { name: "Swiggy", type: "Delivery Analytics" },
    { name: "Google Maps", type: "Local Reviews" },
    { name: "Instagram", type: "Visual Content" },
    { name: "Twitter/X", type: "Real-time Pulse" },
    { name: "Reddit", type: "Community Insights" },
    { name: "Discord", type: "Foodie Servers" },
    { name: "News", type: "Media Mentions" },
  ]

  const features = [
    { 
      icon: Search, 
      title: "Real-Time Social Listening", 
      description: "Monitor mentions across 8+ platforms with AI-powered sentiment analysis"
    },
    { 
      icon: BarChart3, 
      title: "8 Strategic Frameworks", 
      description: "Get boardroom-ready insights with SWOT, PESTEL, BCG Matrix & more"
    },
    { 
      icon: Users, 
      title: "Competitor Benchmarking", 
      description: "Side-by-side comparison with local rivals across all frameworks"
    },
    { 
      icon: MessageSquare, 
      title: "ORM Integration", 
      description: "Draft and respond to reviews directly from your dashboard"
    },
  ]

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">Restaurant Oracle</h1>
                <p className="text-xs text-muted-foreground">360° Strategic Intelligence</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#frameworks" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Frameworks</a>
              <a href="#sources" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Data Sources</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left - Hero Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge variant="outline" className="border-primary/50 text-primary">
                  <Zap className="w-3 h-3 mr-1" />
                  Powered by AI + Real-Time Data
                </Badge>
                <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-foreground leading-tight text-balance">
                  Transform Social Chatter Into{" "}
                  <span className="text-primary">Strategic Intelligence</span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
                  The only platform that converts fragmented web data from Zomato, Swiggy, Google, Instagram, Twitter & Reddit into a comprehensive business audit with 8 strategic frameworks.
                </p>
              </div>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-6">
                <div>
                  <div className="text-2xl font-bold text-foreground">8+</div>
                  <div className="text-sm text-muted-foreground">Data Sources</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">8</div>
                  <div className="text-sm text-muted-foreground">Strategic Frameworks</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">Real-time</div>
                  <div className="text-sm text-muted-foreground">Analysis</div>
                </div>
              </div>

              {/* CTA for mobile */}
              <div className="lg:hidden">
                <a href="#analyze" className="inline-flex items-center gap-2 text-primary hover:underline">
                  Start Your Analysis <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right - Input Form Card */}
            <div id="analyze">
              <Card className="framework-card card-hover overflow-hidden">
                <CardContent className="p-6 lg:p-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <h2 className="text-xl font-semibold text-foreground">Generate Strategic Insights</h2>
                      <p className="text-sm text-muted-foreground">Enter your restaurant details to begin the analysis</p>
                    </div>

                    <div className="space-y-4">
                      {/* Restaurant Name */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-muted-foreground" />
                          Restaurant Name
                        </label>
                        <Input
                          placeholder="e.g., Paradise Biryani"
                          value={formData.restaurantName}
                          onChange={(e) => handleInputChange("restaurantName", e.target.value)}
                          className="bg-background/50 border-border focus:border-primary"
                        />
                      </div>

                      {/* Zomato URL */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground flex items-center gap-2">
                          <Link2 className="w-4 h-4 text-muted-foreground" />
                          Zomato URL
                        </label>
                        <Input
                          placeholder="https://zomato.com/your-restaurant"
                          value={formData.zomatoUrl}
                          onChange={(e) => handleInputChange("zomatoUrl", e.target.value)}
                          className="bg-background/50 border-border focus:border-primary"
                        />
                      </div>

                      {/* Location */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          Location
                        </label>
                        <Input
                          placeholder="e.g., Hyderabad, India"
                          value={formData.location}
                          onChange={(e) => handleInputChange("location", e.target.value)}
                          className="bg-background/50 border-border focus:border-primary"
                        />
                      </div>

                      {/* Max reviews (Zomato) */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-muted-foreground" />
                          Max Zomato reviews to scrape
                        </label>
                        <Input
                          type="number"
                          min={1}
                          max={200}
                          value={maxReviews}
                          onChange={(e) => setMaxReviews(Number(e.target.value) || 50)}
                          className="bg-background/50 border-border focus:border-primary"
                        />
                        <p className="text-xs text-muted-foreground">
                          Fewer reviews finish faster. Menu and restaurant info are included when the scraper runs.
                        </p>
                      </div>

                      {/* Date Range */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            Start Date
                          </label>
                          <Input
                            type="date"
                            value={formData.startDate}
                            onChange={(e) => handleInputChange("startDate", e.target.value)}
                            className="bg-background/50 border-border focus:border-primary"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            End Date
                          </label>
                          <Input
                            type="date"
                            value={formData.endDate}
                            onChange={(e) => handleInputChange("endDate", e.target.value)}
                            className="bg-background/50 border-border focus:border-primary"
                          />
                        </div>
                      </div>

                      {/* Loading State */}
                      {isLoading && (
                        <div className="space-y-3 py-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Analyzing data sources...</span>
                            <span className="text-primary font-medium">{analysisProgress}%</span>
                          </div>
                          <Progress value={analysisProgress} className="h-2" />
                        </div>
                      )}

                      {/* Submit Button */}
                      <Button 
                        onClick={handleGenerateInsights}
                        disabled={isLoading || !formData.restaurantName || !formData.zomatoUrl || !formData.location}
                        className="w-full h-12 text-base font-medium glow-primary"
                        size="lg"
                      >
                        {isLoading ? (
                          <span className="flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            Analyzing...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4" />
                            Generate Strategic Insights
                          </span>
                        )}
                      </Button>
                    </div>

                    {/* Confidence Note */}
                    <p className="text-xs text-muted-foreground text-center">
                      All insights include source confidence levels and direct links to original mentions
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 lg:py-24 border-t border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">Key Features</Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4 text-balance">
              Everything You Need to Dominate Your Market
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              From real-time monitoring to actionable strategies, we provide the intelligence you need to make data-driven decisions.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => (
              <Card key={idx} className="framework-card card-hover group cursor-pointer">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Frameworks Section */}
      <section id="frameworks" className="py-16 lg:py-24 border-t border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">Strategic Frameworks</Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4 text-balance">
              8 Business Frameworks, Automatically Populated
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Stop drowning in raw data. Get actionable insights mapped to proven strategic frameworks used by Fortune 500 companies.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {frameworks.map((framework, idx) => (
              <Card key={idx} className="framework-card card-hover group cursor-pointer">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0`}>
                      <framework.icon className={`w-5 h-5 ${framework.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground mb-1">{framework.name}</h3>
                      <p className="text-xs text-muted-foreground line-clamp-2">{framework.description}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>View Framework</span>
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Data Sources Section */}
      <section id="sources" className="py-16 lg:py-24 border-t border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">Data Sources</Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4 text-balance">
              Comprehensive Data From Every Corner of the Web
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We aggregate and analyze data from all the platforms that matter, giving you a 360° view of your restaurant's online presence.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {dataSources.map((source, idx) => (
              <Card key={idx} className="framework-card card-hover text-center group cursor-pointer">
                <CardContent className="p-4">
                  <div className="w-10 h-10 rounded-full bg-secondary mx-auto mb-3 flex items-center justify-center">
                    <Globe2 className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                  <h3 className="font-medium text-foreground text-sm">{source.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{source.type}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 border-t border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="framework-card overflow-hidden">
            <CardContent className="p-8 lg:p-12 text-center">
              <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-4 text-balance">
                Ready to Transform Your Restaurant's Strategy?
              </h2>
              <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
                Join hundreds of restaurant owners who are already using data-driven insights to outperform their competition.
              </p>
              <Button 
                size="lg" 
                className="h-12 px-8 text-base glow-primary"
                onClick={() => document.getElementById('analyze')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Start Your Free Analysis
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">Restaurant Oracle - 360° Strategic Intelligence</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Built for HACKNICHE 4.0
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function Page() {
  return (
    <RestaurantProvider>
      <LandingContent />
    </RestaurantProvider>
  )
}
