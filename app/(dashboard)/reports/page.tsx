"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  FileText,
  Download,
  Calendar,
  Clock,
  TrendingUp,
  BarChart3,
  PieChart,
  FileSpreadsheet,
  Mail,
  Share2,
  Eye,
  Plus,
  Filter,
  Search,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Target,
  Users,
  DollarSign,
  Star,
} from "lucide-react"
import { Input } from "@/components/ui/input"

interface Report {
  id: string
  title: string
  description: string
  type: "weekly" | "monthly" | "quarterly" | "custom"
  status: "ready" | "generating" | "scheduled"
  lastGenerated?: string
  scheduledFor?: string
  insights: number
  actions: number
  format: "pdf" | "xlsx" | "pptx"
}

const reportTypeColors = {
  weekly: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  monthly: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  quarterly: "bg-green-500/10 text-green-600 border-green-500/20",
  custom: "bg-orange-500/10 text-orange-600 border-orange-500/20",
}

const formatIcons = {
  pdf: <FileText className="h-4 w-4" />,
  xlsx: <FileSpreadsheet className="h-4 w-4" />,
  pptx: <BarChart3 className="h-4 w-4" />,
}

export default function ReportsPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const reports: Report[] = [
    {
      id: "1",
      title: "Weekly Performance Summary",
      description: "Comprehensive overview of reviews, ratings, social mentions, and key metrics from the past week.",
      type: "weekly",
      status: "ready",
      lastGenerated: "Mar 24, 2026",
      insights: 12,
      actions: 5,
      format: "pdf",
    },
    {
      id: "2",
      title: "Monthly Strategic Analysis",
      description: "Deep-dive analysis with all 8 strategic frameworks, competitor comparison, and trend analysis.",
      type: "monthly",
      status: "ready",
      lastGenerated: "Mar 1, 2026",
      insights: 34,
      actions: 18,
      format: "pptx",
    },
    {
      id: "3",
      title: "Quarterly Business Review",
      description: "Executive summary with Q1 performance, YoY comparison, and strategic recommendations.",
      type: "quarterly",
      status: "scheduled",
      scheduledFor: "Apr 1, 2026",
      insights: 0,
      actions: 0,
      format: "pptx",
    },
    {
      id: "4",
      title: "Competitor Benchmarking Report",
      description: "Detailed comparison against top 5 competitors across all metrics and platforms.",
      type: "custom",
      status: "ready",
      lastGenerated: "Mar 20, 2026",
      insights: 23,
      actions: 9,
      format: "xlsx",
    },
    {
      id: "5",
      title: "Social Listening Insights",
      description: "Analysis of social media mentions, sentiment trends, and influencer engagement.",
      type: "weekly",
      status: "generating",
      insights: 0,
      actions: 0,
      format: "pdf",
    },
    {
      id: "6",
      title: "Menu Performance Analysis",
      description: "Item-by-item analysis of reviews mentioning specific dishes and recommendations.",
      type: "custom",
      status: "ready",
      lastGenerated: "Mar 18, 2026",
      insights: 28,
      actions: 12,
      format: "xlsx",
    },
  ]

  const quickStats = [
    { label: "Reports Generated", value: "24", icon: FileText, color: "text-blue-500" },
    { label: "Insights Discovered", value: "156", icon: Sparkles, color: "text-purple-500" },
    { label: "Actions Taken", value: "89", icon: Target, color: "text-green-500" },
    { label: "Time Saved", value: "45h", icon: Clock, color: "text-orange-500" },
  ]

  const filteredReports = reports.filter(report =>
    report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    report.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Reports</h1>
          <p className="mt-1 text-muted-foreground">
            Generate and schedule comprehensive business intelligence reports
          </p>
        </div>
        <Button className="bg-primary">
          <Plus className="mr-2 h-4 w-4" />
          Create Custom Report
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickStats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`rounded-lg bg-muted p-2 ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search reports..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Calendar className="mr-2 h-4 w-4" />
            Schedule
          </Button>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredReports.map((report) => (
          <Card 
            key={report.id} 
            className={`transition-all hover:shadow-md ${
              report.status === "generating" ? "border-primary/50" : ""
            }`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={reportTypeColors[report.type]}>
                      {report.type.charAt(0).toUpperCase() + report.type.slice(1)}
                    </Badge>
                    {report.status === "ready" && (
                      <Badge variant="outline" className="gap-1 bg-green-500/10 text-green-600 border-green-500/20">
                        <CheckCircle2 className="h-3 w-3" />
                        Ready
                      </Badge>
                    )}
                    {report.status === "generating" && (
                      <Badge variant="outline" className="gap-1 bg-blue-500/10 text-blue-600 border-blue-500/20 animate-pulse">
                        <Clock className="h-3 w-3" />
                        Generating...
                      </Badge>
                    )}
                    {report.status === "scheduled" && (
                      <Badge variant="outline" className="gap-1 bg-orange-500/10 text-orange-600 border-orange-500/20">
                        <Calendar className="h-3 w-3" />
                        Scheduled
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg">{report.title}</CardTitle>
                </div>
                <div className="rounded-lg bg-muted p-2">
                  {formatIcons[report.format]}
                </div>
              </div>
              <CardDescription className="line-clamp-2">
                {report.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {report.status === "ready" && (
                <>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {report.lastGenerated}
                    </span>
                    <span className="flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {report.insights} insights
                    </span>
                    <span className="flex items-center gap-1">
                      <Target className="h-3 w-3" />
                      {report.actions} actions
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1">
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline">
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              )}
              {report.status === "scheduled" && (
                <div className="rounded-lg border bg-muted/30 p-3">
                  <p className="text-sm text-muted-foreground">
                    <Calendar className="mr-1 inline h-3 w-3" />
                    Scheduled for {report.scheduledFor}
                  </p>
                </div>
              )}
              {report.status === "generating" && (
                <div className="space-y-2">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-3/4 animate-pulse rounded-full bg-primary" />
                  </div>
                  <p className="text-xs text-muted-foreground text-center">Analyzing data from 6 platforms...</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Report Templates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Report Templates
          </CardTitle>
          <CardDescription>
            Pre-configured templates for common reporting needs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Executive Summary", desc: "High-level overview for leadership", icon: Users },
              { name: "Financial Impact", desc: "Revenue and cost analysis", icon: DollarSign },
              { name: "Customer Sentiment", desc: "Detailed sentiment breakdown", icon: Star },
              { name: "Growth Opportunities", desc: "Market expansion analysis", icon: TrendingUp },
            ].map((template) => (
              <div
                key={template.name}
                className="group cursor-pointer rounded-lg border p-4 transition-all hover:border-primary hover:bg-primary/5"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-muted p-2 transition-colors group-hover:bg-primary/10">
                    <template.icon className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{template.name}</p>
                    <p className="text-xs text-muted-foreground">{template.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Email Scheduling */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground">Automated Report Delivery</h4>
                <p className="text-sm text-muted-foreground">
                  Schedule reports to be automatically generated and sent to your inbox
                </p>
              </div>
            </div>
            <Button variant="outline">
              <Mail className="mr-2 h-4 w-4" />
              Configure Email Schedule
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
