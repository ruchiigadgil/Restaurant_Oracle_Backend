"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ZomatoScrapeBundle } from "@/lib/zomato-scrape-types"
import {
  Clock,
  ExternalLink,
  Link2,
  MapPin,
  Phone,
  Star,
  UtensilsCrossed,
  MessageSquare,
  AlertCircle,
} from "lucide-react"

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === null || value === undefined || value === "") return null
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-1 sm:gap-4 py-2 border-b border-border/60 last:border-0 text-sm">
      <div className="text-muted-foreground shrink-0">{label}</div>
      <div className="text-foreground break-words">{value}</div>
    </div>
  )
}

function firstImage(url: string | string[] | null | undefined): string | null {
  if (!url) return null
  if (Array.isArray(url)) return url[0] ?? null
  return url
}

export function ZomatoScrapeOverview({ bundle }: { bundle: ZomatoScrapeBundle }) {
  const { payload, scrapedAt, userLocation, requestedMaxReviews } = bundle
  const r = payload.restaurant
  const errEntries = Object.entries(payload.errors || {}).filter(([, v]) => v)

  if (!r) {
    return (
      <Card className="framework-card border-amber-500/30">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            Zomato scrape
          </CardTitle>
          <CardDescription>No restaurant JSON was returned. Check the URL or try again.</CardDescription>
        </CardHeader>
        {errEntries.length > 0 && (
          <CardContent className="text-sm text-muted-foreground">
            {errEntries.map(([k, v]) => (
              <p key={k}>
                <span className="font-medium text-foreground">{k}:</span> {v}
              </p>
            ))}
          </CardContent>
        )}
      </Card>
    )
  }

  const img = firstImage(r.imageUrl)
  const extractedTitle = (r.name || "").trim() || "Restaurant"

  return (
    <div className="space-y-6">
      <Card className="framework-card border-primary/25 bg-primary/5">
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2 min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-primary">
                Extracted from Zomato
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight text-balance">
                {extractedTitle}
              </h2>
              <p className="text-sm text-muted-foreground">
                {payload.reviews.length} reviews · {payload.menuItems.length} menu items
                {scrapedAt ? ` · scraped ${new Date(scrapedAt).toLocaleString()}` : ""}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {typeof requestedMaxReviews === "number" && (
                <Badge variant="secondary" className="text-xs">
                  Up to {requestedMaxReviews} reviews requested
                </Badge>
              )}
              <Badge variant="default" className="text-xs">
                {payload.reviews.length} reviews
              </Badge>
              <Badge variant="default" className="text-xs">
                {payload.menuItems.length} menu items
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-primary" />
            Full scraped details
          </h3>
          <p className="text-sm text-muted-foreground">
            Restaurant page, reviews, and menu from the Zomato-Scraper pipeline.
          </p>
        </div>
      </div>

      {errEntries.length > 0 && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 px-4 py-3 text-sm">
          <span className="font-medium text-amber-200">Partial scrape: </span>
          {errEntries.map(([k, v]) => (
            <span key={k} className="text-muted-foreground">
              {" "}
              {k}: {v}.
            </span>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-6">
        <Card className="framework-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Restaurant</CardTitle>
            <CardDescription>Name, link, hours, address, phone, price, cuisine, ratings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            {userLocation && (
              <DetailRow label="Your location (input)" value={userLocation} />
            )}
            <DetailRow label="Name" value={r.name} />
            <DetailRow
              label="Weblink"
              value={
                r.url ? (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary inline-flex items-center gap-1 hover:underline"
                  >
                    {r.url} <ExternalLink className="w-3 h-3" />
                  </a>
                ) : null
              }
            />
            <DetailRow
              label="Open hours"
              value={
                r.openingHours ? (
                  <span className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    {r.openingHours}
                  </span>
                ) : null
              }
            />
            <DetailRow
              label="Address"
              value={
                r.address ? (
                  <span className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    {r.address}
                  </span>
                ) : null
              }
            />
            <DetailRow label="Street" value={r.street} />
            <DetailRow label="Locality" value={r.locality} />
            <DetailRow label="Region" value={r.region} />
            <DetailRow label="Postal code" value={r.postalCode} />
            <DetailRow label="Country" value={r.country} />
            <DetailRow
              label="Phone"
              value={
                r.phone ? (
                  <span className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                    {r.phone}
                  </span>
                ) : null
              }
            />
            <DetailRow label="Price range" value={r.priceRange} />
            <DetailRow label="Cuisine" value={r.cuisine} />
            <DetailRow label="Payment" value={r.paymentAccepted} />
            <DetailRow label="Type" value={r.type} />
            <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-1 sm:gap-4 py-2 border-b border-border/60 text-sm">
              <div className="text-muted-foreground">Rating / # ratings</div>
              <div className="flex flex-wrap items-center gap-3">
                {typeof r.rating === "number" && !Number.isNaN(r.rating) ? (
                  <span className="inline-flex items-center gap-1 font-medium">
                    <Star className="w-4 h-4 text-amber-400" />
                    {r.rating.toFixed(1)}
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
                {typeof r.ratingCount === "number" && !Number.isNaN(r.ratingCount) ? (
                  <Badge variant="secondary">{r.ratingCount.toLocaleString()} ratings</Badge>
                ) : (
                  <span className="text-xs text-muted-foreground">No rating count in JSON-LD</span>
                )}
              </div>
            </div>
            {(r.latitude != null || r.longitude != null) && (
              <DetailRow
                label="Coordinates"
                value={
                  [r.latitude, r.longitude].filter((x) => x != null).join(", ") || undefined
                }
              />
            )}
            {r.url && (
              <div className="pt-3">
                <Button variant="outline" size="sm" asChild>
                  <a href={r.url} target="_blank" rel="noopener noreferrer">
                    <Link2 className="w-3 h-3 mr-2" />
                    Open listing
                  </a>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {img && (
          <Card className="framework-card overflow-hidden">
            <div className="aspect-[4/3] w-full bg-secondary overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element -- remote Zomato CDN */}
              <img
                src={img}
                alt={r.name || "Restaurant"}
                className="h-full w-full object-cover"
              />
            </div>
            <CardContent className="p-3 text-xs text-muted-foreground">Hero image from Zomato</CardContent>
          </Card>
        )}
      </div>

      <Card className="framework-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Reviews ({payload.reviews.length}
            {typeof requestedMaxReviews === "number" ? ` / requested ${requestedMaxReviews}` : ""})
          </CardTitle>
          <CardDescription>Author, text, star rating, and link when available</CardDescription>
        </CardHeader>
        <CardContent>
          {payload.reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              No reviews returned (pages may be empty or layout changed).
            </p>
          ) : (
            <ScrollArea className="h-[min(420px,50vh)] rounded-md border border-border/60">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[120px]">Author</TableHead>
                    <TableHead className="w-[52px]">★</TableHead>
                    <TableHead>Review</TableHead>
                    <TableHead className="w-[70px] text-right">Link</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payload.reviews.map((rev, i) => (
                    <TableRow key={i}>
                      <TableCell className="align-top text-xs text-muted-foreground max-w-[140px] truncate">
                        {rev.author || "—"}
                      </TableCell>
                      <TableCell className="align-top text-xs">
                        {rev.rating != null ? rev.rating : "—"}
                      </TableCell>
                      <TableCell className="align-top text-sm max-w-[min(60vw,480px)]">
                        <span className="line-clamp-4">{rev.description || "—"}</span>
                      </TableCell>
                      <TableCell className="align-top text-right">
                        {rev.reviewUrl ? (
                          <a
                            href={rev.reviewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary inline-flex"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      <Card className="framework-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Menu items</CardTitle>
          <CardDescription>Name, description, category, price, tags (from order page merge)</CardDescription>
        </CardHeader>
        <CardContent>
          {payload.menuItems.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              No menu rows returned (order page may differ by region or layout).
            </p>
          ) : (
            <ScrollArea className="h-[min(380px,45vh)] rounded-md border border-border/60">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="w-[100px]">Category</TableHead>
                    <TableHead className="w-[90px]">Price</TableHead>
                    <TableHead>Tags</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payload.menuItems.map((m, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium align-top max-w-[180px]">{m.name || "—"}</TableCell>
                      <TableCell className="text-xs text-muted-foreground align-top max-w-[280px] line-clamp-3">
                        {m.description || "—"}
                      </TableCell>
                      <TableCell className="text-xs align-top whitespace-nowrap">{m.category || "—"}</TableCell>
                      <TableCell className="text-xs align-top whitespace-nowrap">{m.price || "—"}</TableCell>
                      <TableCell className="text-xs align-top max-w-[200px]">{m.tags || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

    </div>
  )
}
