import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "@/components/ui/sonner"
import { RestaurantProvider } from "@/components/restaurant/restaurant-context"
import "./globals.css"

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-sans"
})

const jetbrainsMono = JetBrains_Mono({ 
  subsets: ["latin"],
  variable: "--font-mono"
})

export const metadata: Metadata = {
  title: "Restaurant Oracle | 360° Strategic Intelligence Platform",
  description: "Real-time social listening and strategic intelligence platform for restaurants. Convert fragmented web data into actionable business insights with 8 strategic frameworks.",
  keywords: ["restaurant analytics", "social listening", "SWOT analysis", "competitor analysis", "restaurant intelligence"],
    generator: 'v0.app'
}

export const viewport: Viewport = {
  themeColor: "#1a1a2e",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <RestaurantProvider>
          {children}
        </RestaurantProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
