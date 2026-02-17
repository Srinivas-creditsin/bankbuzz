import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Edit, Clock, Tag, Zap, Bell, Send } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DealsManager = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [pushSubscribers, setPushSubscribers] = useState(0);
  const [showNotificationForm, setShowNotificationForm] = useState(false);
  const [notificationData, setNotificationData] = useState({ title: '', body: '', url: '' });
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    card_id: '',
    discount_percent: '',
    bonus_points: '',
    promo_code: '',
    expires_at: '',
    deal_type: 'general',
    is_active: true
  });

  useEffect(() => {
    fetchDeals();
    fetchPushSubscribers();
  }, []);

  const fetchDeals = async () => {
    try {
      const response = await axios.get(`${API}/admin/deals`);
      setDeals(response.data);
    } catch (error) {
      console.error('Failed to load deals', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPushSubscribers = async () => {
    try {
      const response = await axios.get(`${API}/admin/push/subscribers`);
      setPushSubscribers(response.data.active_subscribers);
    } catch (error) {
      console.error('Failed to load push subscribers', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      card_id: '',
      discount_percent: '',
      bonus_points: '',
      promo_code: '',
      expires_at: '',
      deal_type: 'general',
      is_active: true
    });
    setEditingDeal(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
      ...formData,
      discount_percent: formData.discount_percent ? parseInt(formData.discount_percent) : null,
      bonus_points: formData.bonus_points ? parseInt(formData.bonus_points) : null,
      card_id: formData.card_id || null,
      expires_at: new Date(formData.expires_at).toISOString()
    };

    try {
      if (editingDeal) {
        await axios.put(`${API}/admin/deals/${editingDeal.id}`, payload);
        toast.success('Deal updated');
      } else {
        await axios.post(`${API}/admin/deals`, payload);
        toast.success('Deal created');
      }
      setShowForm(false);
      resetForm();
      fetchDeals();
    } catch (error) {
      toast.error('Failed to save deal');
    }
  };

  const handleDelete = async (dealId) => {
    if (!window.confirm('Are you sure you want to delete this deal?')) return;
    try {
      await axios.delete(`${API}/admin/deals/${dealId}`);
      toast.success('Deal deleted');
      fetchDeals();
    } catch (error) {
      toast.error('Failed to delete deal');
    }
  };

  const handleEdit = (deal) => {
    setEditingDeal(deal);
    setFormData({
      title: deal.title,
      description: deal.description,
      card_id: deal.card_id || '',
      discount_percent: deal.discount_percent || '',
      bonus_points: deal.bonus_points || '',
      promo_code: deal.promo_code || '',
      expires_at: deal.expires_at.slice(0, 16),
      deal_type: deal.deal_type,
      is_active: deal.is_active
    });
    setShowForm(true);
  };

  const sendNotification = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/admin/push/send`, notificationData);
      toast.success('Notification sent to all subscribers!');
      setShowNotificationForm(false);
      setNotificationData({ title: '', body: '', url: '' });
    } catch (error) {
      toast.error('Failed to send notification');
    }
  };

  const isExpired = (expiresAt) => new Date(expiresAt) < new Date();
  const isExpiringSoon = (expiresAt) => {
    const diff = new Date(expiresAt) - new Date();
    return diff > 0 && diff < 86400000; // Less than 24 hours
  };

  return (
    <div data-testid="deals-manager-section" className="space-y-6">
      {/* Push Notifications Card */}
      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl p-6 text-white">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Bell className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Push Notifications</h3>
              <p className="text-purple-200">{pushSubscribers} active subscribers</p>
            </div>
          </div>
          <button
            onClick={() => setShowNotificationForm(true)}
            className="bg-white text-purple-600 px-6 py-2 rounded-lg font-semibold hover:bg-purple-50 flex items-center gap-2"
            data-testid="send-notification-btn"
          >
            <Send className="h-5 w-5" /> Send Notification
          </button>
        </div>
      </div>

      {/* Send Notification Modal */}
      {showNotificationForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h3 className="text-xl font-bold mb-4">Send Push Notification</h3>
            <form onSubmit={sendNotification} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
                <input
                  type="text"
                  value={notificationData.title}
                  onChange={(e) => setNotificationData({...notificationData, title: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  placeholder="Hot Deal Alert!"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
                <textarea
                  value={notificationData.body}
                  onChange={(e) => setNotificationData({...notificationData, body: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  rows="3"
                  placeholder="Check out this amazing offer..."
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Link URL (optional)</label>
                <input
                  type="url"
                  value={notificationData.url}
                  onChange={(e) => setNotificationData({...notificationData, url: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  placeholder="https://..."
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary">Send to {pushSubscribers} Subscribers</button>
                <button type="button" onClick={() => setShowNotificationForm(false)} className="btn-outline">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deals Management */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold">Manage Deals & Offers</h3>
            <p className="text-sm text-slate-600 mt-1">Create time-limited deals with real-time expiry countdowns</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(true); }}
            className="btn-primary flex items-center gap-2"
            data-testid="add-deal-btn"
          >
            <Plus className="h-5 w-5" /> Add New Deal
          </button>
        </div>

        {/* Deal Form */}
        {showForm && (
          <div className="bg-slate-50 rounded-xl p-6 mb-6">
            <h4 className="font-semibold mb-4">{editingDeal ? 'Edit Deal' : 'Create New Deal'}</h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Deal Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Deal Type</label>
                  <select
                    value={formData.deal_type}
                    onChange={(e) => setFormData({...formData, deal_type: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="general">General</option>
                    <option value="flash_sale">Flash Sale</option>
                    <option value="limited_time">Limited Time</option>
                    <option value="bank_specific">Bank Specific</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  rows="2"
                  required
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Discount %</label>
                  <input
                    type="number"
                    value={formData.discount_percent}
                    onChange={(e) => setFormData({...formData, discount_percent: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    min="0"
                    max="100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Bonus Points</label>
                  <input
                    type="number"
                    value={formData.bonus_points}
                    onChange={(e) => setFormData({...formData, bonus_points: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Promo Code</label>
                  <input
                    type="text"
                    value={formData.promo_code}
                    onChange={(e) => setFormData({...formData, promo_code: e.target.value.toUpperCase()})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg font-mono"
                    placeholder="SAVE20"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Expires At *</label>
                  <input
                    type="datetime-local"
                    value={formData.expires_at}
                    onChange={(e) => setFormData({...formData, expires_at: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    required
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                      className="w-5 h-5"
                    />
                    <span className="font-medium">Active</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-primary">{editingDeal ? 'Update Deal' : 'Create Deal'}</button>
                <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="btn-outline">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Deals List */}
        {loading ? (
          <div className="animate-pulse space-y-4">
            {[1,2,3].map(i => <div key={i} className="h-24 bg-slate-200 rounded-lg"></div>)}
          </div>
        ) : deals.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Tag className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No deals created yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {deals.map(deal => (
              <div
                key={deal.id}
                className={`border rounded-lg p-4 ${
                  isExpired(deal.expires_at) ? 'border-red-200 bg-red-50/50 opacity-60' :
                  isExpiringSoon(deal.expires_at) ? 'border-orange-300 bg-orange-50/50' :
                  deal.is_active ? 'border-green-200 bg-green-50/30' : 'border-slate-200'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{deal.title}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        deal.deal_type === 'flash_sale' ? 'bg-red-100 text-red-700' :
                        deal.deal_type === 'limited_time' ? 'bg-orange-100 text-orange-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {deal.deal_type.replace('_', ' ')}
                      </span>
                      {isExpired(deal.expires_at) && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs">Expired</span>
                      )}
                      {isExpiringSoon(deal.expires_at) && !isExpired(deal.expires_at) && (
                        <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs animate-pulse">Expiring Soon!</span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 mb-2">{deal.description}</p>
                    <div className="flex flex-wrap gap-2 text-sm">
                      {deal.discount_percent && (
                        <span className="flex items-center gap-1 text-green-700">
                          <Tag className="h-4 w-4" /> {deal.discount_percent}% OFF
                        </span>
                      )}
                      {deal.bonus_points && (
                        <span className="flex items-center gap-1 text-purple-700">
                          <Zap className="h-4 w-4" /> {deal.bonus_points.toLocaleString()} pts
                        </span>
                      )}
                      {deal.promo_code && (
                        <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">{deal.promo_code}</span>
                      )}
                      <span className="flex items-center gap-1 text-slate-500">
                        <Clock className="h-4 w-4" /> {new Date(deal.expires_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button onClick={() => handleEdit(deal)} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(deal.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DealsManager;
