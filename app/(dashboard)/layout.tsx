"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarInset,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { RestaurantProvider, useRestaurant } from "@/components/restaurant/restaurant-context"
import {
  LayoutDashboard,
  Target,
  Globe2,
  PieChart,
  BarChart3,
  Shield,
  TrendingUp,
  LineChart,
  Activity,
  Map,
  Zap,
  FileText,
  Sparkles,
  ArrowLeft,
  Settings,
  Bell,
  Download,
} from "lucide-react"

const navItems = [
  { 
    label: "Overview", 
    href: "/dashboard", 
    icon: LayoutDashboard,
    description: "Main dashboard & SWOT"
  },
  { 
    label: "Competitor & 4P's", 
    href: "/competitors", 
    icon: Map,
    description: "Competitor analysis & marketing mix"
  },
  { 
    label: "PESTEL Analysis", 
    href: "/pestel", 
    icon: Globe2,
    description: "Macro environment factors"
  },
  { 
    label: "BCG Matrix", 
    href: "/bcg", 
    icon: BarChart3,
    description: "Menu item categorization"
  },
  { 
    label: "VRIO Framework", 
    href: "/vrio", 
    icon: Shield,
    description: "Competitive advantage"
  },
  { 
    label: "Ansoff Matrix", 
    href: "/ansoff", 
    icon: TrendingUp,
    description: "Growth strategies"
  },
  { 
    label: "MECE Analysis", 
    href: "/mece", 
    icon: LineChart,
    description: "Complaint categorization"
  },
  { 
    label: "Six Sigma", 
    href: "/six-sigma", 
    icon: Activity,
    description: "Quality & consistency"
  },
  { 
    label: "Action Center", 
    href: "/actions", 
    icon: Zap,
    description: "Recommendations & campaigns"
  },
]

function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { restaurant } = useRestaurant()

  return (
    <SidebarProvider>
      <Sidebar className="border-r border-sidebar-border">
        <SidebarHeader className="p-4 border-b border-sidebar-border">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-sidebar-foreground">Restaurant Oracle</h1>
              <p className="text-xs text-muted-foreground">Strategic Intelligence</p>
            </div>
          </Link>
        </SidebarHeader>
        
        <SidebarContent>
          <ScrollArea className="h-[calc(100vh-200px)]">
            {/* Restaurant Info */}
            {restaurant && (
              <div className="p-4 border-b border-sidebar-border">
                <div className="text-xs text-muted-foreground mb-1">Analyzing</div>
                <div className="font-medium text-sidebar-foreground truncate">{restaurant.name}</div>
                <div className="text-xs text-muted-foreground truncate">{restaurant.location}</div>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="outline" className="text-xs">
                    {restaurant.overallRating.toFixed(1)} Rating
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {restaurant.totalReviews.toLocaleString()} Reviews
                  </Badge>
                </div>
              </div>
            )}

            <SidebarGroup>
              <SidebarGroupLabel className="text-xs text-muted-foreground px-4 py-2">
                Analysis Dashboard
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <SidebarMenuItem key={item.label}>
                        <Link
                          href={item.href}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 mx-2 text-sm transition-colors ${
                            isActive 
                              ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                              : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                          }`}
                        >
                          <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-primary" : ""}`} />
                          <div className="flex-1 min-w-0">
                            <div className="truncate">{item.label}</div>
                          </div>
                        </Link>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </ScrollArea>
        </SidebarContent>

        <SidebarFooter className="p-4 border-t border-sidebar-border space-y-2">
          <Button variant="outline" size="sm" className="w-full justify-start gap-2 bg-transparent">
            <Download className="w-4 h-4" />
            Export PDF Report
          </Button>
          <Button variant="ghost" size="sm" className="w-full justify-start gap-2" asChild>
            <Link href="/">
              <ArrowLeft className="w-4 h-4" />
              New Analysis
            </Link>
          </Button>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="flex flex-col">
        {/* Top Header Bar */}
        <header className="h-14 border-b border-border flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-4">
            {restaurant && (
              <>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 pulse-live" />
                  <span className="text-sm text-muted-foreground">Live Analysis</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {restaurant.sentimentScore}% Positive Sentiment
                </Badge>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="w-8 h-8">
              <Bell className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="w-8 h-8">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <RestaurantProvider>
      <DashboardShell>{children}</DashboardShell>
    </RestaurantProvider>
  )
}
