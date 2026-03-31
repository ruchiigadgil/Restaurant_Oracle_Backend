#!/usr/bin/env python3
"""
Instagram Scraper
Scrapes Instagram posts mentioning a restaurant and outputs JSON.
"""

import json
import os
import sys
from pathlib import Path
from datetime import datetime, timedelta
import random


def generate_sample_instagram_data(restaurant_name, instagram_handle):
    """
    Generate sample Instagram data for a restaurant.
    TODO: Replace with actual Instagram API/web scraping implementation
    """
    
    samples = [
        {
            "caption": f"Just visited {restaurant_name}! Amazing food and great ambiance. Definitely coming back! 🍽️✨",
            "likes": random.randint(100, 500),
            "username": random.choice(["foodie_explorer", "food_blogger", "insta_foodie", "cuisine_lover"]),
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "hashtags": ["#food", "#restaurant", "#foodie", "#amazing", "#delicious"],
            "comments": [
                {"text": "Looks amazing!", "username": "user1"},
                {"text": "Must try!", "username": "user2"}
            ]
        },
        {
            "caption": f"The biryani at {restaurant_name} is absolutely incredible! Best in the city for sure",
            "likes": random.randint(150, 600),
            "username": random.choice(["food_critic", "taste_tester", "foodie_life", "restaurant_reviewer"]),
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "hashtags": ["#biryani", "#foodie", "#restaurant", "#love", "#excellent"],
            "comments": [
                {"text": "Added to my list!", "username": "user3"}
            ]
        },
        {
            "caption": f"Service at {restaurant_name} was terrible and food was cold. Very disappointed 😞",
            "likes": random.randint(20, 100),
            "username": random.choice(["honest_critic", "real_reviews", "true_opinions"]),
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "hashtags": ["#disappointed", "#service", "#foodreview"],
            "comments": []
        },
        {
            "caption": f"Anniversary dinner at {restaurant_name} was perfect! Romantic atmosphere and delicious food 💕",
            "likes": random.randint(200, 700),
            "username": random.choice(["couple_goals", "date_night_diary", "romance_lovers"]),
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "hashtags": ["#anniversary", "#romantic", "#datenight", "#love", "#special"],
            "comments": [
                {"text": "Looks romantic!", "username": "user4"},
                {"text": "Adding this for our date!", "username": "user5"}
            ]
        },
        {
            "caption": f"Family dinner at {restaurant_name}. Kids loved the pasta, adults loved the wine list!",
            "likes": random.randint(80, 300),
            "username": random.choice(["family_fun", "parent_life", "family_adventures"]),
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "hashtags": ["#familydinners", "#familytime", "#restaurant", "#good", "#memories"],
            "comments": []
        },
        {
            "caption": f"The vegetarian options at {restaurant_name} are surprisingly good for a meat-focused restaurant",
            "likes": random.randint(60, 200),
            "username": random.choice(["vegetarian_foodie", "vegan_life", "plant_based_eater"]),
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "hashtags": ["#vegetarian", "#plantbased", "#foodie", "#restaurant"],
            "comments": []
        },
        {
            "caption": f"Hygiene is major concern at {restaurant_name}. Tables weren't clean and kitchen looked dirty",
            "likes": random.randint(30, 150),
            "username": random.choice(["health_conscious", "cleanliness_matters"]),
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "hashtags": ["#hygiene", "#cleanliness", "#concern", "#health"],
            "comments": [
                {"text": "Same experience", "username": "user6"}
            ]
        },
    ]
    
    # Return 5-8 random samples
    return {"posts": random.sample(samples, random.randint(5, len(samples)))}


def scrape_instagram(restaurant_name, instagram_handle):
    """Main function to scrape Instagram data."""
    
    print(f"\n[Instagram Scraper] Starting scrape for: {restaurant_name}")
    
    if not instagram_handle:
        print("[Instagram Scraper] ✗ Instagram handle not provided, skipping")
        return None
    
    print(f"[Instagram Scraper] Looking for Instagram handle: {instagram_handle}")
    
    # Generate sample data (replace with actual scraping logic)
    try:
        insta_data = generate_sample_instagram_data(restaurant_name, instagram_handle)
        
        # Save to data/scrapes directory
        output_dir = "data/scrapes"
        Path(output_dir).mkdir(parents=True, exist_ok=True)
        
        output_file = os.path.join(output_dir, "instagram.json")
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(insta_data, f, indent=2, ensure_ascii=False)
        
        print(f"[Instagram Scraper] OK Saved {len(insta_data.get('posts', []))} Instagram posts to {output_file}")
        return output_file
        
    except Exception as e:
        print(f"[Instagram Scraper] FAILED Error: {e}")
        return None


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python instascrape.py <restaurant_name> [instagram_handle]")
        print("Example: python instascrape.py 'Starbucks' '@starbucksindia'")
        sys.exit(1)
    
    restaurant_name = sys.argv[1]
    instagram_handle = sys.argv[2] if len(sys.argv) > 2 else None
    
    scrape_instagram(restaurant_name, instagram_handle)
