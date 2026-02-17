import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "@/App.css";
import { Toaster, toast } from "sonner";
import { 
  Star, TrendingUp, Award, CreditCard as CreditCardIcon, 
  User, Heart, LogOut, Menu, X, Shield, ArrowRight, Flame, Gift, Building2, ListChecks,
  Sparkles, CheckCircle, Mail
} from "lucide-react";
import { AuthProvider, useAuth } from "./AuthContext";
import CardsPage from "./pages/CardsPage";
import CardDetailPage from "./pages/CardDetailPage";
import LoginPage from "./pages/LoginPage";
import ComparePage from "./pages/ComparePage";
import { ArticlesPage, ArticleDetailPage } from "./pages/ArticlesPages";
import DashboardPage from "./pages/DashboardPage";
import AdminPage from "./pages/AdminPage";
import { PrivacyPolicyPage, TermsOfServicePage, DisclaimerPage } from "./pages/LegalPages";
import DealsPage from "./pages/DealsPage";
import BankOffersPage from "./pages/BankOffersPage";
import ApplicationTrackerPage from "./pages/ApplicationTrackerPage";
import CardRecommendationWizard from "./pages/CardRecommendationWizard";
import CreditScoreCheckerPage from "./pages/CreditScoreCheckerPage";
import { NotificationBell } from "./components/PushNotifications";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Header Component
const Header = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2" data-testid="logo-link">
            <CreditCardIcon className="h-8 w-8 text-emerald-500" />
            <span className="text-2xl font-bold text-slate-900">BankBuzz</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/cards" className="text-slate-600 hover:text-slate-900 font-medium transition-colors" data-testid="nav-cards">
              Credit Cards
            </Link>
            <Link to="/deals" className="text-slate-600 hover:text-slate-900 font-medium transition-colors flex items-center gap-1" data-testid="nav-deals">
              <Flame className="h-4 w-4 text-orange-500" />
              Hot Deals
            </Link>
            <Link to="/bank-offers" className="text-slate-600 hover:text-slate-900 font-medium transition-colors" data-testid="nav-bank-offers">
              Bank Offers
            </Link>
            <Link to="/compare" className="text-slate-600 hover:text-slate-900 font-medium transition-colors" data-testid="nav-compare">
              Compare
            </Link>
            <Link to="/credit-score" className="text-slate-600 hover:text-slate-900 font-medium transition-colors flex items-center gap-1" data-testid="nav-credit-score">
              <Sparkles className="h-4 w-4 text-purple-500" />
              Credit Score
            </Link>
            <Link to="/articles" className="text-slate-600 hover:text-slate-900 font-medium transition-colors" data-testid="nav-articles">
              Learn
            </Link>
            
            <div className="flex items-center gap-8 ml-4">
              {user ? (
                <>
                  <Link to="/tracker" className="text-slate-600 hover:text-slate-900 font-medium transition-colors" data-testid="nav-tracker">
                    <ListChecks className="h-5 w-5" />
                  </Link>
                  {user.is_admin && (
                    <Link to="/admin" className="text-slate-600 hover:text-slate-900 font-medium transition-colors" data-testid="nav-admin">
                      Admin
                    </Link>
                  )}
                  <NotificationBell />
                  <Link to="/dashboard" className="text-slate-600 hover:text-slate-900 font-medium transition-colors" data-testid="nav-dashboard">
                    <User className="h-5 w-5" />
                  </Link>
                  <button onClick={logout} className="btn-outline" data-testid="logout-btn">
                    <LogOut className="h-4 w-4 inline mr-1" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <NotificationBell />
                  <Link to="/login" className="btn-primary" data-testid="login-btn">
                    Login
                  </Link>
                </>
              )}
            </div>
          </nav>

          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-btn"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 py-4" data-testid="mobile-menu">
          <div className="px-4 space-y-3">
            <Link to="/cards" className="block text-slate-600 hover:text-slate-900 font-medium">
              Credit Cards
            </Link>
            <Link to="/deals" className="block text-slate-600 hover:text-slate-900 font-medium flex items-center gap-2">
              <Flame className="h-4 w-4 text-orange-500" />
              Hot Deals
            </Link>
            <Link to="/bank-offers" className="block text-slate-600 hover:text-slate-900 font-medium">
              Bank Offers
            </Link>
            <Link to="/compare" className="block text-slate-600 hover:text-slate-900 font-medium">
              Compare
            </Link>
            <Link to="/articles" className="block text-slate-600 hover:text-slate-900 font-medium">
              Learn
            </Link>
            {user ? (
              <>
                <Link to="/tracker" className="block text-slate-600 hover:text-slate-900 font-medium">
                  Application Tracker
                </Link>
                <Link to="/dashboard" className="block text-slate-600 hover:text-slate-900 font-medium">
                  Dashboard
                </Link>
                {user.is_admin && (
                  <Link to="/admin" className="block text-slate-600 hover:text-slate-900 font-medium">
                    Admin
                  </Link>
                )}
                <button onClick={logout} className="btn-outline w-full">
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary w-full block text-center">
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="bg-slate-900 text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <CreditCardIcon className="h-8 w-8 text-emerald-500" />
              <span className="text-xl font-bold">BankBuzz</span>
            </Link>
            <p className="text-slate-400">
              Your trusted guide to finding the perfect credit card in India.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/cards" className="hover:text-white transition-colors">Browse Cards</Link></li>
              <li><Link to="/compare" className="hover:text-white transition-colors">Compare Cards</Link></li>
              <li><Link to="/articles" className="hover:text-white transition-colors">Learn</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Categories</h3>
            <ul className="space-y-2 text-slate-400">
              <li>Travel Cards</li>
              <li>Cashback Cards</li>
              <li>Rewards Cards</li>
              <li>Premium Cards</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
          <p>&copy; 2026 BankBuzz.in. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

// Home Page
const HomePage = () => {
  const [featuredCards, setFeaturedCards] = useState([]);
  const [siteSettings, setSiteSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchFeaturedCards();
    fetchSiteSettings();
  }, []);

  const fetchSiteSettings = async () => {
    try {
      const response = await axios.get(`${API}/site-settings`);
      setSiteSettings(response.data);
    } catch (error) {
      console.error('Failed to fetch site settings', error);
    }
  };

  const fetchFeaturedCards = async () => {
    try {
      const response = await axios.get(`${API}/cards?is_featured=true`);
      setFeaturedCards(response.data.slice(0, 6));
    } catch (error) {
      console.error('Failed to fetch featured cards', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      {/* Hero Section */}
      <section className="hero-gradient text-white py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6" data-testid="hero-title">
                {siteSettings.hero_title || 'Find Your Perfect Credit Card'}
              </h1>
              <p className="text-lg md:text-xl text-slate-300 mb-8">
                {siteSettings.hero_subtitle || 'Compare top credit cards in India. Get rewards, cashback, and exclusive benefits tailored to your lifestyle.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => navigate('/cards')} 
                  className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-full px-8 py-3 font-semibold transition-all"
                  data-testid="browse-cards-btn"
                >
                  Browse All Cards
                </button>
                <button 
                  onClick={() => navigate('/compare')} 
                  className="border-2 border-white text-white hover:bg-white hover:text-slate-900 rounded-full px-8 py-3 font-semibold transition-all"
                  data-testid="compare-cards-btn"
                >
                  Compare Cards
                </button>
              </div>
            </div>
            <div className="hidden md:block">
              <img 
                src={siteSettings.hero_image || 'https://images.unsplash.com/photo-1715865171871-e02c0b656825?w=600&h=400&fit=crop&q=80'} 
                alt="Professional with credit card"
                className="rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hot Deals Banner */}
          <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-2xl p-8 text-white mb-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between">
              <div className="mb-4 md:mb-0">
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="h-6 w-6 animate-pulse" />
                  <span className="bg-white text-red-600 px-3 py-1 rounded-full text-sm font-bold">LIMITED TIME</span>
                </div>
                <h3 className="text-3xl font-bold mb-2">{siteSettings.deals_banner_title || 'Hot Deals on Credit Cards!'}</h3>
                <p className="text-lg opacity-90">{siteSettings.deals_banner_subtitle || 'Get welcome bonuses worth up to ₹10,000'}</p>
              </div>
              <button 
                onClick={() => navigate('/deals')} 
                className="bg-white text-orange-600 hover:bg-slate-100 rounded-full px-8 py-3 font-semibold transition-all flex items-center gap-2"
                data-testid="view-deals-btn"
              >
                View All Deals <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6" data-testid="feature-compare">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">Compare & Choose</h3>
              <p className="text-slate-600">
                Compare features, rewards, and fees side-by-side to make informed decisions.
              </p>
            </div>
            
            <div className="text-center p-6" data-testid="feature-expert">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">Expert Reviews</h3>
              <p className="text-slate-600">
                Read real user reviews and ratings to find the best card for you.
              </p>
            </div>
            
            <div className="text-center p-6" data-testid="feature-secure">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">100% Secure</h3>
              <p className="text-slate-600">
                Your data is safe with us. We never share your information.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Cards */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="featured-cards-title">
              Featured Credit Cards
            </h2>
            <p className="text-lg text-slate-600">
              Top-rated cards selected by our experts
            </p>
          </div>

          {loading ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-xl p-6 shimmer h-64"></div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6" data-testid="featured-cards-grid">
              {featuredCards.map(card => (
                <CreditCardPreview key={card.id} card={card} />
              ))}
            </div>
          )}

          <div className="text-center mt-8">
            <button 
              onClick={() => navigate('/cards')} 
              className="btn-primary"
              data-testid="view-all-cards-btn"
            >
              View All Cards <ArrowRight className="inline h-5 w-5 ml-2" />
            </button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Find Your Perfect Card?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Join thousands of satisfied users who found their ideal credit card with BankBuzz
          </p>
          <button 
            onClick={() => navigate('/cards')} 
            className="bg-white text-emerald-600 hover:bg-slate-100 rounded-full px-8 py-3 font-semibold transition-all"
            data-testid="cta-get-started-btn"
          >
            Get Started Now
          </button>
        </div>
      </section>

      {/* Not Sure Section */}
      <section className="py-16 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full mb-4">
                  <Sparkles className="h-5 w-5" />
                  <span className="font-semibold">Smart Recommendation</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                  Not Sure Which Card to Choose?
                </h2>
                <p className="text-lg text-slate-600 mb-6">
                  Answer 5 simple questions and our smart algorithm will recommend the perfect credit cards tailored to your needs and spending habits.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2 text-slate-700">
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                    Personalized recommendations
                  </li>
                  <li className="flex items-center gap-2 text-slate-700">
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                    Based on your spending patterns
                  </li>
                  <li className="flex items-center gap-2 text-slate-700">
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                    Find the best rewards for you
                  </li>
                </ul>
                <button 
                  onClick={() => navigate('/find-card')}
                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 rounded-full px-8 py-3 font-semibold transition-all inline-flex items-center gap-2"
                  data-testid="find-card-btn"
                >
                  <Sparkles className="h-5 w-5" />
                  Find My Perfect Card
                </button>
              </div>
              <div className="hidden md:block">
                <img 
                  src="https://images.unsplash.com/photo-1704088030734-96769c4593a2?w=500&h=400&fit=crop&q=80" 
                  alt="Woman shopping online with card"
                  className="rounded-xl shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Mail className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">Subscribe to Our Newsletter</h2>
            <p className="text-lg text-slate-300 mb-8">
              Get the latest financial tips, exclusive credit card offers, and insider deals delivered to your inbox.
            </p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
};

// Newsletter Form Component
const NewsletterForm = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/newsletter/subscribe`, { email });
      toast.success('Successfully subscribed to newsletter!');
      setEmail('');
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error('Email already subscribed');
      } else {
        toast.error('Failed to subscribe. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto">
      <div className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          className="flex-1 px-6 py-3 rounded-full text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          data-testid="newsletter-email-input"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-full px-8 py-3 font-semibold transition-all disabled:opacity-50"
          data-testid="newsletter-subscribe-btn"
        >
          {loading ? 'Subscribing...' : 'Subscribe'}
        </button>
      </div>
      <p className="text-xs text-slate-400 mt-3">
        No spam. Unsubscribe anytime. We respect your privacy.
      </p>
    </form>
  );
};

// Credit Card Preview Component
const CreditCardPreview = ({ card, showFavorite = false }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (user && user.favorites) {
      setIsFavorite(user.favorites.includes(card.id));
    }
  }, [user, card.id]);

  const toggleFavorite = async (e) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Please login to save favorites');
      navigate('/login');
      return;
    }

    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${card.id}`);
        toast.success('Removed from favorites');
      } else {
        await axios.post(`${API}/favorites/${card.id}`);
        toast.success('Added to favorites');
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      toast.error('Failed to update favorites');
    }
  };

  return (
    <div 
      className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all cursor-pointer card-hover"
      onClick={() => navigate(`/cards/${card.id}`)}
      data-testid={`card-preview-${card.id}`}
    >
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">{card.name}</h3>
            <p className="text-sm text-slate-600">{card.bank}</p>
          </div>
          {showFavorite && (
            <button 
              onClick={toggleFavorite} 
              className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              data-testid={`favorite-btn-${card.id}`}
            >
              <Heart className={`h-5 w-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
            </button>
          )}
        </div>

        <div className="mb-4">
          <div className="flex items-center gap-1 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${i < Math.floor(card.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`}
              />
            ))}
            <span className="text-sm text-slate-600 ml-1">
              {card.rating.toFixed(1)} ({card.review_count})
            </span>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Annual Fee</span>
            <span className="font-semibold">₹{card.annual_fee}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Rewards</span>
            <span className="font-semibold text-emerald-600">{card.rewards_type}</span>
          </div>
        </div>

        <div className="flex gap-2 mb-4">
          <span className="badge-neutral">{card.card_type}</span>
          {card.is_featured && <span className="badge-success">Featured</span>}
        </div>

        <button 
          className="btn-secondary w-full"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/cards/${card.id}`);
          }}
          data-testid={`view-details-btn-${card.id}`}
        >
          View Details
        </button>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <Header />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/cards" element={<CardsPage />} />
            <Route path="/cards/:cardId" element={<CardDetailPage />} />
            <Route path="/deals" element={<DealsPage />} />
            <Route path="/bank-offers" element={<BankOffersPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/find-card" element={<CardRecommendationWizard />} />
            <Route path="/credit-score" element={<CreditScoreCheckerPage />} />
            <Route path="/articles" element={<ArticlesPage />} />
            <Route path="/articles/:slug" element={<ArticleDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/tracker" element={<ApplicationTrackerPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="/disclaimer" element={<DisclaimerPage />} />
          </Routes>
          <Footer />
          <Toaster position="top-right" richColors />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
