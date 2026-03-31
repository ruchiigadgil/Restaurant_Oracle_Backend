#!/usr/bin/env python3
"""
Social Media Scrapers Orchestrator
Runs all individual scrapers (Instagram, Reddit, Discord, Twitter, Google Maps)
and generates output JSON files for unification.
"""

import subprocess
import json
import os
import sys
from pathlib import Path
from datetime import datetime


def run_command(cmd, description):
    """Run a command and handle errors gracefully."""
    print(f"\n{'='*60}")
    print(f"Running: {description}")
    print(f"Command: {cmd}")
    print(f"{'='*60}")
    
    try:
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=120)
        
        if result.stdout:
            print(result.stdout)
        if result.stderr:
            print("STDERR:", result.stderr)
        
        if result.returncode == 0:
            print(f"[OK] {description} completed successfully")
            return True
        else:
            print(f"[WARN] {description} returned code {result.returncode}")
            return False
    except subprocess.TimeoutExpired:
        print(f"[FAILED] {description} timed out (120s)")
        return False
    except Exception as e:
        print(f"[FAILED] {description} failed: {e}")
        return False


def run_all_scrapers(restaurant_name, instagram_id=None):
    """Run all available scrapers for a restaurant."""
    
    print("\n" + "="*60)
    print("SOCIAL MEDIA SCRAPER ORCHESTRATOR")
    print("="*60)
    print(f"Restaurant: {restaurant_name}")
    if instagram_id:
        print(f"Instagram ID: {instagram_id}")
    
    results = {
        "instagram": False,
        "reddit_discord": False,
        "twitter": False,
        "google": False,
    }
    
    # 1. Run Instagram scraper
    if instagram_id:
        cmd = f'python instascrape.py "{restaurant_name}" "{instagram_id}"'
        results["instagram"] = run_command(cmd, "Instagram Scraper")
    else:
        print("\n[SKIPPED] Instagram scraper skipped (no Instagram ID provided)")
    
    # 2. Run Reddit + Discord scraper
    cmd = f'python reddit_discord.py "{restaurant_name}"'
    results["reddit_discord"] = run_command(cmd, "Reddit + Discord Scraper")
    
    # 3. Run Twitter scraper (if available)
    if os.path.exists("twitter-pipeline/run_pipeline.py"):
        cmd = f'python twitter-pipeline/run_pipeline.py "{restaurant_name}"'
        results["twitter"] = run_command(cmd, "Twitter Scraper")
    else:
        print("\n[SKIPPED] Twitter scraper not found (twitter-pipeline/run_pipeline.py missing)")
    
    # 4. Run Google Maps scraper (if available)
    if os.path.exists("googlemaps.py"):
        cmd = f'python googlemaps.py "{restaurant_name}"'
        results["google"] = run_command(cmd, "Google Maps Scraper")
    else:
        print("\n[SKIPPED] Google Maps scraper not found (googlemaps.py missing)")
    
    return results


def run_unifier(restaurant_name, instagram_id=None):
    """Run the social unifier after scraping."""
    
    print("\n" + "="*60)
    print("RUNNING SOCIAL UNIFIER")
    print("="*60)
    
    # Find scraper output files
    scrape_dir = "data/scrapes"
    instagram_file = None
    reddit_file = None
    discord_file = None
    twitter_file = None
    google_file = None
    
    if os.path.exists(scrape_dir):
        files = os.listdir(scrape_dir)
        
        # Look for each source's output file
        for f in files:
            if f.endswith('.json') and not f.startswith('social_unified_'):
                f_lower = f.lower()
                if 'instagram' in f_lower or 'insta' in f_lower:
                    instagram_file = os.path.join(scrape_dir, f)
                elif 'reddit' in f_lower:
                    reddit_file = os.path.join(scrape_dir, f)
                elif 'discord' in f_lower:
                    discord_file = os.path.join(scrape_dir, f)
                elif 'twitter' in f_lower or 'tweet' in f_lower or 'x_' in f_lower:
                    twitter_file = os.path.join(scrape_dir, f)
                elif 'google' in f_lower:
                    google_file = os.path.join(scrape_dir, f)
    
    # Build unifier command with file paths
    cmd = f'python unify_all_socials.py "{restaurant_name}"'
    if instagram_id:
        cmd += f' "{instagram_id}"'
    else:
        cmd += ' none'
    
    # Add file paths (pass 'none' if not found)
    cmd += f' {f"{instagram_file}" if instagram_file else "none"}'
    cmd += f' {f"{reddit_file}" if reddit_file else "none"}'
    cmd += f' {f"{discord_file}" if discord_file else "none"}'
    cmd += f' {f"{twitter_file}" if twitter_file else "none"}'
    cmd += f' {f"{google_file}" if google_file else "none"}'
    
    print(f"[Unifier] Looking for scraper outputs in {scrape_dir}/")
    if instagram_file:
        print(f"  [FOUND] Instagram: {instagram_file}")
    else:
        print(f"  [NOT FOUND] Instagram file not found")
    if reddit_file:
        print(f"  [FOUND] Reddit: {reddit_file}")
    else:
        print(f"  [NOT FOUND] Reddit file not found")
    if discord_file:
        print(f"  [FOUND] Discord: {discord_file}")
    else:
        print(f"  [NOT FOUND] Discord file not found")
    if twitter_file:
        print(f"  [FOUND] Twitter: {twitter_file}")
    else:
        print(f"  [NOT FOUND] Twitter file not found")
    if google_file:
        print(f"  [FOUND] Google: {google_file}")
    else:
        print(f"  [NOT FOUND] Google file not found")
    
    print(f"\n[Unifier] Executing command: {cmd}")
    success = run_command(cmd, "Social Unifier")
    return success


def print_summary(restaurant_name, scraper_results, unifier_success):
    """Print summary of all operations."""
    
    print("\n" + "="*60)
    print("SUMMARY")
    print("="*60)
    
    print("\nScraper Results:")
    for scraper, success in scraper_results.items():
        status = "[OK] SUCCESS" if success else "[FAILED] FAILED"
        print(f"  {scraper:20} {status}")
    
    print("\nUnifier:")
    status = "[OK] SUCCESS" if unifier_success else "[FAILED] FAILED"
    print(f"  Social Unifier:      {status}")
    
    # Check if unified file was created
    scrape_dir = "data/scrapes"
    if os.path.exists(scrape_dir):
        unified_files = [f for f in os.listdir(scrape_dir) 
                        if f.startswith("social_unified_") and f.endswith(".json")]
        
        if unified_files:
            print("\nGenerated Files:")
            for f in sorted(unified_files, reverse=True)[:3]:
                filepath = os.path.join(scrape_dir, f)
                with open(filepath, 'r', encoding='utf-8') as file:
                    data = json.load(file)
                print(f"  {f}")
                print(f"    Total mentions: {len(data)}")
                
                # Count by source
                sources = {}
                for item in data:
                    src = item.get("source", "unknown")
                    sources[src] = sources.get(src, 0) + 1
                
                print(f"    Sources: {', '.join(f'{k}={v}' for k, v in sorted(sources.items()))}")
    
    print("\n" + "="*60)


def main():
    if len(sys.argv) < 2:
        print("Usage: python run_all_scrapers.py <restaurant_name> [instagram_id]")
        print("\nExample:")
        print('  python run_all_scrapers.py "Shiv Sagar" "shiv_sagar_official"')
        sys.exit(1)
    
    restaurant_name = sys.argv[1]
    instagram_id = sys.argv[2] if len(sys.argv) > 2 else None
    
    # Ensure data/scrapes directory exists
    Path("data/scrapes").mkdir(parents=True, exist_ok=True)
    
    # Run all scrapers
    scraper_results = run_all_scrapers(restaurant_name, instagram_id)
    
    # Run unifier
    unifier_success = run_unifier(restaurant_name, instagram_id)
    
    # Print summary
    print_summary(restaurant_name, scraper_results, unifier_success)
    
    # Exit with success code if at least one scraper succeeded
    if any(scraper_results.values()) and unifier_success:
        print("\n[OK] Pipeline completed successfully!")
        sys.exit(0)
    else:
        print("\n[FAILED] Pipeline encountered errors")
        sys.exit(1)


if __name__ == "__main__":
    main()
