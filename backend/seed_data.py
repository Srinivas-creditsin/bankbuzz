import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
from datetime import datetime, timezone
import uuid

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

sample_cards = [
    {
        "id": str(uuid.uuid4()),
        "name": "HDFC Regalia Credit Card",
        "bank": "HDFC Bank",
        "card_type": "Premium",
        "annual_fee": 2500,
        "joining_fee": 2500,
        "interest_rate": 3.49,
        "credit_score_required": 750,
        "rewards_type": "Reward Points",
        "rewards_rate": "4 points per ₹150 spent",
        "welcome_bonus": "10,000 bonus points on card activation",
        "benefits": [
            "Complimentary airport lounge access (domestic & international)",
            "Buy 1 Get 1 on movie tickets",
            "Exclusive dining privileges",
            "Travel insurance coverage up to ₹3 crore"
        ],
        "features": [
            "Fuel surcharge waiver",
            "Global acceptance",
            "Zero liability on lost card",
            "EMI conversion facility"
        ],
        "eligibility": [
            "Age: 21-60 years",
            "Annual income: ₹12 lakhs+",
            "Good credit score (750+)",
            "Salaried or Self-employed"
        ],
        "apply_url": "https://www.hdfcbank.com/personal/pay/cards/credit-cards/regalia",
        "image_url": "https://images.unsplash.com/photo-1559526324-593bc073d938?w=400",
        "rating": 4.5,
        "review_count": 0,
        "is_featured": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "SBI SimplyCLICK Credit Card",
        "bank": "State Bank of India",
        "card_type": "Cashback",
        "annual_fee": 499,
        "joining_fee": 499,
        "interest_rate": 3.50,
        "credit_score_required": 700,
        "rewards_type": "Reward Points",
        "rewards_rate": "10X rewards on online spends",
        "welcome_bonus": "₹500 Amazon voucher on joining",
        "benefits": [
            "10X rewards on online shopping",
            "5X rewards on all other spends",
            "1% fuel surcharge waiver",
            "Annual fee waiver on ₹1 lakh spend"
        ],
        "features": [
            "MoviePass - Buy 1 Get 1 on BookMyShow",
            "Dining discounts",
            "Railway ticket booking benefits",
            "Travel insurance"
        ],
        "eligibility": [
            "Age: 21-70 years",
            "Annual income: ₹2 lakhs+",
            "Good credit history",
            "Resident of India"
        ],
        "apply_url": "https://www.sbi.co.in/simplyclick",
        "image_url": "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400",
        "rating": 4.2,
        "review_count": 0,
        "is_featured": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "ICICI Platinum Credit Card",
        "bank": "ICICI Bank",
        "card_type": "Rewards",
        "annual_fee": 500,
        "joining_fee": 500,
        "interest_rate": 3.50,
        "credit_score_required": 750,
        "rewards_type": "Reward Points",
        "rewards_rate": "2 points per ₹100 spent",
        "welcome_bonus": "2,500 bonus points on first transaction",
        "benefits": [
            "2 complimentary railway lounge access per quarter",
            "1% fuel surcharge waiver",
            "Lost card liability cover",
            "EMI facility on purchases"
        ],
        "features": [
            "Easy redemption options",
            "Contactless payment",
            "Zero liability on lost card",
            "Reward catalogue with 5000+ options"
        ],
        "eligibility": [
            "Age: 23-65 years",
            "Annual income: ₹5 lakhs+",
            "Credit score 750+",
            "Employed or Self-employed"
        ],
        "apply_url": "https://www.icicibank.com/credit-card/platinum",
        "image_url": "https://images.unsplash.com/photo-1590856029826-c7a73142bbf1?w=400",
        "rating": 4.3,
        "review_count": 0,
        "is_featured": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Axis Bank Ace Credit Card",
        "bank": "Axis Bank",
        "card_type": "Cashback",
        "annual_fee": 0,
        "joining_fee": 499,
        "interest_rate": 3.60,
        "credit_score_required": 700,
        "rewards_type": "Cashback",
        "rewards_rate": "5% cashback on bill payments & recharges, 4% on Swiggy & Zomato",
        "welcome_bonus": "Joining fee waived on first transaction within 45 days",
        "benefits": [
            "5% cashback on Google Pay transactions",
            "4% cashback on Swiggy, Zomato, Ola, Uber",
            "2% cashback on other spends",
            "1% fuel surcharge waiver"
        ],
        "features": [
            "Zero forex markup on international transactions",
            "Cashback credited automatically",
            "No minimum redemption threshold",
            "Contactless payments"
        ],
        "eligibility": [
            "Age: 18+ years",
            "Annual income: ₹3 lakhs+",
            "Good credit score",
            "Salaried or Self-employed"
        ],
        "apply_url": "https://www.axisbank.com/retail/cards/credit-card/ace-credit-card",
        "image_url": "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400",
        "rating": 4.6,
        "review_count": 0,
        "is_featured": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "HDFC Diners Club Black Credit Card",
        "bank": "HDFC Bank",
        "card_type": "Premium",
        "annual_fee": 10000,
        "joining_fee": 10000,
        "interest_rate": 3.49,
        "credit_score_required": 800,
        "rewards_type": "Reward Points",
        "rewards_rate": "5 points per ₹150 spent, 10 points on smartbuy",
        "welcome_bonus": "10,000 bonus points on spends over ₹5 lakhs in first 90 days",
        "benefits": [
            "Unlimited domestic & international lounge access",
            "Golf privileges",
            "Priority Pass membership",
            "Club Vistara Gold membership",
            "10X rewards on SmartBuy"
        ],
        "features": [
            "Concierge services",
            "Travel & purchase protection",
            "Exclusive dining experiences",
            "Reward points never expire"
        ],
        "eligibility": [
            "Age: 21-60 years",
            "Annual income: ₹25 lakhs+",
            "Excellent credit score (800+)",
            "High net worth individuals"
        ],
        "apply_url": "https://www.hdfcbank.com/personal/pay/cards/credit-cards/diners-club-black",
        "image_url": "https://images.unsplash.com/photo-1589758438368-0ad531db3366?w=400",
        "rating": 4.8,
        "review_count": 0,
        "is_featured": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "SBI Card ELITE",
        "bank": "State Bank of India",
        "card_type": "Premium",
        "annual_fee": 4999,
        "joining_fee": 4999,
        "interest_rate": 3.50,
        "credit_score_required": 750,
        "rewards_type": "Reward Points",
        "rewards_rate": "2 points per ₹100 spent, 5X on travel bookings",
        "welcome_bonus": "5,000 bonus reward points on card activation",
        "benefits": [
            "Complimentary airport lounge access (8 domestic + 8 international per year)",
            "Golf program privileges",
            "Concierge services",
            "Travel insurance up to ₹50 lakhs"
        ],
        "features": [
            "Milestone benefits",
            "International lounge access",
            "Fuel surcharge waiver",
            "Emergency card replacement"
        ],
        "eligibility": [
            "Age: 21-70 years",
            "Annual income: ₹15 lakhs+",
            "Excellent credit history",
            "Salaried or Self-employed"
        ],
        "apply_url": "https://www.sbi.co.in/elite-card",
        "image_url": "https://images.unsplash.com/photo-1624458504203-69b5d5a2ee4c?w=400",
        "rating": 4.4,
        "review_count": 0,
        "is_featured": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "ICICI Amazon Pay Credit Card",
        "bank": "ICICI Bank",
        "card_type": "Cashback",
        "annual_fee": 0,
        "joining_fee": 0,
        "interest_rate": 3.50,
        "credit_score_required": 700,
        "rewards_type": "Cashback",
        "rewards_rate": "5% on Amazon.in for Prime members, 3% for non-Prime",
        "welcome_bonus": "₹500 Amazon Gift Card on first transaction",
        "benefits": [
            "5% unlimited cashback on Amazon.in (Prime)",
            "2% cashback on local and online restaurants",
            "1% cashback on other purchases",
            "Prime membership benefits"
        ],
        "features": [
            "No joining or annual fees",
            "Instant cashback",
            "Contactless payment",
            "Reward redemption on Amazon"
        ],
        "eligibility": [
            "Age: 23-65 years",
            "Annual income: ₹3 lakhs+",
            "Good credit score",
            "Amazon account required"
        ],
        "apply_url": "https://www.icicibank.com/credit-card/amazon-pay",
        "image_url": "https://images.unsplash.com/photo-1556742031-c6961e8560b0?w=400",
        "rating": 4.7,
        "review_count": 0,
        "is_featured": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Axis Bank Magnus Credit Card",
        "bank": "Axis Bank",
        "card_type": "Premium",
        "annual_fee": 12500,
        "joining_fee": 12500,
        "interest_rate": 3.60,
        "credit_score_required": 800,
        "rewards_type": "Reward Points",
        "rewards_rate": "12 Edge Miles per ₹200 spent",
        "welcome_bonus": "25,000 Edge Miles on joining",
        "benefits": [
            "Unlimited domestic & international lounge access",
            "Priority Pass membership",
            "Golf privileges at 250+ courses",
            "Travel concierge services",
            "Complimentary Vistara/Club ITC membership"
        ],
        "features": [
            "12X rewards on travel bookings",
            "Milestone rewards",
            "Travel insurance up to $1 million",
            "Zero forex markup"
        ],
        "eligibility": [
            "Age: 18+ years",
            "Annual income: ₹30 lakhs+",
            "Premium credit score",
            "High spending capacity"
        ],
        "apply_url": "https://www.axisbank.com/retail/cards/credit-card/magnus",
        "image_url": "https://images.unsplash.com/photo-1633158829585-23ba8f7c8caf?w=400",
        "rating": 4.9,
        "review_count": 0,
        "is_featured": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Kotak Mahindra 811 #DreamDifferent Credit Card",
        "bank": "Kotak Mahindra Bank",
        "card_type": "Cashback",
        "annual_fee": 0,
        "joining_fee": 499,
        "interest_rate": 3.50,
        "credit_score_required": 650,
        "rewards_type": "Cashback",
        "rewards_rate": "Flat 1% cashback on all spends",
        "welcome_bonus": "Joining fee waived on spend of ₹5,000 in first 45 days",
        "benefits": [
            "Flat 1% unlimited cashback",
            "2.5% cashback on toll payments",
            "4 complimentary railway lounge access per year",
            "Easy approval process"
        ],
        "features": [
            "Low eligibility criteria",
            "No minimum spend requirement",
            "Instant cashback credit",
            "Zero lost card liability"
        ],
        "eligibility": [
            "Age: 21-65 years",
            "Annual income: ₹2.5 lakhs+",
            "Fair credit score (650+)",
            "811 account holders preferred"
        ],
        "apply_url": "https://www.kotak.com/811-credit-card",
        "image_url": "https://images.unsplash.com/photo-1556742111-a301076d9d18?w=400",
        "rating": 4.1,
        "review_count": 0,
        "is_featured": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "American Express Platinum Travel Credit Card",
        "bank": "American Express",
        "card_type": "Travel",
        "annual_fee": 5000,
        "joining_fee": 5000,
        "interest_rate": 3.49,
        "credit_score_required": 750,
        "rewards_type": "Membership Rewards Points",
        "rewards_rate": "18 points per ₹100 on travel, 1 point on other spends",
        "welcome_bonus": "10,000 bonus points on spends of ₹1.9 lakhs in first 90 days",
        "benefits": [
            "8 complimentary airport lounge visits per year",
            "Taj Epicure membership",
            "Travel insurance up to ₹10 lakhs",
            "Hotel & dining privileges",
            "Special airport meet & greet"
        ],
        "features": [
            "Premium lifestyle benefits",
            "24/7 concierge service",
            "Exclusive offers on travel bookings",
            "Global acceptance"
        ],
        "eligibility": [
            "Age: 21+ years",
            "Annual income: ₹6 lakhs+",
            "Good credit score (750+)",
            "Employed or Self-employed"
        ],
        "apply_url": "https://www.americanexpress.com/in/credit-cards/platinum-travel/",
        "image_url": "https://images.unsplash.com/photo-1583871221902-0fd15e5f84a7?w=400",
        "rating": 4.6,
        "review_count": 0,
        "is_featured": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "IndusInd Bank Iconia Credit Card",
        "bank": "IndusInd Bank",
        "card_type": "Premium",
        "annual_fee": 10000,
        "joining_fee": 10000,
        "interest_rate": 3.49,
        "credit_score_required": 800,
        "rewards_type": "Reward Points",
        "rewards_rate": "4 points per ₹100 spent, 10X on travel & hotels",
        "welcome_bonus": "20,000 bonus points on joining",
        "benefits": [
            "Unlimited domestic & international lounge access",
            "Golf privileges at premium courses",
            "Movie tickets - Buy 1 Get 1",
            "Exclusive dining benefits",
            "Annual fee waived on spends over ₹8 lakhs"
        ],
        "features": [
            "Comprehensive travel insurance",
            "Priority customer service",
            "Personal accident cover up to ₹2 crore",
            "Zero forex markup"
        ],
        "eligibility": [
            "Age: 21-65 years",
            "Annual income: ₹20 lakhs+",
            "Premium credit profile",
            "Salaried or Self-employed"
        ],
        "apply_url": "https://www.indusind.com/iconia-credit-card",
        "image_url": "https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=400",
        "rating": 4.5,
        "review_count": 0,
        "is_featured": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "Standard Chartered Ultimate Credit Card",
        "bank": "Standard Chartered Bank",
        "card_type": "Travel",
        "annual_fee": 5000,
        "joining_fee": 5000,
        "interest_rate": 3.49,
        "credit_score_required": 750,
        "rewards_type": "Reward Points",
        "rewards_rate": "5 points per ₹150 on travel, dining & international spends",
        "welcome_bonus": "₹3,000 travel voucher on spends of ₹2 lakhs in first 90 days",
        "benefits": [
            "Unlimited international lounge access via Priority Pass",
            "6 domestic lounge access per year",
            "Complimentary Golf rounds",
            "Travel & air accident insurance",
            "Meet & greet services at airports"
        ],
        "features": [
            "Milestone benefits worth ₹15,000",
            "Zero forex markup on international spends",
            "Comprehensive insurance coverage",
            "24x7 concierge services"
        ],
        "eligibility": [
            "Age: 21-60 years",
            "Annual income: ₹7.5 lakhs+",
            "Good credit score",
            "Regular income proof"
        ],
        "apply_url": "https://www.sc.com/in/credit-cards/ultimate/",
        "image_url": "https://images.unsplash.com/photo-1599950755346-a3e58f84ca63?w=400",
        "rating": 4.3,
        "review_count": 0,
        "is_featured": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "name": "YES Bank Prosperity Edge Credit Card",
        "bank": "YES Bank",
        "card_type": "Rewards",
        "annual_fee": 2499,
        "joining_fee": 2499,
        "interest_rate": 3.49,
        "credit_score_required": 700,
        "rewards_type": "Reward Points",
        "rewards_rate": "4 Reward Points per ₹100 spent",
        "welcome_bonus": "5,000 bonus reward points on activation",
        "benefits": [
            "12 complimentary domestic airport lounge visits",
            "2 international lounge visits per quarter",
            "Movie tickets - Buy 1 Get 1 (up to 10 per month)",
            "Fuel surcharge waiver",
            "Railway lounge access"
        ],
        "features": [
            "Annual fee waiver on ₹2.5 lakhs spend",
            "Milestone rewards",
            "Balance transfer facility",
            "Easy EMI conversion"
        ],
        "eligibility": [
            "Age: 21-65 years",
            "Annual income: ₹6 lakhs+",
            "Good credit history",
            "Salaried or Self-employed"
        ],
        "apply_url": "https://www.yesbank.in/credit-cards/prosperity-edge",
        "image_url": "https://images.unsplash.com/photo-1580894895814-72e07c7fc7a3?w=400",
        "rating": 4.2,
        "review_count": 0,
        "is_featured": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
]

sample_articles = [
    {
        "id": str(uuid.uuid4()),
        "title": "How to Choose the Right Credit Card for Your Lifestyle",
        "slug": "how-to-choose-right-credit-card",
        "excerpt": "A comprehensive guide to selecting the perfect credit card based on your spending habits and financial goals.",
        "content": "Choosing the right credit card can significantly impact your financial wellness. Here's what you need to consider...",
        "category": "Guide",
        "image_url": "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800",
        "author": "BankBuzz Team",
        "read_time": 8,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Understanding Credit Card Rewards: Points vs Cashback",
        "slug": "credit-card-rewards-points-vs-cashback",
        "excerpt": "Learn the difference between reward points and cashback to maximize your credit card benefits.",
        "content": "Reward points and cashback are two popular ways credit cards offer value to users. Let's explore the pros and cons...",
        "category": "Rewards",
        "image_url": "https://images.unsplash.com/photo-1643823062948-32438ef15142?w=800",
        "author": "BankBuzz Team",
        "read_time": 6,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    {
        "id": str(uuid.uuid4()),
        "title": "Top 5 Travel Credit Cards in India for 2026",
        "slug": "top-travel-credit-cards-india-2026",
        "excerpt": "Discover the best travel credit cards offering airport lounge access, travel insurance, and exclusive benefits.",
        "content": "If you're a frequent traveler, having the right credit card can enhance your journey. Here are the top picks...",
        "category": "Travel",
        "image_url": "https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?w=800",
        "author": "BankBuzz Team",
        "read_time": 10,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
]

async def seed_database():
    print("Seeding database...")
    
    # Clear existing data
    await db.credit_cards.delete_many({})
    await db.articles.delete_many({})
    
    # Insert sample cards
    if sample_cards:
        await db.credit_cards.insert_many(sample_cards)
        print(f"Inserted {len(sample_cards)} credit cards")
    
    # Insert sample articles
    if sample_articles:
        await db.articles.insert_many(sample_articles)
        print(f"Inserted {len(sample_articles)} articles")
    
    print("Database seeded successfully!")

if __name__ == "__main__":
    asyncio.run(seed_database())
    client.close()
