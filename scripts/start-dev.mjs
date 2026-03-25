#!/usr/bin/env node
/**
 * Optional: run Twitter pipeline then Next. Default dev is `npm run dev` (Next only).
 * Usage: npm run dev:with-twitter
 */
import { spawn } from "node:child_process"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, "..")

if (process.env.SKIP_TWITTER_PIPELINE_ON_START !== "1") {
  const runner = path.join(root, "scripts", "twitter-pipeline-on-dev.mjs")
  const tw = spawn(process.execPath, [runner], {
    cwd: root,
    env: {
      ...process.env,
      SUPABASE_URL: process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    },
    stdio: "inherit",
  })
  tw.on("error", (err) => console.error("[twitter-pipeline] spawn error:", err.message))
  tw.on("exit", (code, signal) => {
    if (signal) console.warn("[twitter-pipeline] killed:", signal)
    else if (code !== 0) console.warn("[twitter-pipeline] exited with code", code)
    else console.log("[twitter-pipeline] done → twitter_reviews + twitter-pipeline/*_report.json")
  })
}

const next = spawn("npm", ["run", "dev:next"], {
  cwd: root,
  stdio: "inherit",
  shell: true,
  env: process.env,
})

next.on("exit", (code, signal) => {
  process.exit(code ?? (signal ? 1 : 0))
})
