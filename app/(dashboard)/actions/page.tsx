"use client"

import { useState } from "react"
import { useRestaurant } from "@/components/restaurant/restaurant-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Zap,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  MessageSquare,
  Instagram,
  Share2,
  Mail,
  Megaphone,
  Star,
  Users,
  DollarSign,
  Calendar,
  Copy,
  Download,
  RefreshCw,
  ThumbsUp,
  Lightbulb,
  Rocket,
  Shield,
  Heart,
  Gift,
} from "lucide-react"

const priorityColors = {
  critical: "bg-red-500/10 text-red-600 border-red-500/20",
  high: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  medium: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  low: "bg-green-500/10 text-green-600 border-green-500/20",
}

const statusColors = {
  pending: "bg-slate-500/10 text-slate-600 border-slate-500/20",
  "in-progress": "bg-blue-500/10 text-blue-600 border-blue-500/20",
  completed: "bg-green-500/10 text-green-600 border-green-500/20",
}

interface ActionItem {
  id: string
  title: string
  description: string
  priority: "critical" | "high" | "medium" | "low"
  status: "pending" | "in-progress" | "completed"
  category: string
  impact: string
  effort: string
  timeline: string
  source: string
}

interface Campaign {
  id: string
  title: string
  type: string
  platform: string
  objective: string
  content: string
  hashtags: string[]
  timing: string
  expectedReach: string
}

export default function ActionsPage() {
  const { restaurant } = useRestaurant()
  const [activeTab, setActiveTab] = useState("actions")
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const actionItems: ActionItem[] = [
    {
      id: "1",
      title: "Address Slow Service Complaints",
      description: "Multiple reviews mention 15-20 min wait times during peak hours. Implement a queue management system and optimize kitchen workflow.",
      priority: "critical",
      status: "pending",
      category: "Operations",
      impact: "High - Affects 34% of negative reviews",
      effort: "Medium",
      timeline: "1-2 weeks",
      source: "Google Reviews, Zomato",
    },
    {
      id: "2",
      title: "Respond to Negative Reviews",
      description: "12 negative reviews from last week remain unanswered. Craft personalized responses and offer remediation.",
      priority: "critical",
      status: "in-progress",
      category: "Reputation",
      impact: "High - Direct rating impact",
      effort: "Low",
      timeline: "Immediate",
      source: "All Platforms",
    },
    {
      id: "3",
      title: "Launch Weekend Brunch Menu",
      description: "Competitor analysis shows gap in brunch offerings. Social listening indicates high demand for weekend brunch options.",
      priority: "high",
      status: "pending",
      category: "Menu Innovation",
      impact: "Medium - New revenue stream",
      effort: "High",
      timeline: "3-4 weeks",
      source: "Competitor Analysis, Twitter",
    },
    {
      id: "4",
      title: "Improve Instagram Content Quality",
      description: "Current engagement rate is 2.3% vs industry avg of 4.5%. Invest in food photography and user-generated content campaigns.",
      priority: "high",
      status: "pending",
      category: "Social Media",
      impact: "Medium - Brand awareness",
      effort: "Medium",
      timeline: "Ongoing",
      source: "Instagram Analytics",
    },
    {
      id: "5",
      title: "Staff Training on Allergen Information",
      description: "3 reviews mentioned staff uncertainty about allergen information. Implement mandatory allergen training.",
      priority: "high",
      status: "pending",
      category: "Training",
      impact: "High - Safety & compliance",
      effort: "Low",
      timeline: "1 week",
      source: "Google Reviews",
    },
    {
      id: "6",
      title: "Optimize Swiggy Listing Photos",
      description: "Click-through rate is below average. Update hero images and add new dish photos with better lighting.",
      priority: "medium",
      status: "completed",
      category: "Delivery Platforms",
      impact: "Medium - Order conversion",
      effort: "Low",
      timeline: "Completed",
      source: "Swiggy Analytics",
    },
    {
      id: "7",
      title: "Implement Loyalty Program",
      description: "VRIO analysis shows loyalty programs as untapped competitive advantage. Launch points-based rewards system.",
      priority: "medium",
      status: "pending",
      category: "Customer Retention",
      impact: "High - Repeat visits",
      effort: "High",
      timeline: "4-6 weeks",
      source: "VRIO Framework",
    },
    {
      id: "8",
      title: "Partner with Local Food Influencers",
      description: "Identify 5 micro-influencers (10-50K followers) in the local food scene for collaboration campaigns.",
      priority: "medium",
      status: "pending",
      category: "Marketing",
      impact: "Medium - Brand reach",
      effort: "Medium",
      timeline: "2-3 weeks",
      source: "Social Listening",
    },
  ]

  const campaigns: Campaign[] = [
    {
      id: "c1",
      title: "Weekend Warrior Brunch Launch",
      type: "Product Launch",
      platform: "Instagram + Facebook",
      objective: "Drive awareness and reservations for new weekend brunch menu",
      content: `Introducing our Weekend Brunch! 

Rise and dine with us every Saturday & Sunday from 10 AM - 3 PM.

Featuring:
- Avocado Toast with Poached Eggs
- Fluffy Pancake Stacks
- Build-Your-Own Omelette Station
- Bottomless Mimosas

Book your table now and get 20% off your first brunch visit!

Link in bio for reservations.`,
      hashtags: ["#WeekendBrunch", "#BrunchVibes", "#FoodieFinds", "#WeekendPlans", "#BrunchGoals"],
      timing: "Post on Thursday 6 PM for weekend anticipation",
      expectedReach: "15,000 - 25,000",
    },
    {
      id: "c2",
      title: "Customer Appreciation Week",
      type: "Loyalty Campaign",
      platform: "All Channels",
      objective: "Increase repeat visits and positive reviews",
      content: `You asked, we listened! 

This week is ALL about YOU, our amazing customers.

Monday: Free dessert with any main course
Tuesday: 2-for-1 on signature dishes
Wednesday: Meet the Chef night
Thursday: Secret menu unlock for regulars
Friday: VIP early access to new menu
Weekend: Double loyalty points

Thank you for making us your favorite spot!

Tag someone who deserves a treat this week.`,
      hashtags: ["#CustomerAppreciation", "#ThankYou", "#FoodLovers", "#DineLocal", "#Foodie"],
      timing: "Launch on Sunday evening, daily posts throughout week",
      expectedReach: "30,000 - 50,000",
    },
    {
      id: "c3",
      title: "Behind The Scenes Series",
      type: "Brand Storytelling",
      platform: "Instagram Reels + YouTube Shorts",
      objective: "Build emotional connection and address service concerns transparently",
      content: `Ever wondered what happens in our kitchen?

Join Chef Rahul as he takes you behind the scenes of your favorite dishes.

Episode 1: The Art of the Perfect Biryani
- 4 AM: Sourcing the freshest ingredients
- The secret spice blend (family recipe!)
- 6 hours of slow cooking
- Why every grain matters

This is why your order might take a few extra minutes - perfection takes time!

What dish should we feature next? Comment below!`,
      hashtags: ["#BehindTheScenes", "#ChefLife", "#FoodPrep", "#Authentic", "#Handcrafted"],
      timing: "Post every Wednesday at 7 PM",
      expectedReach: "20,000 - 35,000",
    },
    {
      id: "c4",
      title: "Review Response Recovery",
      type: "Reputation Management",
      platform: "Google, Zomato, Swiggy",
      objective: "Convert negative reviewers into loyal customers",
      content: `Hi [Customer Name],

Thank you for taking the time to share your feedback. We're truly sorry that your experience didn't meet the high standards we set for ourselves.

We take your concerns about [specific issue] very seriously. Our team has already [specific action taken] to ensure this doesn't happen again.

We'd love the opportunity to make things right. Please reach out to us at [email] or call [number], and we'll personally ensure your next visit is exceptional - on us.

Looking forward to welcoming you back,
[Manager Name]
General Manager`,
      hashtags: [],
      timing: "Respond within 24 hours of negative review",
      expectedReach: "Direct impact on rating recovery",
    },
    {
      id: "c5",
      title: "User-Generated Content Contest",
      type: "Engagement Campaign",
      platform: "Instagram + Twitter",
      objective: "Increase engagement and gather authentic content",
      content: `CONTEST ALERT!

Show us your best food photo from your visit!

How to enter:
1. Post a photo of your meal at [Restaurant Name]
2. Tag us @restaurantname
3. Use #MyFoodieStory
4. Tell us what makes this dish special to you

Prizes:
1st: Dinner for 4 + Chef's Table Experience
2nd: Rs. 2000 gift voucher
3rd: Free desserts for a month

Winners announced next Sunday!

T&C apply. Multiple entries welcome!`,
      hashtags: ["#MyFoodieStory", "#FoodContest", "#Giveaway", "#FoodPhotography", "#WinBig"],
      timing: "Launch on Monday, remind on Wednesday & Friday",
      expectedReach: "40,000 - 60,000",
    },
  ]

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const [actionStatuses, setActionStatuses] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    actionItems.forEach(item => {
      initial[item.id] = item.status
    })
    return initial
  })

  const updateStatus = (id: string, newStatus: string) => {
    setActionStatuses(prev => ({
      ...prev,
      [id]: newStatus,
    }))
  }

  const getIconForCategory = (category: string) => {
    switch (category) {
      case "Operations": return <Clock className="h-4 w-4" />
      case "Reputation": return <Star className="h-4 w-4" />
      case "Menu Innovation": return <Lightbulb className="h-4 w-4" />
      case "Social Media": return <Instagram className="h-4 w-4" />
      case "Training": return <Users className="h-4 w-4" />
      case "Delivery Platforms": return <Share2 className="h-4 w-4" />
      case "Customer Retention": return <Heart className="h-4 w-4" />
      case "Marketing": return <Megaphone className="h-4 w-4" />
      default: return <Zap className="h-4 w-4" />
    }
  }

  const getPlatformIcon = (platform: string) => {
    if (platform.toLowerCase().includes("instagram")) return <Instagram className="h-4 w-4" />
    if (platform.toLowerCase().includes("email")) return <Mail className="h-4 w-4" />
    if (platform.toLowerCase().includes("google") || platform.toLowerCase().includes("zomato")) return <Star className="h-4 w-4" />
    return <Share2 className="h-4 w-4" />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Action Center</h1>
          <p className="mt-1 text-muted-foreground">
            AI-generated actions and campaigns based on your data analysis
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh Analysis
          </Button>
          <Button size="sm" className="bg-primary">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical Actions</p>
                <p className="text-2xl font-bold text-red-600">2</p>
              </div>
              <div className="rounded-lg bg-red-500/10 p-3">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">High Priority</p>
                <p className="text-2xl font-bold text-orange-600">3</p>
              </div>
              <div className="rounded-lg bg-orange-500/10 p-3">
                <Target className="h-5 w-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold text-blue-600">1</p>
              </div>
              <div className="rounded-lg bg-blue-500/10 p-3">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600">1</p>
              </div>
              <div className="rounded-lg bg-green-500/10 p-3">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:inline-grid">
          <TabsTrigger value="actions" className="gap-2">
            <Zap className="h-4 w-4" />
            Action Items
          </TabsTrigger>
          <TabsTrigger value="campaigns" className="gap-2">
            <Megaphone className="h-4 w-4" />
            Campaign Ideas
          </TabsTrigger>
        </TabsList>

        {/* Action Items Tab */}
        <TabsContent value="actions" className="space-y-4">
          <div className="grid gap-4">
            {actionItems.map((action) => {
              const currentStatus = actionStatuses[action.id] || action.status
              return (
                <Card 
                  key={action.id} 
                  className={`transition-all hover:shadow-md ${
                    currentStatus === "completed" ? "opacity-75" : ""
                  }`}
                >
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge className={priorityColors[action.priority]}>
                            {action.priority.charAt(0).toUpperCase() + action.priority.slice(1)}
                          </Badge>
                          <Badge variant="outline" className="gap-1">
                            {getIconForCategory(action.category)}
                            {action.category}
                          </Badge>
                          <Badge className={statusColors[currentStatus as keyof typeof statusColors]}>
                            {currentStatus === "in-progress" ? "In Progress" : 
                             currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
                          </Badge>
                        </div>
                        
                        <h3 className="text-lg font-semibold text-foreground">{action.title}</h3>
                        <p className="text-sm text-muted-foreground">{action.description}</p>
                        
                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            <span>Impact: {action.impact}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Target className="h-3 w-3" />
                            <span>Effort: {action.effort}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>Timeline: {action.timeline}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageSquare className="h-3 w-3" />
                            <span>Source: {action.source}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 lg:flex-col">
                        {currentStatus !== "completed" && (
                          <>
                            {currentStatus === "pending" && (
                              <Button 
                                size="sm" 
                                onClick={() => updateStatus(action.id, "in-progress")}
                                className="w-full sm:w-auto"
                              >
                                Start Task
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </Button>
                            )}
                            {currentStatus === "in-progress" && (
                              <Button 
                                size="sm" 
                                onClick={() => updateStatus(action.id, "completed")}
                                className="w-full sm:w-auto bg-green-600 hover:bg-green-700"
                              >
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Complete
                              </Button>
                            )}
                          </>
                        )}
                        {currentStatus === "completed" && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateStatus(action.id, "pending")}
                            className="w-full sm:w-auto"
                          >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Reopen
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns" className="space-y-4">
          <div className="grid gap-6">
            {campaigns.map((campaign) => (
              <Card key={campaign.id} className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent pb-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="gap-1">
                          {getPlatformIcon(campaign.platform)}
                          {campaign.platform}
                        </Badge>
                        <Badge className="bg-primary/10 text-primary border-primary/20">
                          {campaign.type}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl">{campaign.title}</CardTitle>
                      <CardDescription>{campaign.objective}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleCopy(campaign.content, campaign.id)}
                      >
                        {copiedId === campaign.id ? (
                          <>
                            <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy Content
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 p-4 sm:p-6">
                  <div className="rounded-lg border bg-muted/30 p-4">
                    <h4 className="mb-2 text-sm font-medium text-foreground">Campaign Content</h4>
                    <pre className="whitespace-pre-wrap text-sm text-muted-foreground font-sans">
                      {campaign.content}
                    </pre>
                  </div>
                  
                  {campaign.hashtags.length > 0 && (
                    <div>
                      <h4 className="mb-2 text-sm font-medium text-foreground">Suggested Hashtags</h4>
                      <div className="flex flex-wrap gap-2">
                        {campaign.hashtags.map((tag, i) => (
                          <Badge 
                            key={i} 
                            variant="secondary" 
                            className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                            onClick={() => handleCopy(tag, `${campaign.id}-tag-${i}`)}
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex flex-wrap gap-6 border-t pt-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Best Timing:</span>
                      <p className="font-medium text-foreground">{campaign.timing}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Expected Reach:</span>
                      <p className="font-medium text-foreground">{campaign.expectedReach}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* AI Insights Footer */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground">AI Recommendation</h4>
                <p className="text-sm text-muted-foreground">
                  Based on your current data, prioritizing the service speed issue and launching the brunch menu 
                  could improve your overall rating by 0.3 stars within 4-6 weeks.
                </p>
              </div>
            </div>
            <Button className="whitespace-nowrap">
              <Rocket className="mr-2 h-4 w-4" />
              Generate More Ideas
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
