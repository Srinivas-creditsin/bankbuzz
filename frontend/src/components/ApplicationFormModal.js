import React, { useState } from 'react';
import { X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ApplicationFormModal = ({ card, isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    mobile: '',
    company: '',
    monthly_salary: '',
    email: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/applications`, {
        card_id: card.id,
        card_name: card.name,
        bank: card.bank,
        ...formData,
        monthly_salary: parseFloat(formData.monthly_salary)
      });
      
      // Track application submission
      axios.post(`${API}/analytics/track`, { 
        event: 'application_submitted', 
        card_id: card.id 
      }).catch(() => {});
      
      toast.success('Application submitted successfully! Bank will contact you soon.');
      setFormData({
        full_name: '',
        mobile: '',
        company: '',
        monthly_salary: '',
        email: ''
      });
      onClose();
    } catch (error) {
      toast.error('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" data-testid="application-modal">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Apply for Credit Card</h2>
            <p className="text-sm text-slate-600 mt-1">{card.name} - {card.bank}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            data-testid="close-modal-btn"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <p className="text-sm text-emerald-700">
              Fill in your details below. Our partner bank will contact you within 24-48 hours to process your application.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Enter your full name"
              required
              data-testid="full-name-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.mobile}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="10-digit mobile number"
              pattern="[0-9]{10}"
              required
              data-testid="mobile-input"
            />
            <p className="text-xs text-slate-500 mt-1">Bank will contact you on this number</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="your.email@example.com"
              required
              data-testid="email-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Company/Organization <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Where do you work?"
              required
              data-testid="company-input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Monthly Salary (₹) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              value={formData.monthly_salary}
              onChange={(e) => setFormData({ ...formData, monthly_salary: e.target.value })}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Enter your monthly salary"
              min="0"
              step="1000"
              required
              data-testid="salary-input"
            />
            <p className="text-xs text-slate-500 mt-1">This helps us recommend the right card</p>
          </div>

          <div className="bg-slate-50 rounded-lg p-4">
            <h3 className="font-semibold text-slate-900 mb-2">Card Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-slate-600">Annual Fee:</span>
                <span className="font-semibold ml-2">₹{card.annual_fee}</span>
              </div>
              <div>
                <span className="text-slate-600">Card Type:</span>
                <span className="font-semibold ml-2">{card.card_type}</span>
              </div>
              <div>
                <span className="text-slate-600">Required Score:</span>
                <span className="font-semibold ml-2">{card.credit_score_required}+</span>
              </div>
              <div>
                <span className="text-slate-600">Rewards:</span>
                <span className="font-semibold ml-2">{card.rewards_type}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full px-8 py-3 font-semibold transition-all disabled:opacity-50"
              data-testid="submit-application-btn"
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-outline"
              data-testid="cancel-application-btn"
            >
              Cancel
            </button>
          </div>

          <p className="text-xs text-slate-500 text-center">
            By submitting this form, you agree to share your information with the bank for processing your credit card application.
          </p>
        </form>
      </div>
    </div>
  );
};

export default ApplicationFormModal;
