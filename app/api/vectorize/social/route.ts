import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import { vectorizeSocialFile, storeEmbeddingsInSupabase, countEmbeddings, deleteRestaurantEmbeddings } from '@/lib/vector-rag'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

function findLatestUnifiedFile(): string | null {
  const dir = path.resolve('data/scrapes')
  if (!fs.existsSync(dir)) return null

  const candidates = fs
    .readdirSync(dir)
    .filter((name) => /^social_unified.*\.json$/i.test(name))
    .map((name) => {
      const fullPath = path.join(dir, name)
      const stat = fs.statSync(fullPath)
      return { fullPath, mtimeMs: stat.mtimeMs }
    })
    .sort((a, b) => b.mtimeMs - a.mtimeMs)

  return candidates[0]?.fullPath ?? null
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, jsonPath, restaurantName, deleteOldEmbeddings } = body

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: 'Missing Supabase configuration' },
        { status: 500 }
      )
    }

    const client = createClient(supabaseUrl, supabaseKey)

    // ========== VECTORIZE ACTION ==========
    if (action === 'vectorize') {
      const latest = !jsonPath ? findLatestUnifiedFile() : null
      const inputPath = jsonPath || latest
      if (!inputPath) {
        return NextResponse.json(
          { error: 'No social_unified JSON found under data/scrapes' },
          { status: 404 }
        )
      }

      // Validate path for safety
      const resolvedPath = path.resolve(inputPath)
      const dataDir = path.resolve('data/scrapes')
      if (!resolvedPath.startsWith(dataDir)) {
        return NextResponse.json(
          { error: 'Access denied: path must be in data/scrapes' },
          { status: 403 }
        )
      }

      if (!fs.existsSync(resolvedPath)) {
        return NextResponse.json(
          { error: 'File not found' },
          { status: 404 }
        )
      }

      // Optional: delete old embeddings for this restaurant if requested
      if (deleteOldEmbeddings && restaurantName) {
        const { deleted } = await deleteRestaurantEmbeddings(client, restaurantName)
        console.log(`Deleted ${deleted} old embeddings for ${restaurantName}`)
      }

      // Vectorize the file
      const embeddedRows = await vectorizeSocialFile(resolvedPath)

      if (embeddedRows.length === 0) {
        return NextResponse.json(
          { error: 'File contains no valid rows' },
          { status: 400 }
        )
      }

      // Store in Supabase
      const result = await storeEmbeddingsInSupabase(
        client,
        embeddedRows,
        restaurantName
      )

      return NextResponse.json({
        ok: true,
        action: 'vectorize',
        jsonPath: resolvedPath,
        rowsProcessed: embeddedRows.length,
        rowsStored: result.success,
        rowsFailed: result.failed,
        errors: result.errors.length > 0 ? result.errors : null,
        deletedOldEmbeddings: deleteOldEmbeddings ? restaurantName : null,
      })
    }

    // ========== COUNT ACTION ==========
    if (action === 'count') {
      const count = await countEmbeddings(client, restaurantName)
      return NextResponse.json({
        ok: true,
        action: 'count',
        restaurant: restaurantName || 'all',
        embeddingCount: count,
      })
    }

    // ========== DELETE ACTION ==========
    if (action === 'delete') {
      if (!restaurantName) {
        return NextResponse.json(
          { error: 'restaurantName is required for delete action' },
          { status: 400 }
        )
      }

      const { deleted, error } = await deleteRestaurantEmbeddings(client, restaurantName)

      if (error) {
        return NextResponse.json(
          { error: `Failed to delete: ${error}` },
          { status: 500 }
        )
      }

      return NextResponse.json({
        ok: true,
        action: 'delete',
        restaurant: restaurantName,
        deletedCount: deleted,
      })
    }

    return NextResponse.json(
      { error: 'Unknown action. Valid actions: vectorize, count, delete' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Vectorization error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
