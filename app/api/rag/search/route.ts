import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { retrieveSimilarRows, hybridSearch } from '@/lib/vector-rag'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      query,
      restaurantName,
      topK = 10,
      similarityThreshold = 0.5,
      useHybrid = false,
      filters = {},
    } = body

    if (!query) {
      return NextResponse.json(
        { error: 'query is required' },
        { status: 400 }
      )
    }

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: 'Missing Supabase configuration' },
        { status: 500 }
      )
    }

    const client = createClient(supabaseUrl, supabaseKey)

    let results

    if (useHybrid) {
      // Hybrid search: vector similarity + metadata filters
      const hybridFilters: any = { ...filters }
      if (restaurantName) {
        hybridFilters.restaurants = [restaurantName]
      }
      results = await hybridSearch(client, query, hybridFilters, topK)
    } else {
      // Pure vector similarity search
      results = await retrieveSimilarRows(
        client,
        query,
        restaurantName,
        topK,
        similarityThreshold
      )
    }

    return NextResponse.json({
      ok: true,
      query,
      resultCount: results.length,
      results,
      restaurantFilter: restaurantName || null,
      similarityThreshold,
      method: useHybrid ? 'hybrid' : 'vector',
    })
  } catch (error) {
    console.error('RAG search error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
