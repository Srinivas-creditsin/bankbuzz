import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Star, Heart, ExternalLink, Shield, Gift, TrendingUp, Check, User } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';
import ApplicationFormModal from '../components/ApplicationFormModal';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CardDetailPage = () => {
  const { cardId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [card, setCard] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, title: '', comment: '' });

  useEffect(() => {
    fetchCardDetails();
    fetchReviews();
  }, [cardId]);

  useEffect(() => {
    if (user && user.favorites && card) {
      setIsFavorite(user.favorites.includes(card.id));
    }
  }, [user, card]);

  const fetchCardDetails = async () => {
    try {
      const response = await axios.get(`${API}/cards/${cardId}`);
      setCard(response.data);
    } catch (error) {
      toast.error('Failed to load card details');
      navigate('/cards');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API}/reviews/${cardId}`);
      setReviews(response.data);
    } catch (error) {
      console.error('Failed to load reviews', error);
    }
  };

  const toggleFavorite = async () => {
    if (!user) {
      toast.error('Please login to save favorites');
      navigate('/login');
      return;
    }

    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${cardId}`);
        toast.success('Removed from favorites');
      } else {
        await axios.post(`${API}/favorites/${cardId}`);
        toast.success('Added to favorites');
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      toast.error('Failed to update favorites');
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to post a review');
      navigate('/login');
      return;
    }

    try {
      await axios.post(`${API}/reviews`, {
        card_id: cardId,
        ...reviewData
      });
      toast.success('Review submitted successfully');
      setShowReviewForm(false);
      setReviewData({ rating: 5, title: '', comment: '' });
      fetchReviews();
      fetchCardDetails();
    } catch (error) {
      toast.error('Failed to submit review');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl p-6 shimmer h-96"></div>
        </div>
      </div>
    );
  }

  if (!card) return null;

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="card-detail-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2" data-testid="card-name">
                  {card.name}
                </h1>
                <p className="text-xl text-slate-600">{card.bank}</p>
              </div>
              <button
                onClick={toggleFavorite}
                className="p-3 hover:bg-slate-100 rounded-full transition-colors"
                data-testid="favorite-btn"
              >
                <Heart className={`h-6 w-6 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 mb-6">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${i < Math.floor(card.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`}
                  />
                ))}
                <span className="ml-2 text-slate-600">
                  {card.rating.toFixed(1)} ({card.review_count} reviews)
                </span>
              </div>
              <span className="badge-neutral">{card.card_type}</span>
              {card.is_featured && <span className="badge-success">Featured</span>}
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600 mb-1">Annual Fee</p>
                <p className="text-2xl font-bold text-slate-900">₹{card.annual_fee}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600 mb-1">Joining Fee</p>
                <p className="text-2xl font-bold text-slate-900">₹{card.joining_fee}</p>
              </div>
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-600 mb-1">Interest Rate</p>
                <p className="text-2xl font-bold text-slate-900">{card.interest_rate}% p.m.</p>
              </div>
            </div>

            <a
              href={card.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex items-center gap-2 mr-3"
              data-testid="apply-external-btn"
            >
              Bank Website <ExternalLink className="h-5 w-5" />
            </a>
            <button
              onClick={() => setShowApplicationModal(true)}
              className="btn-secondary inline-flex items-center gap-2"
              data-testid="apply-now-btn"
            >
              Apply Now via BankBuzz
            </button>
          </div>
        </div>

      {/* Application Modal */}
      {card && (
        <ApplicationFormModal 
          card={card}
          isOpen={showApplicationModal}
          onClose={() => setShowApplicationModal(false)}
        />
      )}

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6" data-testid="rewards-section">
            <div className="flex items-center gap-3 mb-4">
              <Gift className="h-6 w-6 text-emerald-500" />
              <h2 className="text-xl font-bold">Rewards & Benefits</h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-slate-600">Rewards Type</p>
                <p className="font-semibold text-emerald-600">{card.rewards_type}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Rewards Rate</p>
                <p className="font-semibold">{card.rewards_rate}</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Welcome Bonus</p>
                <p className="font-semibold">{card.welcome_bonus}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6" data-testid="requirements-section">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="h-6 w-6 text-blue-500" />
              <h2 className="text-xl font-bold">Requirements</h2>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-slate-600">Credit Score Required</p>
                <p className="font-semibold">{card.credit_score_required}+</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6" data-testid="benefits-section">
          <h2 className="text-xl font-bold mb-4">Key Benefits</h2>
          <ul className="grid md:grid-cols-2 gap-3">
            {card.benefits.map((benefit, index) => (
              <li key={index} className="flex items-start gap-2">
                <Check className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6" data-testid="features-section">
          <h2 className="text-xl font-bold mb-4">Features</h2>
          <ul className="grid md:grid-cols-2 gap-3">
            {card.features.map((feature, index) => (
              <li key={index} className="flex items-start gap-2">
                <Check className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6" data-testid="eligibility-section">
          <h2 className="text-xl font-bold mb-4">Eligibility Criteria</h2>
          <ul className="space-y-2">
            {card.eligibility.map((criteria, index) => (
              <li key={index} className="flex items-start gap-2">
                <Check className="h-5 w-5 text-purple-500 mt-0.5 flex-shrink-0" />
                <span>{criteria}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6" data-testid="reviews-section">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">User Reviews ({reviews.length})</h2>
            <button
              onClick={() => setShowReviewForm(true)}
              className="btn-primary"
              data-testid="write-review-btn"
            >
              Write a Review
            </button>
          </div>

          {showReviewForm && (
            <form onSubmit={submitReview} className="mb-6 p-4 bg-slate-50 rounded-lg" data-testid="review-form">
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(rating => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => setReviewData({ ...reviewData, rating })}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${rating <= reviewData.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
                <input
                  type="text"
                  value={reviewData.title}
                  onChange={(e) => setReviewData({ ...reviewData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  required
                  data-testid="review-title-input"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">Review</label>
                <textarea
                  value={reviewData.comment}
                  onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  rows="4"
                  required
                  data-testid="review-comment-input"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary" data-testid="submit-review-btn">
                  Submit Review
                </button>
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="btn-outline"
                  data-testid="cancel-review-btn"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {reviews.length === 0 ? (
            <p className="text-slate-600 text-center py-8" data-testid="no-reviews">
              No reviews yet. Be the first to review this card!
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map(review => (
                <div key={review.id} className="border-b border-slate-200 pb-4 last:border-0" data-testid={`review-${review.id}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <User className="h-5 w-5 text-slate-400" />
                      <span className="font-medium">{review.user_name}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <h4 className="font-semibold mb-1">{review.title}</h4>
                  <p className="text-slate-600">{review.comment}</p>
                  <p className="text-sm text-slate-400 mt-2">
                    {new Date(review.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CardDetailPage;