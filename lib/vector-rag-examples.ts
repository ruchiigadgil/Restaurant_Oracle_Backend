/**
 * Example Integration: Using Vector RAG in Your Landing Flow
 * 
 * This file shows how to integrate the vectorized database into your existing
 * scrape → analyze → populate pipeline.
 */

import { useRestaurant } from '@/components/restaurant/restaurant-context'
import { useState } from 'react'

/**
 * Enhanced Landing Page Flow with Vector RAG
 * 
 * Old: scrape → analyze (TF-IDF only) → populate
 * New: scrape → vectorize → retrieve (semantic) → analyze → populate
 */
export async function enhancedRestaurantFlow(restaurantName: string, instagramId: string) {
  const baseRestaurant = generateMockRestaurant(restaurantName)

  // Step 1: Scrape social data
  const scrapeResponse = await fetch('/api/scrape/social', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ restaurantName, instagramId, location: 'Bangalore' }),
  })
  const scrapeData = await scrapeResponse.json()
  const jsonPath = scrapeData.jsonPath

  // Step 2: Vectorize the social data (NEW!)
  const vectorizeResponse = await fetch('/api/vectorize/social', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'vectorize',
      jsonPath,
      restaurantName,
      deleteOldEmbeddings: true,
    }),
  })
  const vectorizeResult = await vectorizeResponse.json()
  console.log(`Vectorized ${vectorizeResult.rowsStored} social mentions`)

  // Step 3: Analyze using BOTH old method + vector RAG for better results
  const analyzeResponse = await fetch('/api/analyze/social', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonPath }),
  })
  const analyzed = await analyzeResponse.json()

  // Step 4: Optional - Enhance analysis with vector RAG queries
  const enhancedAnalysis = await enhanceAnalysisWithVectorRag(analyzed, restaurantName)

  // Step 5: Merge and return
  return {
    ...baseRestaurant,
    ...analyzed.analysis,
    ...enhancedAnalysis,
    vectorEmbeddingsCount: vectorizeResult.rowsStored,
  }
}

/**
 * Use vector RAG to retrieve semantically similar reviews for deeper insights
 */
async function enhanceAnalysisWithVectorRag(analysis: any, restaurantName: string) {
  // Query vectors for weaknesses/complaints
  const complaintsResponse = await fetch('/api/rag/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'problems issues complaints pain points challenges',
      restaurantName,
      topK: 15,
      useHybrid: true,
      filters: {
        sentiments: ['complaint', 'negative'],
      },
    }),
  })
  const complaints = await complaintsResponse.json()

  // Query for strengths
  const strengthsResponse = await fetch('/api/rag/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'excellent good best outstanding amazing wonderful',
      restaurantName,
      topK: 15,
      useHybrid: true,
      filters: {
        sentiments: ['compliment', 'positive'],
      },
    }),
  })
  const strengths = await strengthsResponse.json()

  return {
    // Add vector-sourced insights to your analysis
    vectorRagInsights: {
      topComplaints: complaints.results.slice(0, 5),
      topStrengths: strengths.results.slice(0, 5),
      complaintCount: complaints.resultCount,
      strengthCount: strengths.resultCount,
    },
  }
}

/**
 * React Hook: Use Vector RAG for real-time insights on dashboard
 */
export function useVectorRagSearch(restaurantName: string) {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  const search = async (query: string, filters = {}) => {
    setLoading(true)
    try {
      const response = await fetch('/api/rag/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          restaurantName,
          topK: 10,
          useHybrid: true,
          filters,
        }),
      })
      const data = await response.json()
      setResults(data.results || [])
      return data.results
    } catch (error) {
      console.error('Vector search failed:', error)
      return []
    } finally {
      setLoading(false)
    }
  }

  return { results, loading, search }
}

/**
 * Example React Component: Real-time Vector RAG Search
 */
export function VectorSearchPanel({ restaurantName }: { restaurantName: string }) {
  const { results, loading, search } = useVectorRagSearch(restaurantName)
  const [query, setQuery] = useState('')
  const [selectedSentiment, setSelectedSentiment] = useState<string[]>([])

  const handleSearch = async () => {
    const filters = selectedSentiment.length > 0 ? { sentiments: selectedSentiment } : {}
    await search(query, filters)
  }

  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Vector RAG Search</h3>

      <div className="space-y-4">
        {/* Search Query Input */}
        <div>
          <label className="block text-sm font-medium mb-2">Search Query</label>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="e.g., customer service issues..."
            className="w-full px-3 py-2 border rounded-md"
          />
        </div>

        {/* Sentiment Filter */}
        <div>
          <label className="block text-sm font-medium mb-2">Sentiment Filter</label>
          <div className="flex gap-2">
            {['compliment', 'neutral', 'complaint'].map(sentiment => (
              <label key={sentiment} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={selectedSentiment.includes(sentiment)}
                  onChange={e => {
                    if (e.target.checked) {
                      setSelectedSentiment([...selectedSentiment, sentiment])
                    } else {
                      setSelectedSentiment(selectedSentiment.filter(s => s !== sentiment))
                    }
                  }}
                />
                {sentiment}
              </label>
            ))}
          </div>
        </div>

        {/* Search Button */}
        <button
          onClick={handleSearch}
          disabled={loading || !query}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>

        {/* Results */}
        {results.length > 0 && (
          <div className="mt-4">
            <h4 className="font-semibold mb-2">Results ({results.length})</h4>
            <div className="space-y-2">
              {results.map((result, idx) => (
                <div key={idx} className="p-3 bg-gray-100 rounded-md">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-sm">{result.source}</span>
                    <span className="text-xs text-gray-600">
                      Similarity: {(result.similarity * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-sm mb-1">{result.review_snippet}</p>
                  <div className="flex gap-2">
                    <span className="text-xs bg-blue-100 px-2 py-1 rounded">
                      {result.sentiment}
                    </span>
                    {result.category && (
                      <span className="text-xs bg-green-100 px-2 py-1 rounded">
                        {result.category}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Example: Build SWOT from Vector RAG Results
 */
export async function buildSwotFromVectorRag(restaurantName: string) {
  // Search for strengths
  const strengthResponse = await fetch('/api/rag/search', {
    method: 'POST',
    body: JSON.stringify({
      query: 'best strengths competitive advantages unique features quality',
      restaurantName,
      topK: 20,
      useHybrid: true,
      filters: { sentiments: ['compliment', 'positive'] },
    }),
  })
  const strengths = await strengthResponse.json()

  // Search for weaknesses
  const weaknessResponse = await fetch('/api/rag/search', {
    method: 'POST',
    body: JSON.stringify({
      query: 'problems issues complaints slow bad poor negative feedback',
      restaurantName,
      topK: 20,
      useHybrid: true,
      filters: { sentiments: ['complaint', 'negative'] },
    }),
  })
  const weaknesses = await weaknessResponse.json()

  // Search for opportunities (positive trends, growth areas)
  const opportunityResponse = await fetch('/api/rag/search', {
    method: 'POST',
    body: JSON.stringify({
      query: 'new menu items expansion growth potential trending popular demand',
      restaurantName,
      topK: 15,
      useHybrid: true,
    }),
  })
  const opportunities = await opportunityResponse.json()

  // Search for threats (competitive, negative trends, concerns)
  const threatResponse = await fetch('/api/rag/search', {
    method: 'POST',
    body: JSON.stringify({
      query: 'competitors threats risks similar restaurants alternatives options',
      restaurantName,
      topK: 15,
      useHybrid: true,
    }),
  })
  const threats = await threatResponse.json()

  // Aggregate into SWOT structure
  return {
    strengths: strengths.results.map((r: any) => r.review_snippet),
    weaknesses: weaknesses.results.map((r: any) => r.review_snippet),
    opportunities: opportunities.results.map((r: any) => r.review_snippet),
    threats: threats.results.map((r: any) => r.review_snippet),
    vectorRagGenerated: true,
  }
}

/**
 * Example: Get framework-specific insights via Vector RAG
 */
export const frameworkVectorQueries = {
  swot: {
    strengths: 'best strengths competitive advantages unique features high quality excellent',
    weaknesses: 'problems issues complaints slow bad poor negative feedback weaknesses',
    opportunities: 'new menu items expansion growth potential trending popular demand',
    threats: 'competitors threats risks similar restaurants alternatives options',
  },
  pestel: {
    political: 'government regulations policy local restrictions permits',
    economic: 'pricing costs budget affordable expensive price range payment',
    social: 'customer preferences trends lifestyle community culture',
    technological: 'apps online ordering delivery tech innovation digital',
    environmental: 'sustainability organic eco-friendly green health',
    legal: 'compliance safety hygiene certification standards',
  },
  fourPs: {
    product: 'menu items food quality taste dish offerings',
    price: 'pricing costs budget expensive affordable value',
    place: 'location ambiance delivery service accessibility',
    promotion: 'marketing deals offers discounts campaigns advertisements',
  },
  vrio: {
    valuable: 'benefits advantages strengths unique differentiators',
    rare: 'exclusive unique special one-of-a-kind uncommon distinctive',
    inimitable: 'hard-to-copy difficult-to-replicate proprietary',
    organized: 'management processes systems capacity efficiency',
  },
}

/**
 * Usage Example:
 * 
 * // In your page or component:
 * const swot = await buildSwotFromVectorRag('Ettarra Coffee')
 * 
 * // Or use the hook:
 * const { results, search } = useVectorRagSearch('Ettarra Coffee')
 * search('quality of service and ambiance', { sentiments: ['compliment'] })
 */
