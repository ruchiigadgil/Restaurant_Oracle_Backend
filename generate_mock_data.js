const fs = require('fs');

// Data dictionaries for randomization
const restaurants = ["The Spice Route", "Bombay Canteen", "Cafe Mondegar", "Leopold Cafe", "Bastian"];
const dishes = ["Butter Chicken", "Garlic Naan", "Truffle Fries", "Paneer Tikka", "Mutton Biryani", "Vada Pav", "Dal Makhani", "Mango Cheesecake", "Sushi", "Cocktails"];
const issues = ["was swimming in oil", "arrived cold", "was too spicy", "lacked flavor", "was overpriced for the portion"];
const praises = ["was absolutely incredible", "is a must-try", "melted in my mouth", "was perfectly cooked", "exceeded all expectations"];

const generateEntry = (id) => {
  const restaurant = restaurants[Math.floor(Math.random() * restaurants.length)];
  const dish = dishes[Math.floor(Math.random() * dishes.length)];
  const isPositive = Math.random() > 0.4; // 60% positive skew
  
  const platforms = [
    { source: "Zomato", category: "Hyper-Local" },
    { source: "Swiggy", category: "Hyper-Local" },
    { source: "Google Maps", category: "Hyper-Local" },
    { source: "Instagram", category: "Social" },
    { source: "Twitter/X", category: "Social" },
    { source: "Reddit", category: "Social" },
    { source: "Discord", category: "Social" },
    { source: "Mumbai Food Times", category: "Media" }
  ];
  
  const platform = platforms[Math.floor(Math.random() * platforms.length)];
  let content = "";
  let rating = null;

  // Platform-specific content generation
  if (platform.source === "Zomato" || platform.source === "Swiggy") {
    rating = isPositive ? Math.floor(Math.random() * 2) + 4 : Math.floor(Math.random() * 3) + 1;
    content = isPositive 
      ? `Delivery was on time. The ${dish} ${praises[Math.floor(Math.random() * praises.length)]}. Will order again from ${restaurant}.`
      : `Disappointing experience. The ${dish} ${issues[Math.floor(Math.random() * issues.length)]}. Packaging was also messy.`;
  } 
  else if (platform.source === "Google Maps") {
    rating = isPositive ? 5 : Math.floor(Math.random() * 2) + 1;
    content = isPositive
      ? `Great ambience at ${restaurant}! Staff was incredibly polite and the ${dish} ${praises[Math.floor(Math.random() * praises.length)]}.`
      : `Wait time was over 45 minutes despite a reservation. When the ${dish} finally arrived, it ${issues[Math.floor(Math.random() * issues.length)]}. Avoid.`;
  }
  else if (platform.source === "Instagram") {
    rating = 5; // Insta is usually aesthetic/positive
    content = `Aesthetic vibes unlocked at ${restaurant} ✨! You HAVE to try their ${dish}, it ${praises[Math.floor(Math.random() * praises.length)]}. #MumbaiFoodie #FoodPorn`;
  }
  else if (platform.source === "Twitter/X") {
    content = isPositive
      ? `Just had the best ${dish} of my life at ${restaurant}. The hype is real! 🚀`
      : `Seriously @${restaurant.replace(/\s+/g, '')}, why did prices go up but portions got smaller? My ${dish} ${issues[Math.floor(Math.random() * issues.length)]}. Do better.`;
  }
  else if (platform.source === "Reddit") {
    content = isPositive
      ? `[Review] Finally visited ${restaurant}. Deep dive: The ambiance is a 9/10, but the real star is the ${dish}. It ${praises[Math.floor(Math.random() * praises.length)]}. Highly recommend for dates.`
      : `Has anyone else noticed a drop in quality at ${restaurant}? Ordered the ${dish} yesterday and it ${issues[Math.floor(Math.random() * issues.length)]}. Used to be my favorite spot.`;
  }
  else if (platform.source === "Discord") {
    content = isPositive
      ? `Hey guys, if anyone is in Colaba, hit up ${restaurant}. Their ${dish} is insanely good rn.`
      : `ngl, ${restaurant} fell off hard. don't get the ${dish}, it literally ${issues[Math.floor(Math.random() * issues.length)]}.`;
  }
  else if (platform.category === "Media") {
    content = isPositive
      ? `Top 10 Eats: ${restaurant} continues to dominate the culinary scene. Their signature ${dish} was recently voted best in the city by our critics.`
      : `Health inspection reports cite minor violations at popular spot ${restaurant}. Customers have also recently complained that their ${dish} ${issues[Math.floor(Math.random() * issues.length)]}.`;
  }

  return {
    id: `entry_${id}`,
    restaurant: restaurant,
    source: platform.source,
    category: platform.category,
    content: content,
    rating: rating,
    timestamp: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString()
  };
};

const data = [];
for (let i = 1; i <= 500; i++) {
  data.push(generateEntry(i));
}

fs.writeFileSync('restaurant_ecosystem_data.json', JSON.stringify(data, null, 2));
console.log("Successfully generated 500 records in restaurant_ecosystem_data.json!");