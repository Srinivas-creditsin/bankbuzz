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

    // Track comparison event
    axios.post(`${API}/analytics/track`, { 
      event: 'comparison', 
      extra_data: { card_ids: selectedCards.map(c => c.id) } 
    }).catch(() => {});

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

            {/* AI Report Generator */}
            {selectedCards.length >= 2 && (
              <div className="p-6 border-t border-slate-200" data-testid="ai-report-section">
                <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
                      <Brain className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">AI-Powered Comparison Report</h3>
                      <p className="text-sm text-slate-600">Get personalized insights powered by AI</p>
                    </div>
                  </div>

                  {/* Preferences */}
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Spend</label>
                      <select
                        value={reportPreferences.monthly_spend}
                        onChange={(e) => setReportPreferences({...reportPreferences, monthly_spend: parseInt(e.target.value)})}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      >
                        <option value={25000}>₹25,000</option>
                        <option value={50000}>₹50,000</option>
                        <option value={100000}>₹1,00,000</option>
                        <option value={200000}>₹2,00,000+</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Primary Use</label>
                      <select
                        value={reportPreferences.primary_use}
                        onChange={(e) => setReportPreferences({...reportPreferences, primary_use: e.target.value})}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                      >
                        <option value="general">General</option>
                        <option value="travel">Travel</option>
                        <option value="shopping">Shopping</option>
                        <option value="fuel">Fuel</option>
                        <option value="dining">Dining</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Preferences</label>
                      <div className="flex gap-2 flex-wrap">
                        {['travel', 'cashback', 'rewards'].map(pref => (
                          <label key={pref} className="flex items-center gap-1 text-sm">
                            <input
                              type="checkbox"
                              checked={reportPreferences[pref]}
                              onChange={(e) => setReportPreferences({...reportPreferences, [pref]: e.target.checked})}
                              className="rounded"
                            />
                            {pref.charAt(0).toUpperCase() + pref.slice(1)}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={generateAIReport}
                    disabled={generatingReport}
                    className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                    data-testid="generate-report-btn"
                  >
                    {generatingReport ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Generating AI Report...
                      </>
                    ) : (
                      <>
                        <FileText className="h-5 w-5" />
                        Generate AI Comparison Report
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI Report Display */}
        {aiReport && (
          <div className="mt-8 bg-white rounded-xl shadow-sm p-6" data-testid="ai-report-display">
            <div className="flex items-center gap-3 mb-6">
              <Brain className="h-6 w-6 text-purple-600" />
              <h2 className="text-2xl font-bold text-slate-900">AI Comparison Report</h2>
            </div>

            {/* Summary */}
            {aiReport.summary && (
              <div className="mb-6 p-4 bg-purple-50 rounded-xl">
                <h3 className="font-semibold mb-2">Summary</h3>
                <p className="text-slate-700">{aiReport.summary}</p>
              </div>
            )}

            {/* Recommendation */}
            {aiReport.recommendation && (
              <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <h3 className="font-semibold text-emerald-800 mb-2 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Our Recommendation
                </h3>
                <p className="text-emerald-700">{aiReport.recommendation}</p>
              </div>
            )}

            {/* Card Analyses */}
            {aiReport.card_analyses && Array.isArray(aiReport.card_analyses) && (
              <div className="mb-6">
                <h3 className="font-semibold mb-4">Card-by-Card Analysis</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {aiReport.card_analyses.map((analysis, i) => (
                    <div key={i} className="border border-slate-200 rounded-xl p-4">
                      <h4 className="font-semibold mb-2">{analysis.card_name || `Card ${i+1}`}</h4>
                      {analysis.pros && (
                        <div className="mb-2">
                          <p className="text-sm font-medium text-emerald-600">Pros:</p>
                          <ul className="text-sm text-slate-600 list-disc ml-4">
                            {(Array.isArray(analysis.pros) ? analysis.pros : [analysis.pros]).map((pro, j) => (
                              <li key={j}>{pro}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {analysis.cons && (
                        <div>
                          <p className="text-sm font-medium text-red-600">Cons:</p>
                          <ul className="text-sm text-slate-600 list-disc ml-4">
                            {(Array.isArray(analysis.cons) ? analysis.cons : [analysis.cons]).map((con, j) => (
                              <li key={j}>{con}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Final Verdict */}
            {aiReport.final_verdict && (
              <div className="p-4 bg-slate-100 rounded-xl">
                <h3 className="font-semibold mb-2">Final Verdict</h3>
                <p className="text-slate-700">{aiReport.final_verdict}</p>
              </div>
            )}

            {/* Raw report fallback */}
            {aiReport.raw_report && (
              <div className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap text-slate-600">{aiReport.raw_report}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ComparePage;