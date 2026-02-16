import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Heart, History, Bell, User } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchFavorites();
    setEmailNotifications(user.email_notifications);
  }, [user, navigate]);

  const fetchFavorites = async () => {
    try {
      const response = await axios.get(`${API}/favorites`);
      setFavorites(response.data);
    } catch (error) {
      console.error('Failed to load favorites', error);
    } finally {
      setLoading(false);
    }
  };

  const updateNotifications = async (enabled) => {
    try {
      await axios.put(`${API}/user/notifications`, { email_notifications: enabled });
      setEmailNotifications(enabled);
      toast.success('Notification preferences updated');
    } catch (error) {
      toast.error('Failed to update preferences');
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2" data-testid="dashboard-title">
            Welcome back, {user.name}!
          </h1>
          <p className="text-lg text-slate-600">{user.email}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6" data-testid="favorites-count">
            <div className="flex items-center gap-3 mb-2">
              <Heart className="h-6 w-6 text-red-500" />
              <h3 className="text-lg font-semibold">Favorites</h3>
            </div>
            <p className="text-3xl font-bold text-slate-900">{favorites.length}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6" data-testid="account-info">
            <div className="flex items-center gap-3 mb-2">
              <User className="h-6 w-6 text-blue-500" />
              <h3 className="text-lg font-semibold">Account Type</h3>
            </div>
            <p className="text-xl font-bold text-slate-900">{user.is_admin ? 'Admin' : 'User'}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6" data-testid="notifications-settings">
            <div className="flex items-center gap-3 mb-2">
              <Bell className="h-6 w-6 text-emerald-500" />
              <h3 className="text-lg font-semibold">Email Notifications</h3>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={emailNotifications}
                onChange={(e) => updateNotifications(e.target.checked)}
                className="w-5 h-5"
                data-testid="email-notifications-toggle"
              />
              <span>{emailNotifications ? 'Enabled' : 'Disabled'}</span>
            </label>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6" data-testid="favorites-section">
          <h2 className="text-2xl font-bold mb-6">Your Favorite Cards</h2>
          {loading ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="shimmer h-48 rounded-lg"></div>
              ))}
            </div>
          ) : favorites.length === 0 ? (
            <div className="text-center py-12" data-testid="no-favorites">
              <Heart className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <p className="text-lg text-slate-600 mb-4">You haven't added any favorites yet</p>
              <button
                onClick={() => navigate('/cards')}
                className="btn-primary"
                data-testid="browse-cards-btn"
              >
                Browse Credit Cards
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6" data-testid="favorites-grid">
              {favorites.map(card => (
                <div
                  key={card.id}
                  className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => navigate(`/cards/${card.id}`)}
                  data-testid={`favorite-card-${card.id}`}
                >
                  <h3 className="font-bold text-lg mb-1">{card.name}</h3>
                  <p className="text-sm text-slate-600 mb-3">{card.bank}</p>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Annual Fee</span>
                    <span className="font-semibold">₹{card.annual_fee}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;