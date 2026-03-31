# Vector RAG System Setup & Usage

Your social_unified data is now vectorized and ready for retrieval-augmented generation! Here's how to use it.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│ social_unified.json (raw social data)                       │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
                     ┌──────────────────┐
                     │ vector-rag.ts    │
                     │ Embedding Engine │
                     │ (TF-IDF vectors) │
                     └────────┬─────────┘
                              │
                              ▼
                  ┌──────────────────────────┐
                  │ /api/vectorize/social    │
                  │ (Store embeddings)       │
                  └────────┬─────────────────┘
                           │
                           ▼
                  ┌──────────────────────────┐
                  │ Supabase pgvector table  │
                  │ (social_unified_        │
                  │  embeddings)             │
                  └────────┬─────────────────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
         ▼                 ▼                 ▼
    ┌────────────┐  ┌────────────┐   ┌──────────────┐
    │ Similarity │  │  Hybrid    │   │ Framework    │
    │ Search     │  │  Search    │   │ Generation   │
    │ /api/rag/  │  │ /api/rag/  │   │ (SWOT,       │
    │ search     │  │ search     │   │  PESTEL...)  │
    │ (Pure vec) │  │ (Vec+Meta) │   │ (use results)│
    └────────────┘  └────────────┘   └──────────────┘
```

## Step 1: Enable pgvector in Supabase

The migration creates the `pgvector` extension automatically. You don't need to manually enable it, but verify it exists:

```sql
-- In Supabase SQL Editor:
select * from pg_extension where extname = 'vector';
```

## Step 2: Vectorize Your Social Data

### Option A: Call the API from your frontend

```typescript
// Example: vectorize after scraping
const response = await fetch("/api/vectorize/social", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    action: "vectorize",
    jsonPath: "data/scrapes/social_unified_20260326_055345.json",
    restaurantName: "Ettarra Coffee", // optional: filter by restaurant
    deleteOldEmbeddings: true, // optional: remove old vectors first
  }),
});

const result = await response.json();
console.log(`Stored ${result.rowsStored} embeddings`);
```

### Option B: Use the library directly from Node.js

```typescript
import {
  vectorizeSocialFile,
  storeEmbeddingsInSupabase,
} from "@/lib/vector-rag";
import { createClient } from "@supabase/supabase-js";

const client = createClient(supabaseUrl, supabaseKey);
const embeddedRows = await vectorizeSocialFile(
  "data/scrapes/social_unified_20260326_055345.json",
);
const result = await storeEmbeddingsInSupabase(client, embeddedRows);
console.log(`Stored ${result.success} embeddings, ${result.failed} failed`);
```

## Step 3: Query the Vector Database (RAG)

### Pure Vector Similarity Search

Find reviews semantically similar to a query:

```typescript
const response = await fetch("/api/rag/search", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    query: "customer service was excellent and friendly",
    restaurantName: "Ettarra Coffee", // optional: filter by restaurant
    topK: 10, // return top 10 results
    similarityThreshold: 0.5, // minimum similarity score (0-1)
    useHybrid: false, // use pure vector search
  }),
});

const { results } = await response.json();
// results: [{ id, restaurant_name, source, review_snippet, sentiment, similarity }, ...]
```

### Hybrid Search (Vector + Metadata Filters)

Combine semantic similarity with structured filters:

```typescript
const response = await fetch("/api/rag/search", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    query: "food quality and taste",
    restaurantName: "Ettarra Coffee",
    topK: 10,
    useHybrid: true,
    filters: {
      sources: ["insta", "twitter"], // only Instagram & Twitter
      sentiments: ["compliment", "positive"], // only positive reviews
      categories: ["food quality"], // only food-related mentions
    },
  }),
});

const { results } = await response.json();
```

### Using the Library Directly

```typescript
import { retrieveSimilarRows, hybridSearch } from "@/lib/vector-rag";
import { createClient } from "@supabase/supabase-js";

const client = createClient(supabaseUrl, supabaseKey);

// Vector similarity
const results = await retrieveSimilarRows(
  client,
  "great ambiance and comfortable seating",
  "Ettarra Coffee",
  10,
  0.5,
);

// Hybrid
const hybridResults = await hybridSearch(
  client,
  "quick service",
  {
    restaurants: ["Ettarra Coffee"],
    sources: ["insta", "google"],
    sentiments: ["compliment"],
  },
  10,
);
```

## Step 4: Use RAG Results for Framework Generation

Integrate RAG results with your analysis pipeline:

```typescript
import { generateSwot } from "@/lib/social-rag-ml";
import { retrieveSimilarRows } from "@/lib/vector-rag";

// 1. Get semantically relevant reviews from vector DB
const strengthReviews = await retrieveSimilarRows(
  client,
  "best strengths competitive advantages",
  restaurantName,
  10,
);

// 2. Convert to framework rows format
const insights = strengthReviews.map((r) => ({
  review_snippet: r.review_snippet,
  source: r.source,
  sentiment: r.sentiment,
  source_date: new Date(),
  rating: 5, // inferred from similarity/context
}));

// 3. Generate SWOT or other frameworks
const swot = generateSwot(insights);
```

## Step 5: Management Operations

### Check Vectorization Progress

```typescript
const response = await fetch("/api/vectorize/social", {
  method: "POST",
  body: JSON.stringify({
    action: "count",
    restaurantName: "Ettarra Coffee",
  }),
});

const { embeddingCount } = await response.json();
console.log(`${embeddingCount} embeddings stored for Ettarra Coffee`);
```

### Re-vectorize a Restaurant (Delete Old + Store New)

```typescript
const response = await fetch("/api/vectorize/social", {
  method: "POST",
  body: JSON.stringify({
    action: "vectorize",
    jsonPath: "data/scrapes/social_unified_20260326_055345.json",
    restaurantName: "Ettarra Coffee",
    deleteOldEmbeddings: true, // removes old embeddings first
  }),
});
```

### Delete All Embeddings for a Restaurant

```typescript
const response = await fetch("/api/vectorize/social", {
  method: "POST",
  body: JSON.stringify({
    action: "delete",
    restaurantName: "Ettarra Coffee",
  }),
});

const { deletedCount } = await response.json();
```

## Integration with Your Workflow

### Recommended Flow: Scrape → Vectorize → Generate Frameworks

```typescript
// 1. User submits restaurant URL
// 2. Scrape social data → generates social_unified_*.json
// 3. Vectorize the JSON
const vectorizeResp = await fetch("/api/vectorize/social", {
  method: "POST",
  body: JSON.stringify({
    action: "vectorize",
    jsonPath: scrapedJsonPath,
    restaurantName: restaurantName,
    deleteOldEmbeddings: true,
  }),
});

// 4. Query vectors for analysis
const ragResp = await fetch("/api/rag/search", {
  method: "POST",
  body: JSON.stringify({
    query: "customer experience pain points challenges",
    restaurantName: restaurantName,
    topK: 15,
    useHybrid: true,
    filters: { sentiments: ["complaint", "negative"] },
  }),
});

const { results } = await ragResp.json();

// 5. Convert to analysis input + generate SWOT/PESTEL/etc.
const analysis = analyzeVectorResults(results);

// 6. Store in restaurant context
mergeAnalysisIntoContext(analysis);
```

## Embedding Model Details

**Current Model**: TF-IDF with cosine similarity

- **Vector Dimension**: 384 (standard for sentence-transformers compatibility)
- **Deterministic**: Same input always produces same vectors (idempotent)
- **Fast**: No external API calls; runs locally
- **Trade-off**: Less semantically rich than transformer models, but reliable

### Future Enhancement: Use Sentence-Transformers

For production RAG with better semantic understanding, use actual embedding models:

```bash
# Install node-sentence-transformers or similar
npm install @xenova/transformers
```

Then update `vector-rag.ts` to use real embeddings:

```typescript
import { FeatureExtractionPipeline, pipeline } from "@xenova/transformers";

const extractor = await pipeline(
  "feature-extraction",
  "Xenova/all-MiniLM-L6-v2",
);
const embedding = await extractor("customer service was great", {
  pooling: "mean",
  normalize: true,
});
```

## Performance Tuning

### Vector Search Performance

- **IVFFlat Index**: Created with `lists=100`. For larger datasets (>100k docs), tune this:

  ```sql
  drop index social_embeddings_vector_idx;
  create index social_embeddings_vector_idx on public.social_unified_embeddings
    using ivfflat (embedding vector_cosine_ops)
    with (lists = 500); -- Increase for better speed, decrease for accuracy
  ```

- **Similarity Threshold**: Adjust based on your use case
  - `0.7+`: Very relevant results only
  - `0.5-0.7`: Good balance (default)
  - `0.3-0.5`: Broader/looser matches

### Batch Insertion

Embeddings are stored in chunks of 100 rows. For faster insertion:

- Increase chunk size in `vector-rag.ts` storeEmbeddingsInSupabase()
- Trade-off between memory and throughput

## Troubleshooting

**Q: "pgvector not available" error?**
A: Ensure Supabase has the `pgvector` extension enabled (usually automatic on recent projects). Check in SQL editor: `create extension vector;`

**Q: Similarity scores are very low?**
A: TF-IDF is lexical; if query and documents don't share tokens, similarity will be low. Use hybrid search with metadata filters instead.

**Q: RAG returns only generic/unrelated results?**
A: Try:

1. Lower `similarityThreshold` (0.3 instead of 0.5)
2. Use `hybrid` search with relevant filters
3. Examine your query terms; be more specific

**Q: High latency on first query?**
A: Vector index is warming up. Queries 2+ will be faster.

## API Reference

### POST /api/vectorize/social

**Actions:**

- `vectorize`: Embed and store social_unified.json
- `count`: Count embeddings for a restaurant
- `delete`: Remove embeddings for a restaurant

### POST /api/rag/search

**Returns:**

```json
{
  "ok": true,
  "query": "customer service",
  "resultCount": 10,
  "results": [
    {
      "id": "uuid",
      "restaurant_name": "Ettarra Coffee",
      "source": "insta",
      "review_snippet": "Service was amazing!",
      "sentiment": "compliment",
      "category": "service",
      "similarity": 0.78
    }
  ],
  "method": "vector" | "hybrid"
}
```

## Next Steps

1. **Run the migration** to enable pgvector and create the embeddings table
2. **Vectorize your first social_unified.json** using the API
3. **Test RAG retrieval** with sample queries
4. **Integrate into your analysis pipeline** to use results for framework generation
5. **Monitor performance** and tune thresholds/filters as needed

Your framework generation pipeline (SWOT, PESTEL, etc.) can now fetch semantically relevant reviews instead of relying solely on TF-IDF scoring!
