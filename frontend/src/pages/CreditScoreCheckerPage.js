import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Brain, TrendingUp, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CreditScoreCheckerPage = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    age: 30,
    monthly_income: 50000,
    existing_loans: 0,
    credit_cards_count: 1,
    payment_history: 'good',
    employment_type: 'salaried',
    years_employed: 3,
    existing_emi: 0
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post(`${API}/ai/credit-score-check`, formData);
      setResult(response.data.analysis);
      toast.success('Credit score analysis complete!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (category) => {
    const colors = {
      'Excellent': 'text-emerald-600 bg-emerald-100',
      'Good': 'text-blue-600 bg-blue-100',
      'Fair': 'text-yellow-600 bg-yellow-100',
      'Poor': 'text-red-600 bg-red-100'
    };
    return colors[category] || 'text-slate-600 bg-slate-100';
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full mb-4">
            <Brain className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4" data-testid="credit-score-title">
            AI Credit Score Checker
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Get an instant AI-powered estimate of your credit score based on your financial profile. 
            Powered by advanced AI to provide personalized insights.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="bg-white rounded-2xl shadow-sm p-8" data-testid="credit-score-form">
            <h2 className="text-xl font-bold mb-6">Enter Your Financial Details</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Age</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                    min="18"
                    max="80"
                    required
                    data-testid="input-age"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Income (₹)</label>
                  <input
                    type="number"
                    value={formData.monthly_income}
                    onChange={(e) => setFormData({...formData, monthly_income: parseFloat(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                    min="10000"
                    required
                    data-testid="input-income"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Existing Loans</label>
                  <input
                    type="number"
                    value={formData.existing_loans}
                    onChange={(e) => setFormData({...formData, existing_loans: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                    min="0"
                    data-testid="input-loans"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Credit Cards Owned</label>
                  <input
                    type="number"
                    value={formData.credit_cards_count}
                    onChange={(e) => setFormData({...formData, credit_cards_count: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                    min="0"
                    data-testid="input-cards"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Payment History</label>
                <select
                  value={formData.payment_history}
                  onChange={(e) => setFormData({...formData, payment_history: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                  data-testid="input-payment-history"
                >
                  <option value="excellent">Excellent - Never missed a payment</option>
                  <option value="good">Good - Rarely missed payments</option>
                  <option value="fair">Fair - Occasional delays</option>
                  <option value="poor">Poor - Frequent defaults</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Employment Type</label>
                <select
                  value={formData.employment_type}
                  onChange={(e) => setFormData({...formData, employment_type: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                  data-testid="input-employment"
                >
                  <option value="salaried">Salaried</option>
                  <option value="self-employed">Self Employed</option>
                  <option value="business">Business Owner</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Years Employed</label>
                  <input
                    type="number"
                    value={formData.years_employed}
                    onChange={(e) => setFormData({...formData, years_employed: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                    min="0"
                    data-testid="input-years-employed"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Monthly EMI (₹)</label>
                  <input
                    type="number"
                    value={formData.existing_emi}
                    onChange={(e) => setFormData({...formData, existing_emi: parseFloat(e.target.value)})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                    min="0"
                    data-testid="input-emi"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                data-testid="check-score-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain className="h-5 w-5" />
                    Check My Credit Score
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Results */}
          <div className="bg-white rounded-2xl shadow-sm p-8" data-testid="credit-score-results">
            <h2 className="text-xl font-bold mb-6">Your Credit Score Analysis</h2>
            
            {!result && !loading && (
              <div className="text-center py-12 text-slate-500">
                <TrendingUp className="h-16 w-16 mx-auto mb-4 text-slate-300" />
                <p>Fill in your details and click "Check My Credit Score" to get your AI-powered analysis</p>
              </div>
            )}

            {loading && (
              <div className="text-center py-12">
                <Loader2 className="h-16 w-16 mx-auto mb-4 text-purple-500 animate-spin" />
                <p className="text-slate-600">AI is analyzing your financial profile...</p>
              </div>
            )}

            {result && (
              <div className="space-y-6">
                {/* Score Display */}
                {result.estimated_score_range && (
                  <div className="text-center p-6 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl">
                    <p className="text-sm text-slate-600 mb-2">Estimated Credit Score</p>
                    <p className="text-4xl font-bold text-slate-900 mb-2" data-testid="score-range">
                      {result.estimated_score_range}
                    </p>
                    <span className={`inline-block px-4 py-1 rounded-full text-sm font-semibold ${getScoreColor(result.category)}`}>
                      {result.category}
                    </span>
                  </div>
                )}

                {/* Factors */}
                {result.factors && (
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-yellow-500" />
                      Key Factors
                    </h3>
                    <ul className="space-y-2">
                      {(Array.isArray(result.factors) ? result.factors : [result.factors]).map((factor, i) => (
                        <li key={i} className="flex items-start gap-2 text-slate-600">
                          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full mt-2"></span>
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Recommendations */}
                {result.recommendations && (
                  <div>
                    <h3 className="font-semibold mb-3 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-emerald-500" />
                      Recommendations
                    </h3>
                    <ul className="space-y-2">
                      {(Array.isArray(result.recommendations) ? result.recommendations : [result.recommendations]).map((rec, i) => (
                        <li key={i} className="flex items-start gap-2 text-slate-600">
                          <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Eligible Card Types */}
                {result.eligible_card_types && (
                  <div className="border-t border-slate-200 pt-4">
                    <h3 className="font-semibold mb-3">Cards You May Qualify For</h3>
                    <div className="flex flex-wrap gap-2">
                      {(Array.isArray(result.eligible_card_types) ? result.eligible_card_types : [result.eligible_card_types]).map((type, i) => (
                        <span key={i} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Raw analysis fallback */}
                {result.raw_analysis && (
                  <div className="prose prose-sm max-w-none">
                    <p className="whitespace-pre-wrap text-slate-600">{result.raw_analysis}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-xl text-center">
          <p className="text-sm text-yellow-800">
            <strong>Disclaimer:</strong> This is an AI-powered estimate based on the information provided. 
            For your actual credit score, please check with CIBIL, Experian, or other credit bureaus.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CreditScoreCheckerPage;
