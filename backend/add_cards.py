"""
Script to add new credit cards to BankBuzz database
Usage: python add_cards.py
"""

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

# Add your new cards here
new_cards = [
    {
        "id": str(uuid.uuid4()),
        "name": "HDFC MoneyBack Credit Card",
        "bank": "HDFC Bank",
        "card_type": "Cashback",
        "annual_fee": 500,
        "joining_fee": 500,
        "interest_rate": 3.49,
        "credit_score_required": 700,
        "rewards_type": "Cashback",
        "rewards_rate": "2% cashback on online spends, 1% on offline",
        "welcome_bonus": "₹500 cashback on first transaction",
        "benefits": [
            "2% cashback on online shopping",
            "1% cashback on offline purchases",
            "Fuel surcharge waiver",
            "Annual fee waiver on ₹50,000 spend"
        ],
        "features": [
            "Easy cashback redemption",
            "No minimum redemption",
            "Contactless payment",
            "Zero liability on lost card"
        ],
        "eligibility": [
            "Age: 21-60 years",
            "Annual income: ₹3 lakhs+",
            "Good credit score (700+)",
            "Salaried or Self-employed"
        ],
        "apply_url": "https://www.hdfcbank.com/moneyback",
        "image_url": "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400",
        "rating": 4.3,
        "review_count": 0,
        "is_featured": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    },
    # Add more cards here following the same structure
]

async def add_cards():
    print(f"Adding {len(new_cards)} new credit cards...")
    
    for card in new_cards:
        # Check if card already exists
        existing = await db.credit_cards.find_one({"name": card["name"]})
        if existing:
            print(f"⚠️  Card '{card['name']}' already exists, skipping...")
            continue
        
        await db.credit_cards.insert_one(card)
        print(f"✓ Added: {card['name']}")
    
    print("\nAll cards added successfully!")
    client.close()

if __name__ == "__main__":
    asyncio.run(add_cards())
