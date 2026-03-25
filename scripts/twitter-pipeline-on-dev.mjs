#!/usr/bin/env node
/**
 * Started from scripts/start-dev.mjs with npm run dev. Not bundled by Next.
 */
import { existsSync } from "node:fs"
import { spawn } from "node:child_process"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, "..")

const scriptPath = path.join(projectRoot, "twitter-pipeline", "run_pipeline.py")
if (!existsSync(scriptPath)) {
  console.warn("[twitter-pipeline] skipped: twitter-pipeline/run_pipeline.py not found")
  process.exit(0)
}

const name = (process.env.TWITTER_RESTAURANT_NAME || "Starbucks").trim()
const loc = (process.env.TWITTER_PIPELINE_LOCATION || "Juhu").trim()
const limit = (process.env.TWITTER_PIPELINE_LIMIT || "5").trim()
const python = process.env.PYTHON_BIN || "python3"

const env = {
  ...process.env,
  SUPABASE_URL: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "",
}

console.log(`[twitter-pipeline] starting (${name} / ${loc})…`)

const child = spawn(python, [scriptPath, name, loc, "--limit", limit], {
  cwd: projectRoot,
  env,
  stdio: "inherit",
})

child.on("error", (err) => {
  console.error("[twitter-pipeline] spawn error:", err.message)
})

child.on("exit", (code, signal) => {
  if (signal) {
    console.warn("[twitter-pipeline] killed:", signal)
  } else if (code !== 0) {
    console.warn("[twitter-pipeline] exited with code", code)
  } else {
    console.log("[twitter-pipeline] done → twitter_reviews + twitter-pipeline/*_report.json")
  }
})
