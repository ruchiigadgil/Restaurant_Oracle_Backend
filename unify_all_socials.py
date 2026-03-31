#!/usr/bin/env python3
"""
Social Media Scrape Unifier
Combines scrapes from Instagram, Reddit, Discord, Twitter, and Google Maps
into a unified JSON format for vectorization.
"""

import json
import os
import glob
from datetime import datetime
from pathlib import Path
from typing import List, Dict, Any, Optional


class SocialUnifier:
    """Unifies all social media scrapes into a common format."""

    # Sentiment keywords for analysis
    POSITIVE_KEYWORDS = {"great", "excellent", "love", "amazing", "best", "wonderful", "fantastic", "delicious", "yummy"}
    NEGATIVE_KEYWORDS = {"awful", "terrible", "hate", "bad", "poor", "worst", "disgusting", "dirty", "rude"}

    def __init__(self, restaurant_name: str, instagram_id: Optional[str] = None):
        self.restaurant_name = restaurant_name
        self.instagram_id = instagram_id
        self.unified_mentions = []

    def analyze_sentiment(self, text: str) -> str:
        """Simple sentiment analysis based on keyword matching."""
        if not text:
            return "neutral"
        
        text_lower = text.lower()
        
        has_positive = any(keyword in text_lower for keyword in self.POSITIVE_KEYWORDS)
        has_negative = any(keyword in text_lower for keyword in self.NEGATIVE_KEYWORDS)
        
        if has_positive and not has_negative:
            return "compliment"
        elif has_negative and not has_positive:
            return "complaint"
        elif has_positive and has_negative:
            return "neutral"  # Mixed sentiment
        else:
            return "neutral"

    def extract_rating_from_engagement(self, metric: Optional[int], max_val: int = 100) -> str:
        """Convert engagement metric (likes, score, reactions) to 1-5 rating."""
        if not metric or metric == 0:
            return "3"
        
        rating = max(1, min(5, round(metric / (max_val / 5))))
        return str(rating)

    def normalize_instagram(self, insta_data: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Normalize Instagram scrape to unified format."""
        mentions = []
        
        if not isinstance(insta_data, dict):
            return mentions
        
        # Extract posts from the Instagram data structure
        posts = insta_data.get("posts", [])
        if not posts and "caption" in insta_data:
            posts = [insta_data]  # Single post format
        
        for post in posts:
            caption = post.get("caption", "")
            likes = post.get("likes", 0)
            comments = post.get("comments", [])
            hashtags = post.get("hashtags", [])
            username = post.get("username", "unknown")
            timestamp = post.get("timestamp", datetime.now().isoformat())
            
            # Determine category from hashtags
            category = "general"
            if any(tag.lower() in hashtags for tag in ["#food", "#foodie", "#restaurant"]):
                category = "food"
            elif any(tag.lower() in hashtags for tag in ["#ambiance", "#decor", "#interior"]):
                category = "ambiance"
            elif any(tag.lower() in hashtags for tag in ["#service", "#staff"]):
                category = "service"
            
            mention = {
                "restaurant_name": self.restaurant_name,
                "instagram_id": self.instagram_id,
                "source": "insta",
                "user_handle": username,
                "review_snippet": caption[:500],  # Limit text length
                "category": category,
                "sentiment": self.analyze_sentiment(caption),
                "rating": self.extract_rating_from_engagement(likes, max_val=500),
                "source_date": timestamp,
                "source_payload": json.dumps({
                    "likes": likes,
                    "comments_count": len(comments),
                    "hashtags": hashtags
                }),
            }
            mentions.append(mention)
        
        return mentions

    def normalize_reddit(self, reddit_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Normalize Reddit posts to unified format."""
        mentions = []
        
        if not isinstance(reddit_data, list):
            return mentions
        
        for post in reddit_data:
            title = post.get("title", "")
            selftext = post.get("selftext", "")
            author = post.get("author", "anonymous")
            subreddit = post.get("subreddit", "general")
            score = post.get("score", 0)
            created_utc = post.get("created_utc")
            url = post.get("url", "")
            
            # Combine title and body
            review_text = f"{title} {selftext}".strip()
            
            # Timestamp handling
            if created_utc:
                timestamp = datetime.utcfromtimestamp(created_utc).isoformat()
            else:
                timestamp = datetime.now().isoformat()
            
            mention = {
                "restaurant_name": self.restaurant_name,
                "source": "reddit",
                "user_handle": author,
                "review_snippet": review_text[:500],
                "category": subreddit.replace("r/", ""),
                "sentiment": self.analyze_sentiment(review_text),
                "rating": self.extract_rating_from_engagement(score, max_val=500),
                "source_date": timestamp,
                "source_payload": json.dumps({
                    "score": score,
                    "subreddit": subreddit,
                    "url": url
                }),
            }
            mentions.append(mention)
        
        return mentions

    def normalize_discord(self, discord_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Normalize Discord messages to unified format."""
        mentions = []
        
        if not isinstance(discord_data, list):
            return mentions
        
        for message in discord_data:
            content = message.get("content", "")
            author = message.get("author", "unknown")
            channel = message.get("channel", "general")
            timestamp = message.get("timestamp", datetime.now().isoformat())
            reactions = message.get("reactions", [])
            
            # Count positive/negative reactions
            total_reactions = sum(r.get("count", 0) for r in reactions)
            
            mention = {
                "restaurant_name": self.restaurant_name,
                "source": "discord",
                "user_handle": author,
                "review_snippet": content[:500],
                "category": f"discord-{channel}",
                "sentiment": self.analyze_sentiment(content),
                "rating": self.extract_rating_from_engagement(total_reactions, max_val=50),
                "source_date": timestamp,
                "source_payload": json.dumps({
                    "channel": channel,
                    "reactions": reactions
                }),
            }
            mentions.append(mention)
        
        return mentions

    def normalize_twitter(self, twitter_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Normalize Twitter/X posts to unified format."""
        mentions = []
        
        if not isinstance(twitter_data, list):
            return mentions
        
        for tweet in twitter_data:
            text = tweet.get("text", "")
            author = tweet.get("author", "unknown")
            created_at = tweet.get("created_at", datetime.now().isoformat())
            metrics = tweet.get("public_metrics", {})
            likes = metrics.get("like_count", 0)
            
            mention = {
                "restaurant_name": self.restaurant_name,
                "source": "twitter",
                "user_handle": author,
                "review_snippet": text[:500],
                "category": "twitter",
                "sentiment": self.analyze_sentiment(text),
                "rating": self.extract_rating_from_engagement(likes, max_val=1000),
                "source_date": created_at,
                "source_payload": json.dumps({
                    "likes": likes,
                    "retweets": metrics.get("retweet_count", 0),
                    "replies": metrics.get("reply_count", 0)
                }),
            }
            mentions.append(mention)
        
        return mentions

    def normalize_google(self, google_data: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Normalize Google Maps reviews to unified format."""
        mentions = []
        
        if not isinstance(google_data, list):
            return mentions
        
        for review in google_data:
            text = review.get("review", "")
            author = review.get("author", "anonymous")
            rating = review.get("rating", 3)
            timestamp = review.get("timestamp", datetime.now().isoformat())
            
            mention = {
                "restaurant_name": self.restaurant_name,
                "source": "google",
                "user_handle": author,
                "review_snippet": text[:500],
                "category": "google-review",
                "sentiment": self.analyze_sentiment(text),
                "rating": str(rating),
                "source_date": timestamp,
                "source_payload": json.dumps({
                    "google_rating": rating
                }),
            }
            mentions.append(mention)
        
        return mentions

    def add_mentions(self, source: str, data: Any) -> None:
        """Add mentions from any source to the unified list."""
        if source == "instagram":
            self.unified_mentions.extend(self.normalize_instagram(data))
        elif source == "reddit":
            self.unified_mentions.extend(self.normalize_reddit(data))
        elif source == "discord":
            self.unified_mentions.extend(self.normalize_discord(data))
        elif source == "twitter":
            self.unified_mentions.extend(self.normalize_twitter(data))
        elif source == "google":
            self.unified_mentions.extend(self.normalize_google(data))

    def save_unified_json(self, output_dir: str = "data/scrapes") -> str:
        """Save unified mentions to a JSON file."""
        Path(output_dir).mkdir(parents=True, exist_ok=True)
        
        timestamp = datetime.now().strftime("%Y-%m-%d")
        filename = f"social_unified_{self.restaurant_name.lower().replace(' ', '_')}_{timestamp}.json"
        filepath = os.path.join(output_dir, filename)
        
        with open(filepath, "w", encoding="utf-8") as f:
            json.dump(self.unified_mentions, f, indent=2, ensure_ascii=False)
        
        return filepath


def unify_all_sources(
    restaurant_name: str,
    instagram_file: Optional[str] = None,
    reddit_file: Optional[str] = None,
    discord_file: Optional[str] = None,
    twitter_file: Optional[str] = None,
    google_file: Optional[str] = None,
    instagram_id: Optional[str] = None,
    output_dir: str = "data/scrapes"
) -> str:
    """
    Main function to unify all social media sources.
    
    Args:
        restaurant_name: Name of the restaurant
        instagram_file: Path to Instagram scrape JSON
        reddit_file: Path to Reddit scrape JSON
        discord_file: Path to Discord scrape JSON
        twitter_file: Path to Twitter scrape JSON
        google_file: Path to Google Maps scrape JSON
        instagram_id: Instagram handle (optional)
        output_dir: Output directory for unified JSON
    
    Returns:
        Path to created unified JSON file
    """
    unifier = SocialUnifier(restaurant_name, instagram_id)
    
    # Load and add Instagram data
    if instagram_file and os.path.exists(instagram_file):
        try:
            with open(instagram_file, "r", encoding="utf-8") as f:
                insta_data = json.load(f)
                unifier.add_mentions("instagram", insta_data)
                print(f"[OK] Loaded Instagram data from {instagram_file}")
        except Exception as e:
            print(f"[FAILED] Error loading Instagram file: {e}")
    
    # Load and add Reddit data
    if reddit_file and os.path.exists(reddit_file):
        try:
            with open(reddit_file, "r", encoding="utf-8") as f:
                reddit_data = json.load(f)
                unifier.add_mentions("reddit", reddit_data)
                print(f"[OK] Loaded Reddit data from {reddit_file}")
        except Exception as e:
            print(f"[FAILED] Error loading Reddit file: {e}")
    
    # Load and add Discord data
    if discord_file and os.path.exists(discord_file):
        try:
            with open(discord_file, "r", encoding="utf-8") as f:
                discord_data = json.load(f)
                unifier.add_mentions("discord", discord_data)
                print(f"[OK] Loaded Discord data from {discord_file}")
        except Exception as e:
            print(f"[FAILED] Error loading Discord file: {e}")
    
    # Load and add Twitter data
    if twitter_file and os.path.exists(twitter_file):
        try:
            with open(twitter_file, "r", encoding="utf-8") as f:
                twitter_data = json.load(f)
                unifier.add_mentions("twitter", twitter_data)
                print(f"[OK] Loaded Twitter data from {twitter_file}")
        except Exception as e:
            print(f"[FAILED] Error loading Twitter file: {e}")
    
    # Load and add Google Maps data
    if google_file and os.path.exists(google_file):
        try:
            with open(google_file, "r", encoding="utf-8") as f:
                google_data = json.load(f)
                unifier.add_mentions("google", google_data)
                print(f"[OK] Loaded Google Maps data from {google_file}")
        except Exception as e:
            print(f"[FAILED] Error loading Google file: {e}")
    
    # Save the unified file
    output_path = unifier.save_unified_json(output_dir)
    print(f"\n[OK] Unified {len(unifier.unified_mentions)} mentions into: {output_path}")
    
    return output_path


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) < 2:
        print("Usage: python unify_all_socials.py <restaurant_name> [instagram_id] [instagram_file] [reddit_file] [discord_file] [twitter_file] [google_file]")
        print("\nExample:")
        print("  python unify_all_socials.py 'Shiv Sagar' shiv_sagar_official ./instagram.json ./reddit.json ./discord.json ./twitter.json ./google.json")
        sys.exit(1)
    
    restaurant_name = sys.argv[1]
    instagram_id = sys.argv[2] if len(sys.argv) > 2 else None
    instagram_file = sys.argv[3] if len(sys.argv) > 3 else None
    reddit_file = sys.argv[4] if len(sys.argv) > 4 else None
    discord_file = sys.argv[5] if len(sys.argv) > 5 else None
    twitter_file = sys.argv[6] if len(sys.argv) > 6 else None
    google_file = sys.argv[7] if len(sys.argv) > 7 else None
    
    unify_all_sources(
        restaurant_name=restaurant_name,
        instagram_file=instagram_file,
        reddit_file=reddit_file,
        discord_file=discord_file,
        twitter_file=twitter_file,
        google_file=google_file,
        instagram_id=instagram_id
    )
