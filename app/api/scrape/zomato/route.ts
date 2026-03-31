import { spawn } from "child_process"
import fs from "fs"
import path from "path"
import { NextResponse } from "next/server"

export const runtime = "nodejs"
export const maxDuration = 120

type Body = {
  url?: string
  maxReviews?: number
  sort?: "popular" | "new"
  includeMenu?: boolean
  includeReviews?: boolean
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 })
  }

  const url = String(body.url ?? "").trim()
  const maxReviews = Math.min(200, Math.max(1, Number(body.maxReviews) || 50))
  const sort = body.sort === "new" ? "new" : "popular"
  const includeMenu = body.includeMenu !== false
  const includeReviews = body.includeReviews !== false

  if (!url || !url.includes("zomato.com")) {
    return NextResponse.json({ ok: false, error: "Invalid Zomato URL" }, { status: 400 })
  }

  const scriptPath = resolveScraperScriptPath()
  if (!scriptPath) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Could not locate Zomato scraper script. Expected Zomato-Scraper/zomato-scraper/scrape_json.py under the app root.",
        restaurant: null,
        reviews: [],
        menuItems: [],
        errors: { script: "Missing scrape_json.py" },
      },
      { status: 500 }
    )
  }
  const pythonBin = process.env.PYTHON_BIN || "python"
  const stdin = JSON.stringify({
    url,
    maxReviews,
    sort,
    includeMenu,
    includeReviews,
  })

  const result = await runPython(pythonBin, scriptPath, stdin)
  if (!result.ok) {
    return NextResponse.json(result.payload, { status: result.status })
  }
  return NextResponse.json(result.payload)
}

function resolveScraperScriptPath(): string | null {
  const cwd = process.cwd()
  const roots = [cwd, path.join(cwd, "Macbuddies_hn4"), path.join(cwd, "..", "Macbuddies_hn4")]
  for (const root of roots) {
    const candidate = path.resolve(root, "Zomato-Scraper", "zomato-scraper", "scrape_json.py")
    if (fs.existsSync(candidate)) return candidate
  }
  return null
}

function runPython(
  pythonBin: string,
  scriptPath: string,
  stdin: string
): Promise<{ ok: true; payload: unknown } | { ok: false; payload: Record<string, unknown>; status: number }> {
  return new Promise((resolve) => {
    const child = spawn(pythonBin, [scriptPath], {
      cwd: path.dirname(scriptPath),
      env: { ...process.env, PYTHONUNBUFFERED: "1" },
    })
    let stdout = ""
    let stderr = ""
    const timer = setTimeout(() => {
      child.kill("SIGKILL")
      resolve({
        ok: false,
        status: 504,
        payload: {
          ok: false,
          error: "Scrape timed out (110s). Try fewer reviews or check your network.",
          restaurant: null,
          reviews: [],
          menuItems: [],
          errors: {},
        },
      })
    }, 110_000)

    child.stdout.on("data", (d: Buffer) => {
      stdout += d.toString()
    })
    child.stderr.on("data", (d: Buffer) => {
      stderr += d.toString()
    })
    child.on("error", (err: NodeJS.ErrnoException) => {
      clearTimeout(timer)
      if (err.code === "ENOENT") {
        resolve({
          ok: false,
          status: 500,
          payload: {
            ok: false,
            error:
              `Python not found (${pythonBin}). Install Python 3 and dependencies: pip install -r Zomato-Scraper/requirements.txt`,
            restaurant: null,
            reviews: [],
            menuItems: [],
            errors: { spawn: String(err.message) },
          },
        })
        return
      }
      resolve({
        ok: false,
        status: 500,
        payload: {
          ok: false,
          error: String(err.message),
          restaurant: null,
          reviews: [],
          menuItems: [],
          errors: {},
        },
      })
    })
    child.on("close", (code) => {
      clearTimeout(timer)
      if (code !== 0) {
        resolve({
          ok: false,
          status: 500,
          payload: {
            ok: false,
            error: stderr.trim() || `Python exited with code ${code}`,
            restaurant: null,
            reviews: [],
            menuItems: [],
            errors: {},
          },
        })
        return
      }
      try {
        const parsed = JSON.parse(stdout.trim()) as Record<string, unknown>
        resolve({ ok: true, payload: parsed })
      } catch {
        resolve({
          ok: false,
          status: 500,
          payload: {
            ok: false,
            error: stdout.trim() || "Empty output from scraper",
            stderr: stderr.slice(0, 2000),
            restaurant: null,
            reviews: [],
            menuItems: [],
            errors: {},
          },
        })
      }
    })
    child.stdin.write(stdin)
    child.stdin.end()
  })
}
