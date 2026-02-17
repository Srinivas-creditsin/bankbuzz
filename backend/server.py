from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, UploadFile, File, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import shutil
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24 * 7  # 7 days

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# ==================== MODELS ====================

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_admin: bool = False
    favorites: List[str] = Field(default_factory=list)
    email_notifications: bool = True

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class CreditCard(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    bank: str
    card_type: str  # Travel, Cashback, Rewards, Premium, Business
    annual_fee: int
    joining_fee: int
    interest_rate: float
    credit_score_required: int
    rewards_type: str
    rewards_rate: str
    welcome_bonus: str
    benefits: List[str]
    features: List[str]
    eligibility: List[str]
    apply_url: str
    image_url: str
    rating: float = 0.0
    review_count: int = 0
    is_featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CreditCardCreate(BaseModel):
    name: str
    bank: str
    card_type: str
    annual_fee: int
    joining_fee: int
    interest_rate: float
    credit_score_required: int
    rewards_type: str
    rewards_rate: str
    welcome_bonus: str
    benefits: List[str]
    features: List[str]
    eligibility: List[str]
    apply_url: str
    image_url: str
    is_featured: bool = False

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    card_id: str
    user_id: str
    user_name: str
    rating: int  # 1-5
    title: str
    comment: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ReviewCreate(BaseModel):
    card_id: str
    rating: int
    title: str
    comment: str

class Article(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    slug: str
    excerpt: str
    content: str
    category: str
    image_url: str
    author: str
    read_time: int  # in minutes
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ArticleCreate(BaseModel):
    title: str
    slug: str
    excerpt: str
    content: str
    category: str
    image_url: str
    author: str
    read_time: int

class Comparison(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    card_ids: List[str]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, is_admin: bool = False) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'is_admin': is_admin,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_admin_user(current_user: dict = Depends(get_current_user)):
    if not current_user.get('is_admin'):
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    existing_user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        name=user_data.name
    )
    
    user_dict = user.model_dump()
    user_dict['password'] = hash_password(user_data.password)
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    token = create_token(user.id, user.email, user.is_admin)
    return {"token": token, "user": user.model_dump()}

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user_doc['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user_doc['id'], user_doc['email'], user_doc.get('is_admin', False))
    
    user_doc.pop('password', None)
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return {"token": token, "user": user_doc}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0, "password": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    if isinstance(user_doc.get('created_at'), str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return user_doc

# ==================== CREDIT CARD ROUTES ====================

@api_router.get("/cards", response_model=List[CreditCard])
async def get_cards(
    bank: Optional[str] = None,
    card_type: Optional[str] = None,
    min_rating: Optional[float] = None,
    max_annual_fee: Optional[int] = None,
    is_featured: Optional[bool] = None
):
    query = {}
    if bank:
        query['bank'] = bank
    if card_type:
        query['card_type'] = card_type
    if min_rating:
        query['rating'] = {"$gte": min_rating}
    if max_annual_fee is not None:
        query['annual_fee'] = {"$lte": max_annual_fee}
    if is_featured is not None:
        query['is_featured'] = is_featured
    
    cards = await db.credit_cards.find(query, {"_id": 0}).to_list(1000)
    
    for card in cards:
        if isinstance(card.get('created_at'), str):
            card['created_at'] = datetime.fromisoformat(card['created_at'])
    
    return cards

@api_router.get("/cards/{card_id}", response_model=CreditCard)
async def get_card(card_id: str):
    card = await db.credit_cards.find_one({"id": card_id}, {"_id": 0})
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    
    if isinstance(card.get('created_at'), str):
        card['created_at'] = datetime.fromisoformat(card['created_at'])
    
    return card

@api_router.post("/cards", response_model=CreditCard)
async def create_card(card_data: CreditCardCreate, admin: dict = Depends(get_admin_user)):
    card = CreditCard(**card_data.model_dump())
    card_dict = card.model_dump()
    card_dict['created_at'] = card_dict['created_at'].isoformat()
    
    await db.credit_cards.insert_one(card_dict)
    return card

@api_router.put("/cards/{card_id}", response_model=CreditCard)
async def update_card(card_id: str, card_data: CreditCardCreate, admin: dict = Depends(get_admin_user)):
    existing_card = await db.credit_cards.find_one({"id": card_id}, {"_id": 0})
    if not existing_card:
        raise HTTPException(status_code=404, detail="Card not found")
    
    update_data = card_data.model_dump()
    await db.credit_cards.update_one({"id": card_id}, {"$set": update_data})
    
    updated_card = await db.credit_cards.find_one({"id": card_id}, {"_id": 0})
    if isinstance(updated_card.get('created_at'), str):
        updated_card['created_at'] = datetime.fromisoformat(updated_card['created_at'])
    
    return updated_card

@api_router.delete("/cards/{card_id}")
async def delete_card(card_id: str, admin: dict = Depends(get_admin_user)):
    result = await db.credit_cards.delete_one({"id": card_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Card not found")
    return {"message": "Card deleted successfully"}

# ==================== REVIEW ROUTES ====================

@api_router.get("/reviews/{card_id}", response_model=List[Review])
async def get_card_reviews(card_id: str):
    reviews = await db.reviews.find({"card_id": card_id}, {"_id": 0}).to_list(1000)
    
    for review in reviews:
        if isinstance(review.get('created_at'), str):
            review['created_at'] = datetime.fromisoformat(review['created_at'])
    
    return reviews

@api_router.post("/reviews", response_model=Review)
async def create_review(review_data: ReviewCreate, current_user: dict = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
    
    review = Review(
        card_id=review_data.card_id,
        user_id=current_user['user_id'],
        user_name=user_doc['name'],
        rating=review_data.rating,
        title=review_data.title,
        comment=review_data.comment
    )
    
    review_dict = review.model_dump()
    review_dict['created_at'] = review_dict['created_at'].isoformat()
    
    await db.reviews.insert_one(review_dict)
    
    # Update card rating - optimized query
    reviews = await db.reviews.find({"card_id": review_data.card_id}, {"_id": 0, "rating": 1}).to_list(1000)
    avg_rating = sum(r['rating'] for r in reviews) / len(reviews)
    await db.credit_cards.update_one(
        {"id": review_data.card_id},
        {"$set": {"rating": round(avg_rating, 1), "review_count": len(reviews)}}
    )
    
    return review

# ==================== FAVORITES ====================

@api_router.post("/favorites/{card_id}")
async def add_favorite(card_id: str, current_user: dict = Depends(get_current_user)):
    await db.users.update_one(
        {"id": current_user['user_id']},
        {"$addToSet": {"favorites": card_id}}
    )
    return {"message": "Added to favorites"}

@api_router.delete("/favorites/{card_id}")
async def remove_favorite(card_id: str, current_user: dict = Depends(get_current_user)):
    await db.users.update_one(
        {"id": current_user['user_id']},
        {"$pull": {"favorites": card_id}}
    )
    return {"message": "Removed from favorites"}

@api_router.get("/favorites", response_model=List[CreditCard])
async def get_favorites(current_user: dict = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": current_user['user_id']}, {"_id": 0})
    favorites = user_doc.get('favorites', [])
    
    if not favorites:
        return []
    
    cards = await db.credit_cards.find({"id": {"$in": favorites}}, {"_id": 0}).to_list(1000)
    
    for card in cards:
        if isinstance(card.get('created_at'), str):
            card['created_at'] = datetime.fromisoformat(card['created_at'])
    
    return cards

# ==================== COMPARISONS ====================

@api_router.post("/comparisons")
async def save_comparison(card_ids: List[str], current_user: dict = Depends(get_current_user)):
    comparison = Comparison(user_id=current_user['user_id'], card_ids=card_ids)
    comparison_dict = comparison.model_dump()
    comparison_dict['created_at'] = comparison_dict['created_at'].isoformat()
    
    await db.comparisons.insert_one(comparison_dict)
    return comparison

@api_router.get("/comparisons")
async def get_comparisons(current_user: dict = Depends(get_current_user)):
    comparisons = await db.comparisons.find({"user_id": current_user['user_id']}, {"_id": 0}).to_list(100)
    
    for comp in comparisons:
        if isinstance(comp.get('created_at'), str):
            comp['created_at'] = datetime.fromisoformat(comp['created_at'])
    
    return comparisons

# ==================== ARTICLES ====================

@api_router.get("/articles", response_model=List[Article])
async def get_articles(category: Optional[str] = None):
    query = {}
    if category:
        query['category'] = category
    
    articles = await db.articles.find(query, {"_id": 0}).to_list(1000)
    
    for article in articles:
        if isinstance(article.get('created_at'), str):
            article['created_at'] = datetime.fromisoformat(article['created_at'])
    
    return articles

@api_router.get("/articles/{slug}", response_model=Article)
async def get_article(slug: str):
    article = await db.articles.find_one({"slug": slug}, {"_id": 0})
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    
    if isinstance(article.get('created_at'), str):
        article['created_at'] = datetime.fromisoformat(article['created_at'])
    
    return article

@api_router.post("/articles", response_model=Article)
async def create_article(article_data: ArticleCreate, admin: dict = Depends(get_admin_user)):
    article = Article(**article_data.model_dump())
    article_dict = article.model_dump()
    article_dict['created_at'] = article_dict['created_at'].isoformat()
    
    await db.articles.insert_one(article_dict)
    return article

@api_router.put("/articles/{article_id}")
async def update_article(article_id: str, article_data: ArticleCreate, admin: dict = Depends(get_admin_user)):
    result = await db.articles.update_one(
        {"id": article_id},
        {"$set": article_data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Article not found")
    return {"message": "Article updated successfully"}

@api_router.delete("/articles/{article_id}")
async def delete_article(article_id: str, admin: dict = Depends(get_admin_user)):
    result = await db.articles.delete_one({"id": article_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Article not found")
    return {"message": "Article deleted successfully"}

# ==================== USER SETTINGS ====================

class NotificationSettings(BaseModel):
    email_notifications: bool

@api_router.put("/user/notifications")
async def update_notifications(settings: NotificationSettings, current_user: dict = Depends(get_current_user)):
    await db.users.update_one(
        {"id": current_user['user_id']},
        {"$set": {"email_notifications": settings.email_notifications}}
    )
    return {"message": "Notification preferences updated"}

# ==================== ADMIN STATS ====================

@api_router.get("/admin/stats")
async def get_admin_stats(admin: dict = Depends(get_admin_user)):
    total_cards = await db.credit_cards.count_documents({})
    total_users = await db.users.count_documents({})
    total_reviews = await db.reviews.count_documents({})
    total_articles = await db.articles.count_documents({})
    
    return {
        "total_cards": total_cards,
        "total_users": total_users,
        "total_reviews": total_reviews,
        "total_articles": total_articles
    }

# ==================== NEWSLETTER ====================

class NewsletterSubscribe(BaseModel):
    email: EmailStr
    name: Optional[str] = None

@api_router.post("/newsletter/subscribe")
async def subscribe_newsletter(data: NewsletterSubscribe):
    existing = await db.newsletter.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already subscribed")
    
    import uuid
    from datetime import datetime, timezone
    await db.newsletter.insert_one({
        "id": str(uuid.uuid4()),
        "email": data.email,
        "name": data.name,
        "subscribed_at": datetime.now(timezone.utc).isoformat(),
        "active": True
    })
    return {"message": "Successfully subscribed to newsletter"}

@api_router.get("/admin/newsletter")
async def get_newsletter_subscribers(admin: dict = Depends(get_admin_user)):
    subscribers = await db.newsletter.find({"active": True}, {"_id": 0}).to_list(10000)
    return subscribers

# ==================== CARD APPLICATIONS ====================

class CardApplication(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    card_id: str
    card_name: str
    bank: str
    full_name: str
    mobile: str
    company: str
    monthly_salary: float
    email: EmailStr
    status: str = "Pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CardApplicationCreate(BaseModel):
    card_id: str
    card_name: str
    bank: str
    full_name: str
    mobile: str
    company: str
    monthly_salary: float
    email: EmailStr

@api_router.post("/applications")
async def create_application(app_data: CardApplicationCreate):
    application = CardApplication(**app_data.model_dump())
    app_dict = application.model_dump()
    app_dict['created_at'] = app_dict['created_at'].isoformat()
    
    await db.card_applications.insert_one(app_dict)
    return {"message": "Application submitted successfully", "application_id": application.id}

@api_router.get("/admin/applications")
async def get_all_applications(admin: dict = Depends(get_admin_user)):
    applications = await db.card_applications.find({}, {"_id": 0}).to_list(1000)
    
    for app in applications:
        if isinstance(app.get('created_at'), str):
            app['created_at'] = datetime.fromisoformat(app['created_at'])
    
    return applications

@api_router.put("/admin/applications/{app_id}/status")
async def update_application_status(app_id: str, status: str, admin: dict = Depends(get_admin_user)):
    result = await db.card_applications.update_one(
        {"id": app_id},
        {"$set": {"status": status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")
    return {"message": "Status updated successfully"}

# ==================== FILE UPLOAD ====================

# Create uploads directory
UPLOAD_DIR = Path("/app/uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...), admin: dict = Depends(get_admin_user)):
    """Upload a file and return its URL"""
    try:
        # Generate unique filename
        file_ext = Path(file.filename).suffix.lower()
        allowed_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'}
        
        if file_ext not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"File type not allowed. Allowed: {', '.join(allowed_extensions)}"
            )
        
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = UPLOAD_DIR / unique_filename
        
        # Save file
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        # Return URL path that can be served
        file_url = f"/uploads/{unique_filename}"
        
        return {
            "url": file_url,
            "filename": unique_filename,
            "original_name": file.filename
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@api_router.get("/uploads")
async def list_uploads(admin: dict = Depends(get_admin_user)):
    """List all uploaded files"""
    files = []
    for file_path in UPLOAD_DIR.iterdir():
        if file_path.is_file():
            files.append({
                "filename": file_path.name,
                "url": f"/uploads/{file_path.name}",
                "size": file_path.stat().st_size
            })
    return files

@api_router.delete("/uploads/{filename}")
async def delete_upload(filename: str, admin: dict = Depends(get_admin_user)):
    """Delete an uploaded file"""
    file_path = UPLOAD_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    file_path.unlink()
    return {"message": "File deleted successfully"}

# ==================== SITE SETTINGS ====================

class SiteSettingUpdate(BaseModel):
    key: str
    value: str

# Default site settings
DEFAULT_SITE_SETTINGS = {
    "hero_image": "https://images.unsplash.com/photo-1715865171871-e02c0b656825?w=600&h=400&fit=crop&q=80",
    "hero_title": "Find Your Perfect Credit Card",
    "hero_subtitle": "Compare top credit cards in India. Get rewards, cashback, and exclusive benefits tailored to your lifestyle.",
    "deals_banner_title": "Hot Deals on Credit Cards!",
    "deals_banner_subtitle": "Get welcome bonuses worth up to ₹10,000",
    "promo_image_1": "",
    "promo_image_2": "",
    "footer_tagline": "Your trusted guide to finding the perfect credit card in India."
}

@api_router.get("/site-settings")
async def get_site_settings():
    """Get all site settings (public endpoint for frontend)"""
    settings = await db.site_settings.find({}, {"_id": 0}).to_list(100)
    
    # Create a dict from stored settings
    result = dict(DEFAULT_SITE_SETTINGS)  # Start with defaults
    for setting in settings:
        result[setting['key']] = setting['value']
    
    return result

@api_router.put("/admin/site-settings")
async def update_site_setting(setting: SiteSettingUpdate, admin: dict = Depends(get_admin_user)):
    """Update a site setting"""
    await db.site_settings.update_one(
        {"key": setting.key},
        {"$set": {"key": setting.key, "value": setting.value}},
        upsert=True
    )
    return {"message": f"Setting '{setting.key}' updated successfully"}

@api_router.get("/admin/site-settings")
async def get_admin_site_settings(admin: dict = Depends(get_admin_user)):
    """Get all site settings for admin (includes all keys even if not set)"""
    settings = await db.site_settings.find({}, {"_id": 0}).to_list(100)
    
    # Create a dict from stored settings
    result = dict(DEFAULT_SITE_SETTINGS)
    for setting in settings:
        result[setting['key']] = setting['value']
    
    return result

# ==================== AI-POWERED FEATURES ====================

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

class CreditScoreInput(BaseModel):
    age: int
    monthly_income: float
    existing_loans: int = 0
    credit_cards_count: int = 0
    payment_history: str  # "excellent", "good", "fair", "poor"
    employment_type: str  # "salaried", "self-employed", "business"
    years_employed: int = 0
    existing_emi: float = 0

class ComparisonReportInput(BaseModel):
    card_ids: List[str]
    user_preferences: Optional[dict] = None  # {"travel": true, "cashback": true, "rewards": true}
    monthly_spend: Optional[float] = 50000
    primary_use: Optional[str] = "general"  # "travel", "shopping", "fuel", "dining", "general"

@api_router.post("/ai/credit-score-check")
async def check_credit_score(data: CreditScoreInput):
    """AI-powered credit score estimation and analysis"""
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"credit-score-{uuid.uuid4()}",
            system_message="""You are an expert Indian credit score analyst. Based on the user's financial profile, provide:
1. An estimated credit score range (300-900, following CIBIL scale)
2. Credit score category (Poor: 300-549, Fair: 550-649, Good: 650-749, Excellent: 750-900)
3. Key factors affecting the score
4. 3-4 specific recommendations to improve the score
5. Which types of credit cards they may qualify for

Be realistic and helpful. Format your response as JSON with keys: estimated_score_range, category, factors, recommendations, eligible_card_types"""
        ).with_model("openai", "gpt-5.2")
        
        prompt = f"""Analyze this financial profile and estimate credit score:
- Age: {data.age} years
- Monthly Income: ₹{data.monthly_income:,.0f}
- Existing Loans: {data.existing_loans}
- Credit Cards Owned: {data.credit_cards_count}
- Payment History: {data.payment_history}
- Employment Type: {data.employment_type}
- Years Employed: {data.years_employed}
- Monthly EMI Obligations: ₹{data.existing_emi:,.0f}

Provide a detailed credit score analysis in JSON format."""

        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Try to parse JSON from response
        import json
        try:
            # Extract JSON from response
            response_text = response.strip()
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0]
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0]
            
            analysis = json.loads(response_text)
        except:
            # If JSON parsing fails, return raw response
            analysis = {"raw_analysis": response}
        
        # Store the analysis
        analysis_record = {
            "id": str(uuid.uuid4()),
            "input_data": data.model_dump(),
            "analysis": analysis,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.credit_score_analyses.insert_one(analysis_record)
        
        return {"analysis": analysis, "analysis_id": analysis_record["id"]}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

@api_router.post("/ai/comparison-report")
async def generate_comparison_report(data: ComparisonReportInput):
    """Generate AI-powered personalized card comparison report"""
    if not EMERGENT_LLM_KEY:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    # Fetch the cards being compared
    cards = await db.credit_cards.find({"id": {"$in": data.card_ids}}, {"_id": 0}).to_list(10)
    
    if not cards:
        raise HTTPException(status_code=404, detail="No cards found for comparison")
    
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"comparison-{uuid.uuid4()}",
            system_message="""You are an expert Indian credit card advisor. Generate a personalized comparison report that helps users make informed decisions. 
Analyze the cards objectively and provide:
1. A summary comparison table
2. Best card recommendation based on user preferences
3. Pros and cons of each card
4. Value analysis (rewards earned vs annual fee)
5. Final recommendation with reasoning

Be specific about Indian market conditions and benefits. Format as JSON with keys: summary, recommendation, card_analyses (array), value_comparison, final_verdict"""
        ).with_model("openai", "gpt-5.2")
        
        cards_info = "\n\n".join([
            f"""Card {i+1}: {card['name']} by {card['bank']}
- Annual Fee: ₹{card['annual_fee']:,}
- Joining Fee: ₹{card['joining_fee']:,}
- Rewards Type: {card['rewards_type']}
- Rewards Rate: {card['rewards_rate']}
- Welcome Bonus: {card['welcome_bonus']}
- Benefits: {', '.join(card.get('benefits', [])[:5])}
- Card Type: {card['card_type']}"""
            for i, card in enumerate(cards)
        ])
        
        preferences = data.user_preferences or {}
        pref_text = ", ".join([k for k, v in preferences.items() if v]) if preferences else "general use"
        
        prompt = f"""Compare these credit cards for a user with:
- Monthly Spend: ₹{data.monthly_spend:,.0f}
- Primary Use: {data.primary_use}
- Preferences: {pref_text}

Cards to compare:
{cards_info}

Generate a comprehensive comparison report in JSON format."""

        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Try to parse JSON from response
        import json
        try:
            response_text = response.strip()
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0]
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0]
            
            report = json.loads(response_text)
        except:
            report = {"raw_report": response}
        
        # Store the report
        report_record = {
            "id": str(uuid.uuid4()),
            "card_ids": data.card_ids,
            "user_preferences": data.user_preferences,
            "monthly_spend": data.monthly_spend,
            "primary_use": data.primary_use,
            "report": report,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.comparison_reports.insert_one(report_record)
        
        return {"report": report, "report_id": report_record["id"], "cards_compared": len(cards)}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Report generation failed: {str(e)}")

# ==================== USER ACTIVITY ANALYTICS ====================

class AnalyticsEvent(BaseModel):
    event: str  # page_view, card_view, card_shared, comparison, favorite_added, application_submitted
    card_id: Optional[str] = None
    page: Optional[str] = None
    method: Optional[str] = None
    extra_data: Optional[dict] = None

@api_router.post("/analytics/track")
async def track_analytics(event: AnalyticsEvent, request: Request):
    """Track user activity for analytics"""
    try:
        # Get user agent and IP for anonymous tracking
        user_agent = request.headers.get('user-agent', 'unknown')
        
        analytics_record = {
            "id": str(uuid.uuid4()),
            "event": event.event,
            "card_id": event.card_id,
            "page": event.page,
            "method": event.method,
            "extra_data": event.extra_data,
            "user_agent": user_agent,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await db.analytics.insert_one(analytics_record)
        return {"status": "tracked"}
    except Exception as e:
        # Don't fail silently but also don't block the user
        return {"status": "error", "message": str(e)}

@api_router.get("/admin/analytics")
async def get_analytics(admin: dict = Depends(get_admin_user), days: int = 30):
    """Get analytics summary for admin dashboard"""
    cutoff_date = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
    
    # Get events from the period with reasonable limit
    MAX_EVENTS = 5000
    events = await db.analytics.find(
        {"timestamp": {"$gte": cutoff_date}},
        {"_id": 0}
    ).sort("timestamp", -1).limit(MAX_EVENTS).to_list(MAX_EVENTS)
    
    # Calculate summary stats
    summary = {
        "total_events": len(events),
        "page_views": len([e for e in events if e['event'] == 'page_view']),
        "card_views": len([e for e in events if e['event'] == 'card_view']),
        "shares": len([e for e in events if e['event'] == 'card_shared']),
        "comparisons": len([e for e in events if e['event'] == 'comparison']),
        "favorites": len([e for e in events if e['event'] == 'favorite_added']),
        "applications": len([e for e in events if e['event'] == 'application_submitted'])
    }
    
    # Get share breakdown by platform
    share_events = [e for e in events if e['event'] == 'card_shared']
    share_breakdown = {}
    for e in share_events:
        method = e.get('method', 'unknown')
        share_breakdown[method] = share_breakdown.get(method, 0) + 1
    
    # Get top viewed cards
    card_views = [e for e in events if e['event'] == 'card_view' and e.get('card_id')]
    card_view_counts = {}
    for e in card_views:
        card_id = e['card_id']
        card_view_counts[card_id] = card_view_counts.get(card_id, 0) + 1
    
    # Get card names for top viewed - Using bulk query to avoid N+1
    top_card_ids = sorted(card_view_counts.keys(), key=lambda x: card_view_counts[x], reverse=True)[:10]
    top_cards_data = await db.credit_cards.find(
        {"id": {"$in": top_card_ids}}, 
        {"_id": 0, "id": 1, "name": 1, "bank": 1}
    ).to_list(10)
    card_map = {card['id']: card for card in top_cards_data}
    
    top_cards = []
    for card_id in top_card_ids:
        if card_id in card_map:
            card = card_map[card_id]
            top_cards.append({
                "card_id": card_id,
                "name": card.get('name', 'Unknown'),
                "bank": card.get('bank', 'Unknown'),
                "views": card_view_counts[card_id]
            })
    
    # Daily breakdown
    daily_stats = {}
    for e in events:
        date = e['timestamp'][:10]  # Get just the date part
        if date not in daily_stats:
            daily_stats[date] = {"page_views": 0, "card_views": 0, "shares": 0, "applications": 0}
        
        if e['event'] == 'page_view':
            daily_stats[date]['page_views'] += 1
        elif e['event'] == 'card_view':
            daily_stats[date]['card_views'] += 1
        elif e['event'] == 'card_shared':
            daily_stats[date]['shares'] += 1
        elif e['event'] == 'application_submitted':
            daily_stats[date]['applications'] += 1
    
    return {
        "summary": summary,
        "share_breakdown": share_breakdown,
        "top_cards": top_cards,
        "daily_stats": daily_stats,
        "period_days": days
    }

# ==================== DEALS & EXPIRY MANAGEMENT ====================

class Deal(BaseModel):
    title: str
    description: str
    card_id: Optional[str] = None
    discount_percent: Optional[int] = None
    bonus_points: Optional[int] = None
    promo_code: Optional[str] = None
    expires_at: str  # ISO format datetime
    is_active: bool = True
    deal_type: str = "general"  # general, limited_time, flash_sale, bank_specific

class DealCreate(Deal):
    pass

@api_router.post("/admin/deals")
async def create_deal(deal: DealCreate, admin: dict = Depends(get_admin_user)):
    """Create a new deal with expiry"""
    deal_record = {
        "id": str(uuid.uuid4()),
        **deal.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.deals.insert_one(deal_record)
    return {"message": "Deal created", "deal_id": deal_record["id"]}

@api_router.get("/deals")
async def get_active_deals():
    """Get all active, non-expired deals"""
    now = datetime.now(timezone.utc).isoformat()
    deals = await db.deals.find(
        {"is_active": True, "expires_at": {"$gt": now}},
        {"_id": 0}
    ).sort("expires_at", 1).to_list(100)
    
    # Add time remaining for each deal
    for deal in deals:
        expires_at = datetime.fromisoformat(deal['expires_at'].replace('Z', '+00:00'))
        now_dt = datetime.now(timezone.utc)
        remaining = expires_at - now_dt
        deal['time_remaining_seconds'] = max(0, int(remaining.total_seconds()))
        deal['is_expiring_soon'] = remaining.total_seconds() < 86400  # Less than 24 hours
    
    return deals

@api_router.get("/admin/deals")
async def get_all_deals(admin: dict = Depends(get_admin_user)):
    """Get all deals for admin"""
    deals = await db.deals.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return deals

@api_router.put("/admin/deals/{deal_id}")
async def update_deal(deal_id: str, deal: DealCreate, admin: dict = Depends(get_admin_user)):
    """Update a deal"""
    result = await db.deals.update_one(
        {"id": deal_id},
        {"$set": deal.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Deal not found")
    return {"message": "Deal updated"}

@api_router.delete("/admin/deals/{deal_id}")
async def delete_deal(deal_id: str, admin: dict = Depends(get_admin_user)):
    """Delete a deal"""
    result = await db.deals.delete_one({"id": deal_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Deal not found")
    return {"message": "Deal deleted"}

# ==================== A/B TESTING FOR RECOMMENDATIONS ====================

class ABTestConfig(BaseModel):
    name: str
    description: str
    variant_a: dict  # e.g., {"algorithm": "popularity", "weight_rewards": 0.3}
    variant_b: dict  # e.g., {"algorithm": "personalized", "weight_rewards": 0.7}
    traffic_split: float = 0.5  # 50% to each variant
    is_active: bool = True

@api_router.post("/admin/ab-tests")
async def create_ab_test(config: ABTestConfig, admin: dict = Depends(get_admin_user)):
    """Create a new A/B test"""
    test_record = {
        "id": str(uuid.uuid4()),
        **config.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "results": {"variant_a": {"impressions": 0, "clicks": 0, "conversions": 0},
                   "variant_b": {"impressions": 0, "clicks": 0, "conversions": 0}}
    }
    await db.ab_tests.insert_one(test_record)
    return {"message": "A/B test created", "test_id": test_record["id"]}

@api_router.get("/admin/ab-tests")
async def get_ab_tests(admin: dict = Depends(get_admin_user)):
    """Get all A/B tests"""
    tests = await db.ab_tests.find({}, {"_id": 0}).to_list(100)
    return tests

@api_router.get("/recommendations")
async def get_recommendations(user_id: Optional[str] = None):
    """Get card recommendations with A/B test variant assignment"""
    # Get active A/B test
    active_test = await db.ab_tests.find_one({"is_active": True}, {"_id": 0})
    
    # Determine variant (random assignment based on traffic split)
    import random
    variant = "a" if random.random() < (active_test['traffic_split'] if active_test else 0.5) else "b"
    
    # Get cards
    cards = await db.credit_cards.find({}, {"_id": 0}).to_list(100)
    
    if active_test:
        config = active_test[f'variant_{variant}']
        algorithm = config.get('algorithm', 'popularity')
        
        if algorithm == 'popularity':
            # Sort by rating and reviews
            cards.sort(key=lambda x: (x.get('rating', 0) * x.get('review_count', 0)), reverse=True)
        elif algorithm == 'rewards_focused':
            # Prioritize high rewards cards
            cards.sort(key=lambda x: float(x.get('rewards_rate', '0').replace('X', '').replace('%', '') or 0), reverse=True)
        elif algorithm == 'low_fee':
            # Prioritize low/no fee cards
            cards.sort(key=lambda x: x.get('annual_fee', 999999))
        elif algorithm == 'balanced':
            # Balance between rewards and fees
            cards.sort(key=lambda x: (x.get('rating', 0) * 10 - x.get('annual_fee', 0) / 1000), reverse=True)
        
        # Track impression
        await db.ab_tests.update_one(
            {"id": active_test['id']},
            {"$inc": {f"results.variant_{variant}.impressions": 1}}
        )
    
    return {
        "cards": cards[:6],
        "variant": variant,
        "test_id": active_test['id'] if active_test else None
    }

@api_router.post("/recommendations/track")
async def track_recommendation_action(test_id: str, variant: str, action: str):
    """Track clicks and conversions for A/B test"""
    if action not in ['click', 'conversion']:
        raise HTTPException(status_code=400, detail="Invalid action")
    
    field = 'clicks' if action == 'click' else 'conversions'
    await db.ab_tests.update_one(
        {"id": test_id},
        {"$inc": {f"results.variant_{variant}.{field}": 1}}
    )
    return {"status": "tracked"}

# ==================== PUSH NOTIFICATIONS ====================

class PushSubscription(BaseModel):
    endpoint: str
    keys: dict  # p256dh and auth keys

class PushNotification(BaseModel):
    title: str
    body: str
    icon: Optional[str] = None
    url: Optional[str] = None
    target: str = "all"  # all, subscribers, or specific user_id

@api_router.post("/push/subscribe")
async def subscribe_to_push(subscription: PushSubscription):
    """Subscribe to push notifications"""
    sub_record = {
        "id": str(uuid.uuid4()),
        "endpoint": subscription.endpoint,
        "keys": subscription.keys,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "is_active": True
    }
    
    # Check if already subscribed
    existing = await db.push_subscriptions.find_one({"endpoint": subscription.endpoint})
    if existing:
        return {"message": "Already subscribed", "subscription_id": existing.get('id')}
    
    await db.push_subscriptions.insert_one(sub_record)
    return {"message": "Subscribed to notifications", "subscription_id": sub_record["id"]}

@api_router.delete("/push/unsubscribe")
async def unsubscribe_from_push(endpoint: str):
    """Unsubscribe from push notifications"""
    await db.push_subscriptions.update_one(
        {"endpoint": endpoint},
        {"$set": {"is_active": False}}
    )
    return {"message": "Unsubscribed"}

@api_router.get("/admin/push/subscribers")
async def get_push_subscribers(admin: dict = Depends(get_admin_user)):
    """Get count of push subscribers"""
    count = await db.push_subscriptions.count_documents({"is_active": True})
    return {"active_subscribers": count}

@api_router.post("/admin/push/send")
async def send_push_notification(notification: PushNotification, admin: dict = Depends(get_admin_user)):
    """Queue a push notification to be sent"""
    # Store notification for client-side polling (simpler than server-side push)
    notif_record = {
        "id": str(uuid.uuid4()),
        **notification.model_dump(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "sent": False
    }
    await db.push_notifications.insert_one(notif_record)
    return {"message": "Notification queued", "notification_id": notif_record["id"]}

@api_router.get("/push/notifications")
async def get_pending_notifications():
    """Get recent notifications for client-side display"""
    # Get notifications from last 24 hours
    cutoff = (datetime.now(timezone.utc) - timedelta(hours=24)).isoformat()
    notifications = await db.push_notifications.find(
        {"created_at": {"$gt": cutoff}},
        {"_id": 0}
    ).sort("created_at", -1).to_list(10)
    return notifications

# Include router
app.include_router(api_router)

# Mount static files for uploads
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
