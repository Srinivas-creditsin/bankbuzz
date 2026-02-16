import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, CheckCircle, Clock, XCircle, AlertCircle, Calendar, Building2, CreditCard as CreditCardIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ApplicationTrackerPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    card_name: '',
    bank: '',
    application_date: new Date().toISOString().split('T')[0],
    status: 'Applied',
    notes: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchApplications();
  }, [user, navigate]);

  const fetchApplications = async () => {
    try {
      // In a real app, this would be a proper API endpoint
      const stored = localStorage.getItem(`applications_${user.id}`);
      if (stored) {
        setApplications(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load applications', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newApplication = {
      ...formData,
      id: Date.now().toString(),
      created_at: new Date().toISOString()
    };
    
    const updated = [...applications, newApplication];
    setApplications(updated);
    localStorage.setItem(`applications_${user.id}`, JSON.stringify(updated));
    
    toast.success('Application added successfully');
    setShowForm(false);
    setFormData({
      card_name: '',
      bank: '',
      application_date: new Date().toISOString().split('T')[0],
      status: 'Applied',
      notes: ''
    });
  };

  const updateStatus = (id, newStatus) => {
    const updated = applications.map(app => 
      app.id === id ? { ...app, status: newStatus } : app
    );
    setApplications(updated);
    localStorage.setItem(`applications_${user.id}`, JSON.stringify(updated));
    toast.success('Status updated');
  };

  const deleteApplication = (id) => {
    if (!window.confirm('Are you sure you want to delete this application?')) return;
    
    const updated = applications.filter(app => app.id !== id);
    setApplications(updated);
    localStorage.setItem(`applications_${user.id}`, JSON.stringify(updated));
    toast.success('Application deleted');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Approved':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'Under Review':
        return <Clock className="h-5 w-5 text-blue-600" />;
      case 'Rejected':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-orange-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'Under Review':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Rejected':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-orange-100 text-orange-700 border-orange-200';
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="application-tracker-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4" data-testid="tracker-title">
            Application Tracker
          </h1>
          <p className="text-lg text-slate-600">
            Track your credit card applications in one place
          </p>
        </div>

        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary flex items-center gap-2"
            data-testid="add-application-btn"
          >
            <Plus className="h-5 w-5" />
            Add Application
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6" data-testid="application-form">
            <h3 className="text-xl font-bold mb-4">Add New Application</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Card Name *</label>
                  <input
                    type="text"
                    value={formData.card_name}
                    onChange={(e) => setFormData({ ...formData, card_name: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    required
                    data-testid="card-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Bank *</label>
                  <input
                    type="text"
                    value={formData.bank}
                    onChange={(e) => setFormData({ ...formData, bank: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    required
                    data-testid="bank-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Application Date *</label>
                  <input
                    type="date"
                    value={formData.application_date}
                    onChange={(e) => setFormData({ ...formData, application_date: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    required
                    data-testid="date-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    data-testid="status-select"
                  >
                    <option value="Applied">Applied</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  rows="3"
                  data-testid="notes-input"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary" data-testid="submit-application-btn">
                  Add Application
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="btn-outline"
                  data-testid="cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Statistics */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Applications"
            value={applications.length}
            icon={<CreditCardIcon className="h-6 w-6 text-blue-600" />}
            color="bg-blue-50"
          />
          <StatCard
            title="Approved"
            value={applications.filter(a => a.status === 'Approved').length}
            icon={<CheckCircle className="h-6 w-6 text-green-600" />}
            color="bg-green-50"
          />
          <StatCard
            title="Under Review"
            value={applications.filter(a => a.status === 'Under Review').length}
            icon={<Clock className="h-6 w-6 text-orange-600" />}
            color="bg-orange-50"
          />
          <StatCard
            title="Rejected"
            value={applications.filter(a => a.status === 'Rejected').length}
            icon={<XCircle className="h-6 w-6 text-red-600" />}
            color="bg-red-50"
          />
        </div>

        {/* Applications List */}
        {loading ? (
          <div className="bg-white rounded-xl p-6 shimmer h-64"></div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center" data-testid="empty-state">
            <CreditCardIcon className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <p className="text-lg text-slate-600 mb-4">No applications tracked yet</p>
            <button onClick={() => setShowForm(true)} className="btn-primary">
              Add Your First Application
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden" data-testid="applications-list">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="text-left p-4 font-semibold">Card Details</th>
                    <th className="text-left p-4 font-semibold">Bank</th>
                    <th className="text-left p-4 font-semibold">Applied Date</th>
                    <th className="text-left p-4 font-semibold">Status</th>
                    <th className="text-left p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map(app => (
                    <tr key={app.id} className="border-b border-slate-100 hover:bg-slate-50" data-testid={`application-${app.id}`}>
                      <td className="p-4">
                        <div>
                          <p className="font-semibold text-slate-900">{app.card_name}</p>
                          {app.notes && <p className="text-sm text-slate-600">{app.notes}</p>}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-slate-400" />
                          <span>{app.bank}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-slate-400" />
                          <span>{new Date(app.application_date).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(app.status)}
                          <select
                            value={app.status}
                            onChange={(e) => updateStatus(app.id, e.target.value)}
                            className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(app.status)}`}
                            data-testid={`status-select-${app.id}`}
                          >
                            <option value="Applied">Applied</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => deleteApplication(app.id)}
                          className="text-red-600 hover:text-red-700 font-medium text-sm"
                          data-testid={`delete-btn-${app.id}`}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <div className={`${color} rounded-xl p-6`}>
    <div className="flex items-center justify-between mb-2">
      <span className="text-sm font-medium text-slate-700">{title}</span>
      {icon}
    </div>
    <p className="text-3xl font-bold text-slate-900">{value}</p>
  </div>
);

export default ApplicationTrackerPage;