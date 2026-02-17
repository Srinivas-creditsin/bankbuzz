import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Edit, Trash2, TrendingUp, CreditCard, FileText, Users, X, Upload, Image, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Image Upload Component
const ImageUploader = ({ onUpload, currentUrl, label }) => {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const fullUrl = `${BACKEND_URL}${response.data.url}`;
      onUpload(fullUrl);
      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={currentUrl}
          onChange={(e) => onUpload(e.target.value)}
          className="flex-1 px-4 py-2 border border-slate-200 rounded-lg"
          placeholder="Enter URL or upload image"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-2 transition-colors"
        >
          <Upload className="h-4 w-4" />
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
      {currentUrl && (
        <div className="mt-2">
          <img src={currentUrl} alt="Preview" className="h-20 object-cover rounded border" onError={(e) => e.target.style.display = 'none'} />
        </div>
      )}
    </div>
  );
};

const AdminPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [cards, setCards] = useState([]);
  const [articles, setArticles] = useState([]);
  const [applications, setApplications] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [siteSettings, setSiteSettings] = useState({});
  const [activeTab, setActiveTab] = useState('overview');
  const [showCardForm, setShowCardForm] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [showArticleForm, setShowArticleForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [cardFormData, setCardFormData] = useState({
    name: '',
    bank: '',
    card_type: 'Premium',
    annual_fee: 0,
    joining_fee: 0,
    interest_rate: 3.5,
    credit_score_required: 700,
    rewards_type: '',
    rewards_rate: '',
    welcome_bonus: '',
    benefits: '',
    features: '',
    eligibility: '',
    apply_url: '',
    image_url: '',
    is_featured: false
  });
  const [articleFormData, setArticleFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'Guide',
    image_url: '',
    author: 'BankBuzz Team',
    read_time: 5
  });

  useEffect(() => {
    if (loading) return;
    if (!user || !user.is_admin) {
      navigate('/');
      toast.error('Admin access required');
      return;
    }
    fetchStats();
    fetchCards();
    fetchArticles();
    fetchApplications();
    fetchSubscribers();
    fetchMediaFiles();
    fetchSiteSettings();
  }, [user, loading, navigate]);

  const fetchSiteSettings = async () => {
    try {
      const response = await axios.get(`${API}/admin/site-settings`);
      setSiteSettings(response.data);
    } catch (error) {
      console.error('Failed to load site settings', error);
    }
  };

  const updateSiteSetting = async (key, value) => {
    try {
      await axios.put(`${API}/admin/site-settings`, { key, value });
      setSiteSettings(prev => ({ ...prev, [key]: value }));
      toast.success('Setting updated successfully');
    } catch (error) {
      toast.error('Failed to update setting');
    }
  };

  const fetchMediaFiles = async () => {
    try {
      const response = await axios.get(`${API}/uploads`);
      setMediaFiles(response.data);
    } catch (error) {
      console.error('Failed to load media files', error);
    }
  };

  const handleDeleteMedia = async (filename) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    try {
      await axios.delete(`${API}/uploads/${filename}`);
      toast.success('File deleted');
      fetchMediaFiles();
    } catch (error) {
      toast.error('Failed to delete file');
    }
  };

  const fetchSubscribers = async () => {
    try {
      const response = await axios.get(`${API}/admin/newsletter`);
      setSubscribers(response.data);
    } catch (error) {
      console.error('Failed to load subscribers', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/admin/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load stats', error);
    }
  };

  const fetchCards = async () => {
    try {
      const response = await axios.get(`${API}/cards`);
      setCards(response.data);
    } catch (error) {
      console.error('Failed to load cards', error);
    }
  };

  const fetchArticles = async () => {
    try {
      const response = await axios.get(`${API}/articles`);
      setArticles(response.data);
    } catch (error) {
      console.error('Failed to load articles', error);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await axios.get(`${API}/admin/applications`);
      setApplications(response.data);
    } catch (error) {
      console.error('Failed to load applications', error);
    }
  };

  const handleDeleteCard = async (cardId) => {
    if (!window.confirm('Are you sure you want to delete this card?')) return;

    try {
      await axios.delete(`${API}/cards/${cardId}`);
      toast.success('Card deleted successfully');
      fetchCards();
      fetchStats();
    } catch (error) {
      toast.error('Failed to delete card');
    }
  };

  const handleEditCard = (card) => {
    setEditingCard(card);
    setCardFormData({
      name: card.name,
      bank: card.bank,
      card_type: card.card_type,
      annual_fee: card.annual_fee,
      joining_fee: card.joining_fee,
      interest_rate: card.interest_rate,
      credit_score_required: card.credit_score_required,
      rewards_type: card.rewards_type,
      rewards_rate: card.rewards_rate,
      welcome_bonus: card.welcome_bonus,
      benefits: card.benefits.join('\n'),
      features: card.features.join('\n'),
      eligibility: card.eligibility.join('\n'),
      apply_url: card.apply_url,
      image_url: card.image_url,
      is_featured: card.is_featured
    });
    setShowCardForm(true);
  };

  const handleSubmitCard = async (e) => {
    e.preventDefault();

    const payload = {
      ...cardFormData,
      benefits: cardFormData.benefits.split('\n').filter(b => b.trim()),
      features: cardFormData.features.split('\n').filter(f => f.trim()),
      eligibility: cardFormData.eligibility.split('\n').filter(e => e.trim())
    };

    try {
      if (editingCard) {
        await axios.put(`${API}/cards/${editingCard.id}`, payload);
        toast.success('Card updated successfully');
      } else {
        await axios.post(`${API}/cards`, payload);
        toast.success('Card created successfully');
      }
      setShowCardForm(false);
      setEditingCard(null);
      resetCardForm();
      fetchCards();
      fetchStats();
    } catch (error) {
      toast.error(`Failed to ${editingCard ? 'update' : 'create'} card`);
    }
  };

  const resetCardForm = () => {
    setCardFormData({
      name: '',
      bank: '',
      card_type: 'Premium',
      annual_fee: 0,
      joining_fee: 0,
      interest_rate: 3.5,
      credit_score_required: 700,
      rewards_type: '',
      rewards_rate: '',
      welcome_bonus: '',
      benefits: '',
      features: '',
      eligibility: '',
      apply_url: '',
      image_url: '',
      is_featured: false
    });
  };

  const handleEditArticle = (article) => {
    setEditingArticle(article);
    setArticleFormData({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: article.content,
      category: article.category,
      image_url: article.image_url,
      author: article.author,
      read_time: article.read_time
    });
    setShowArticleForm(true);
  };

  const handleSubmitArticle = async (e) => {
    e.preventDefault();

    try {
      if (editingArticle) {
        await axios.put(`${API}/articles/${editingArticle.id}`, articleFormData);
        toast.success('Article updated successfully');
      } else {
        await axios.post(`${API}/articles`, articleFormData);
        toast.success('Article created successfully');
      }
      setShowArticleForm(false);
      setEditingArticle(null);
      resetArticleForm();
      fetchArticles();
    } catch (error) {
      toast.error(`Failed to ${editingArticle ? 'update' : 'create'} article`);
    }
  };

  const handleDeleteArticle = async (articleId) => {
    if (!window.confirm('Are you sure you want to delete this article?')) return;

    try {
      await axios.delete(`${API}/articles/${articleId}`);
      toast.success('Article deleted successfully');
      fetchArticles();
    } catch (error) {
      toast.error('Failed to delete article');
    }
  };

  const resetArticleForm = () => {
    setArticleFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      category: 'Guide',
      image_url: '',
      author: 'BankBuzz Team',
      read_time: 5
    });
  };

  const exportNewsletterEmails = async () => {
    try {
      const response = await axios.get(`${API}/admin/newsletter`);
      const subscribers = response.data;
      
      // Create CSV content
      const csvContent = subscribers.map(sub => sub.email).join('\n');
      
      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `newsletter_subscribers_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success(`Exported ${subscribers.length} email addresses`);
    } catch (error) {
      toast.error('Failed to export newsletter emails');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user || !user.is_admin) return null;

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="admin-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4" data-testid="admin-title">
            Admin Dashboard
          </h1>
          <p className="text-lg text-slate-600">Manage credit cards, articles, and users</p>
        </div>

        <div className="flex gap-4 mb-6 overflow-x-auto" data-testid="admin-tabs">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              activeTab === 'overview' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
            }`}
            data-testid="overview-tab"
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('cards')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              activeTab === 'cards' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
            }`}
            data-testid="cards-tab"
          >
            Credit Cards
          </button>
          <button
            onClick={() => setActiveTab('applications')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              activeTab === 'applications' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
            }`}
            data-testid="applications-tab"
          >
            Applications
          </button>
          <button
            onClick={() => setActiveTab('articles')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              activeTab === 'articles' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
            }`}
            data-testid="articles-tab"
          >
            Articles
          </button>
          <button
            onClick={() => setActiveTab('newsletter')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              activeTab === 'newsletter' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
            }`}
            data-testid="newsletter-tab"
          >
            Newsletter
          </button>
          <button
            onClick={() => setActiveTab('media')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              activeTab === 'media' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
            }`}
            data-testid="media-tab"
          >
            Media Library
          </button>
          <button
            onClick={() => setActiveTab('site-content')}
            className={`px-6 py-2 rounded-full font-medium transition-colors ${
              activeTab === 'site-content' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
            }`}
            data-testid="site-content-tab"
          >
            Site Content
          </button>
        </div>

        {activeTab === 'overview' && stats && (
          <div data-testid="overview-section">
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-2">
                  <CreditCard className="h-6 w-6 text-emerald-500" />
                  <h3 className="font-semibold">Total Cards</h3>
                </div>
                <p className="text-3xl font-bold text-slate-900">{stats.total_cards}</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Users className="h-6 w-6 text-blue-500" />
                  <h3 className="font-semibold">Total Users</h3>
                </div>
                <p className="text-3xl font-bold text-slate-900">{stats.total_users}</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="h-6 w-6 text-purple-500" />
                  <h3 className="font-semibold">Total Reviews</h3>
                </div>
                <p className="text-3xl font-bold text-slate-900">{stats.total_reviews}</p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-2">
                  <FileText className="h-6 w-6 text-orange-500" />
                  <h3 className="font-semibold">Total Articles</h3>
                </div>
                <p className="text-3xl font-bold text-slate-900">{stats.total_articles}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cards' && (
          <div data-testid="cards-section">
            <div className="mb-6">
              <button
                onClick={() => {
                  resetCardForm();
                  setEditingCard(null);
                  setShowCardForm(true);
                }}
                className="btn-primary flex items-center gap-2"
                data-testid="add-card-btn"
              >
                <Plus className="h-5 w-5" />
                Add New Card
              </button>
            </div>

            {showCardForm && (
              <div className="bg-white rounded-xl shadow-sm p-6 mb-6" data-testid="card-form">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">
                    {editingCard ? 'Edit Card' : 'Add New Card'}
                  </h3>
                  <button onClick={() => setShowCardForm(false)}>
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmitCard} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Card Name *
                      </label>
                      <input
                        type="text"
                        value={cardFormData.name}
                        onChange={(e) => setCardFormData({ ...cardFormData, name: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-name-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Bank *
                      </label>
                      <input
                        type="text"
                        value={cardFormData.bank}
                        onChange={(e) => setCardFormData({ ...cardFormData, bank: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-bank-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Card Type *
                      </label>
                      <select
                        value={cardFormData.card_type}
                        onChange={(e) => setCardFormData({ ...cardFormData, card_type: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        data-testid="card-type-input"
                      >
                        <option value="Premium">Premium</option>
                        <option value="Travel">Travel</option>
                        <option value="Cashback">Cashback</option>
                        <option value="Rewards">Rewards</option>
                        <option value="Business">Business</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Annual Fee (₹) *
                      </label>
                      <input
                        type="number"
                        value={cardFormData.annual_fee}
                        onChange={(e) => setCardFormData({ ...cardFormData, annual_fee: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-annual-fee-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Joining Fee (₹) *
                      </label>
                      <input
                        type="number"
                        value={cardFormData.joining_fee}
                        onChange={(e) => setCardFormData({ ...cardFormData, joining_fee: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-joining-fee-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Interest Rate (% p.m.) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={cardFormData.interest_rate}
                        onChange={(e) => setCardFormData({ ...cardFormData, interest_rate: parseFloat(e.target.value) })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-interest-rate-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Credit Score Required *
                      </label>
                      <input
                        type="number"
                        value={cardFormData.credit_score_required}
                        onChange={(e) => setCardFormData({ ...cardFormData, credit_score_required: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-credit-score-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Rewards Type *
                      </label>
                      <input
                        type="text"
                        value={cardFormData.rewards_type}
                        onChange={(e) => setCardFormData({ ...cardFormData, rewards_type: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-rewards-type-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Rewards Rate *
                      </label>
                      <input
                        type="text"
                        value={cardFormData.rewards_rate}
                        onChange={(e) => setCardFormData({ ...cardFormData, rewards_rate: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-rewards-rate-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Welcome Bonus *
                      </label>
                      <input
                        type="text"
                        value={cardFormData.welcome_bonus}
                        onChange={(e) => setCardFormData({ ...cardFormData, welcome_bonus: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-welcome-bonus-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Apply URL *
                      </label>
                      <input
                        type="url"
                        value={cardFormData.apply_url}
                        onChange={(e) => setCardFormData({ ...cardFormData, apply_url: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="card-apply-url-input"
                      />
                    </div>
                  </div>

                  <ImageUploader
                    label="Card Image *"
                    currentUrl={cardFormData.image_url}
                    onUpload={(url) => setCardFormData({ ...cardFormData, image_url: url })}
                  />

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Benefits (one per line) *
                    </label>
                    <textarea
                      value={cardFormData.benefits}
                      onChange={(e) => setCardFormData({ ...cardFormData, benefits: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                      rows="4"
                      required
                      data-testid="card-benefits-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Features (one per line) *
                    </label>
                    <textarea
                      value={cardFormData.features}
                      onChange={(e) => setCardFormData({ ...cardFormData, features: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                      rows="4"
                      required
                      data-testid="card-features-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Eligibility (one per line) *
                    </label>
                    <textarea
                      value={cardFormData.eligibility}
                      onChange={(e) => setCardFormData({ ...cardFormData, eligibility: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                      rows="4"
                      required
                      data-testid="card-eligibility-input"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cardFormData.is_featured}
                        onChange={(e) => setCardFormData({ ...cardFormData, is_featured: e.target.checked })}
                        className="w-5 h-5"
                        data-testid="card-is-featured-input"
                      />
                      <span className="text-sm font-medium text-slate-700">Featured Card</span>
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button type="submit" className="btn-primary" data-testid="save-card-btn">
                      {editingCard ? 'Update Card' : 'Create Card'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCardForm(false);
                        setEditingCard(null);
                      }}
                      className="btn-outline"
                      data-testid="cancel-card-btn"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-x-auto" data-testid="cards-table">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left p-4">Card Name</th>
                    <th className="text-left p-4">Bank</th>
                    <th className="text-left p-4">Type</th>
                    <th className="text-left p-4">Annual Fee</th>
                    <th className="text-left p-4">Rating</th>
                    <th className="text-left p-4">Featured</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cards.map(card => (
                    <tr key={card.id} className="border-b border-slate-100" data-testid={`card-row-${card.id}`}>
                      <td className="p-4 font-medium">{card.name}</td>
                      <td className="p-4">{card.bank}</td>
                      <td className="p-4">{card.card_type}</td>
                      <td className="p-4">₹{card.annual_fee}</td>
                      <td className="p-4">{card.rating.toFixed(1)}</td>
                      <td className="p-4">{card.is_featured ? '✓' : ''}</td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditCard(card)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                            data-testid={`edit-card-${card.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCard(card.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                            data-testid={`delete-card-${card.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'applications' && (
          <div data-testid="applications-section">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-200">
                <h3 className="text-xl font-bold">Credit Card Applications</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Manage customer applications from BankBuzz
                </p>
              </div>
              
              {applications.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-slate-600">No applications yet</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="text-left p-4 font-semibold">Applicant</th>
                        <th className="text-left p-4 font-semibold">Card</th>
                        <th className="text-left p-4 font-semibold">Company</th>
                        <th className="text-left p-4 font-semibold">Salary</th>
                        <th className="text-left p-4 font-semibold">Contact</th>
                        <th className="text-left p-4 font-semibold">Status</th>
                        <th className="text-left p-4 font-semibold">Applied Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map(app => (
                        <tr key={app.id} className="border-b border-slate-100 hover:bg-slate-50" data-testid={`application-row-${app.id}`}>
                          <td className="p-4">
                            <div>
                              <p className="font-semibold text-slate-900">{app.full_name}</p>
                              <p className="text-sm text-slate-600">{app.email}</p>
                            </div>
                          </td>
                          <td className="p-4">
                            <div>
                              <p className="font-semibold text-slate-900">{app.card_name}</p>
                              <p className="text-sm text-slate-600">{app.bank}</p>
                            </div>
                          </td>
                          <td className="p-4">{app.company}</td>
                          <td className="p-4">
                            <span className="font-semibold">₹{app.monthly_salary.toLocaleString()}</span>
                          </td>
                          <td className="p-4">
                            <p className="text-sm">{app.mobile}</p>
                          </td>
                          <td className="p-4">
                            <select
                              value={app.status}
                              onChange={async (e) => {
                                try {
                                  await axios.put(`${API}/admin/applications/${app.id}/status?status=${e.target.value}`);
                                  toast.success('Status updated');
                                  fetchApplications();
                                } catch (error) {
                                  toast.error('Failed to update status');
                                }
                              }}
                              className={`px-3 py-1 rounded-full text-sm font-semibold border ${
                                app.status === 'Approved' ? 'bg-green-100 text-green-700 border-green-200' :
                                app.status === 'Rejected' ? 'bg-red-100 text-red-700 border-red-200' :
                                app.status === 'Under Review' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                                'bg-orange-100 text-orange-700 border-orange-200'
                              }`}
                              data-testid={`status-select-${app.id}`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Approved">Approved</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>
                          <td className="p-4 text-sm text-slate-600">
                            {new Date(app.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'articles' && (
          <div data-testid="articles-section">
            <div className="mb-6">
              <button
                onClick={() => {
                  resetArticleForm();
                  setEditingArticle(null);
                  setShowArticleForm(true);
                }}
                className="btn-primary flex items-center gap-2"
                data-testid="add-article-btn"
              >
                <Plus className="h-5 w-5" />
                Add New Article
              </button>
            </div>

            {showArticleForm && (
              <div className="bg-white rounded-xl shadow-sm p-6 mb-6" data-testid="article-form">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">
                    {editingArticle ? 'Edit Article' : 'Add New Article'}
                  </h3>
                  <button onClick={() => setShowArticleForm(false)}>
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmitArticle} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Title *</label>
                      <input
                        type="text"
                        value={articleFormData.title}
                        onChange={(e) => {
                          setArticleFormData({ 
                            ...articleFormData, 
                            title: e.target.value,
                            slug: e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')
                          });
                        }}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="article-title-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Slug (URL)</label>
                      <input
                        type="text"
                        value={articleFormData.slug}
                        onChange={(e) => setArticleFormData({ ...articleFormData, slug: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-slate-50"
                        readOnly
                        data-testid="article-slug-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Category *</label>
                      <select
                        value={articleFormData.category}
                        onChange={(e) => setArticleFormData({ ...articleFormData, category: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        data-testid="article-category-select"
                      >
                        <option value="Guide">Guide</option>
                        <option value="Rewards">Rewards</option>
                        <option value="Travel">Travel</option>
                        <option value="News">News</option>
                        <option value="Tips">Tips</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Author *</label>
                      <input
                        type="text"
                        value={articleFormData.author}
                        onChange={(e) => setArticleFormData({ ...articleFormData, author: e.target.value })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        data-testid="article-author-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Read Time (minutes) *</label>
                      <input
                        type="number"
                        value={articleFormData.read_time}
                        onChange={(e) => setArticleFormData({ ...articleFormData, read_time: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        required
                        min="1"
                        data-testid="article-read-time-input"
                      />
                    </div>
                  </div>

                  <ImageUploader
                    label="Article Image *"
                    currentUrl={articleFormData.image_url}
                    onUpload={(url) => setArticleFormData({ ...articleFormData, image_url: url })}
                  />

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Excerpt *</label>
                    <textarea
                      value={articleFormData.excerpt}
                      onChange={(e) => setArticleFormData({ ...articleFormData, excerpt: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                      rows="2"
                      placeholder="Brief summary of the article"
                      required
                      data-testid="article-excerpt-input"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Content *</label>
                    <textarea
                      value={articleFormData.content}
                      onChange={(e) => setArticleFormData({ ...articleFormData, content: e.target.value })}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                      rows="10"
                      placeholder="Full article content..."
                      required
                      data-testid="article-content-input"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button type="submit" className="btn-primary" data-testid="save-article-btn">
                      {editingArticle ? 'Update Article' : 'Create Article'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowArticleForm(false);
                        setEditingArticle(null);
                      }}
                      className="btn-outline"
                      data-testid="cancel-article-btn"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm p-6" data-testid="articles-list">
              <h3 className="text-xl font-bold mb-4">Articles ({articles.length})</h3>
              {articles.length === 0 ? (
                <p className="text-center py-8 text-slate-600">No articles yet. Add your first article!</p>
              ) : (
                <div className="space-y-4">
                  {articles.map(article => (
                    <div
                      key={article.id}
                      className="border border-slate-200 rounded-lg p-4 flex items-start justify-between"
                      data-testid={`article-row-${article.id}`}
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg mb-1">{article.title}</h4>
                        <p className="text-sm text-slate-600 mb-2">{article.excerpt}</p>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span className="badge-neutral">{article.category}</span>
                          <span>{article.read_time} min read</span>
                          <span>{article.author}</span>
                          <span>{new Date(article.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleEditArticle(article)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                          data-testid={`edit-article-${article.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteArticle(article.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                          data-testid={`delete-article-${article.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'newsletter' && (
          <div data-testid="newsletter-section">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold">Newsletter Subscribers ({subscribers.length})</h3>
                  <p className="text-sm text-slate-600 mt-1">Manage and export subscriber emails</p>
                </div>
                <button
                  onClick={exportNewsletterEmails}
                  className="btn-primary"
                  data-testid="export-emails-btn"
                >
                  Export Email List (CSV)
                </button>
              </div>

              {subscribers.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-slate-600 mb-2">No subscribers yet</p>
                  <p className="text-sm text-slate-500">Subscribers will appear here when users sign up for the newsletter</p>
                </div>
              ) : (
                <div className="overflow-x-auto mb-6">
                  <table className="w-full" data-testid="subscribers-table">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="text-left p-4 font-semibold">#</th>
                        <th className="text-left p-4 font-semibold">Email</th>
                        <th className="text-left p-4 font-semibold">Name</th>
                        <th className="text-left p-4 font-semibold">Subscribed Date</th>
                        <th className="text-left p-4 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subscribers.map((sub, index) => (
                        <tr key={sub.id} className="border-b border-slate-100 hover:bg-slate-50" data-testid={`subscriber-row-${sub.id}`}>
                          <td className="p-4 text-slate-600">{index + 1}</td>
                          <td className="p-4 font-medium">{sub.email}</td>
                          <td className="p-4 text-slate-600">{sub.name || '-'}</td>
                          <td className="p-4 text-slate-600">
                            {new Date(sub.subscribed_at).toLocaleDateString()}
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              sub.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {sub.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-blue-900 mb-2">Bulk Email Options:</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• <strong>Mailchimp:</strong> Import CSV and send campaigns (Free tier: 500 contacts)</li>
                  <li>• <strong>SendGrid:</strong> Upload contacts and create email templates (Free: 100 emails/day)</li>
                  <li>• <strong>Gmail:</strong> Use BCC for small lists (max 100 recipients)</li>
                  <li>• <strong>Resend:</strong> Developer-friendly email API (Free: 100 emails/day)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div data-testid="media-section">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold">Media Library</h3>
                  <p className="text-sm text-slate-600 mt-1">Upload and manage images for cards, articles, and site content</p>
                </div>
                <MediaUploadButton onUpload={() => fetchMediaFiles()} />
              </div>

              {mediaFiles.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
                  <Image className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-2">No media files uploaded yet</p>
                  <p className="text-sm text-slate-500">Upload images to use in cards and articles</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {mediaFiles.map((file) => (
                    <MediaFileCard
                      key={file.filename}
                      file={file}
                      onDelete={() => handleDeleteMedia(file.filename)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'site-content' && (
          <div data-testid="site-content-section">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="mb-6">
                <h3 className="text-xl font-bold">Site Content Settings</h3>
                <p className="text-sm text-slate-600 mt-1">Manage homepage images, text, and promotional banners</p>
              </div>

              <div className="space-y-8">
                {/* Hero Section */}
                <div className="border-b border-slate-200 pb-8">
                  <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">1</span>
                    Hero Section
                  </h4>
                  <div className="grid gap-4">
                    <ImageUploader
                      label="Hero Image (600x400 recommended)"
                      currentUrl={siteSettings.hero_image || ''}
                      onUpload={(url) => updateSiteSetting('hero_image', url)}
                    />
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Hero Title</label>
                      <input
                        type="text"
                        value={siteSettings.hero_title || ''}
                        onChange={(e) => setSiteSettings(prev => ({ ...prev, hero_title: e.target.value }))}
                        onBlur={(e) => updateSiteSetting('hero_title', e.target.value)}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        placeholder="Find Your Perfect Credit Card"
                        data-testid="hero-title-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Hero Subtitle</label>
                      <textarea
                        value={siteSettings.hero_subtitle || ''}
                        onChange={(e) => setSiteSettings(prev => ({ ...prev, hero_subtitle: e.target.value }))}
                        onBlur={(e) => updateSiteSetting('hero_subtitle', e.target.value)}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        rows="2"
                        placeholder="Compare top credit cards in India..."
                        data-testid="hero-subtitle-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Deals Banner Section */}
                <div className="border-b border-slate-200 pb-8">
                  <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">2</span>
                    Hot Deals Banner
                  </h4>
                  <div className="grid gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Banner Title</label>
                      <input
                        type="text"
                        value={siteSettings.deals_banner_title || ''}
                        onChange={(e) => setSiteSettings(prev => ({ ...prev, deals_banner_title: e.target.value }))}
                        onBlur={(e) => updateSiteSetting('deals_banner_title', e.target.value)}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        placeholder="Hot Deals on Credit Cards!"
                        data-testid="deals-banner-title-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Banner Subtitle</label>
                      <input
                        type="text"
                        value={siteSettings.deals_banner_subtitle || ''}
                        onChange={(e) => setSiteSettings(prev => ({ ...prev, deals_banner_subtitle: e.target.value }))}
                        onBlur={(e) => updateSiteSetting('deals_banner_subtitle', e.target.value)}
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                        placeholder="Get welcome bonuses worth up to ₹10,000"
                        data-testid="deals-banner-subtitle-input"
                      />
                    </div>
                  </div>
                </div>

                {/* Promotional Images */}
                <div className="border-b border-slate-200 pb-8">
                  <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">3</span>
                    Promotional Images (Optional)
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <ImageUploader
                      label="Promo Image 1"
                      currentUrl={siteSettings.promo_image_1 || ''}
                      onUpload={(url) => updateSiteSetting('promo_image_1', url)}
                    />
                    <ImageUploader
                      label="Promo Image 2"
                      currentUrl={siteSettings.promo_image_2 || ''}
                      onUpload={(url) => updateSiteSetting('promo_image_2', url)}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div>
                  <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-600">4</span>
                    Footer Settings
                  </h4>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Footer Tagline</label>
                    <input
                      type="text"
                      value={siteSettings.footer_tagline || ''}
                      onChange={(e) => setSiteSettings(prev => ({ ...prev, footer_tagline: e.target.value }))}
                      onBlur={(e) => updateSiteSetting('footer_tagline', e.target.value)}
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                      placeholder="Your trusted guide to finding the perfect credit card in India."
                      data-testid="footer-tagline-input"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Media Upload Button Component
const MediaUploadButton = ({ onUpload }) => {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post(`${API}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Image uploaded successfully');
      onUpload();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="btn-primary flex items-center gap-2"
        data-testid="upload-media-btn"
      >
        <Upload className="h-4 w-4" />
        {uploading ? 'Uploading...' : 'Upload Image'}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </>
  );
};

// Media File Card Component
const MediaFileCard = ({ file, onDelete }) => {
  const [copied, setCopied] = useState(false);
  const fullUrl = `${BACKEND_URL}${file.url}`;

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success('URL copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy URL');
    }
  };

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden group" data-testid={`media-file-${file.filename}`}>
      <div className="aspect-square bg-slate-100 relative">
        <img
          src={fullUrl}
          alt={file.filename}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23f1f5f9" width="100" height="100"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-size="12">No preview</text></svg>';
          }}
        />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button
            onClick={copyUrl}
            className="p-2 bg-white rounded-full hover:bg-slate-100"
            title="Copy URL"
          >
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
          </button>
          <button
            onClick={onDelete}
            className="p-2 bg-white rounded-full hover:bg-red-100"
            title="Delete"
          >
            <Trash2 className="h-4 w-4 text-red-600" />
          </button>
        </div>
      </div>
      <div className="p-2">
        <p className="text-xs text-slate-600 truncate" title={file.filename}>{file.filename}</p>
        <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
      </div>
    </div>
  );
};

export default AdminPage;
