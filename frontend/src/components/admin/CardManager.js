import React, { useState } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { ImageUploader } from './ImageUploader';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CardManager = ({ cards, onRefresh, onStatsRefresh }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [formData, setFormData] = useState({
    name: '', bank: '', card_type: 'Premium', annual_fee: 0, joining_fee: 0,
    interest_rate: 3.5, credit_score_required: 700, rewards_type: '', rewards_rate: '',
    welcome_bonus: '', benefits: '', features: '', eligibility: '',
    apply_url: '', image_url: '', is_featured: false
  });

  const resetForm = () => {
    setFormData({
      name: '', bank: '', card_type: 'Premium', annual_fee: 0, joining_fee: 0,
      interest_rate: 3.5, credit_score_required: 700, rewards_type: '', rewards_rate: '',
      welcome_bonus: '', benefits: '', features: '', eligibility: '',
      apply_url: '', image_url: '', is_featured: false
    });
  };

  const handleEdit = (card) => {
    setEditingCard(card);
    setFormData({
      name: card.name, bank: card.bank, card_type: card.card_type,
      annual_fee: card.annual_fee, joining_fee: card.joining_fee,
      interest_rate: card.interest_rate, credit_score_required: card.credit_score_required,
      rewards_type: card.rewards_type, rewards_rate: card.rewards_rate,
      welcome_bonus: card.welcome_bonus, benefits: card.benefits.join('\n'),
      features: card.features.join('\n'), eligibility: card.eligibility.join('\n'),
      apply_url: card.apply_url, image_url: card.image_url, is_featured: card.is_featured
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      benefits: formData.benefits.split('\n').filter(b => b.trim()),
      features: formData.features.split('\n').filter(f => f.trim()),
      eligibility: formData.eligibility.split('\n').filter(e => e.trim())
    };

    try {
      if (editingCard) {
        await axios.put(`${API}/cards/${editingCard.id}`, payload);
        toast.success('Card updated successfully');
      } else {
        await axios.post(`${API}/cards`, payload);
        toast.success('Card created successfully');
      }
      setShowForm(false);
      setEditingCard(null);
      resetForm();
      onRefresh();
      onStatsRefresh?.();
    } catch (error) {
      toast.error(`Failed to ${editingCard ? 'update' : 'create'} card`);
    }
  };

  const handleDelete = async (cardId) => {
    if (!window.confirm('Are you sure you want to delete this card?')) return;
    try {
      await axios.delete(`${API}/cards/${cardId}`);
      toast.success('Card deleted successfully');
      onRefresh();
      onStatsRefresh?.();
    } catch (error) {
      toast.error('Failed to delete card');
    }
  };

  return (
    <div data-testid="cards-section">
      <div className="mb-6">
        <button
          onClick={() => { resetForm(); setEditingCard(null); setShowForm(true); }}
          className="btn-primary flex items-center gap-2"
          data-testid="add-card-btn"
        >
          <Plus className="h-5 w-5" /> Add New Card
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6" data-testid="card-form">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{editingCard ? 'Edit Card' : 'Add New Card'}</h3>
            <button onClick={() => setShowForm(false)}><X className="h-6 w-6" /></button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Card Name *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required data-testid="card-name-input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Bank *</label>
                <input type="text" value={formData.bank} onChange={(e) => setFormData({ ...formData, bank: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required data-testid="card-bank-input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Card Type *</label>
                <select value={formData.card_type} onChange={(e) => setFormData({ ...formData, card_type: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" data-testid="card-type-input">
                  <option value="Premium">Premium</option>
                  <option value="Travel">Travel</option>
                  <option value="Cashback">Cashback</option>
                  <option value="Rewards">Rewards</option>
                  <option value="Business">Business</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Annual Fee (₹) *</label>
                <input type="number" value={formData.annual_fee} onChange={(e) => setFormData({ ...formData, annual_fee: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Joining Fee (₹) *</label>
                <input type="number" value={formData.joining_fee} onChange={(e) => setFormData({ ...formData, joining_fee: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Interest Rate (% p.m.) *</label>
                <input type="number" step="0.01" value={formData.interest_rate} onChange={(e) => setFormData({ ...formData, interest_rate: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Credit Score Required *</label>
                <input type="number" value={formData.credit_score_required} onChange={(e) => setFormData({ ...formData, credit_score_required: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Rewards Type *</label>
                <input type="text" value={formData.rewards_type} onChange={(e) => setFormData({ ...formData, rewards_type: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Rewards Rate *</label>
                <input type="text" value={formData.rewards_rate} onChange={(e) => setFormData({ ...formData, rewards_rate: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Welcome Bonus *</label>
                <input type="text" value={formData.welcome_bonus} onChange={(e) => setFormData({ ...formData, welcome_bonus: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Apply URL *</label>
                <input type="url" value={formData.apply_url} onChange={(e) => setFormData({ ...formData, apply_url: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
            </div>

            <ImageUploader label="Card Image *" currentUrl={formData.image_url} onUpload={(url) => setFormData({ ...formData, image_url: url })} />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Benefits (one per line) *</label>
              <textarea value={formData.benefits} onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg" rows="4" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Features (one per line) *</label>
              <textarea value={formData.features} onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg" rows="4" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Eligibility (one per line) *</label>
              <textarea value={formData.eligibility} onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg" rows="4" required />
            </div>
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={formData.is_featured} onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })} className="w-5 h-5" />
                <span className="text-sm font-medium text-slate-700">Featured Card</span>
              </label>
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn-primary">{editingCard ? 'Update Card' : 'Create Card'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingCard(null); }} className="btn-outline">Cancel</button>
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
              <tr key={card.id} className="border-b border-slate-100">
                <td className="p-4 font-medium">{card.name}</td>
                <td className="p-4">{card.bank}</td>
                <td className="p-4">{card.card_type}</td>
                <td className="p-4">₹{card.annual_fee}</td>
                <td className="p-4">{card.rating.toFixed(1)}</td>
                <td className="p-4">{card.is_featured ? '✓' : ''}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(card)} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleDelete(card.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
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
  );
};

export default CardManager;
