import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Star, Heart, ExternalLink, Shield, Gift, TrendingUp, Check, User, Share2, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';
import ApplicationFormModal from '../components/ApplicationFormModal';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Social Share Component
const SocialShare = ({ card }) => {
  const [copied, setCopied] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const shareUrl = `${window.location.origin}/cards/${card.id}`;
  const shareText = `Check out ${card.name} by ${card.bank} - ${card.rewards_rate} rewards! Compare credit cards on BankBuzz.in`;
  
  const shareLinks = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
      // Track share activity
      axios.post(`${API}/analytics/track`, { event: 'card_shared', card_id: card.id, method: 'copy_link' }).catch(() => {});
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  const handleShare = (platform) => {
    window.open(shareLinks[platform], '_blank', 'width=600,height=400');
    setShowDropdown(false);
    // Track share activity
    axios.post(`${API}/analytics/track`, { event: 'card_shared', card_id: card.id, method: platform }).catch(() => {});
  };

  // Try native share on mobile
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: card.name, text: shareText, url: shareUrl });
        axios.post(`${API}/analytics/track`, { event: 'card_shared', card_id: card.id, method: 'native' }).catch(() => {});
      } catch (err) {
        if (err.name !== 'AbortError') setShowDropdown(true);
      }
    } else {
      setShowDropdown(!showDropdown);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={handleNativeShare}
        className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        data-testid="share-btn"
      >
        <Share2 className="h-5 w-5" />
        Share
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50" data-testid="share-dropdown">
          <button onClick={() => handleShare('whatsapp')} className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center gap-3">
            <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            WhatsApp
          </button>
          <button onClick={() => handleShare('facebook')} className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center gap-3">
            <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            Facebook
          </button>
          <button onClick={() => handleShare('twitter')} className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center gap-3">
            <svg className="h-5 w-5 text-slate-900" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            X (Twitter)
          </button>
          <button onClick={() => handleShare('linkedin')} className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center gap-3">
            <svg className="h-5 w-5 text-blue-700" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            LinkedIn
          </button>
          <button onClick={() => handleShare('telegram')} className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center gap-3">
            <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
            Telegram
          </button>
          <hr className="my-2" />
          <button onClick={copyLink} className="w-full px-4 py-2 text-left hover:bg-slate-50 flex items-center gap-3">
            {copied ? <CheckCircle className="h-5 w-5 text-green-500" /> : <Copy className="h-5 w-5 text-slate-500" />}
            {copied ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      )}
    </div>
  );
};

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
      // Track card view
      axios.post(`${API}/analytics/track`, { event: 'card_view', card_id: cardId }).catch(() => {});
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
        // Track favorite add
        axios.post(`${API}/analytics/track`, { event: 'favorite_added', card_id: cardId }).catch(() => {});
      }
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
              <div className="flex items-center gap-2">
                <SocialShare card={card} />
                <button
                  onClick={toggleFavorite}
                  className="p-3 hover:bg-slate-100 rounded-full transition-colors"
                  data-testid="favorite-btn"
                >
                  <Heart className={`h-6 w-6 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
                </button>
              </div>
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