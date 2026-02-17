import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, Plus, X, ArrowRight, Brain, Loader2, FileText, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ComparePage = () => {
  const [allCards, setAllCards] = useState([]);
  const [selectedCards, setSelectedCards] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [aiReport, setAiReport] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportPreferences, setReportPreferences] = useState({
    monthly_spend: 50000,
    primary_use: 'general',
    travel: false,
    cashback: false,
    rewards: true
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      const response = await axios.get(`${API}/cards`);
      setAllCards(response.data);
    } catch (error) {
      toast.error('Failed to load cards');
    }
  };

  const addCard = (card) => {
    if (selectedCards.length >= 3) {
      toast.error('You can compare up to 3 cards at a time');
      return;
    }
    if (selectedCards.find(c => c.id === card.id)) {
      toast.error('Card already added');
      return;
    }
    setSelectedCards([...selectedCards, card]);
    setShowSearch(false);
    setSearchTerm('');
    setAiReport(null);
  };

  const removeCard = (cardId) => {
    setSelectedCards(selectedCards.filter(c => c.id !== cardId));
    setAiReport(null);
  };

  const generateAIReport = async () => {
    if (selectedCards.length < 2) {
      toast.error('Select at least 2 cards to generate a comparison report');
      return;
    }

    setGeneratingReport(true);
    setAiReport(null);

    try {
      const response = await axios.post(`${API}/ai/comparison-report`, {
        card_ids: selectedCards.map(c => c.id),
        user_preferences: {
          travel: reportPreferences.travel,
          cashback: reportPreferences.cashback,
          rewards: reportPreferences.rewards
        },
        monthly_spend: reportPreferences.monthly_spend,
        primary_use: reportPreferences.primary_use
      });
      setAiReport(response.data.report);
      toast.success('AI comparison report generated!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate report');
    } finally {
      setGeneratingReport(false);
    }
  };

  const filteredCards = allCards.filter(card =>
    card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    card.bank.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="compare-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4" data-testid="compare-title">
            Compare Credit Cards
          </h1>
          <p className="text-lg text-slate-600">
            Compare up to 3 credit cards side-by-side
          </p>
        </div>

        <div className="mb-6">
          <button
            onClick={() => setShowSearch(true)}
            className="btn-primary flex items-center gap-2"
            data-testid="add-card-btn"
            disabled={selectedCards.length >= 3}
          >
            <Plus className="h-5 w-5" />
            Add Card to Compare
          </button>
        </div>

        {showSearch && (
          <div className="mb-6 bg-white rounded-xl shadow-sm p-6" data-testid="search-panel">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Select a Card</h3>
              <button onClick={() => setShowSearch(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search cards..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg"
                data-testid="search-card-input"
              />
            </div>
            <div className="max-h-96 overflow-y-auto space-y-2">
              {filteredCards.map(card => (
                <div
                  key={card.id}
                  className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                  onClick={() => addCard(card)}
                  data-testid={`select-card-${card.id}`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{card.name}</p>
                      <p className="text-sm text-slate-600">{card.bank}</p>
                    </div>
                    <Plus className="h-5 w-5 text-emerald-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedCards.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center" data-testid="empty-state">
            <p className="text-lg text-slate-600 mb-4">
              No cards selected yet. Add cards to start comparing.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-x-auto" data-testid="comparison-table">
            <table className="w-full comparison-table">
              <thead>
                <tr>
                  <th className="text-left p-4 bg-slate-50">Feature</th>
                  {selectedCards.map(card => (
                    <th key={card.id} className="text-left p-4 bg-slate-50" data-testid={`card-header-${card.id}`}>
                      <div>
                        <p className="font-bold">{card.name}</p>
                        <p className="text-sm font-normal text-slate-600">{card.bank}</p>
                        <button
                          onClick={() => removeCard(card.id)}
                          className="mt-2 text-sm text-red-600 hover:text-red-700"
                          data-testid={`remove-card-${card.id}`}
                        >
                          Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="p-4 font-medium text-slate-700">Annual Fee</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">₹{card.annual_fee}</td>
                  ))}
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="p-4 font-medium text-slate-700">Joining Fee</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">₹{card.joining_fee}</td>
                  ))}
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="p-4 font-medium text-slate-700">Interest Rate</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">{card.interest_rate}% p.m.</td>
                  ))}
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="p-4 font-medium text-slate-700">Card Type</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">
                      <span className="badge-neutral">{card.card_type}</span>
                    </td>
                  ))}
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="p-4 font-medium text-slate-700">Rewards Type</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">{card.rewards_type}</td>
                  ))}
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="p-4 font-medium text-slate-700">Rewards Rate</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">{card.rewards_rate}</td>
                  ))}
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="p-4 font-medium text-slate-700">Welcome Bonus</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">{card.welcome_bonus}</td>
                  ))}
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="p-4 font-medium text-slate-700">Credit Score Required</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">{card.credit_score_required}+</td>
                  ))}
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="p-4 font-medium text-slate-700">Rating</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">
                      <span className="text-emerald-600 font-semibold">
                        {card.rating.toFixed(1)} ⭐
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-700">Actions</td>
                  {selectedCards.map(card => (
                    <td key={card.id} className="p-4">
                      <button
                        onClick={() => navigate(`/cards/${card.id}`)}
                        className="btn-secondary text-sm"
                        data-testid={`view-details-${card.id}`}
                      >
                        View Details <ArrowRight className="inline h-4 w-4 ml-1" />
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComparePage;