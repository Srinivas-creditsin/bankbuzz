import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Clock, TrendingUp, Zap, Gift, Star, Flame, Timer, Eye, Heart, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { DealCard } from '../components/DealCountdown';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DealsPage = () => {
  const [hotDeals, setHotDeals] = useState([]);
  const [liveDeals, setLiveDeals] = useState([]);
  const [trendingCards, setTrendingCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDeals();
    // Auto-refresh deals every 30 seconds for real-time sync
    const interval = setInterval(fetchLiveDeals, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchLiveDeals = async () => {
    try {
      const response = await axios.get(`${API}/deals`);
      setLiveDeals(response.data);
    } catch (error) {
      console.error('Failed to fetch live deals');
    }
  };

  const fetchDeals = async () => {
    try {
      // Fetch live deals with expiry
      const dealsResponse = await axios.get(`${API}/deals`);
      setLiveDeals(dealsResponse.data);
      
      // Fetch card-based deals
      const cardsResponse = await axios.get(`${API}/cards`);
      const cards = cardsResponse.data;
      
      // Hot deals: Featured cards with low/zero fees
      const deals = cards.filter(card => card.is_featured || card.annual_fee === 0).slice(0, 6);
      setHotDeals(deals);
      
      // Trending: High rated cards
      const trending = cards.filter(card => card.rating >= 4.5).slice(0, 4);
      setTrendingCards(trending);
    } catch (error) {
      toast.error('Failed to load deals');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50" data-testid="deals-page">
      {/* Live Deals with Countdown */}
      {liveDeals.length > 0 && (
        <div className="bg-gradient-to-r from-red-600 to-orange-500 py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-white/20 p-2 rounded-full">
                <Timer className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Live Deals - Expiring Soon!</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveDeals.slice(0, 3).map(deal => (
                <DealCard key={deal.id} deal={deal} onApply={() => navigate('/cards')} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hero Banner with Urgent Offer */}
      <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <div className="flex items-center gap-2 mb-2">
                <Flame className="h-6 w-6 animate-pulse" />
                <span className="bg-white text-red-600 px-3 py-1 rounded-full text-sm font-bold">HOT DEAL</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2">Limited Time Offers!</h1>
              <p className="text-lg opacity-90">Get the best credit cards with exclusive welcome bonuses</p>
            </div>
            <CountdownTimer targetDate={new Date(Date.now() + 48 * 60 * 60 * 1000)} />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Deal of the Day */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <Gift className="h-8 w-8 text-emerald-600" />
            <h2 className="text-3xl font-bold text-slate-900">Deal of the Day</h2>
            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse">24 HRS ONLY</span>
          </div>
          
          {loading ? (
            <div className="bg-white rounded-xl p-8 shimmer h-64"></div>
          ) : hotDeals.length > 0 && (
            <DealOfDayCard card={hotDeals[0]} />
          )}
        </section>

        {/* Hot Deals Grid */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <Zap className="h-8 w-8 text-yellow-500" />
            <h2 className="text-3xl font-bold text-slate-900">Hot Deals</h2>
          </div>
          
          {loading ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-xl p-6 shimmer h-64"></div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6" data-testid="hot-deals-grid">
              {hotDeals.slice(1).map(card => (
                <HotDealCard key={card.id} card={card} />
              ))}
            </div>
          )}
        </section>

        {/* Trending Cards */}
        <section className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="h-8 w-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-slate-900">Trending Now</h2>
            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">Most Popular</span>
          </div>
          
          <div className="grid md:grid-cols-4 gap-6" data-testid="trending-cards-grid">
            {trendingCards.map(card => (
              <TrendingCard key={card.id} card={card} />
            ))}
          </div>
        </section>

        {/* Limited Time Offers Banner */}
        <section className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 text-white text-center">
          <Clock className="h-12 w-12 mx-auto mb-4" />
          <h3 className="text-2xl font-bold mb-2">Don't Miss Out!</h3>
          <p className="text-lg mb-4">These offers expire soon. Apply now to lock in your benefits.</p>
          <button 
            onClick={() => navigate('/cards')}
            className="bg-white text-purple-600 hover:bg-slate-100 rounded-full px-8 py-3 font-semibold transition-all inline-flex items-center gap-2"
          >
            View All Cards <ArrowRight className="h-5 w-5" />
          </button>
        </section>
      </div>
    </div>
  );
};

// Countdown Timer Component
const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const difference = +targetDate - +new Date();
    if (difference > 0) {
      return {
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    }
    return { hours: 0, minutes: 0, seconds: 0 };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6" data-testid="countdown-timer">
      <p className="text-sm mb-2 text-center">Offer Ends In</p>
      <div className="flex gap-4">
        <TimeUnit value={timeLeft.hours} label="Hours" />
        <TimeUnit value={timeLeft.minutes} label="Mins" />
        <TimeUnit value={timeLeft.seconds} label="Secs" />
      </div>
    </div>
  );
};

const TimeUnit = ({ value, label }) => (
  <div className="bg-white text-slate-900 rounded-lg p-3 min-w-[70px] text-center">
    <div className="text-3xl font-bold">{String(value).padStart(2, '0')}</div>
    <div className="text-xs">{label}</div>
  </div>
);

// Deal of the Day Card
const DealOfDayCard = ({ card }) => {
  const navigate = useNavigate();
  
  return (
    <div className="bg-gradient-to-br from-emerald-50 to-blue-50 rounded-2xl p-8 border-2 border-emerald-200 relative overflow-hidden" data-testid="deal-of-day">
      <div className="absolute top-0 right-0 bg-red-500 text-white px-6 py-2 rounded-bl-2xl font-bold text-sm">
        BEST DEAL
      </div>
      
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-semibold text-slate-600">{card.rating.toFixed(1)} Rating</span>
            <span className="badge-success">{card.card_type}</span>
          </div>
          
          <h3 className="text-3xl font-bold text-slate-900 mb-2">{card.name}</h3>
          <p className="text-lg text-slate-600 mb-4">{card.bank}</p>
          
          <div className="bg-white rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-600">Welcome Bonus</p>
                <p className="text-lg font-bold text-emerald-600">{card.welcome_bonus}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Annual Fee</p>
                <p className="text-lg font-bold text-slate-900">₹{card.annual_fee}</p>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={() => navigate(`/cards/${card.id}`)}
              className="btn-primary flex-1"
              data-testid="view-deal-details"
            >
              View Details
            </button>
            <button className="btn-secondary flex-1" data-testid="quick-apply">
              Quick Apply
            </button>
          </div>
        </div>
        
        <div className="hidden md:block">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-xl transform rotate-3 group-hover:rotate-6 transition-transform"></div>
            <img 
              src={card.image_url}
              alt={card.name}
              className="relative rounded-xl shadow-2xl w-full h-64 object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Hot Deal Card
const HotDealCard = ({ card }) => {
  const navigate = useNavigate();
  const [views] = useState(Math.floor(Math.random() * 500) + 100);
  
  return (
    <div 
      className="bg-white rounded-xl border-2 border-orange-200 shadow-lg hover:shadow-xl transition-all cursor-pointer relative overflow-hidden group"
      onClick={() => navigate(`/cards/${card.id}`)}
      data-testid={`hot-deal-${card.id}`}
    >
      <div className="absolute top-3 right-3 bg-orange-500 text-white p-2 rounded-full z-10">
        <Flame className="h-4 w-4" />
      </div>
      
      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-slate-900 mb-1">{card.name}</h3>
          <p className="text-sm text-slate-600">{card.bank}</p>
        </div>
        
        <div className="space-y-3 mb-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Annual Fee</span>
            <span className="font-bold text-slate-900">₹{card.annual_fee}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Rating</span>
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-bold text-slate-900">{card.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mb-4 text-sm text-slate-600">
          <Eye className="h-4 w-4" />
          <span>{views} people viewing</span>
        </div>
        
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 mb-4">
          <p className="text-xs text-emerald-700 font-semibold mb-1">EXCLUSIVE OFFER</p>
          <p className="text-sm text-slate-900">{card.welcome_bonus}</p>
        </div>
        
        <button className="btn-secondary w-full group-hover:bg-emerald-600">
          Apply Now
        </button>
      </div>
    </div>
  );
};

// Trending Card
const TrendingCard = ({ card }) => {
  const navigate = useNavigate();
  
  return (
    <div 
      className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all cursor-pointer"
      onClick={() => navigate(`/cards/${card.id}`)}
      data-testid={`trending-card-${card.id}`}
    >
      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="h-5 w-5 text-blue-600" />
          <span className="text-xs font-bold text-blue-600">TRENDING</span>
        </div>
        
        <h4 className="font-bold text-slate-900 mb-1">{card.name}</h4>
        <p className="text-sm text-slate-600 mb-3">{card.bank}</p>
        
        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${i < Math.floor(card.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`}
            />
          ))}
          <span className="text-sm text-slate-600 ml-1">{card.rating.toFixed(1)}</span>
        </div>
        
        <p className="text-xs text-slate-600 mb-3">{card.rewards_type}</p>
        
        <button className="text-emerald-600 font-semibold text-sm hover:text-emerald-700 flex items-center gap-1">
          Learn More <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default DealsPage;