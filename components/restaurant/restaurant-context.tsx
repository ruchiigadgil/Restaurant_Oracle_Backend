"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { ZomatoScrapeBundle } from "@/lib/zomato-scrape-types"

// Types for restaurant data
export type SourceConfidence = "high" | "medium" | "low"

export interface SourcedInsight {
  text: string
  source: string
  sourceUrl: string
  confidence: SourceConfidence
  platform: "zomato" | "swiggy" | "google" | "instagram" | "twitter" | "reddit" | "discord" | "news"
  date: string
}

export interface SWOTData {
  strengths: SourcedInsight[]
  weaknesses: SourcedInsight[]
  opportunities: SourcedInsight[]
  threats: SourcedInsight[]
}

export interface PESTELData {
  political: SourcedInsight[]
  economic: SourcedInsight[]
  social: SourcedInsight[]
  technological: SourcedInsight[]
  environmental: SourcedInsight[]
  legal: SourcedInsight[]
}

export interface FourPsData {
  product: SourcedInsight[]
  price: SourcedInsight[]
  place: SourcedInsight[]
  promotion: SourcedInsight[]
}

export interface FourPsScores {
  product: number
  price: number
  place: number
  promotion: number
}

export interface PESTELSummary {
  favorable: string
  watch: string
}

export interface BCGItem {
  name: string
  category: "star" | "cashCow" | "questionMark" | "dog"
  mentions: number
  growth: number
  marketShare: number
  sources: SourcedInsight[]
}

export interface VRIOData {
  value: { score: number; insights: SourcedInsight[] }
  rarity: { score: number; insights: SourcedInsight[] }
  imitability: { score: number; insights: SourcedInsight[] }
  organization: { score: number; insights: SourcedInsight[] }
  competitiveAdvantage: "sustained" | "temporary" | "parity" | "disadvantage"
}

export interface AnsoffData {
  marketPenetration: SourcedInsight[]
  productDevelopment: SourcedInsight[]
  marketDevelopment: SourcedInsight[]
  diversification: SourcedInsight[]
  recommendation: "penetration" | "productDev" | "marketDev" | "diversification"
}

export interface AnsoffMeta {
  title: string
  rationale: string
  potentialUpliftPct: number
  risk: string
  timeline: string
  strategyCards: {
    penetration: string[]
    productDev: string[]
    marketDev: string[]
    diversification: string[]
  }
}

export interface MECECompliance {
  mutuallyExclusive: boolean
  collectivelyExhaustive: boolean
}

export interface MECECategory {
  category: string
  issues: SourcedInsight[]
  count: number
}

export interface SixSigmaData {
  defects: SourcedInsight[]
  variance: number
  sigmaLevel: number
  consistency: "excellent" | "good" | "needs-improvement" | "poor"
  defectRate: number
  dpmo: number
  dmaic: string[]
}

export interface Competitor {
  name: string
  url: string
  rating: number
  reviewCount: number
  distance: number
  lat: number
  lng: number
  strengths: string[]
  weaknesses: string[]
}

export interface SentimentTrend {
  date: string
  positive: number
  neutral: number
  negative: number
  overall: number
}

export interface RestaurantData {
  name: string
  zomatoUrl: string
  location: string
  /** WGS84 — map anchor; optional, can come from Zomato scrape latitude/longitude */
  lat?: number
  lng?: number
  dateRange: { start: string; end: string }
  overallRating: number
  totalReviews: number
  /** Live Zomato scrape (menu, reviews, structured fields) for Supabase sync */
  zomatoScrape?: ZomatoScrapeBundle
  sentimentScore: number
  sentimentTrends: SentimentTrend[]
  swot: SWOTData
  pestel: PESTELData
  pestelSummary: PESTELSummary
  fourPs: FourPsData
  fourPsScores: FourPsScores
  bcgMatrix: BCGItem[]
  vrio: VRIOData
  vrioRecommendations: { leverage: string; barriers: string }
  ansoff: AnsoffData
  ansoffMeta: AnsoffMeta
  mece: MECECategory[]
  meceCompliance: MECECompliance
  sixSigma: SixSigmaData
  competitors: Competitor[]
  platformBreakdown: {
    platform: string
    mentions: number
    sentiment: number
  }[]
  topKeywords: { word: string; count: number; sentiment: number }[]
  recentMentions: SourcedInsight[]
}

interface RestaurantContextType {
  restaurant: RestaurantData | null
  setRestaurant: (data: RestaurantData | null) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
  analysisProgress: number
  setAnalysisProgress: (progress: number) => void
  compareRestaurants: RestaurantData[]
  addCompareRestaurant: (data: RestaurantData) => void
  removeCompareRestaurant: (name: string) => void
  clearCompareRestaurants: () => void
}

const RestaurantContext = createContext<RestaurantContextType | null>(null)

export function RestaurantProvider({ children }: { children: ReactNode }) {
  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [compareRestaurants, setCompareRestaurants] = useState<RestaurantData[]>([])

  const addCompareRestaurant = (data: RestaurantData) => {
    setCompareRestaurants(prev => [...prev, data])
  }

  const removeCompareRestaurant = (name: string) => {
    setCompareRestaurants(prev => prev.filter(r => r.name !== name))
  }

  const clearCompareRestaurants = () => {
    setCompareRestaurants([])
  }

  return (
    <RestaurantContext.Provider
      value={{
        restaurant,
        setRestaurant,
        isLoading,
        setIsLoading,
        analysisProgress,
        setAnalysisProgress,
        compareRestaurants,
        addCompareRestaurant,
        removeCompareRestaurant,
        clearCompareRestaurants,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  )
}

export function useRestaurant() {
  const context = useContext(RestaurantContext)
  if (!context) {
    throw new Error("useRestaurant must be used within a RestaurantProvider")
  }
  return context
}

// Mock data generator for demo purposes
export function generateMockRestaurantData(
  name: string,
  zomatoUrl: string,
  location: string,
  dateRange: { start: string; end: string }
): RestaurantData {
  const platforms = ["zomato", "swiggy", "google", "instagram", "twitter", "reddit", "discord", "news"] as const
  
  const generateInsight = (text: string, platform: typeof platforms[number], positive: boolean): SourcedInsight => ({
    text,
    source: `${platform.charAt(0).toUpperCase() + platform.slice(1)} Review`,
    sourceUrl: `https://${platform}.com/review/${Math.random().toString(36).slice(2)}`,
    confidence: Math.random() > 0.6 ? "high" : Math.random() > 0.3 ? "medium" : "low",
    platform,
    date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
  })

  return {
    name,
    zomatoUrl,
    location,
    lat: 17.4172,
    lng: 78.4328,
    dateRange,
    overallRating: 4.2 + Math.random() * 0.5,
    totalReviews: Math.floor(1500 + Math.random() * 3000),
    sentimentScore: 72 + Math.floor(Math.random() * 15),
    sentimentTrends: Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      positive: 50 + Math.floor(Math.random() * 30),
      neutral: 15 + Math.floor(Math.random() * 10),
      negative: 5 + Math.floor(Math.random() * 15),
      overall: 65 + Math.floor(Math.random() * 20),
    })),
    swot: {
      strengths: [
        generateInsight("Exceptional biryani with authentic Hyderabadi spices - consistently praised across 500+ reviews", "zomato", true),
        generateInsight("Fast delivery times averaging 28 minutes - 40% faster than competitors", "swiggy", true),
        generateInsight("Instagram-worthy plating mentioned in 89% of food blogger posts", "instagram", true),
        generateInsight("Staff friendliness highlighted in Google reviews with 4.8 service rating", "google", true),
      ],
      weaknesses: [
        generateInsight("Weekend wait times exceed 45 minutes - frequent complaint theme", "google", false),
        generateInsight("Limited vegetarian options noted by 23% of reviewers", "zomato", false),
        generateInsight("Parking issues mentioned in 156 reviews this month", "google", false),
        generateInsight("AC temperature complaints during peak summer - Reddit thread with 200+ upvotes", "reddit", false),
      ],
      opportunities: [
        generateInsight("Growing demand for cloud kitchen expansion in nearby tech parks", "twitter", true),
        generateInsight("Trending interest in healthy bowl options - 340% search increase", "google", true),
        generateInsight("Corporate catering inquiries up 67% based on DM analysis", "instagram", true),
        generateInsight("Local food festival partnership opportunities discussed in foodie Discord", "discord", true),
      ],
      threats: [
        generateInsight("New competitor opening within 500m - social media buzz building", "twitter", false),
        generateInsight("Rising ingredient costs impacting margins - industry news coverage", "news", false),
        generateInsight("Zomato algorithm changes affecting visibility", "reddit", false),
        generateInsight("Negative viral review potential from influencer dispute", "instagram", false),
      ],
    },
    pestel: {
      political: [
        generateInsight("New FSSAI regulations requiring updated licensing by Q2 2026", "news", true),
        generateInsight("Local municipality considering outdoor seating permit changes", "news", false),
      ],
      economic: [
        generateInsight("Disposable income trends positive in target demographic", "news", true),
        generateInsight("Food delivery platform commission increases announced", "twitter", false),
        generateInsight("Local corporate layoffs may impact weekday lunch crowd", "news", false),
      ],
      social: [
        generateInsight("Health-conscious dining trend growing 45% YoY in your area", "instagram", true),
        generateInsight("Instagram food culture driving discovery for 67% of new customers", "instagram", true),
        generateInsight("Gen-Z preference for sustainable packaging mentioned frequently", "reddit", true),
      ],
      technological: [
        generateInsight("QR code ordering adoption increasing customer satisfaction", "google", true),
        generateInsight("AI chatbot for reservations recommended by tech-savvy reviewers", "reddit", true),
        generateInsight("Kitchen display system could reduce order errors by 34%", "news", true),
      ],
      environmental: [
        generateInsight("Customers praising eco-friendly packaging initiatives", "instagram", true),
        generateInsight("Local sourcing mentioned positively in 89 reviews", "zomato", true),
        generateInsight("Food waste management concerns raised in community forum", "reddit", false),
      ],
      legal: [
        generateInsight("Labor law compliance requirements updated for 2026", "news", true),
        generateInsight("Liquor license renewal process streamlined in your district", "news", true),
      ],
    },
    pestelSummary: {
      favorable: "Social demand and digital discovery channels are currently supporting growth.",
      watch: "Monitor pricing sensitivity, consistency complaints, and compliance-related risks.",
    },
    fourPs: {
      product: [
        generateInsight("Signature dishes driving 67% of repeat orders", "swiggy", true),
        generateInsight("Portion sizes rated 'generous' by 78% of reviewers", "zomato", true),
        generateInsight("Food presentation Instagram-worthy - 2.3K tagged posts this month", "instagram", true),
        generateInsight("Consistency in taste praised across multiple visits", "google", true),
      ],
      price: [
        generateInsight("Value-for-money score: 4.1/5 - above category average", "zomato", true),
        generateInsight("Premium pricing accepted due to quality perception", "google", true),
        generateInsight("Combo meals driving 34% higher average order value", "swiggy", true),
        generateInsight("Happy hour pricing generating peak off-hour traffic", "instagram", true),
      ],
      place: [
        generateInsight("Prime location with high foot traffic - mentioned in 67% of check-ins", "google", true),
        generateInsight("Ambiance rated 4.5/5 across platforms", "zomato", true),
        generateInsight("Delivery radius expansion requested by 89 customers", "swiggy", false),
        generateInsight("Parking challenges noted - valet service requested", "google", false),
      ],
      promotion: [
        generateInsight("Instagram campaign reach: 45K impressions this week", "instagram", true),
        generateInsight("Influencer collaborations generating 23% of new follows", "instagram", true),
        generateInsight("Zomato Gold membership driving loyalty", "zomato", true),
        generateInsight("Google Ads CTR above industry benchmark at 3.2%", "google", true),
      ],
    },
    fourPsScores: {
      product: 82,
      price: 77,
      place: 79,
      promotion: 74,
    },
    bcgMatrix: [
      { name: "Hyderabadi Biryani", category: "star", mentions: 892, growth: 23, marketShare: 45, sources: [generateInsight("Best biryani in town!", "zomato", true)] },
      { name: "Butter Chicken", category: "cashCow", mentions: 654, growth: 5, marketShare: 38, sources: [generateInsight("Consistent favorite", "google", true)] },
      { name: "Paneer Tikka", category: "cashCow", mentions: 423, growth: 3, marketShare: 42, sources: [generateInsight("Reliable vegetarian option", "swiggy", true)] },
      { name: "Fusion Tacos", category: "questionMark", mentions: 234, growth: 67, marketShare: 12, sources: [generateInsight("Interesting new addition", "instagram", true)] },
      { name: "Vegan Buddha Bowl", category: "questionMark", mentions: 156, growth: 89, marketShare: 8, sources: [generateInsight("Perfect for health-conscious diners", "instagram", true)] },
      { name: "Classic Salad", category: "dog", mentions: 45, growth: -12, marketShare: 5, sources: [generateInsight("Rarely ordered", "swiggy", false)] },
      { name: "Plain Naan", category: "dog", mentions: 34, growth: -8, marketShare: 15, sources: [generateInsight("Usually comes as side", "zomato", false)] },
    ],
    vrio: {
      value: { 
        score: 85, 
        insights: [generateInsight("Unique recipe heritage creates genuine customer value", "zomato", true)]
      },
      rarity: { 
        score: 72, 
        insights: [generateInsight("Authentic preparation methods rare in the area", "google", true)]
      },
      imitability: { 
        score: 68, 
        insights: [generateInsight("Secret spice blend difficult for competitors to replicate", "reddit", true)]
      },
      organization: { 
        score: 78, 
        insights: [generateInsight("Well-trained staff consistently delivers quality", "google", true)]
      },
      competitiveAdvantage: "sustained",
    },
    vrioRecommendations: {
      leverage: "Amplify high-sentiment proof points in operations and marketing.",
      barriers: "Codify quality processes to reduce replicability and protect advantage.",
    },
    ansoff: {
      marketPenetration: [
        generateInsight("Loyalty program could increase repeat visits by 34%", "swiggy", true),
        generateInsight("Weekend brunch potential untapped - competitor success noted", "instagram", true),
      ],
      productDevelopment: [
        generateInsight("Healthy options demand growing - 56% of comments request it", "zomato", true),
        generateInsight("Dessert menu expansion frequently requested", "google", true),
      ],
      marketDevelopment: [
        generateInsight("Corporate catering market showing 45% growth opportunity", "news", true),
        generateInsight("Nearby residential complex requests delivery coverage", "swiggy", true),
      ],
      diversification: [
        generateInsight("Ready-to-eat packaged products interest from loyal customers", "instagram", true),
        generateInsight("Cooking class concept gaining traction in foodie communities", "discord", true),
      ],
      recommendation: "penetration",
    },
    ansoffMeta: {
      title: "Focus on Market Penetration",
      rationale: "Current sentiment suggests the fastest gains come from improving consistency and repeat behavior in existing markets.",
      potentialUpliftPct: 18,
      risk: "Low",
      timeline: "2-4 months",
      strategyCards: {
        penetration: ["Increase repeat-order incentives", "Optimize peak-hour service", "Strengthen review response SLAs"],
        productDev: ["Expand high-demand categories", "Improve low-rated menu items", "Add test-menu pilots"],
        marketDev: ["Extend coverage in nearby clusters", "Target corporate meal demand", "Partner with local communities"],
        diversification: ["Pilot packaged products", "Test catering formats", "Explore adjacent service concepts"],
      },
    },
    mece: [
      { 
        category: "Service Speed", 
        issues: [
          generateInsight("Peak hour delays consistently mentioned", "google", false),
          generateInsight("Kitchen bottleneck during weekends", "zomato", false),
        ],
        count: 89
      },
      { 
        category: "Food Quality", 
        issues: [
          generateInsight("Occasional inconsistency in spice levels", "swiggy", false),
          generateInsight("Temperature of delivered food sometimes lukewarm", "swiggy", false),
        ],
        count: 45
      },
      { 
        category: "Ambiance", 
        issues: [
          generateInsight("Noise levels too high during peak hours", "google", false),
          generateInsight("AC temperature complaints", "zomato", false),
        ],
        count: 34
      },
      { 
        category: "Pricing", 
        issues: [
          generateInsight("Delivery charges considered high", "swiggy", false),
          generateInsight("Portion size vs price ratio questioned by some", "zomato", false),
        ],
        count: 28
      },
      { 
        category: "Staff Behavior", 
        issues: [
          generateInsight("Occasional rudeness reported during rush hours", "google", false),
        ],
        count: 12
      },
    ],
    meceCompliance: {
      mutuallyExclusive: true,
      collectivelyExhaustive: true,
    },
    sixSigma: {
      defects: [
        generateInsight("Order accuracy: 3.2% error rate detected across platforms", "swiggy", false),
        generateInsight("Wait time variance: 15 min standard deviation", "google", false),
        generateInsight("Food temperature inconsistency in 2.1% of delivery orders", "zomato", false),
      ],
      variance: 15.3,
      sigmaLevel: 4.2,
      consistency: "good",
      defectRate: 3.1,
      dpmo: 31000,
      dmaic: [
        "Define top recurring complaint classes",
        "Measure defect frequency by source and time window",
        "Analyze root causes by category and shift",
        "Improve process bottlenecks in high-defect segments",
        "Control with weekly KPI and alert thresholds",
      ],
    },
    competitors: [
      { name: "Spice Garden", url: "https://zomato.com/spicegarden", rating: 4.1, reviewCount: 2340, distance: 0.8, lat: 17.4156, lng: 78.4347, strengths: ["Vegetarian variety", "Quick service"], weaknesses: ["Limited seating", "No parking"] },
      { name: "Royal Durbar", url: "https://zomato.com/royaldurbar", rating: 4.3, reviewCount: 1890, distance: 1.2, lat: 17.4189, lng: 78.4412, strengths: ["Premium ambiance", "Live music"], weaknesses: ["Higher prices", "Reservation required"] },
      { name: "Biryani Blues", url: "https://zomato.com/biryaniblues", rating: 4.0, reviewCount: 3450, distance: 1.5, lat: 17.4098, lng: 78.4289, strengths: ["Delivery speed", "Value pricing"], weaknesses: ["Limited dine-in", "Smaller portions"] },
      { name: "Tandoor Tales", url: "https://zomato.com/tandoortales", rating: 3.9, reviewCount: 1234, distance: 2.1, lat: 17.4234, lng: 78.4156, strengths: ["North Indian specialty", "Family seating"], weaknesses: ["Inconsistent quality", "Slow service"] },
    ],
    platformBreakdown: [
      { platform: "Zomato", mentions: 1245, sentiment: 78 },
      { platform: "Swiggy", mentions: 987, sentiment: 82 },
      { platform: "Google Maps", mentions: 2341, sentiment: 75 },
      { platform: "Instagram", mentions: 567, sentiment: 85 },
      { platform: "Twitter", mentions: 234, sentiment: 68 },
      { platform: "Reddit", mentions: 89, sentiment: 72 },
    ],
    topKeywords: [
      { word: "biryani", count: 892, sentiment: 88 },
      { word: "delicious", count: 654, sentiment: 95 },
      { word: "service", count: 543, sentiment: 72 },
      { word: "ambiance", count: 432, sentiment: 78 },
      { word: "waiting", count: 321, sentiment: 35 },
      { word: "value", count: 287, sentiment: 82 },
      { word: "spicy", count: 256, sentiment: 75 },
      { word: "fresh", count: 234, sentiment: 90 },
    ],
    recentMentions: [
      generateInsight("Just had the best biryani of my life! The dum cooking is perfect", "instagram", true),
      generateInsight("Service was a bit slow today but food made up for it", "google", true),
      generateInsight("Their new fusion menu is interesting - tried the tikka tacos", "twitter", true),
      generateInsight("Consistent quality for 3 years now - my go-to place", "zomato", true),
      generateInsight("Wish they had more vegan options though", "reddit", false),
    ],
  }
}
