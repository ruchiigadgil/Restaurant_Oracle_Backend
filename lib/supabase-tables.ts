/**
 * Matches public.restaurants / reviews / menu_items on Supabase (see supabase/migrations/).
 * Use with @supabase/supabase-js inserts; column names are snake_case in the DB.
 */

export type RestaurantRow = {
  id?: string
  user_id?: string | null
  name: string | null
  zomato_url: string
  opening_hours?: string | null
  address?: string | null
  street?: string | null
  locality?: string | null
  region?: string | null
  postal_code?: string | null
  country?: string | null
  latitude?: number | null
  longitude?: number | null
  phone?: string | null
  price_range?: string | null
  payment_accepted?: string | null
  image_url?: string | null
  cuisine?: string | null
  rating?: number | null
  rating_count?: number | null
  user_location?: string | null
  requested_max_reviews?: number | null
  scrape_errors?: Record<string, string>
  scraped_at?: string | null
  created_at?: string
}

export type ReviewRow = {
  id?: string
  restaurant_id: string
  author?: string | null
  review_url?: string | null
  body?: string | null
  rating?: number | null
  position?: number
}

export type MenuItemRow = {
  id?: string
  restaurant_id: string
  name?: string | null
  description?: string | null
  category?: string | null
  price?: string | null
  tags?: string | null
  position?: number
}
