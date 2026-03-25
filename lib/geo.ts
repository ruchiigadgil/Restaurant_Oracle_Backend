/** Parse Zomato / API latitude or longitude (number, numeric string, or null). */
export function pickFiniteCoord(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v)
    if (Number.isFinite(n)) return n
  }
  return undefined
}
