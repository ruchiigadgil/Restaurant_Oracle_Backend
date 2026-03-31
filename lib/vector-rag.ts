import { createClient, SupabaseClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

export interface SocialUnifiedRow {
  restaurant_name: string
  instagram_id?: string
  source: string
  user_handle?: string
  review_snippet: string
  category?: string
  sentiment: string
  rating?: string
  source_date?: string
  source_payload?: string
}

export interface EmbeddedSocialRow extends SocialUnifiedRow {
  embedding: number[]
  embedding_model: string
}

export interface VectorSearchResult {
  id: string
  restaurant_name: string
  source: string
  review_snippet: string
  sentiment: string
  category?: string
  similarity: number
}

/**
 * Simple TF-IDF based embedding (deterministic, no external deps)
 * Generates 384-dimensional vectors for consistency with sentence-transformers API
 * Not as semantically rich as transformer models, but fast and reproducible
 */
export function generateTfIdfEmbedding(texts: string[]): number[] {
  // Tokenize all texts
  const allTokens = texts
    .flatMap(text => text.toLowerCase().match(/\b\w+\b/g) || [])

  // Build vocabulary (deduplicated)
  const vocab = [...new Set(allTokens)].slice(0, 384) // Cap to 384 dims

  // Pad or truncate to 384
  while (vocab.length < 384) {
    vocab.push('')
  }

  // Compute TF-IDF vector using cosine-normalized TF
  const vector = vocab.map((token, idx) => {
    if (!token) return 0
    const freq = allTokens.filter(t => t === token).length
    const tf = freq / Math.max(1, allTokens.length)
    // Add position-based weighting (earlier tokens worth more)
    const positionWeight = Math.exp(-(idx / vocab.length))
    return tf * positionWeight
  })

  // L2 normalize
  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0))
  return magnitude > 0 ? vector.map(v => v / magnitude) : vector
}

/**
 * Embed a single social row using combined text representation
 */
export function embedSocialRow(row: SocialUnifiedRow): EmbeddedSocialRow {
  const textRepresentation = [
    row.review_snippet || '',
    row.category || '',
    row.sentiment || '',
    row.source || '',
  ].filter(Boolean)

  return {
    ...row,
    embedding: generateTfIdfEmbedding(textRepresentation),
    embedding_model: 'tf-idf-v1',
  }
}

/**
 * Embed a batch of social rows
 */
export function embedSocialBatch(rows: SocialUnifiedRow[]): EmbeddedSocialRow[] {
  return rows.map(embedSocialRow)
}

/**
 * Load social_unified JSON and generate embeddings
 */
export async function vectorizeSocialFile(filePath: string): Promise<EmbeddedSocialRow[]> {
  const rawData = fs.readFileSync(filePath, 'utf-8')
  const rows: SocialUnifiedRow[] = JSON.parse(rawData)
  return embedSocialBatch(rows)
}

/**
 * Store embeddings in Supabase vector DB
 */
export async function storeEmbeddingsInSupabase(
  client: SupabaseClient,
  embeddedRows: EmbeddedSocialRow[],
  restaurantName?: string
): Promise<{ success: number; failed: number; errors: string[] }> {
  const errors: string[] = []
  let successCount = 0
  let failedCount = 0

  // Batch insert in chunks of 100
  const chunkSize = 100
  for (let i = 0; i < embeddedRows.length; i += chunkSize) {
    const chunk = embeddedRows.slice(i, i + chunkSize)

    // Filter by restaurant if specified
    const toInsert = restaurantName
      ? chunk.filter(row => row.restaurant_name === restaurantName)
      : chunk

    if (toInsert.length === 0) continue

    const { error } = await client.from('social_unified_embeddings').insert(
      toInsert.map(row => ({
        restaurant_name: row.restaurant_name,
        instagram_id: row.instagram_id || null,
        source: row.source,
        user_handle: row.user_handle || null,
        review_snippet: row.review_snippet,
        category: row.category || null,
        sentiment: row.sentiment,
        rating: row.rating || null,
        source_date: row.source_date ? new Date(row.source_date) : null,
        embedding: row.embedding,
        embedding_model: row.embedding_model,
        source_payload: row.source_payload ? JSON.parse(row.source_payload) : null,
      }))
    )

    if (error) {
      errors.push(`Chunk ${i / chunkSize + 1}: ${error.message}`)
      failedCount += toInsert.length
    } else {
      successCount += toInsert.length
    }
  }

  return { success: successCount, failed: failedCount, errors }
}

/**
 * RAG retrieval: embed query and find similar rows
 */
export async function retrieveSimilarRows(
  client: SupabaseClient,
  query: string,
  restaurantName?: string,
  topK: number = 10,
  similarityThreshold: number = 0.5
): Promise<VectorSearchResult[]> {
  const queryEmbedding = generateTfIdfEmbedding([query])

  // Call the Postgres function via RPC
  const { data, error } = await client.rpc('search_social_embeddings', {
    query_embedding: queryEmbedding,
    restaurant_filter: restaurantName || null,
    limit_count: topK,
    similarity_threshold: similarityThreshold,
  })

  if (error) {
    console.error('Vector search error:', error)
    return []
  }

  return data || []
}

/**
 * Hybrid search: combine vector + metadata filters
 */
export async function hybridSearch(
  client: SupabaseClient,
  query: string,
  filters: {
    restaurants?: string[]
    sources?: string[]
    sentiments?: string[]
    categories?: string[]
  },
  topK: number = 10
): Promise<VectorSearchResult[]> {
  const queryEmbedding = generateTfIdfEmbedding([query])

  let baseQuery = client
    .from('social_unified_embeddings')
    .select(
      'id, restaurant_name, source, review_snippet, sentiment, category, embedding'
    )

  // Apply filters
  if (filters.restaurants?.length) {
    baseQuery = baseQuery.in('restaurant_name', filters.restaurants)
  }
  if (filters.sources?.length) {
    baseQuery = baseQuery.in('source', filters.sources)
  }
  if (filters.sentiments?.length) {
    baseQuery = baseQuery.in('sentiment', filters.sentiments)
  }
  if (filters.categories?.length) {
    baseQuery = baseQuery.in('category', filters.categories)
  }

  const { data, error } = await baseQuery.limit(topK * 2) // Fetch more, then re-rank

  if (error) {
    console.error('Hybrid search error:', error)
    return []
  }

  // Re-rank by cosine similarity
  const results = (data || [])
    .map(row => ({
      ...row,
      similarity: cosineSimilarity(queryEmbedding, row.embedding || []),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK)
    .map(row => ({
      id: row.id,
      restaurant_name: row.restaurant_name,
      source: row.source,
      review_snippet: row.review_snippet,
      sentiment: row.sentiment,
      category: row.category,
      similarity: row.similarity,
    }))

  return results
}

/**
 * Cosine similarity between two vectors
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length)
  let dotProduct = 0
  let magA = 0
  let magB = 0

  for (let i = 0; i < len; i++) {
    dotProduct += a[i] * b[i]
    magA += a[i] * a[i]
    magB += b[i] * b[i]
  }

  magA = Math.sqrt(magA)
  magB = Math.sqrt(magB)

  return magA > 0 && magB > 0 ? dotProduct / (magA * magB) : 0
}

/**
 * Count total embeddings for a restaurant
 */
export async function countEmbeddings(
  client: SupabaseClient,
  restaurantName?: string
): Promise<number> {
  const query = client
    .from('social_unified_embeddings')
    .select('*', { count: 'exact', head: true })

  if (restaurantName) {
    await query.eq('restaurant_name', restaurantName)
  }

  const { count, error } = await query

  if (error) {
    console.error('Count error:', error)
    return 0
  }

  return count || 0
}

/**
 * Delete old embeddings for a restaurant (for re-vectorization)
 */
export async function deleteRestaurantEmbeddings(
  client: SupabaseClient,
  restaurantName: string
): Promise<{ deleted: number; error?: string }> {
  const { data, error } = await client
    .from('social_unified_embeddings')
    .delete()
    .eq('restaurant_name', restaurantName)
    .select('id')

  if (error) {
    return { deleted: 0, error: error.message }
  }

  return { deleted: data?.length || 0 }
}
