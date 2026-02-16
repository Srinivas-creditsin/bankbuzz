import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, SlidersHorizontal, X } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CardsPage = () => {
  const [cards, setCards] = useState([]);
  const [filteredCards, setFilteredCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    bank: 'all',
    cardType: 'all',
    maxFee: 100000,
    minRating: 0
  });
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  const banks = ['all', 'HDFC Bank', 'SBI', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'American Express', 'IndusInd Bank', 'Standard Chartered Bank', 'YES Bank'];
  const cardTypes = ['all', 'Premium', 'Travel', 'Cashback', 'Rewards', 'Business'];

  useEffect(() => {
    fetchCards();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [cards, searchTerm, filters]);

  const fetchCards = async () => {
    try {
      const response = await axios.get(`${API}/cards`);
      setCards(response.data);
    } catch (error) {
      toast.error('Failed to load cards');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...cards];

    if (searchTerm) {
      result = result.filter(card => 
        card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.bank.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filters.bank !== 'all') {
      result = result.filter(card => card.bank === filters.bank);
    }

    if (filters.cardType !== 'all') {
      result = result.filter(card => card.card_type === filters.cardType);
    }

    result = result.filter(card => card.annual_fee <= filters.maxFee);
    result = result.filter(card => card.rating >= filters.minRating);

    setFilteredCards(result);
  };

  const resetFilters = () => {
    setFilters({
      bank: 'all',
      cardType: 'all',
      maxFee: 100000,
      minRating: 0
    });
    setSearchTerm('');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="cards-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4" data-testid="cards-page-title">
            Browse Credit Cards
          </h1>
          <p className="text-lg text-slate-600">
            Explore {cards.length} credit cards from top Indian banks
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search by card name or bank..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                data-testid="search-input"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-outline flex items-center gap-2"
              data-testid="toggle-filters-btn"
            >
              <SlidersHorizontal className="h-5 w-5" />
              Filters
            </button>
          </div>

          {showFilters && (
            <div className="mt-6 pt-6 border-t border-slate-200" data-testid="filters-panel">
              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Bank</label>
                  <select
                    value={filters.bank}
                    onChange={(e) => setFilters({ ...filters, bank: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    data-testid="bank-filter"
                  >
                    {banks.map(bank => (
                      <option key={bank} value={bank}>
                        {bank === 'all' ? 'All Banks' : bank}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Card Type</label>
                  <select
                    value={filters.cardType}
                    onChange={(e) => setFilters({ ...filters, cardType: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    data-testid="card-type-filter"
                  >
                    {cardTypes.map(type => (
                      <option key={type} value={type}>
                        {type === 'all' ? 'All Types' : type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Max Annual Fee: ₹{filters.maxFee}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="15000"
                    step="500"
                    value={filters.maxFee}
                    onChange={(e) => setFilters({ ...filters, maxFee: parseInt(e.target.value) })}
                    className="w-full"
                    data-testid="max-fee-filter"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Min Rating: {filters.minRating}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="5"
                    step="0.5"
                    value={filters.minRating}
                    onChange={(e) => setFilters({ ...filters, minRating: parseFloat(e.target.value) })}
                    className="w-full"
                    data-testid="min-rating-filter"
                  />
                </div>
              </div>

              <button
                onClick={resetFilters}
                className="mt-4 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                data-testid="reset-filters-btn"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-xl p-6 shimmer h-64"></div>
            ))}
          </div>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-16" data-testid="no-results">
            <p className="text-xl text-slate-600 mb-4">No cards found matching your criteria</p>
            <button onClick={resetFilters} className="btn-primary">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6" data-testid="cards-grid">
            {filteredCards.map(card => (
              <CardItem key={card.id} card={card} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const CardItem = ({ card }) => {
  const navigate = useNavigate();

  return (
    <div
      className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-lg transition-all cursor-pointer card-hover"
      onClick={() => navigate(`/cards/${card.id}`)}
      data-testid={`card-item-${card.id}`}
    >
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">{card.name}</h3>
            <p className="text-sm text-slate-600">{card.bank}</p>
          </div>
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

        <div className="flex gap-2 mb-4">
          <span className="badge-neutral">{card.card_type}</span>
          {card.is_featured && <span className="badge-success">Featured</span>}
        </div>

        <button className="btn-secondary w-full" data-testid={`view-card-btn-${card.id}`}>
          View Details
        </button>
      </div>
    </div>
  );
};

export default CardsPage;