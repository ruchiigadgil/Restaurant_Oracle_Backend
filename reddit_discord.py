#!/usr/bin/env python3
"""
Reddit & Discord Scraper
Scrapes Reddit posts and Discord messages mentioning a restaurant and outputs JSON.
"""

import json
import os
import sys
from pathlib import Path
from datetime import datetime, timedelta
import random
import time


def generate_sample_reddit_data(restaurant_name):
    """
    Generate sample Reddit data for a restaurant.
    TODO: Replace with actual PRAW (Reddit) API implementation
    """
    
    samples = [
        {
            "title": f"Best restaurant in the city - {restaurant_name}!",
            "selftext": f"Just visited {restaurant_name} last week and it was absolutely fantastic! The food quality is excellent, portions are generous, and the staff is incredibly friendly. The ambiance is perfect for both casual dining and special occasions. Highly recommend! 5/5",
            "author": "happy_food_lover",
            "subreddit": "r/food",
            "score": random.randint(100, 500),
            "created_utc": int((datetime.now() - timedelta(hours=random.randint(1, 72))).timestamp()),
            "url": f"https://reddit.com/r/food/..."
        },
        {
            "title": f"Warning: Avoid {restaurant_name} at all costs",
            "selftext": f"Had the worst experience at {restaurant_name} yesterday. Food took 2 hours to arrive, was cold, and tasted stale. The restaurant was dirty, tables weren't properly cleaned. When we complained, the manager was rude and dismissive. Will never go back and don't recommend to anyone.",
            "author": "frustrated_diner",
            "subreddit": "r/rant",
            "score": random.randint(50, 200),
            "created_utc": int((datetime.now() - timedelta(hours=random.randint(1, 72))).timestamp()),
            "url": f"https://reddit.com/r/rant/..."
        },
        {
            "title": f"Has anyone eaten at {restaurant_name}? How is it?",
            "selftext": f"Looking for recommendations in the area. Is {restaurant_name} worth trying? What are your experiences?",
            "author": "food_curious",
            "subreddit": "r/food",
            "score": random.randint(20, 100),
            "created_utc": int((datetime.now() - timedelta(hours=random.randint(1, 72))).timestamp()),
            "url": f"https://reddit.com/r/food/..."
        },
        {
            "title": f"{restaurant_name} review: Great food, service could be better",
            "selftext": f"Visited {restaurant_name} for dinner last Thursday. The food was really good - flavors were authentic and dishes were well-prepared. However, the service was slow even though the restaurant wasn't very busy. Prices are reasonable for the quality. Would go back but hopefully with better service next time.",
            "author": "balanced_reviewer",
            "subreddit": "r/food",
            "score": random.randint(80, 300),
            "created_utc": int((datetime.now() - timedelta(hours=random.randint(1, 72))).timestamp()),
            "url": f"https://reddit.com/r/food/..."
        },
        {
            "title": f"Does {restaurant_name} have vegetarian options?",
            "selftext": f"Thinking of taking my vegetarian friend to {restaurant_name}. Do they have good vegetarian/vegan menu options?",
            "author": "inclusive_friend",
            "subreddit": "r/food",
            "score": random.randint(10, 50),
            "created_utc": int((datetime.now() - timedelta(hours=random.randint(1, 72))).timestamp()),
            "url": f"https://reddit.com/r/food/..."
        },
        {
            "title": f"Price to quality ratio at {restaurant_name} - my thoughts",
            "selftext": f"I think {restaurant_name} is overpriced. You can get better food for less money at other places in the neighborhood. The ambiance is nice but not worth the premium prices they charge.",
            "author": "budget_conscious",
            "subreddit": "r/budgetfood",
            "score": random.randint(30, 150),
            "created_utc": int((datetime.now() - timedelta(hours=random.randint(1, 72))).timestamp()),
            "url": f"https://reddit.com/r/budgetfood/..."
        },
        {
            "title": f"{restaurant_name} is perfect for group outings",
            "selftext": f"Took a group of 12 friends to {restaurant_name} for a celebration. They accommodated us perfectly, had a good group menu, and the food was excellent. Made the experience really special!",
            "author": "party_organizer",
            "subreddit": "r/food",
            "score": random.randint(60, 250),
            "created_utc": int((datetime.now() - timedelta(hours=random.randint(1, 72))).timestamp()),
            "url": f"https://reddit.com/r/food/..."
        },
    ]
    
    return random.sample(samples, random.randint(5, len(samples)))


def generate_sample_discord_data(restaurant_name):
    """
    Generate sample Discord data for a restaurant.
    TODO: Replace with actual Discord API implementation
    """
    
    samples = [
        {
            "content": f"The biryani at {restaurant_name} is absolutely incredible! Best I've had in years!",
            "author": "foodie#1234",
            "channel": "food-reviews",
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "reactions": [
                {"emoji": "👍", "count": random.randint(5, 20)},
                {"emoji": "❤️", "count": random.randint(3, 15)}
            ]
        },
        {
            "content": f"Went to {restaurant_name} yesterday and was really disappointed. Service was slow and food was mediocre.",
            "author": "critic#4567",
            "channel": "complaints",
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "reactions": [
                {"emoji": "👎", "count": random.randint(3, 12)},
                {"emoji": "😞", "count": random.randint(2, 8)}
            ]
        },
        {
            "content": f"Has anyone tried {restaurant_name}? Worth visiting?",
            "author": "curious#7890",
            "channel": "food-reviews",
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "reactions": [
                {"emoji": "🤔", "count": random.randint(4, 10)}
            ]
        },
        {
            "content": f"Celebrating at {restaurant_name} this weekend. Can't wait!",
            "author": "happy#2345",
            "channel": "events",
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "reactions": [
                {"emoji": "🎉", "count": random.randint(5, 15)},
                {"emoji": "🍽️", "count": random.randint(3, 12)}
            ]
        },
        {
            "content": f"The desserts at {restaurant_name} are simply divine! Pure bliss!",
            "author": "dessert_lover#6789",
            "channel": "food-reviews",
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "reactions": [
                {"emoji": "😍", "count": random.randint(8, 25)},
                {"emoji": "👌", "count": random.randint(5, 15)}
            ]
        },
        {
            "content": f"Hygiene issues at {restaurant_name}. Kitchen looked dirty and bathrooms were disgusting.",
            "author": "health_conscious#3456",
            "channel": "complaints",
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "reactions": [
                {"emoji": "🤮", "count": random.randint(2, 8)},
                {"emoji": "⚠️", "count": random.randint(3, 10)}
            ]
        },
    ]
    
    return random.sample(samples, random.randint(4, len(samples)))


def scrape_reddit_discord(restaurant_name):
    """Main function to scrape Reddit and Discord data."""
    
    print(f"\n[Reddit+Discord Scraper] Starting scrape for: {restaurant_name}")
    
    output_files = []
    
    try:
        # Generate Reddit data
        reddit_data = generate_sample_reddit_data(restaurant_name)
        
        output_dir = "data/scrapes"
        Path(output_dir).mkdir(parents=True, exist_ok=True)
        
        reddit_file = os.path.join(output_dir, "reddit.json")
        with open(reddit_file, "w", encoding="utf-8") as f:
            json.dump(reddit_data, f, indent=2, ensure_ascii=False)
        
        print(f"[Reddit+Discord Scraper] OK Saved {len(reddit_data)} Reddit posts to {reddit_file}")
        output_files.append(reddit_file)
        
    except Exception as e:
        print(f"[Reddit+Discord Scraper] FAILED Reddit error: {e}")
    
    try:
        # Generate Discord data
        discord_data = generate_sample_discord_data(restaurant_name)
        
        output_dir = "data/scrapes"
        Path(output_dir).mkdir(parents=True, exist_ok=True)
        
        discord_file = os.path.join(output_dir, "discord.json")
        with open(discord_file, "w", encoding="utf-8") as f:
            json.dump(discord_data, f, indent=2, ensure_ascii=False)
        
        print(f"[Reddit+Discord Scraper] OK Saved {len(discord_data)} Discord messages to {discord_file}")
        output_files.append(discord_file)
        
    except Exception as e:
        print(f"[Reddit+Discord Scraper] FAILED Discord error: {e}")
    
    return output_files if output_files else [None]


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python reddit_discord.py <restaurant_name>")
        print("Example: python reddit_discord.py 'Starbucks'")
        sys.exit(1)
    
    restaurant_name = sys.argv[1]
    scrape_reddit_discord(restaurant_name)
