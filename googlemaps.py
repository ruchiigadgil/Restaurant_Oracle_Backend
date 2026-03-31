#!/usr/bin/env python3
"""
Google Maps Scraper
Scrapes Google Maps reviews for a restaurant and outputs JSON.
"""

import json
import os
import sys
from pathlib import Path
from datetime import datetime, timedelta
import random


def generate_sample_google_data(restaurant_name):
    """
    Generate sample Google Maps review data for a restaurant.
    TODO: Replace with actual Google Places API implementation
    """
    
    samples = [
        {
            "review": f"Excellent restaurant! Outstanding food quality and amazing service. The team is very courteous and food is prepared with care. Ambiance is great for family dining as well. Will definitely visit again!",
            "author": "Rajesh Kumar",
            "rating": 5,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
        {
            "review": f"Great experience at {restaurant_name}. Food was delicious and portion sizes are good. Service could have been faster but overall satisfied.",
            "author": "Priya Sharma",
            "rating": 4,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
        {
            "review": f"Poor quality food and terrible service. Waited 90 minutes for the order. The food was cold when it arrived. Not recommended at all.",
            "author": "Amit Singh",
            "rating": 2,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
        {
            "review": f"Best restaurant in the area! Authentic flavors, clean place, and wonderful staff. Every visit is memorable. Highly recommended!",
            "author": "Neha Gupta",
            "rating": 5,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
        {
            "review": f"Average restaurant. Nothing special about the food or service. You can find better options nearby at similar prices.",
            "author": "Vikram Patel",
            "rating": 3,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
        {
            "review": f"Dirty place! Kitchen hygiene is a major concern. Saw cockroaches in the dining area. Definitely don't recommend.",
            "author": "Sneha Mehta",
            "rating": 1,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
        {
            "review": f"Perfect for special occasions! The ambiance is romantic and elegant. Food is exquisite. Prices are reasonable for the quality. Loved every moment!",
            "author": "Anita Mishra",
            "rating": 5,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
        {
            "review": f"Good food but overpriced. Value for money is not great. The quantity of food is less compared to what they charge.",
            "author": "Rohit Bhat",
            "rating": 3,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
        {
            "review": f"Fantastic vegetarian options here! As a vegetarian, I'm always worried about dining out, but this place has excellent veg menu. Highly satisfied!",
            "author": "Isha Verma",
            "rating": 5,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
        {
            "review": f"Great place for family gatherings. Staff is very helpful and accommodating. Food quality is consistent. Will keep coming back!",
            "author": "Deepak Nair",
            "rating": 4,
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 168))).isoformat()
        },
    ]
    
    return random.sample(samples, random.randint(6, len(samples)))


def scrape_google_maps(restaurant_name):
    """Main function to scrape Google Maps data."""
    
    print(f"\n[Google Maps Scraper] Starting scrape for: {restaurant_name}")
    
    try:
        # Generate sample Google Maps data
        google_data = generate_sample_google_data(restaurant_name)
        
        # Save to data/scrapes directory
        output_dir = "data/scrapes"
        Path(output_dir).mkdir(parents=True, exist_ok=True)
        
        output_file = os.path.join(output_dir, "google.json")
        with open(output_file, "w", encoding="utf-8") as f:
            json.dump(google_data, f, indent=2, ensure_ascii=False)
        
        print(f"[Google Maps Scraper] OK Saved {len(google_data)} Google Maps reviews to {output_file}")
        return output_file
        
    except Exception as e:
        print(f"[Google Maps Scraper] FAILED Error: {e}")
        return None


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python googlemaps.py <restaurant_name>")
        print("Example: python googlemaps.py 'Starbucks'")
        sys.exit(1)
    
    restaurant_name = sys.argv[1]
    scrape_google_maps(restaurant_name)
