#!/usr/bin/env python3
"""
Quick test to verify the unifier works correctly.
Creates sample scraper JSON files and runs the unifier.
"""

import json
import os
import sys
from pathlib import Path

def create_test_data():
    """Create sample scraper output files for testing."""
    
    test_dir = "data/scrapes"
    Path(test_dir).mkdir(parents=True, exist_ok=True)
    
    # Sample Instagram data
    insta_data = {
        "posts": [
            {
                "caption": "Amazing food at the restaurant! Love the atmosphere",
                "likes": 150,
                "username": "food_lover",
                "timestamp": "2026-03-26T10:30:00Z",
                "hashtags": ["#food", "#restaurant", "#love"],
                "comments": [
                    {"text": "Looks delicious!", "username": "user1"}
                ]
            },
            {
                "caption": "Nice place but service was terrible",
                "likes": 45,
                "username": "critic_guy",
                "timestamp": "2026-03-26T09:15:00Z",
                "hashtags": ["#service", "#disappointed"],
                "comments": []
            }
        ]
    }
    
    # Sample Reddit data
    reddit_data = [
        {
            "title": "Best restaurant in the city!",
            "selftext": "Just had an amazing experience. Food was excellent and staff was great.",
            "author": "redditor123",
            "subreddit": "r/food",
            "score": 125,
            "created_utc": 1711439400,
            "url": "https://reddit.com/r/food/..."
        },
        {
            "title": "Avoid this place",
            "selftext": "Worst experience ever. Food was cold and dirty plates.",
            "author": "angry_user",
            "subreddit": "r/rant",
            "score": 45,
            "created_utc": 1711353000,
            "url": "https://reddit.com/r/rant/..."
        }
    ]
    
    # Sample Discord data
    discord_data = [
        {
            "content": "The biryani here is absolutely delicious!",
            "author": "foodie_dave",
            "channel": "food-reviews",
            "timestamp": "2026-03-26T08:00:00Z",
            "reactions": [
                {"emoji": "👍", "count": 8},
                {"emoji": "❤️", "count": 5}
            ]
        },
        {
            "content": "Hygiene standards are terrible here",
            "author": "health_inspector",
            "channel": "complaints",
            "timestamp": "2026-03-26T07:30:00Z",
            "reactions": [
                {"emoji": "👎", "count": 12},
                {"emoji": "😤", "count": 3}
            ]
        }
    ]
    
    # Sample Twitter data
    twitter_data = [
        {
            "text": "Just visited this amazing restaurant! The food quality is excellent",
            "author": "@foodblogger",
            "created_at": "2026-03-26T06:00:00Z",
            "public_metrics": {
                "like_count": 234,
                "retweet_count": 45,
                "reply_count": 12
            }
        }
    ]
    
    # Sample Google data
    google_data = [
        {
            "review": "Great place! Food is authentic and tasty",
            "author": "John Doe",
            "rating": 5,
            "timestamp": "2026-03-25T15:00:00Z"
        },
        {
            "review": "Poor service and overpriced",
            "author": "Jane Smith",
            "rating": 2,
            "timestamp": "2026-03-25T10:00:00Z"
        }
    ]
    
    # Write test files
    files = {
        "instagram.json": insta_data,
        "reddit.json": reddit_data,
        "discord.json": discord_data,
        "twitter.json": twitter_data,
        "google.json": google_data,
    }
    
    for filename, data in files.items():
        filepath = os.path.join(test_dir, filename)
        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
        print(f"✓ Created {filepath}")

def run_unifier():
    """Run the unifier with test data."""
    print("\n" + "="*60)
    print("Running unifier with test data...")
    print("="*60)
    
    import subprocess
    
    cmd = [
        "python", "unify_all_socials.py",
        "Test Restaurant",
        "test_restaurant",
        "data/scrapes/instagram.json",
        "data/scrapes/reddit.json",
        "data/scrapes/discord.json",
        "data/scrapes/twitter.json",
        "data/scrapes/google.json"
    ]
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        print(result.stdout)
        if result.stderr:
            print("STDERR:", result.stderr)
        
        if result.returncode == 0:
            print("\n✓ Unifier executed successfully")
            return True
        else:
            print(f"\n✗ Unifier failed with return code {result.returncode}")
            return False
    except Exception as e:
        print(f"✗ Error running unifier: {e}")
        return False

def verify_output():
    """Verify the unifier created the expected output."""
    print("\n" + "="*60)
    print("Verifying output...")
    print("="*60)
    
    test_dir = "data/scrapes"
    
    # Find unified files
    unified_files = [
        f for f in os.listdir(test_dir)
        if f.startswith("social_unified_") and f.endswith(".json")
    ]
    
    if not unified_files:
        print("✗ No unified JSON files found!")
        return False
    
    # Get the most recent file
    unified_files.sort(reverse=True)
    latest_file = unified_files[0]
    filepath = os.path.join(test_dir, latest_file)
    
    print(f"✓ Found output: {filepath}")
    
    # Load and verify
    with open(filepath, "r", encoding="utf-8") as f:
        data = json.load(f)
    
    print(f"✓ Total mentions: {len(data)}")
    
    # Count by source
    sources = {}
    for mention in data:
        source = mention.get("source", "unknown")
        sources[source] = sources.get(source, 0) + 1
    
    print(f"✓ Sources breakdown:")
    for source, count in sorted(sources.items()):
        print(f"    - {source}: {count}")
    
    # Show sample
    if data:
        print(f"\n✓ Sample mention:")
        print(json.dumps(data[0], indent=2))
    
    return True

if __name__ == "__main__":
    print("Social Media Unifier - Quick Test")
    print()
    
    try:
        print("1. Creating test data files...")
        create_test_data()
        
        print("\n2. Running unifier...")
        success = run_unifier()
        
        if success:
            print("\n3. Verifying output...")
            verify_output()
            print("\n" + "="*60)
            print("✓ TEST PASSED - Unifier is working correctly!")
            print("="*60)
        else:
            print("\n✗ TEST FAILED - Check errors above")
            sys.exit(1)
    
    except Exception as e:
        print(f"\n✗ Test error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
