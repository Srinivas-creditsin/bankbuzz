# BankBuzz.in - Credit Card Comparison Website

## Original Problem Statement
Build a credit card comparison website similar to creditcards.com, featuring Indian credit cards with comprehensive admin panel for content management.

## User Personas
- **End Users**: Looking to compare and apply for credit cards based on rewards, fees, and benefits
- **Site Admin**: Managing credit cards, articles, applications, newsletter subscribers, and media assets

## Core Requirements
1. User authentication for saving favorites and comparisons
2. Admin panel to manage credit cards, articles, and view applications
3. Advanced search and filtering for credit cards
4. Card Bazaar/marketplace with deals and bank offers
5. Card Recommendation Wizard
6. Newsletter subscription feature
7. Application form for "Apply Now" flows
8. Admin image/media management
9. Legal pages (Privacy, Terms, Disclaimer)

## Tech Stack
- **Frontend**: React, React Router, Tailwind CSS, Shadcn UI
- **Backend**: FastAPI, Python
- **Database**: MongoDB
- **Authentication**: JWT-based

## Architecture
```
/app/
├── backend/
│   ├── server.py          # FastAPI app with all endpoints
│   ├── requirements.txt
│   └── tests/             # Pytest test files
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── App.js         # Main router
│   │   └── AuthContext.js # Auth state management
├── uploads/               # Uploaded media files
└── memory/               # Project documentation
```

## Implemented Features (as of Dec 2025)

### Core Application
- [x] Full-stack project setup (React/FastAPI/MongoDB)
- [x] User authentication (register/login with JWT)
- [x] Credit card listing with filters (bank, type, fee, rating)
- [x] Card detail pages with reviews
- [x] Favorites system
- [x] Card comparison tool
- [x] Article/blog system

### AI-Powered Features
- [x] **AI Credit Score Checker** - GPT-5.2 powered credit score estimation with personalized recommendations
- [x] **AI Comparison Reports** - Personalized card comparison analysis based on user spending patterns

### Admin Panel
- [x] Dashboard with stats overview
- [x] Credit Card CRUD (Create/Read/Update/Delete)
- [x] Article CRUD
- [x] Application management with status updates
- [x] Newsletter subscriber management with list display
- [x] Export subscribers as CSV
- [x] **Image Upload Feature** - Upload images for cards/articles
- [x] **Media Library** - View, copy URL, delete uploaded files
- [x] **Site Content Management** - Change homepage images, hero text, banner text, footer tagline from admin panel
- [x] **Refactored into modular components** - CardManager, ArticleManager, SubscribersManager, MediaLibrary, SiteContentManager, ApplicationsManager

### User Features
- [x] Card Recommendation Wizard
- [x] Hot Deals page
- [x] Bank Offers page
- [x] Application Tracker
- [x] Newsletter subscription form

### Legal & Marketing
- [x] Privacy Policy page
- [x] Terms of Service page  
- [x] Disclaimer page

## API Endpoints

### Public
- `GET /api/cards` - List cards with filters
- `GET /api/cards/{id}` - Get card details
- `GET /api/articles` - List articles
- `GET /api/articles/{slug}` - Get article
- `POST /api/newsletter/subscribe` - Subscribe to newsletter
- `POST /api/applications` - Submit card application

### Authenticated
- `POST /api/favorites/{card_id}` - Add favorite
- `DELETE /api/favorites/{card_id}` - Remove favorite
- `GET /api/favorites` - List favorites
- `POST /api/reviews` - Add review
- `POST /api/comparisons` - Save comparison

### Admin Only
- `GET /api/admin/stats` - Dashboard stats
- `GET /api/admin/newsletter` - List subscribers
- `GET /api/admin/applications` - List applications
- `PUT /api/admin/applications/{id}/status` - Update status
- `POST /api/upload` - Upload image file
- `GET /api/uploads` - List uploaded files
- `DELETE /api/uploads/{filename}` - Delete file
- `GET /api/admin/site-settings` - Get site settings
- `PUT /api/admin/site-settings` - Update site setting
- `POST /api/cards` - Create card
- `PUT /api/cards/{id}` - Update card
- `DELETE /api/cards/{id}` - Delete card
- `POST /api/articles` - Create article
- `PUT /api/articles/{id}` - Update article
- `DELETE /api/articles/{id}` - Delete article

### Public Site Settings
- `GET /api/site-settings` - Get site settings (for frontend)

## Database Collections
- `users` - User accounts
- `credit_cards` - Card data
- `reviews` - User reviews
- `articles` - Blog articles
- `newsletter` - Subscribers
- `card_applications` - User applications
- `comparisons` - Saved comparisons
- `site_settings` - Site content settings (hero image, text, etc.)

## Admin Credentials
- Email: admin@bankbuzz.com
- Password: admin123

## Known Limitations
- "Apply Now" stores applications locally (not connected to real bank APIs)
- Images stored on local filesystem (not CDN)

## Backlog / Future Tasks

### P1 - High Priority
- [x] ~~Real-time deal expiry synchronization~~ ✅ DONE (Live countdown timers, auto-refresh)
- [x] ~~Push notifications for deals~~ ✅ DONE (Browser notifications, subscribe/unsubscribe, admin send)
- [ ] Seasonal deal categories

### P2 - Medium Priority
- [x] ~~AI-powered credit score checker~~ ✅ DONE
- [x] ~~Personalized comparison reports~~ ✅ DONE
- [ ] Email integration for bulk newsletters

### P3 - Nice to Have
- [x] ~~Social sharing for cards~~ ✅ DONE (WhatsApp, Facebook, X, LinkedIn, Telegram, Copy Link)
- [x] ~~User activity analytics~~ ✅ DONE (Page views, card views, shares, comparisons, favorites, applications)
- [x] ~~A/B testing for recommendations~~ ✅ DONE (Multiple algorithms: popularity, rewards, low_fee, balanced)

## Refactoring Tasks
- [x] ~~Split AdminPage.js into smaller components~~ ✅ DONE (CardManager, ArticleManager, etc.)
- [ ] Extract Header/Footer from App.js to separate files
- [ ] Add proper error boundaries
