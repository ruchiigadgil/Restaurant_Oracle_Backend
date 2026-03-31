"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import {
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  Clock,
  User,
  AlertCircle,
  CheckCircle2,
  Reply,
  Flag,
  MoreHorizontal,
  Instagram,
  Twitter,
  MapPin,
  Utensils,
  Bike,
  ArrowUp,
  ArrowDown,
  Minus,
  Hash,
  AtSign,
  Heart,
  Share2,
  Eye,
} from "lucide-react"
import { useRestaurant } from "@/components/restaurant/restaurant-context"

interface Review {
  id: string
  platform: "google" | "zomato" | "swiggy" | "instagram" | "twitter"
  author: string
  avatar?: string
  rating?: number
  date: string
  content: string
  sentiment: "positive" | "negative" | "neutral"
  responded: boolean
  likes?: number
  helpful?: number
  keywords: string[]
}

interface SocialMention {
  id: string
  platform: "instagram" | "twitter" | "reddit" | "discord" | "google"
  author: string
  handle: string
  date: string
  content: string
  sentiment: "positive" | "negative" | "neutral"
  engagement: {
    likes: number
    comments: number
    shares: number
  }
  reach: number
}

const platformColors = {
  google: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  zomato: "bg-red-500/10 text-red-600 border-red-500/20",
  swiggy: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  instagram: "bg-pink-500/10 text-pink-600 border-pink-500/20",
  twitter: "bg-sky-500/10 text-sky-600 border-sky-500/20",
  reddit: "bg-orange-600/10 text-orange-700 border-orange-600/20",
  discord: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
}

const sentimentColors = {
  positive: "bg-green-500/10 text-green-600 border-green-500/20",
  negative: "bg-red-500/10 text-red-600 border-red-500/20",
  neutral: "bg-slate-500/10 text-slate-600 border-slate-500/20",
}

const platformIcons = {
  google: <MapPin className="h-4 w-4" />,
  zomato: <Utensils className="h-4 w-4" />,
  swiggy: <Bike className="h-4 w-4" />,
  instagram: <Instagram className="h-4 w-4" />,
  twitter: <Twitter className="h-4 w-4" />,
  reddit: <MessageSquare className="h-4 w-4" />,
}

export default function SocialPage() {
  const { restaurant } = useRestaurant()
  const [activeTab, setActiveTab] = useState("reviews")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all")
  const [selectedSentiment, setSelectedSentiment] = useState<string>("all")
  const [liveLoading, setLiveLoading] = useState(false)
  const [liveSummary, setLiveSummary] = useState<string>("")
  const [liveReviews, setLiveReviews] = useState<Review[]>([])
  const [liveMentions, setLiveMentions] = useState<SocialMention[]>([])
  const [liveTopics, setLiveTopics] = useState<Array<{ topic: string; mentions: number; trend: string; change: number }>>([])
  const [ragQuery, setRagQuery] = useState("")
  const [ragLoading, setRagLoading] = useState(false)
  const [ragResults, setRagResults] = useState<Array<{
    id: string
    restaurant_name: string
    source: string
    review_snippet: string
    sentiment: string
    category?: string
    similarity: number
  }>>([])

  const runRagSearch = async () => {
    if (!ragQuery.trim()) return
    setRagLoading(true)
    try {
      const response = await fetch('/api/rag/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: ragQuery.trim(),
          topK: 8,
          useHybrid: true,
        }),
      })
      const data = await response.json()
      setRagResults(Array.isArray(data?.results) ? data.results : [])
    } catch {
      setRagResults([])
    } finally {
      setRagLoading(false)
    }
  }

  const reviews: Review[] = [
    {
      id: "r1",
      platform: "google",
      author: "Priya Sharma",
      rating: 5,
      date: "2 hours ago",
      content: "Absolutely loved the butter chicken here! The gravy was rich and creamy, and the naan was perfectly fluffy. Staff was friendly and attentive. Will definitely come back!",
      sentiment: "positive",
      responded: true,
      helpful: 12,
      keywords: ["butter chicken", "naan", "staff", "friendly"],
    },
    {
      id: "r2",
      platform: "zomato",
      author: "Rahul Verma",
      rating: 2,
      date: "5 hours ago",
      content: "Very disappointed with the service today. Waited 45 minutes for our food and it arrived cold. The biryani was also too salty. Expected better from this place.",
      sentiment: "negative",
      responded: false,
      helpful: 8,
      keywords: ["service", "waited", "cold", "biryani", "salty"],
    },
    {
      id: "r3",
      platform: "swiggy",
      author: "Ananya K",
      rating: 4,
      date: "1 day ago",
      content: "Good food, decent portions. Delivery was on time. The paneer tikka was amazing but the dal makhani could have been better. Overall satisfied.",
      sentiment: "positive",
      responded: true,
      helpful: 5,
      keywords: ["paneer tikka", "delivery", "portions", "dal makhani"],
    },
    {
      id: "r4",
      platform: "google",
      author: "Amit Patel",
      rating: 3,
      date: "1 day ago",
      content: "Average experience. Food was okay but nothing special. Prices are a bit high for what you get. The ambiance is nice though.",
      sentiment: "neutral",
      responded: false,
      helpful: 3,
      keywords: ["average", "prices", "ambiance"],
    },
    {
      id: "r5",
      platform: "zomato",
      author: "Sneha Gupta",
      rating: 1,
      date: "2 days ago",
      content: "Terrible experience! Found a hair in my food. When I complained, the manager was rude and dismissive. Never coming back here.",
      sentiment: "negative",
      responded: false,
      helpful: 24,
      keywords: ["hair", "food", "manager", "rude"],
    },
    {
      id: "r6",
      platform: "google",
      author: "Vikram Singh",
      rating: 5,
      date: "3 days ago",
      content: "Best North Indian food in the area! The tandoori platter is a must-try. Great value for money and the staff remembers regular customers. Highly recommend!",
      sentiment: "positive",
      responded: true,
      helpful: 18,
      keywords: ["North Indian", "tandoori", "value", "regular customers"],
    },
  ]

  const socialMentions: SocialMention[] = [
    {
      id: "s1",
      platform: "instagram",
      author: "Food Blogger Delhi",
      handle: "@delhifoodie",
      date: "3 hours ago",
      content: "Just had the most amazing thali at @yourrestaurant! The variety and flavors were incredible. Definitely adding this to my must-visit list. #DelhiFood #FoodieFinds",
      sentiment: "positive",
      engagement: { likes: 1240, comments: 89, shares: 34 },
      reach: 45000,
    },
    {
      id: "s2",
      platform: "twitter",
      author: "Ravi Kumar",
      handle: "@ravikumar_eats",
      date: "6 hours ago",
      content: "Disappointed with @yourrestaurant today. 40 min wait for food that was lukewarm. Used to be better. Hope they fix their service issues.",
      sentiment: "negative",
      engagement: { likes: 23, comments: 12, shares: 5 },
      reach: 2300,
    },
    {
      id: "s3",
      platform: "instagram",
      author: "Meera Foodie",
      handle: "@meera.eats",
      date: "1 day ago",
      content: "Weekend brunch goals at @yourrestaurant! The ambiance, the food, the vibes - everything was perfect. That paneer tikka pizza is genius! #WeekendVibes",
      sentiment: "positive",
      engagement: { likes: 876, comments: 45, shares: 12 },
      reach: 23000,
    },
    {
      id: "s4",
      platform: "twitter",
      author: "Local Food Guide",
      handle: "@localfoodguide",
      date: "2 days ago",
      content: "Top 5 restaurants for butter chicken in South Delhi - @yourrestaurant makes the list at #3! Their secret? Slow-cooked tomato gravy. Thread below...",
      sentiment: "positive",
      engagement: { likes: 456, comments: 67, shares: 123 },
      reach: 78000,
    },
    {
      id: "s5",
      platform: "instagram",
      author: "Couple Goals Food",
      handle: "@couplegoalsfood",
      date: "3 days ago",
      content: "Date night done right! @yourrestaurant never disappoints. The candle-lit dinner setup was so romantic. Food was exceptional as always. #DateNight #Foodgasm",
      sentiment: "positive",
      engagement: { likes: 2100, comments: 156, shares: 45 },
      reach: 67000,
    },
  ]

  const trendingTopics = [
    { topic: "butter chicken", mentions: 45, trend: "up", change: 23 },
    { topic: "service", mentions: 32, trend: "down", change: -8 },
    { topic: "ambiance", mentions: 28, trend: "up", change: 15 },
    { topic: "delivery", mentions: 24, trend: "neutral", change: 2 },
    { topic: "prices", mentions: 19, trend: "down", change: -5 },
    { topic: "staff", mentions: 17, trend: "up", change: 12 },
  ]

  useEffect(() => {
    const restaurantName = restaurant?.name?.trim()
    if (!restaurantName) return

    const load = async () => {
      setLiveLoading(true)
      try {
        const res = await fetch('/api/social/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ restaurantName }),
        })
        const data = await res.json()
        if (res.ok && data?.ok) {
          setLiveSummary(typeof data.summary === 'string' ? data.summary : '')
          setLiveReviews(Array.isArray(data.reviews) ? data.reviews : [])
          setLiveMentions(Array.isArray(data.socialMentions) ? data.socialMentions : [])
          setLiveTopics(Array.isArray(data.trendingTopics) ? data.trendingTopics : [])
        }
      } catch {
        // Keep fallback mock data in UI.
      } finally {
        setLiveLoading(false)
      }
    }

    void load()
  }, [restaurant?.name])

  const displayedReviews = liveReviews.length > 0 ? liveReviews : reviews
  const displayedMentions = liveMentions.length > 0 ? liveMentions : socialMentions
  const displayedTopics = liveTopics.length > 0 ? liveTopics : trendingTopics

  const filteredReviews = displayedReviews.filter(review => {
    const matchesSearch = review.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         review.author.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPlatform = selectedPlatform === "all" || review.platform === selectedPlatform
    const matchesSentiment = selectedSentiment === "all" || review.sentiment === selectedSentiment
    return matchesSearch && matchesPlatform && matchesSentiment
  })

  const avgRating = displayedReviews.length
    ? (
        displayedReviews
          .map((r) => r.rating || 0)
          .filter((r) => r > 0)
          .reduce((a, b) => a + b, 0) / Math.max(1, displayedReviews.filter((r) => (r.rating || 0) > 0).length)
      ).toFixed(1)
    : "0.0"
  const positivePct = displayedReviews.length
    ? Math.round((displayedReviews.filter((r) => r.sentiment === "positive").length / displayedReviews.length) * 100)
    : 0
  const negativePct = displayedReviews.length
    ? Math.round((displayedReviews.filter((r) => r.sentiment === "negative").length / displayedReviews.length) * 100)
    : 0
  const totalReach = displayedMentions.reduce((sum, m) => sum + (m.reach || 0), 0)

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"
            }`}
          />
        ))}
      </div>
    )
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up": return <ArrowUp className="h-3 w-3 text-green-500" />
      case "down": return <ArrowDown className="h-3 w-3 text-red-500" />
      default: return <Minus className="h-3 w-3 text-slate-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Social Listening</h1>
          <p className="mt-1 text-muted-foreground">
            Real-time monitoring of reviews and social mentions across all platforms
          </p>
        </div>
        <Button size="sm" className="bg-primary" disabled={liveLoading}>
          <RefreshCw className="mr-2 h-4 w-4" />
          {liveLoading ? "Syncing..." : "Sync All Platforms"}
        </Button>
      </div>

      {liveSummary && (
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{liveSummary}</p>
          </CardContent>
        </Card>
      )}

      {/* Stats Overview */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-yellow-500/10 p-2">
                <Star className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{avgRating}</p>
                <p className="text-xs text-muted-foreground">Avg Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-500/10 p-2">
                <ThumbsUp className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{positivePct}%</p>
                <p className="text-xs text-muted-foreground">Positive</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-red-500/10 p-2">
                <ThumbsDown className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{negativePct}%</p>
                <p className="text-xs text-muted-foreground">Negative</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-500/10 p-2">
                <MessageSquare className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{displayedReviews.length}</p>
                <p className="text-xs text-muted-foreground">This Week</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-500/10 p-2">
                <Eye className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{Math.round(totalReach / 1000)}K</p>
                <p className="text-xs text-muted-foreground">Reach</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Search className="h-4 w-4" />
            Vector RAG Query
          </CardTitle>
          <CardDescription>Query vectorized social_unified data directly from frontend</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={ragQuery}
              onChange={(e) => setRagQuery(e.target.value)}
              placeholder="Try: service complaints, coffee quality, ambiance"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  void runRagSearch()
                }
              }}
            />
            <Button onClick={() => void runRagSearch()} disabled={ragLoading || !ragQuery.trim()}>
              {ragLoading ? 'Searching...' : 'Search'}
            </Button>
          </div>
          {ragResults.length > 0 && (
            <div className="space-y-2">
              {ragResults.map((item) => (
                <div key={item.id} className="rounded-lg border p-3">
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>{item.source}</span>
                    <span>Similarity: {(item.similarity * 100).toFixed(0)}%</span>
                  </div>
                  <p className="text-sm text-foreground">{item.review_snippet}</p>
                  <div className="mt-2 flex gap-2">
                    <Badge variant="outline">{item.sentiment}</Badge>
                    {item.category && <Badge variant="outline">{item.category}</Badge>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Main Content */}
        <div className="lg:col-span-3">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <TabsList>
                <TabsTrigger value="reviews" className="gap-2">
                  <Star className="h-4 w-4" />
                  Reviews
                </TabsTrigger>
                <TabsTrigger value="social" className="gap-2">
                  <Share2 className="h-4 w-4" />
                  Social Mentions
                </TabsTrigger>
              </TabsList>
              
              <div className="flex gap-2">
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search reviews..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={selectedPlatform === "all" ? "default" : "outline"}
                onClick={() => setSelectedPlatform("all")}
              >
                All Platforms
              </Button>
              {Object.keys(platformColors).slice(0, 5).map((platform) => (
                <Button
                  key={platform}
                  size="sm"
                  variant={selectedPlatform === platform ? "default" : "outline"}
                  onClick={() => setSelectedPlatform(platform)}
                  className="gap-1"
                >
                  {platformIcons[platform as keyof typeof platformIcons]}
                  {platform.charAt(0).toUpperCase() + platform.slice(1)}
                </Button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={selectedSentiment === "all" ? "secondary" : "ghost"}
                onClick={() => setSelectedSentiment("all")}
              >
                All Sentiments
              </Button>
              <Button
                size="sm"
                variant={selectedSentiment === "positive" ? "secondary" : "ghost"}
                onClick={() => setSelectedSentiment("positive")}
                className="gap-1"
              >
                <ThumbsUp className="h-3 w-3" />
                Positive
              </Button>
              <Button
                size="sm"
                variant={selectedSentiment === "negative" ? "secondary" : "ghost"}
                onClick={() => setSelectedSentiment("negative")}
                className="gap-1"
              >
                <ThumbsDown className="h-3 w-3" />
                Negative
              </Button>
              <Button
                size="sm"
                variant={selectedSentiment === "neutral" ? "secondary" : "ghost"}
                onClick={() => setSelectedSentiment("neutral")}
                className="gap-1"
              >
                <Minus className="h-3 w-3" />
                Neutral
              </Button>
            </div>

            {/* Reviews Tab */}
            <TabsContent value="reviews" className="space-y-4">
              {filteredReviews.map((review) => (
                <Card key={review.id} className="transition-all hover:shadow-md">
                  <CardContent className="p-4 sm:p-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-medium">
                            {review.author.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{review.author}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {review.date}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={platformColors[review.platform]}>
                            {platformIcons[review.platform]}
                            <span className="ml-1">{review.platform.charAt(0).toUpperCase() + review.platform.slice(1)}</span>
                          </Badge>
                          {review.rating && renderStars(review.rating)}
                        </div>
                      </div>

                      <p className="text-sm text-foreground/90">{review.content}</p>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className={sentimentColors[review.sentiment]}>
                          {review.sentiment === "positive" && <ThumbsUp className="mr-1 h-3 w-3" />}
                          {review.sentiment === "negative" && <ThumbsDown className="mr-1 h-3 w-3" />}
                          {review.sentiment === "neutral" && <Minus className="mr-1 h-3 w-3" />}
                          {review.sentiment.charAt(0).toUpperCase() + review.sentiment.slice(1)}
                        </Badge>
                        {review.keywords.map((keyword, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {keyword}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t pt-3">
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          {review.helpful && (
                            <span className="flex items-center gap-1">
                              <ThumbsUp className="h-3 w-3" />
                              {review.helpful} found helpful
                            </span>
                          )}
                          {review.responded ? (
                            <span className="flex items-center gap-1 text-green-600">
                              <CheckCircle2 className="h-3 w-3" />
                              Responded
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-orange-600">
                              <AlertCircle className="h-3 w-3" />
                              Needs Response
                            </span>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {!review.responded && (
                            <Button size="sm" variant="outline" className="h-8 gap-1">
                              <Reply className="h-3 w-3" />
                              Respond
                            </Button>
                          )}
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* Social Mentions Tab */}
            <TabsContent value="social" className="space-y-4">
              {displayedMentions.map((mention) => (
                <Card key={mention.id} className="transition-all hover:shadow-md">
                  <CardContent className="p-4 sm:p-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-pink-500 to-purple-500 text-sm font-medium text-white">
                            {mention.author.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{mention.author}</p>
                            <p className="text-xs text-primary">{mention.handle}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={platformColors[mention.platform]}>
                            {platformIcons[mention.platform]}
                            <span className="ml-1">{mention.platform.charAt(0).toUpperCase() + mention.platform.slice(1)}</span>
                          </Badge>
                          <span className="text-xs text-muted-foreground">{mention.date}</span>
                        </div>
                      </div>

                      <p className="text-sm text-foreground/90">{mention.content}</p>

                      <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-3">
                        <div className="flex items-center gap-4 text-xs">
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Heart className="h-3 w-3" />
                            {mention.engagement.likes.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <MessageSquare className="h-3 w-3" />
                            {mention.engagement.comments}
                          </span>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Share2 className="h-3 w-3" />
                            {mention.engagement.shares}
                          </span>
                          <Badge className={sentimentColors[mention.sentiment]}>
                            {mention.sentiment}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            Reach: {(mention.reach / 1000).toFixed(0)}K
                          </span>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar - Trending Topics */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Hash className="h-4 w-4" />
                Trending Topics
              </CardTitle>
              <CardDescription>Most mentioned keywords this week</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {displayedTopics.map((topic, i) => (
                <div
                  key={topic.topic}
                  className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium">{topic.topic}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{topic.mentions}</span>
                    <div className="flex items-center gap-0.5">
                      {getTrendIcon(topic.trend)}
                      <span className={`text-xs ${
                        topic.change > 0 ? "text-green-500" : 
                        topic.change < 0 ? "text-red-500" : "text-slate-500"
                      }`}>
                        {topic.change > 0 ? "+" : ""}{topic.change}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertCircle className="h-4 w-4 text-orange-500" />
                Needs Attention
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/30">
                  <p className="text-sm font-medium text-red-700 dark:text-red-400">2 critical reviews</p>
                  <p className="text-xs text-red-600 dark:text-red-500">Unanswered negative reviews</p>
                </div>
                <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 dark:border-orange-900 dark:bg-orange-950/30">
                  <p className="text-sm font-medium text-orange-700 dark:text-orange-400">Service complaints</p>
                  <p className="text-xs text-orange-600 dark:text-orange-500">Trending down this week</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
