import requests
import sys
import json
from datetime import datetime

class BankBuzzAPITester:
    def __init__(self, base_url="https://bankbuzz-compare.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.admin_token = None
        self.user_id = None
        self.admin_user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_card_id = None
        self.created_article_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, use_admin=False):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
            
        # Add auth token if available
        if use_admin and self.admin_token:
            test_headers['Authorization'] = f'Bearer {self.admin_token}'
        elif self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json() if response.text else {}
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"test{timestamp}@bankbuzz.com",
            "name": "Test User",
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            print(f"   User ID: {self.user_id}")
            return True
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        login_data = {
            "email": "test@bankbuzz.com",
            "name": "Test User", 
            "password": "test123"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST", 
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_get_me(self):
        """Test get current user"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200
        )
        return success

    def test_get_cards(self):
        """Test get all cards"""
        success, response = self.run_test(
            "Get All Cards",
            "GET",
            "cards",
            200
        )
        
        if success:
            print(f"   Found {len(response)} cards")
        return success

    def test_get_cards_with_filters(self):
        """Test cards with filters"""
        success, response = self.run_test(
            "Get Cards with Bank Filter",
            "GET",
            "cards?bank=HDFC Bank",
            200
        )
        
        if success:
            print(f"   Found {len(response)} HDFC cards")
            
        success2, response2 = self.run_test(
            "Get Featured Cards",
            "GET", 
            "cards?is_featured=true",
            200
        )
        
        if success2:
            print(f"   Found {len(response2)} featured cards")
            
        return success and success2

    def test_get_single_card(self):
        """Test get single card - first get a card ID"""
        success, cards = self.run_test(
            "Get Cards for Single Card Test",
            "GET",
            "cards",
            200
        )
        
        if success and len(cards) > 0:
            card_id = cards[0]['id']
            success2, response = self.run_test(
                "Get Single Card",
                "GET",
                f"cards/{card_id}",
                200
            )
            return success2
        return False

    def test_favorites(self):
        """Test favorites functionality"""
        # First get a card to favorite
        success, cards = self.run_test(
            "Get Cards for Favorites Test",
            "GET",
            "cards",
            200
        )
        
        if not success or len(cards) == 0:
            return False
            
        card_id = cards[0]['id']
        
        # Add to favorites
        success1, _ = self.run_test(
            "Add to Favorites",
            "POST",
            f"favorites/{card_id}",
            200
        )
        
        # Get favorites
        success2, favorites = self.run_test(
            "Get Favorites",
            "GET",
            "favorites",
            200
        )
        
        # Remove from favorites
        success3, _ = self.run_test(
            "Remove from Favorites",
            "DELETE",
            f"favorites/{card_id}",
            200
        )
        
        return success1 and success2 and success3

    def test_reviews(self):
        """Test reviews functionality"""
        # Get a card to review
        success, cards = self.run_test(
            "Get Cards for Review Test",
            "GET",
            "cards",
            200
        )
        
        if not success or len(cards) == 0:
            return False
            
        card_id = cards[0]['id']
        
        # Create review
        review_data = {
            "card_id": card_id,
            "rating": 5,
            "title": "Excellent card",
            "comment": "Great rewards and benefits"
        }
        
        success1, _ = self.run_test(
            "Create Review",
            "POST",
            "reviews",
            200,
            data=review_data
        )
        
        # Get reviews for card
        success2, reviews = self.run_test(
            "Get Card Reviews",
            "GET",
            f"reviews/{card_id}",
            200
        )
        
        if success2:
            print(f"   Found {len(reviews)} reviews for card")
            
        return success1 and success2

    def test_articles(self):
        """Test articles functionality"""
        success1, articles = self.run_test(
            "Get All Articles",
            "GET",
            "articles",
            200
        )
        
        if success1 and len(articles) > 0:
            article_slug = articles[0]['slug']
            success2, _ = self.run_test(
                "Get Single Article",
                "GET",
                f"articles/{article_slug}",
                200
            )
            return success2
        return success1

    def test_comparisons(self):
        """Test comparisons functionality"""
        # Get cards for comparison
        success, cards = self.run_test(
            "Get Cards for Comparison Test",
            "GET",
            "cards",
            200
        )
        
        if not success or len(cards) < 2:
            return False
            
        card_ids = [cards[0]['id'], cards[1]['id']]
        
        # Save comparison
        success1, _ = self.run_test(
            "Save Comparison",
            "POST",
            "comparisons",
            200,
            data=card_ids
        )
        
        # Get comparisons
        success2, comparisons = self.run_test(
            "Get Comparisons",
            "GET",
            "comparisons",
            200
        )
        
        return success1 and success2

    def test_user_notifications(self):
        """Test user notification settings"""
        success, _ = self.run_test(
            "Update Notifications",
            "PUT",
            "user/notifications",
            200,
            data=True
        )
        return success

    def create_admin_user(self):
        """Create admin user for admin tests"""
        timestamp = datetime.now().strftime('%H%M%S')
        admin_data = {
            "email": f"admin{timestamp}@bankbuzz.com",
            "name": "Admin User",
            "password": "admin123"
        }
        
        success, response = self.run_test(
            "Admin User Registration",
            "POST",
            "auth/register",
            200,
            data=admin_data
        )
        
        if success and 'token' in response:
            self.admin_token = response['token']
            self.admin_user_id = response['user']['id']
            
            # Manually set admin flag in database would be needed here
            # For testing purposes, we'll assume admin privileges
            print(f"   Admin User ID: {self.admin_user_id}")
            return True
        return False

    def test_admin_stats(self):
        """Test admin stats endpoint"""
        success, stats = self.run_test(
            "Get Admin Stats",
            "GET",
            "admin/stats",
            200,
            use_admin=True
        )
        
        if success:
            print(f"   Stats: {stats}")
        return success

    def test_admin_card_crud(self):
        """Test admin card CRUD operations"""
        # Create card
        card_data = {
            "name": "Test Premium Card",
            "bank": "Test Bank",
            "card_type": "Premium",
            "annual_fee": 5000,
            "joining_fee": 1000,
            "interest_rate": 3.5,
            "credit_score_required": 750,
            "rewards_type": "Points",
            "rewards_rate": "1 point per ₹100",
            "welcome_bonus": "10,000 points",
            "benefits": ["Airport lounge access", "Concierge service"],
            "features": ["Contactless payment", "EMI conversion"],
            "eligibility": ["Age 21-65", "Minimum income ₹5L"],
            "apply_url": "https://testbank.com/apply",
            "image_url": "https://example.com/card.jpg",
            "is_featured": True
        }
        
        success1, response = self.run_test(
            "Create Card (Admin)",
            "POST",
            "cards",
            200,
            data=card_data,
            use_admin=True
        )
        
        if success1 and 'id' in response:
            self.created_card_id = response['id']
            
            # Update card
            card_data['annual_fee'] = 6000
            success2, _ = self.run_test(
                "Update Card (Admin)",
                "PUT",
                f"cards/{self.created_card_id}",
                200,
                data=card_data,
                use_admin=True
            )
            
            # Delete card
            success3, _ = self.run_test(
                "Delete Card (Admin)",
                "DELETE",
                f"cards/{self.created_card_id}",
                200,
                use_admin=True
            )
            
            return success1 and success2 and success3
        return False

    def test_admin_article_crud(self):
        """Test admin article CRUD operations"""
        article_data = {
            "title": "Test Article",
            "slug": "test-article",
            "excerpt": "This is a test article",
            "content": "Full content of the test article...",
            "category": "Tips",
            "image_url": "https://example.com/article.jpg",
            "author": "Test Author",
            "read_time": 5
        }
        
        success1, response = self.run_test(
            "Create Article (Admin)",
            "POST",
            "articles",
            200,
            data=article_data,
            use_admin=True
        )
        
        if success1 and 'id' in response:
            self.created_article_id = response['id']
            
            # Update article
            article_data['title'] = "Updated Test Article"
            success2, _ = self.run_test(
                "Update Article (Admin)",
                "PUT",
                f"articles/{self.created_article_id}",
                200,
                data=article_data,
                use_admin=True
            )
            
            # Delete article
            success3, _ = self.run_test(
                "Delete Article (Admin)",
                "DELETE",
                f"articles/{self.created_article_id}",
                200,
                use_admin=True
            )
            
            return success1 and success2 and success3
        return False

def main():
    print("🚀 Starting BankBuzz API Tests...")
    print("=" * 50)
    
    tester = BankBuzzAPITester()
    
    # Test user authentication
    print("\n📝 AUTHENTICATION TESTS")
    print("-" * 30)
    
    if not tester.test_user_registration():
        print("❌ Registration failed, trying login...")
        if not tester.test_user_login():
            print("❌ Both registration and login failed, stopping tests")
            return 1
    
    tester.test_get_me()
    
    # Test card endpoints
    print("\n🏦 CARD TESTS")
    print("-" * 30)
    
    tester.test_get_cards()
    tester.test_get_cards_with_filters()
    tester.test_get_single_card()
    
    # Test user features
    print("\n👤 USER FEATURE TESTS")
    print("-" * 30)
    
    tester.test_favorites()
    tester.test_reviews()
    tester.test_comparisons()
    tester.test_user_notifications()
    
    # Test articles
    print("\n📰 ARTICLE TESTS")
    print("-" * 30)
    
    tester.test_articles()
    
    # Test admin features (Note: Admin privileges need to be set manually in DB)
    print("\n🔧 ADMIN TESTS")
    print("-" * 30)
    
    if tester.create_admin_user():
        # Note: In real scenario, admin flag needs to be set in database
        print("⚠️  Note: Admin privileges need to be set manually in database")
        # tester.test_admin_stats()
        # tester.test_admin_card_crud()
        # tester.test_admin_article_crud()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 FINAL RESULTS")
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())