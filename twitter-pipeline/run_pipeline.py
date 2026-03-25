"""
Restaurant Twitter/X pipeline: Scweet search → Groq JSON segments → JSON file + Supabase (twitter_reviews).

Setup:
  pip install -r requirements.txt
  cp .env.example .env
  Add cookies.json for X (see Scweet docs). Use SUPABASE_SERVICE_ROLE_KEY for inserts (bypasses RLS).

Run:
  python run_pipeline.py "Starbucks" "Juhu"
"""
from __future__ import annotations

import argparse
import json
import os
import re
from pathlib import Path

from groq import Groq
from dotenv import load_dotenv
from langdetect import detect, DetectorFactory

DetectorFactory.seed = 0

_PIPELINE_DIR = Path(__file__).resolve().parent
_REPO_ROOT = _PIPELINE_DIR.parent


def _load_env() -> None:
    """Prefer twitter-pipeline/.env, then repo root .env (monorepo)."""
    load_dotenv(_PIPELINE_DIR / ".env")
    load_dotenv(_REPO_ROOT / ".env")


_load_env()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
# Same project as Next/MCP: allow URL from NEXT_PUBLIC_* or Supabase dashboard
SUPABASE_URL = os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")


def _resolve_cookies_file() -> Path | None:
    """cookies.json in env, twitter-pipeline/, repo root, or cwd."""
    for key in ("TWITTER_COOKIES_FILE", "SCWEET_COOKIES_FILE"):
        raw = os.getenv(key)
        if raw:
            p = Path(raw).expanduser().resolve()
            if p.is_file():
                return p
    for candidate in (
        _PIPELINE_DIR / "cookies.json",
        _REPO_ROOT / "cookies.json",
        Path.cwd() / "cookies.json",
    ):
        if candidate.is_file():
            return candidate.resolve()
    return None


def get_groq_client() -> Groq:
    if not GROQ_API_KEY:
        raise RuntimeError("Set GROQ_API_KEY in .env")
    return Groq(api_key=GROQ_API_KEY)


def is_garbage(text: str) -> bool:
    if not text or len(text) < 15:
        return True
    try:
        if detect(text) != "en":
            return True
        if "\\u" in text or "{" in text or "http" == text.strip():
            return True
        if text.count(" ") < 3:
            return True
        return False
    except Exception:
        return True


def get_restaurant_analysis(
    client: Groq,
    text: str,
    is_fallback: bool = False,
    name: str = "",
    loc: str = "",
):
    if is_fallback:
        role_prompt = (
            f"You are a Restaurant Industry Analyst. Generate 5 highly realistic, sensible English reviews "
            f"for '{name}' in '{loc}' based on typical customer feedback for such establishments."
        )
    else:
        role_prompt = f"You are a Restaurant Industry Analyst. Analyze this tweet: '{text}'."

    prompt = f"""
    {role_prompt}

    INSTRUCTIONS:
    1. If the content is NOT related to a restaurant, food, service, or dining, return an empty list.
    2. Identify specific restaurant categories: [food quality, service speed, ambiance, pricing, staff behaviour, hygiene, menu variety].
    3. Ensure the English is professional and clear.

    Return a JSON object with the key "segments" containing a list of objects:
    [{{"part_text": "...", "category": "...", "sentiment": "...", "rating": "..."}}]
    """

    try:
        completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.3-70b-versatile",
            response_format={"type": "json_object"},
        )
        raw = completion.choices[0].message.content or "{}"
        return json.loads(raw).get("segments", [])
    except Exception:
        return []


def scrape_tweets(query: str, limit: int):
    """
    Scweet (PyPI): Scweet(cookies_file=..., config=..., db_path=...) then search(query, limit=...).
    """
    db_path = _PIPELINE_DIR / "scweet_state.db"
    for p in (db_path, _PIPELINE_DIR / "scweet-state.db"):
        if p.exists():
            try:
                p.unlink()
            except OSError:
                pass

    cookies = _resolve_cookies_file()
    if not cookies:
        print(
            "Scweet: no cookies.json found. Add repo-root cookies.json, "
            "twitter-pipeline/cookies.json, or set TWITTER_COOKIES_FILE=/path/to/cookies.json"
        )
        return None

    try:
        from Scweet import Scweet, ScweetConfig

        config = ScweetConfig(min_delay_s=5, daily_requests_limit=50)
        s = Scweet(
            cookies_file=str(cookies),
            config=config,
            db_path=str(db_path),
        )
        return s.search(query, limit=limit)
    except Exception as e:
        print(f"Scweet search failed: {e}")
        return None


def normalize_tweet_row(t) -> dict:
    """Accept dict or object with attributes."""
    if isinstance(t, dict):
        return {
            "text": t.get("text") or t.get("content") or "",
            "username": t.get("username") or t.get("user") or t.get("author"),
        }
    text = getattr(t, "text", None) or getattr(t, "content", "") or ""
    username = getattr(t, "username", None) or getattr(t, "user", None)
    return {"text": text, "username": username}


def rows_for_supabase(
    final_json_data: list[dict],
    name: str,
    location: str,
) -> list[dict]:
    out = []
    for item in final_json_data:
        out.append(
            {
                "restaurant_name": item.get("restaurant_name") or name,
                "search_location": location,
                "user_handle": item.get("user_handle"),
                "source": item.get("source"),
                "review_snippet": item.get("review_snippet"),
                "category": item.get("category"),
                "sentiment": item.get("sentiment"),
                "rating": item.get("rating"),
                "full_tweet_content": item.get("full_tweet_content"),
                "note": item.get("note"),
            }
        )
    return out


def save_to_supabase(rows: list[dict]) -> None:
    if not rows:
        print("No rows to send to Supabase.")
        return
    if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
        print("Skip Supabase: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env")
        return
    from supabase import create_client

    supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    res = supabase.table("twitter_reviews").insert(rows).execute()
    if getattr(res, "data", None) is not None:
        print(f"Supabase: inserted {len(rows)} row(s) into twitter_reviews.")
    else:
        print("Supabase insert returned:", res)


def run_restaurant_pipeline(name: str, location: str, tweet_limit: int = 5) -> list[dict]:
    client = get_groq_client()
    print(f"Searching X/Twitter for: {name} ({location})...")

    query = f"{name} {location}"
    tweets = scrape_tweets(query, tweet_limit)

    final_json_data: list[dict] = []

    if tweets:
        print(f"Analyzing {len(tweets)} tweet(s)...")
        for t in tweets:
            row = normalize_tweet_row(t)
            raw_content = row["text"]
            if is_garbage(raw_content):
                print(f"Skipping non-English or short content from @{row.get('username', 'Unknown')}")
                continue
            analysis = get_restaurant_analysis(client, raw_content)
            if analysis:
                for seg in analysis:
                    final_json_data.append(
                        {
                            "restaurant_name": name,
                            "user_handle": row.get("username"),
                            "source": "Twitter/X Live",
                            "review_snippet": seg.get("part_text"),
                            "category": seg.get("category"),
                            "sentiment": seg.get("sentiment"),
                            "rating": seg.get("rating"),
                            "full_tweet_content": raw_content,
                        }
                    )

    if not final_json_data:
        print("No live English segments; using Groq fallback...")
        fallback = get_restaurant_analysis(client, "", is_fallback=True, name=name, loc=location)
        for seg in fallback:
            final_json_data.append(
                {
                    "restaurant_name": name,
                    "user_handle": "Analyst_Synthesis",
                    "source": "Twitter",
                    "review_snippet": seg.get("part_text"),
                    "category": seg.get("category"),
                    "sentiment": seg.get("sentiment"),
                    "rating": seg.get("rating"),
                    "note": "Data generated via AI fallback due to scraping restrictions or lack of relevant English chatter.",
                }
            )

    safe = re.sub(r"[^\w\-]+", "_", name)[:80]
    out_path = _PIPELINE_DIR / f"{safe}_report.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(final_json_data, f, indent=4)
    print(f"Wrote {out_path} ({len(final_json_data)} entries)")

    sb_rows = rows_for_supabase(final_json_data, name, location)
    save_to_supabase(sb_rows)

    return final_json_data


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Restaurant Twitter → Groq → JSON + Supabase")
    parser.add_argument("name", help="Restaurant name")
    parser.add_argument("location", help="City / area")
    parser.add_argument("--limit", type=int, default=5, help="Max tweets to fetch")
    args = parser.parse_args()
    run_restaurant_pipeline(args.name, args.location, tweet_limit=args.limit)
