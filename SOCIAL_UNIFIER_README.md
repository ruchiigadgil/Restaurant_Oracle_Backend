# Social Media Scrape Unifier

The **social media unifier** combines scrapes from Instagram, Reddit, Discord, Twitter, and Google Maps into a unified JSON format that's ready for vectorization and semantic search.

## What Changed

Previously, you had separate scraper outputs (insta, reddit, discord, twitter, google). Now there's a **two-stage pipeline**:

1. **Unification Stage** (`/api/unify/social`)
   - Runs the Python unifier: `unify_all_socials.py`
   - Finds all scraper output files automatically
   - Converts each source to a unified format
   - Creates `social_unified_*.json` in `data/scrapes/`

2. **Vectorization Stage** (`/api/vectorize/social`)
   - Reads the unified JSON
   - Generates embeddings
   - Stores vectors in Supabase pgvector

## Architecture

```mermaid
graph LR
    A["Instagram Scraper"] -->|instagram*.json| U["Social Unifier<br/>(Python)"]
    B["Reddit Scraper"] -->|reddit*.json| U
    C["Discord Scraper"] -->|discord*.json| U
    D["Twitter Scraper"] -->|twitter*.json| U
    E["Google Maps"] -->|google*.json| U
    U -->|social_unified*.json| V["Vector Engine<br/>(TF-IDF)"]
    V -->|embeddings| S["Supabase<br/>pgvector"]
    S -->|semantic search| F["Frontend RAG"]
```

## Unified Data Format

Each mention is normalized to:

```json
{
  "restaurant_name": "Shiv Sagar",
  "instagram_id": "shiv_sagar_official",
  "source": "insta|reddit|discord|twitter|google",
  "user_handle": "username",
  "review_snippet": "Amazing food! Love this place",
  "category": "food|service|ambiance|general",
  "sentiment": "compliment|complaint|neutral",
  "rating": "1-5",
  "source_date": "2026-03-26T10:30:00Z",
  "source_payload": "{...metadata}"
}
```

## How to Use

### Automatic (Recommended) - From Landing Form

The landing page now automatically triggers unification:

1. User enters restaurant details on `/`
2. System runs Zomato scraper
3. ✨ **Unification runs automatically** → calls `/api/unify/social`
4. ✨ **Vectorization runs automatically** → calls `/api/vectorize/social`
5. Results displayed in `/dashboard/social`

### Manual - Via API

```bash
curl -X POST http://localhost:3001/api/unify/social \
  -H "Content-Type: application/json" \
  -d '{
    "restaurantName": "Shiv Sagar",
    "instagramId": "shiv_sagar_official"
  }'
```

### Manual - Via Command Line

```bash
# Unify all social sources for a restaurant
python unify_all_socials.py "Shiv Sagar" "shiv_sagar_official" \
  "data/scrapes/instagram.json" \
  "data/scrapes/reddit.json" \
  "data/scrapes/discord.json" \
  "data/scrapes/twitter.json" \
  "data/scrapes/google.json"
```

## File Locations

- **Unifier script**: `unify_all_socials.py`
- **API endpoint**: `app/api/unify/social/route.ts`
- **Scraper inputs**: `data/scrapes/*.json` (Instagram, Reddit, Discord, Twitter, Google)
- **Unifier output**: `data/scrapes/social_unified_<restaurant>_<date>.json`

## Sentiment Analysis

The unifier provides basic sentiment classification:

- **Compliment**: Contains positive keywords (great, love, excellent, amazing, best, wonderful, fantastic, delicious, yummy)
- **Complaint**: Contains negative keywords (awful, terrible, hate, bad, poor, worst, disgusting, dirty, rude)
- **Neutral**: Mixed or no sentiment keywords

## Rating Extraction

Engagement metrics are converted to 1-5 ratings:

- Instagram: Based on likes (max ~500)
- Reddit: Based on post score (max ~500)
- Discord: Based on reaction counts (max ~50)
- Twitter: Based on likes (max ~1000)
- Google: From native rating field

## Example Workflow

```bash
# 1. Run individual scrapers (or use landing form)
python instascrape.py "Shiv Sagar" "shiv_sagar_official"
python reddit_discord.py "Shiv Sagar"

# 2. Unify all sources (automatic via API or manual)
python unify_all_socials.py "Shiv Sagar" "shiv_sagar_official"

# 3. Vectorize for semantic search (automatic via API or manual)
curl -X POST http://localhost:3001/api/vectorize/social \
  -H "Content-Type: application/json" \
  -d '{
    "action": "vectorize",
    "restaurantName": "Shiv Sagar",
    "deleteOldEmbeddings": true
  }'

# 4. Query via frontend or API
curl -X POST http://localhost:3001/api/rag/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "service complaints",
    "restaurantName": "Shiv Sagar"
  }'
```

## Error Handling

If unification fails:

- The vectorization step is skipped (graceful degradation)
- A warning toast is shown to the user
- The form submission still completes and navigates to dashboard
- User can attempt unification later via the API

## Troubleshooting

### No unified file was created

- Check that scraper output files are in `data/scrapes/`
- Files should be named like: `instagram.json`, `reddit.json`, etc.
- Ensure restaurant name is spelled consistently

### Python script not found

- Make sure `unify_all_socials.py` is in the project root
- Check that Python 3.8+ is installed
- Verify environment PATH includes Python

### Missing sentiment/rating data

- Some sources may not have engagement metrics (Discord reactions might be sparse)
- Unifier uses fallback defaults (rating=3, sentiment=neutral)
- Adjust keyword lists in `unify_all_socials.py` as needed

## Advantages of This Architecture

✅ **Modular**: Each scraper is independent  
✅ **Flexible**: Add new sources by updating the unifier  
✅ **Deterministic**: Same input always produces same vectors  
✅ **Fast**: TF-IDF embedding is instant (no API calls)  
✅ **Vectorizable**: Unified format is ready for semantic search  
✅ **Traceable**: Source metadata preserved for debugging
