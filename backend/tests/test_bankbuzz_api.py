"""
BankBuzz API Tests
Tests for: Newsletter subscription, Admin newsletter list, Image upload, Card CRUD, Article CRUD, Admin auth
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
ADMIN_EMAIL = "admin@bankbuzz.com"
ADMIN_PASSWORD = "admin123"


class TestHealthAndBasics:
    """Basic API health checks"""
    
    def test_cards_endpoint_accessible(self):
        """Test that cards endpoint is accessible without auth"""
        response = requests.get(f"{BASE_URL}/api/cards")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Cards endpoint accessible, found {len(data)} cards")
    
    def test_articles_endpoint_accessible(self):
        """Test that articles endpoint is accessible without auth"""
        response = requests.get(f"{BASE_URL}/api/articles")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Articles endpoint accessible, found {len(data)} articles")


class TestAdminAuthentication:
    """Admin authentication tests"""
    
    def test_admin_login_success(self):
        """Test admin login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        assert "token" in data
        assert "user" in data
        assert data["user"]["is_admin"] == True
        print(f"✓ Admin login successful, is_admin={data['user']['is_admin']}")
        return data["token"]
    
    def test_admin_login_invalid_credentials(self):
        """Test admin login with invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "wrong@email.com",
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("✓ Invalid credentials correctly rejected")
    
    def test_admin_endpoints_require_auth(self):
        """Test that admin endpoints require authentication"""
        # Test admin stats without auth
        response = requests.get(f"{BASE_URL}/api/admin/stats")
        assert response.status_code in [401, 403]
        
        # Test admin newsletter without auth
        response = requests.get(f"{BASE_URL}/api/admin/newsletter")
        assert response.status_code in [401, 403]
        
        # Test admin applications without auth
        response = requests.get(f"{BASE_URL}/api/admin/applications")
        assert response.status_code in [401, 403]
        
        print("✓ Admin endpoints correctly require authentication")


class TestNewsletterSubscription:
    """Newsletter subscription tests"""
    
    def test_newsletter_subscribe_success(self):
        """Test newsletter subscription with valid email"""
        unique_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        response = requests.post(f"{BASE_URL}/api/newsletter/subscribe", json={
            "email": unique_email,
            "name": "Test User"
        })
        assert response.status_code == 200, f"Subscribe failed: {response.text}"
        data = response.json()
        assert "message" in data
        assert "subscribed" in data["message"].lower() or "success" in data["message"].lower()
        print(f"✓ Newsletter subscription successful for {unique_email}")
        return unique_email
    
    def test_newsletter_subscribe_duplicate_email(self):
        """Test newsletter subscription with duplicate email"""
        unique_email = f"test_dup_{uuid.uuid4().hex[:8]}@example.com"
        
        # First subscription
        response1 = requests.post(f"{BASE_URL}/api/newsletter/subscribe", json={
            "email": unique_email
        })
        assert response1.status_code == 200
        
        # Duplicate subscription
        response2 = requests.post(f"{BASE_URL}/api/newsletter/subscribe", json={
            "email": unique_email
        })
        assert response2.status_code == 400
        print("✓ Duplicate email correctly rejected")
    
    def test_newsletter_subscribe_invalid_email(self):
        """Test newsletter subscription with invalid email format"""
        response = requests.post(f"{BASE_URL}/api/newsletter/subscribe", json={
            "email": "invalid-email-format"
        })
        assert response.status_code == 422  # Validation error
        print("✓ Invalid email format correctly rejected")


class TestAdminNewsletterList:
    """Admin newsletter subscribers list tests"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code != 200:
            pytest.skip("Admin login failed")
        return response.json()["token"]
    
    def test_get_newsletter_subscribers(self, admin_token):
        """Test getting newsletter subscribers list as admin"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/newsletter", headers=headers)
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Newsletter subscribers list retrieved, count: {len(data)}")
        
        # Verify subscriber structure if there are any
        if len(data) > 0:
            subscriber = data[0]
            assert "email" in subscriber
            assert "subscribed_at" in subscriber
            assert "active" in subscriber
            print(f"✓ Subscriber structure verified: email={subscriber['email']}")
    
    def test_newsletter_subscribe_and_verify_in_admin(self, admin_token):
        """Test that subscribed email appears in admin list"""
        # Subscribe a new email
        unique_email = f"test_verify_{uuid.uuid4().hex[:8]}@example.com"
        sub_response = requests.post(f"{BASE_URL}/api/newsletter/subscribe", json={
            "email": unique_email,
            "name": "Verify Test"
        })
        assert sub_response.status_code == 200
        
        # Verify in admin list
        headers = {"Authorization": f"Bearer {admin_token}"}
        list_response = requests.get(f"{BASE_URL}/api/admin/newsletter", headers=headers)
        assert list_response.status_code == 200
        
        subscribers = list_response.json()
        emails = [s["email"] for s in subscribers]
        assert unique_email in emails, f"Subscribed email {unique_email} not found in admin list"
        print(f"✓ Subscribed email {unique_email} verified in admin list")


class TestImageUpload:
    """Image upload endpoint tests"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code != 200:
            pytest.skip("Admin login failed")
        return response.json()["token"]
    
    def test_upload_requires_auth(self):
        """Test that upload endpoint requires authentication"""
        # Create a simple test image
        files = {'file': ('test.jpg', b'\xff\xd8\xff\xe0\x00\x10JFIF', 'image/jpeg')}
        response = requests.post(f"{BASE_URL}/api/upload", files=files)
        assert response.status_code in [401, 403]
        print("✓ Upload endpoint correctly requires authentication")
    
    def test_upload_image_success(self, admin_token):
        """Test successful image upload"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        # Create a minimal valid JPEG
        jpeg_header = bytes([
            0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01,
            0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43,
            0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08, 0x07, 0x07, 0x07, 0x09,
            0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
            0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20,
            0x24, 0x2E, 0x27, 0x20, 0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29,
            0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27, 0x39, 0x3D, 0x38, 0x32,
            0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xC0, 0x00, 0x0B, 0x08, 0x00, 0x01,
            0x00, 0x01, 0x01, 0x01, 0x11, 0x00, 0xFF, 0xC4, 0x00, 0x1F, 0x00, 0x00,
            0x01, 0x05, 0x01, 0x01, 0x01, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00, 0x00,
            0x00, 0x00, 0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07, 0x08,
            0x09, 0x0A, 0x0B, 0xFF, 0xC4, 0x00, 0xB5, 0x10, 0x00, 0x02, 0x01, 0x03,
            0x03, 0x02, 0x04, 0x03, 0x05, 0x05, 0x04, 0x04, 0x00, 0x00, 0x01, 0x7D,
            0xFF, 0xD9
        ])
        
        files = {'file': ('test_image.jpg', jpeg_header, 'image/jpeg')}
        response = requests.post(f"{BASE_URL}/api/upload", files=files, headers=headers)
        assert response.status_code == 200, f"Upload failed: {response.text}"
        
        data = response.json()
        assert "url" in data
        assert "filename" in data
        assert data["url"].startswith("/uploads/")
        print(f"✓ Image uploaded successfully, URL: {data['url']}")
        return data["filename"]
    
    def test_upload_invalid_file_type(self, admin_token):
        """Test upload with invalid file type"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        files = {'file': ('test.txt', b'This is not an image', 'text/plain')}
        response = requests.post(f"{BASE_URL}/api/upload", files=files, headers=headers)
        assert response.status_code == 400
        print("✓ Invalid file type correctly rejected")
    
    def test_list_uploads(self, admin_token):
        """Test listing uploaded files"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/uploads", headers=headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Uploads list retrieved, count: {len(data)}")
        
        if len(data) > 0:
            file_info = data[0]
            assert "filename" in file_info
            assert "url" in file_info
            assert "size" in file_info
            print(f"✓ File info structure verified")


class TestCardCRUD:
    """Credit card CRUD tests"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code != 200:
            pytest.skip("Admin login failed")
        return response.json()["token"]
    
    def test_create_card_with_bank_field(self, admin_token):
        """Test creating a card with bank field"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        card_data = {
            "name": f"TEST_Card_{uuid.uuid4().hex[:6]}",
            "bank": "TEST_Bank_Name",
            "card_type": "Premium",
            "annual_fee": 1000,
            "joining_fee": 500,
            "interest_rate": 3.5,
            "credit_score_required": 700,
            "rewards_type": "Cashback",
            "rewards_rate": "2% on all purchases",
            "welcome_bonus": "5000 points",
            "benefits": ["Benefit 1", "Benefit 2"],
            "features": ["Feature 1", "Feature 2"],
            "eligibility": ["Age 21+", "Income 5L+"],
            "apply_url": "https://example.com/apply",
            "image_url": "https://example.com/card.jpg",
            "is_featured": False
        }
        
        response = requests.post(f"{BASE_URL}/api/cards", json=card_data, headers=headers)
        assert response.status_code == 200, f"Create card failed: {response.text}"
        
        data = response.json()
        assert data["name"] == card_data["name"]
        assert data["bank"] == "TEST_Bank_Name"
        assert "id" in data
        print(f"✓ Card created with bank field: {data['bank']}")
        
        # Verify by GET
        card_id = data["id"]
        get_response = requests.get(f"{BASE_URL}/api/cards/{card_id}")
        assert get_response.status_code == 200
        fetched_card = get_response.json()
        assert fetched_card["bank"] == "TEST_Bank_Name"
        print(f"✓ Card bank field verified via GET: {fetched_card['bank']}")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/cards/{card_id}", headers=headers)
        return card_id
    
    def test_card_crud_requires_admin(self):
        """Test that card create/update/delete requires admin"""
        card_data = {
            "name": "Test Card",
            "bank": "Test Bank",
            "card_type": "Premium",
            "annual_fee": 1000,
            "joining_fee": 500,
            "interest_rate": 3.5,
            "credit_score_required": 700,
            "rewards_type": "Cashback",
            "rewards_rate": "2%",
            "welcome_bonus": "5000 points",
            "benefits": ["Benefit"],
            "features": ["Feature"],
            "eligibility": ["Age 21+"],
            "apply_url": "https://example.com",
            "image_url": "https://example.com/img.jpg"
        }
        
        # Create without auth
        response = requests.post(f"{BASE_URL}/api/cards", json=card_data)
        assert response.status_code in [401, 403]
        print("✓ Card creation correctly requires admin auth")


class TestArticleCRUD:
    """Article CRUD tests"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code != 200:
            pytest.skip("Admin login failed")
        return response.json()["token"]
    
    def test_create_article(self, admin_token):
        """Test creating an article"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        
        article_data = {
            "title": f"TEST_Article_{uuid.uuid4().hex[:6]}",
            "slug": f"test-article-{uuid.uuid4().hex[:6]}",
            "excerpt": "Test article excerpt",
            "content": "Test article content with more details",
            "category": "Guide",
            "image_url": "https://example.com/article.jpg",
            "author": "Test Author",
            "read_time": 5
        }
        
        response = requests.post(f"{BASE_URL}/api/articles", json=article_data, headers=headers)
        assert response.status_code == 200, f"Create article failed: {response.text}"
        
        data = response.json()
        assert data["title"] == article_data["title"]
        assert "id" in data
        print(f"✓ Article created: {data['title']}")
        
        # Cleanup
        article_id = data["id"]
        requests.delete(f"{BASE_URL}/api/articles/{article_id}", headers=headers)
        return article_id


class TestAdminStats:
    """Admin stats endpoint tests"""
    
    @pytest.fixture
    def admin_token(self):
        """Get admin token"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        if response.status_code != 200:
            pytest.skip("Admin login failed")
        return response.json()["token"]
    
    def test_get_admin_stats(self, admin_token):
        """Test getting admin stats"""
        headers = {"Authorization": f"Bearer {admin_token}"}
        response = requests.get(f"{BASE_URL}/api/admin/stats", headers=headers)
        assert response.status_code == 200
        
        data = response.json()
        assert "total_cards" in data
        assert "total_users" in data
        assert "total_reviews" in data
        assert "total_articles" in data
        print(f"✓ Admin stats retrieved: cards={data['total_cards']}, users={data['total_users']}")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
