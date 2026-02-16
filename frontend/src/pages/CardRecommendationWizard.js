import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CardRecommendationWizard = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({
    primary_usage: '',
    monthly_spend: '',
    credit_score: '',
    annual_fee_preference: '',
    preferred_benefits: []
  });
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    if (step < 5) {
      setStep(step + 1);
    } else {
      generateRecommendations();
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const toggleBenefit = (benefit) => {
    const current = answers.preferred_benefits;
    if (current.includes(benefit)) {
      setAnswers({ ...answers, preferred_benefits: current.filter(b => b !== benefit) });
    } else {
      setAnswers({ ...answers, preferred_benefits: [...current, benefit] });
    }
  };

  const generateRecommendations = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/cards`);
      let cards = response.data;

      // Filter based on answers
      if (answers.primary_usage === 'Travel') {
        cards = cards.filter(c => c.card_type === 'Travel' || c.card_type === 'Premium');
      } else if (answers.primary_usage === 'Shopping') {
        cards = cards.filter(c => c.card_type === 'Cashback' || c.card_type === 'Rewards');
      } else if (answers.primary_usage === 'Dining') {
        cards = cards.filter(c => c.card_type === 'Cashback' || c.card_type === 'Rewards');
      }

      if (answers.annual_fee_preference === 'Zero') {
        cards = cards.filter(c => c.annual_fee === 0);
      } else if (answers.annual_fee_preference === 'Low') {
        cards = cards.filter(c => c.annual_fee <= 1000);
      }

      if (answers.credit_score === 'Excellent') {
        cards = cards.filter(c => c.credit_score_required >= 750);
      } else if (answers.credit_score === 'Good') {
        cards = cards.filter(c => c.credit_score_required <= 750);
      } else if (answers.credit_score === 'Fair') {
        cards = cards.filter(c => c.credit_score_required <= 700);
      }

      // Sort by rating
      cards.sort((a, b) => b.rating - a.rating);
      
      setRecommendations(cards.slice(0, 3));
      setStep(6);
    } catch (error) {
      toast.error('Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 py-12" data-testid="card-wizard">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full mb-4">
            <Sparkles className="h-5 w-5" />
            <span className="font-semibold">Smart Card Finder</span>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-3">
            Find Your Perfect Credit Card
          </h1>
          <p className="text-lg text-slate-600">
            Answer a few questions and we'll recommend the best cards for you
          </p>
        </div>

        {step < 6 && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-slate-600">Question {step} of 5</span>
              <span className="text-sm font-medium text-emerald-600">{Math.round((step / 5) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div 
                className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(step / 5) * 100}%` }}
              ></div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {step === 1 && (
            <Step1 answers={answers} setAnswers={setAnswers} />
          )}
          {step === 2 && (
            <Step2 answers={answers} setAnswers={setAnswers} />
          )}
          {step === 3 && (
            <Step3 answers={answers} setAnswers={setAnswers} />
          )}
          {step === 4 && (
            <Step4 answers={answers} setAnswers={setAnswers} />
          )}
          {step === 5 && (
            <Step5 answers={answers} toggleBenefit={toggleBenefit} />
          )}
          {step === 6 && (
            <Results recommendations={recommendations} navigate={navigate} />
          )}

          {step < 6 && (
            <div className="flex justify-between mt-8">
              <button
                onClick={handleBack}
                disabled={step === 1}
                className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                data-testid="back-btn"
              >
                <ArrowLeft className="h-5 w-5" />
                Back
              </button>
              <button
                onClick={handleNext}
                disabled={loading || !isStepValid(step, answers)}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                data-testid="next-btn"
              >
                {step === 5 ? (loading ? 'Finding...' : 'Find My Cards') : 'Next'}
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const isStepValid = (step, answers) => {
  switch (step) {
    case 1:
      return answers.primary_usage !== '';
    case 2:
      return answers.monthly_spend !== '';
    case 3:
      return answers.credit_score !== '';
    case 4:
      return answers.annual_fee_preference !== '';
    case 5:
      return true;
    default:
      return false;
  }
};

const Step1 = ({ answers, setAnswers }) => (
  <div data-testid="step-1">
    <h2 className="text-2xl font-bold text-slate-900 mb-6">What will you primarily use this card for?</h2>
    <div className="grid md:grid-cols-2 gap-4">
      {['Travel', 'Shopping', 'Dining', 'Everyday Expenses'].map(option => (
        <OptionCard
          key={option}
          label={option}
          selected={answers.primary_usage === option}
          onClick={() => setAnswers({ ...answers, primary_usage: option })}
        />
      ))}
    </div>
  </div>
);

const Step2 = ({ answers, setAnswers }) => (
  <div data-testid="step-2">
    <h2 className="text-2xl font-bold text-slate-900 mb-6">What's your approximate monthly spend?</h2>
    <div className="grid md:grid-cols-2 gap-4">
      {['Under ₹20,000', '₹20,000 - ₹50,000', '₹50,000 - ₹1,00,000', 'Above ₹1,00,000'].map(option => (
        <OptionCard
          key={option}
          label={option}
          selected={answers.monthly_spend === option}
          onClick={() => setAnswers({ ...answers, monthly_spend: option })}
        />
      ))}
    </div>
  </div>
);

const Step3 = ({ answers, setAnswers }) => (
  <div data-testid="step-3">
    <h2 className="text-2xl font-bold text-slate-900 mb-6">What's your credit score range?</h2>
    <div className="grid md:grid-cols-2 gap-4">
      {[
        { label: 'Excellent (750+)', value: 'Excellent' },
        { label: 'Good (700-749)', value: 'Good' },
        { label: 'Fair (650-699)', value: 'Fair' },
        { label: 'Not Sure', value: 'Not Sure' }
      ].map(option => (
        <OptionCard
          key={option.value}
          label={option.label}
          selected={answers.credit_score === option.value}
          onClick={() => setAnswers({ ...answers, credit_score: option.value })}
        />
      ))}
    </div>
  </div>
);

const Step4 = ({ answers, setAnswers }) => (
  <div data-testid="step-4">
    <h2 className="text-2xl font-bold text-slate-900 mb-6">What's your annual fee preference?</h2>
    <div className="grid md:grid-cols-2 gap-4">
      {[
        { label: 'Zero Annual Fee', value: 'Zero' },
        { label: 'Low Fee (Under ₹1,000)', value: 'Low' },
        { label: 'Moderate (₹1,000 - ₹5,000)', value: 'Moderate' },
        { label: 'Premium (₹5,000+)', value: 'Premium' }
      ].map(option => (
        <OptionCard
          key={option.value}
          label={option.label}
          selected={answers.annual_fee_preference === option.value}
          onClick={() => setAnswers({ ...answers, annual_fee_preference: option.value })}
        />
      ))}
    </div>
  </div>
);

const Step5 = ({ answers, toggleBenefit }) => (
  <div data-testid="step-5">
    <h2 className="text-2xl font-bold text-slate-900 mb-6">Which benefits are most important to you?</h2>
    <p className="text-slate-600 mb-6">Select all that apply</p>
    <div className="grid md:grid-cols-2 gap-4">
      {[
        'Airport Lounge Access',
        'Cashback on Shopping',
        'Travel Insurance',
        'Fuel Surcharge Waiver',
        'Dining Discounts',
        'Reward Points'
      ].map(benefit => (
        <MultiOptionCard
          key={benefit}
          label={benefit}
          selected={answers.preferred_benefits.includes(benefit)}
          onClick={() => toggleBenefit(benefit)}
        />
      ))}
    </div>
  </div>
);

const Results = ({ recommendations, navigate }) => (
  <div data-testid="results">
    <div className="text-center mb-8">
      <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
      <h2 className="text-3xl font-bold text-slate-900 mb-3">Your Perfect Matches!</h2>
      <p className="text-lg text-slate-600">
        Based on your preferences, here are the top {recommendations.length} cards for you
      </p>
    </div>

    {recommendations.length === 0 ? (
      <div className="text-center py-8">
        <p className="text-slate-600 mb-4">No exact matches found. Try adjusting your preferences.</p>
        <button onClick={() => window.location.reload()} className="btn-primary">
          Start Over
        </button>
      </div>
    ) : (
      <div className="space-y-6">
        {recommendations.map((card, index) => (
          <div
            key={card.id}
            className="border-2 border-emerald-200 rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer"
            onClick={() => navigate(`/cards/${card.id}`)}
            data-testid={`recommendation-${index}`}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                {index === 0 && (
                  <span className="bg-emerald-500 text-white px-3 py-1 rounded-full text-sm font-bold mb-2 inline-block">
                    BEST MATCH
                  </span>
                )}
                <h3 className="text-xl font-bold text-slate-900">{card.name}</h3>
                <p className="text-slate-600">{card.bank}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 mb-1">
                  <span className="text-2xl font-bold text-slate-900">{card.rating.toFixed(1)}</span>
                  <span className="text-yellow-400">⭐</span>
                </div>
                <p className="text-sm text-slate-600">{card.review_count} reviews</p>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-sm text-slate-600">Annual Fee</p>
                <p className="text-lg font-bold text-slate-900">₹{card.annual_fee}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Card Type</p>
                <p className="text-lg font-bold text-emerald-600">{card.card_type}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Rewards</p>
                <p className="text-sm font-semibold text-slate-900">{card.rewards_type}</p>
              </div>
            </div>

            <button className="btn-secondary w-full">
              View Full Details
            </button>
          </div>
        ))}

        <div className="text-center pt-6">
          <button
            onClick={() => navigate('/cards')}
            className="text-emerald-600 hover:text-emerald-700 font-semibold"
          >
            View All Credit Cards →
          </button>
        </div>
      </div>
    )}
  </div>
);

const OptionCard = ({ label, selected, onClick }) => (
  <div
    onClick={onClick}
    className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
      selected
        ? 'border-emerald-500 bg-emerald-50'
        : 'border-slate-200 hover:border-emerald-300'
    }`}
    data-testid={`option-${label.replace(/\s+/g, '-').toLowerCase()}`}
  >
    <div className="flex items-center gap-3">
      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
        selected ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'
      }`}>
        {selected && <CheckCircle className="h-4 w-4 text-white" />}
      </div>
      <span className="font-semibold text-slate-900">{label}</span>
    </div>
  </div>
);

const MultiOptionCard = ({ label, selected, onClick }) => (
  <div
    onClick={onClick}
    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
      selected
        ? 'border-emerald-500 bg-emerald-50'
        : 'border-slate-200 hover:border-emerald-300'
    }`}
    data-testid={`multi-option-${label.replace(/\s+/g, '-').toLowerCase()}`}
  >
    <div className="flex items-center gap-3">
      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
        selected ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'
      }`}>
        {selected && <CheckCircle className="h-4 w-4 text-white" />}
      </div>
      <span className="text-sm font-semibold text-slate-900">{label}</span>
    </div>
  </div>
);

export default CardRecommendationWizard;