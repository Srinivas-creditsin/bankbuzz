import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Building2, Filter, TrendingUp, Award, Percent } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BankOffersPage = () => {
  const [allCards, setAllCards] = useState([]);
  const [selectedBank, setSelectedBank] = useState('all');
  const [groupedCards, setGroupedCards] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const banks = [
    'HDFC Bank',
    'State Bank of India',
    'ICICI Bank',
    'Axis Bank',
    'Kotak Mahindra Bank',
    'American Express',
    'IndusInd Bank',
    'Standard Chartered Bank',
    'YES Bank'
  ];

  useEffect(() => {
    fetchCards();
  }, []);

  useEffect(() => {
    groupCardsByBank();
  }, [allCards, selectedBank]);

  const fetchCards = async () => {
    try {
      const response = await axios.get(`${API}/cards`);
      setAllCards(response.data);
    } catch (error) {
      toast.error('Failed to load cards');
    } finally {
      setLoading(false);
    }
  };

  const groupCardsByBank = () => {
    if (selectedBank === 'all') {
      const grouped = {};
      allCards.forEach(card => {
        if (!grouped[card.bank]) {
          grouped[card.bank] = [];
        }
        grouped[card.bank].push(card);
      });
      setGroupedCards(grouped);
    } else {
      const filtered = allCards.filter(card => card.bank === selectedBank);
      setGroupedCards({ [selectedBank]: filtered });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="bank-offers-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4" data-testid="bank-offers-title">
            Bank-wise Credit Card Offers
          </h1>
          <p className="text-lg text-slate-600">
            Explore exclusive credit card offers from leading Indian banks
          </p>
        </div>

        {/* Bank Filter */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Building2 className="h-6 w-6 text-emerald-600" />
            <h2 className="text-xl font-bold">Select Bank</h2>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedBank('all')}
              className={`filter-chip ${selectedBank === 'all' ? 'active' : ''}`}
              data-testid="filter-all-banks"
            >
              All Banks
            </button>
            {banks.map(bank => (
              <button
                key={bank}
                onClick={() => setSelectedBank(bank)}
                className={`filter-chip ${selectedBank === bank ? 'active' : ''}`}
                data-testid={`filter-${bank.replace(/\s+/g, '-').toLowerCase()}`}
              >
                {bank}
              </button>
            ))}
          </div>
        </div>

        {/* Grouped Cards by Bank */}
        {loading ? (
          <div className="space-y-8">
            {[1, 2].map(i => (
              <div key={i} className="bg-white rounded-xl p-6 shimmer h-64"></div>
            ))}
          </div>
        ) : (
          <div className="space-y-8" data-testid="bank-offers-grid">
            {Object.entries(groupedCards).map(([bank, cards]) => (
              <BankSection key={bank} bank={bank} cards={cards} navigate={navigate} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const BankSection = ({ bank, cards, navigate }) => {
  const avgFee = Math.round(cards.reduce((sum, card) => sum + card.annual_fee, 0) / cards.length);
  const avgRating = (cards.reduce((sum, card) => sum + card.rating, 0) / cards.length).toFixed(1);
  
  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden" data-testid={`bank-section-${bank.replace(/\s+/g, '-').toLowerCase()}`}>
      <div className="bg-gradient-to-r from-emerald-500 to-blue-500 p-6 text-white">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold mb-2">{bank}</h2>
            <p className="text-sm opacity-90">{cards.length} credit cards available</p>
          </div>
          <div className="text-right">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3">
              <p className="text-xs mb-1">Avg. Rating</p>
              <p className="text-2xl font-bold">{avgRating} ⭐</p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
            <Award className="h-5 w-5 mb-1" />
            <p className="text-xs opacity-75">Cards Offered</p>
            <p className="text-xl font-bold">{cards.length}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
            <Percent className="h-5 w-5 mb-1" />
            <p className="text-xs opacity-75">Avg. Fee</p>
            <p className="text-xl font-bold">₹{avgFee}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
            <TrendingUp className="h-5 w-5 mb-1" />
            <p className="text-xs opacity-75">Popular</p>
            <p className="text-xl font-bold">{cards.filter(c => c.is_featured).length}</p>
          </div>
        </div>
      </div>
      
      <div className="p-6">
        <div className="grid md:grid-cols-3 gap-6">
          {cards.map(card => (
            <div
              key={card.id}
              className="border border-slate-200 rounded-lg p-4 hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer"
              onClick={() => navigate(`/cards/${card.id}`)}
              data-testid={`bank-card-${card.id}`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-slate-900 mb-1">{card.name}</h3>
                  <span className="badge-neutral text-xs">{card.card_type}</span>
                </div>
                {card.is_featured && (
                  <span className="badge-success text-xs">Featured</span>
                )}
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Annual Fee</span>
                  <span className="font-semibold">₹{card.annual_fee}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Rating</span>
                  <span className="font-semibold text-emerald-600">{card.rating.toFixed(1)} ⭐</span>
                </div>
              </div>
              
              <div className="bg-emerald-50 rounded-lg p-2 mb-3">
                <p className="text-xs text-emerald-700 font-semibold">{card.rewards_type}</p>
              </div>
              
              <button className="btn-secondary w-full text-sm py-2">
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BankOffersPage;