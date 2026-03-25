"use client"

import { useState } from "react"
import { useRestaurant } from "@/components/restaurant/restaurant-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Settings,
  Building2,
  Link,
  Bell,
  Shield,
  Users,
  CreditCard,
  Globe,
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Plus,
  Trash2,
  Edit,
  Instagram,
  Twitter,
  Facebook,
  Utensils,
  Bike,
  Star,
  Save,
  Eye,
  EyeOff,
} from "lucide-react"

export default function SettingsPage() {
  const { restaurant, updateRestaurant } = useRestaurant()
  const [activeTab, setActiveTab] = useState("profile")
  const [isSaving, setIsSaving] = useState(false)
  
  const [profileData, setProfileData] = useState({
    name: restaurant?.name || "The Spice Kitchen",
    location: restaurant?.location || "Connaught Place, New Delhi",
    phone: "+91 98765 43210",
    email: "contact@spicekitchen.com",
    website: "www.spicekitchen.com",
    cuisine: "North Indian, Mughlai",
    priceRange: "$$",
    openingHours: "11:00 AM - 11:00 PM",
  })

  const connectedPlatforms = [
    { name: "Google Business", icon: MapPin, status: "connected", lastSync: "2 hours ago", reviews: 1245 },
    { name: "Zomato", icon: Utensils, status: "connected", lastSync: "1 hour ago", reviews: 892 },
    { name: "Swiggy", icon: Bike, status: "connected", lastSync: "3 hours ago", reviews: 456 },
    { name: "Instagram", icon: Instagram, status: "connected", lastSync: "30 min ago", followers: "12.5K" },
    { name: "Twitter", icon: Twitter, status: "pending", lastSync: "Never", followers: "-" },
    { name: "Facebook", icon: Facebook, status: "disconnected", lastSync: "Never", followers: "-" },
  ]

  const notificationSettings = [
    { id: "negative_reviews", label: "Negative Reviews Alert", description: "Get notified when a 1-2 star review is posted", enabled: true },
    { id: "competitor_changes", label: "Competitor Updates", description: "Alert when competitors update their pricing or menu", enabled: true },
    { id: "trending_mentions", label: "Trending Mentions", description: "Notify when your restaurant is trending on social media", enabled: false },
    { id: "weekly_report", label: "Weekly Summary", description: "Receive a weekly performance summary via email", enabled: true },
    { id: "action_reminders", label: "Action Reminders", description: "Remind about pending action items", enabled: true },
    { id: "new_reviews", label: "New Reviews", description: "Get notified for every new review (any rating)", enabled: false },
  ]

  const [notifications, setNotifications] = useState(notificationSettings)

  const toggleNotification = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, enabled: !n.enabled } : n)
    )
  }

  const handleSave = async () => {
    setIsSaving(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    updateRestaurant({ name: profileData.name, location: profileData.location })
    setIsSaving(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Settings</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your restaurant profile, integrations, and preferences
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="bg-primary">
          {isSaving ? (
            <>
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="profile" className="gap-2">
            <Building2 className="h-4 w-4" />
            <span className="hidden sm:inline">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="integrations" className="gap-2">
            <Link className="h-4 w-4" />
            <span className="hidden sm:inline">Integrations</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="team" className="gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Team</span>
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Restaurant Information
              </CardTitle>
              <CardDescription>
                Basic information about your restaurant
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Restaurant Name</label>
                <Input
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Location</label>
                <Input
                  value={profileData.location}
                  onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Phone Number</label>
                <Input
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Website</label>
                <Input
                  value={profileData.website}
                  onChange={(e) => setProfileData({ ...profileData, website: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Cuisine Type</label>
                <Input
                  value={profileData.cuisine}
                  onChange={(e) => setProfileData({ ...profileData, cuisine: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Price Range</label>
                <Input
                  value={profileData.priceRange}
                  onChange={(e) => setProfileData({ ...profileData, priceRange: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Opening Hours</label>
                <Input
                  value={profileData.openingHours}
                  onChange={(e) => setProfileData({ ...profileData, openingHours: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Competitors to Track
              </CardTitle>
              <CardDescription>
                Add competitors for benchmarking and analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {["Punjab Grill", "Indian Accent", "Bukhara", "Dum Pukht", "Masala Library"].map((competitor) => (
                  <div
                    key={competitor}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{competitor}</span>
                    </div>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-red-500">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full sm:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Add Competitor
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations Tab */}
        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link className="h-5 w-5" />
                Platform Connections
              </CardTitle>
              <CardDescription>
                Connect your accounts to enable data synchronization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {connectedPlatforms.map((platform) => (
                  <div
                    key={platform.name}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`rounded-lg p-2 ${
                        platform.status === "connected" ? "bg-green-500/10" :
                        platform.status === "pending" ? "bg-orange-500/10" : "bg-muted"
                      }`}>
                        <platform.icon className={`h-5 w-5 ${
                          platform.status === "connected" ? "text-green-600" :
                          platform.status === "pending" ? "text-orange-600" : "text-muted-foreground"
                        }`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{platform.name}</p>
                          <Badge className={
                            platform.status === "connected" ? "bg-green-500/10 text-green-600 border-green-500/20" :
                            platform.status === "pending" ? "bg-orange-500/10 text-orange-600 border-orange-500/20" :
                            "bg-muted text-muted-foreground"
                          }>
                            {platform.status === "connected" && <CheckCircle2 className="mr-1 h-3 w-3" />}
                            {platform.status === "pending" && <AlertCircle className="mr-1 h-3 w-3" />}
                            {platform.status.charAt(0).toUpperCase() + platform.status.slice(1)}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {platform.status === "connected" ? (
                            <>
                              Last sync: {platform.lastSync} | 
                              {platform.reviews ? ` ${platform.reviews} reviews` : ` ${platform.followers} followers`}
                            </>
                          ) : (
                            "Not connected"
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {platform.status === "connected" ? (
                        <>
                          <Button size="sm" variant="outline" className="gap-1">
                            <RefreshCw className="h-4 w-4" />
                            Sync
                          </Button>
                          <Button size="sm" variant="outline" className="gap-1">
                            <ExternalLink className="h-4 w-4" />
                            Manage
                          </Button>
                        </>
                      ) : (
                        <Button size="sm" className="bg-primary">
                          <Plus className="mr-2 h-4 w-4" />
                          Connect
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-transparent">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">API Access</h4>
                    <p className="text-sm text-muted-foreground">
                      Generate API keys for custom integrations and automation
                    </p>
                  </div>
                </div>
                <Button variant="outline">
                  Generate API Key
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Choose what alerts and updates you want to receive
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="space-y-0.5">
                      <p className="font-medium">{notification.label}</p>
                      <p className="text-sm text-muted-foreground">{notification.description}</p>
                    </div>
                    <button
                      onClick={() => toggleNotification(notification.id)}
                      className={`relative h-6 w-11 rounded-full transition-colors ${
                        notification.enabled ? "bg-primary" : "bg-muted"
                      }`}
                    >
                      <span
                        className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                          notification.enabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Settings
              </CardTitle>
              <CardDescription>
                Configure email delivery preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Primary Email</label>
                <Input type="email" defaultValue="contact@spicekitchen.com" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Additional Recipients (comma separated)</label>
                <Input placeholder="manager@spicekitchen.com, owner@spicekitchen.com" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Tab */}
        <TabsContent value="team" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Team Members
                  </CardTitle>
                  <CardDescription>
                    Manage who has access to your Restaurant Oracle dashboard
                  </CardDescription>
                </div>
                <Button className="bg-primary">
                  <Plus className="mr-2 h-4 w-4" />
                  Invite Member
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "Rajesh Kumar", email: "rajesh@spicekitchen.com", role: "Owner", avatar: "RK" },
                  { name: "Priya Sharma", email: "priya@spicekitchen.com", role: "Manager", avatar: "PS" },
                  { name: "Amit Verma", email: "amit@spicekitchen.com", role: "Marketing", avatar: "AV" },
                ].map((member) => (
                  <div
                    key={member.email}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                        {member.avatar}
                      </div>
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{member.role}</Badge>
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Edit className="h-4 w-4" />
                      </Button>
                      {member.role !== "Owner" && (
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-muted-foreground hover:text-red-500">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Role Permissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="pb-3 text-left font-medium">Permission</th>
                      <th className="pb-3 text-center font-medium">Owner</th>
                      <th className="pb-3 text-center font-medium">Manager</th>
                      <th className="pb-3 text-center font-medium">Marketing</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {[
                      { permission: "View Dashboard", owner: true, manager: true, marketing: true },
                      { permission: "Respond to Reviews", owner: true, manager: true, marketing: true },
                      { permission: "Generate Reports", owner: true, manager: true, marketing: false },
                      { permission: "Manage Integrations", owner: true, manager: true, marketing: false },
                      { permission: "Edit Settings", owner: true, manager: false, marketing: false },
                      { permission: "Manage Team", owner: true, manager: false, marketing: false },
                    ].map((row) => (
                      <tr key={row.permission}>
                        <td className="py-3">{row.permission}</td>
                        <td className="py-3 text-center">
                          {row.owner ? (
                            <CheckCircle2 className="mx-auto h-4 w-4 text-green-500" />
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="py-3 text-center">
                          {row.manager ? (
                            <CheckCircle2 className="mx-auto h-4 w-4 text-green-500" />
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="py-3 text-center">
                          {row.marketing ? (
                            <CheckCircle2 className="mx-auto h-4 w-4 text-green-500" />
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
