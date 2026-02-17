import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { TrendingUp, CreditCard, FileText, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';

// Import admin components
import CardManager from '../components/admin/CardManager';
import ArticleManager from '../components/admin/ArticleManager';
import SubscribersManager from '../components/admin/SubscribersManager';
import MediaLibrary from '../components/admin/MediaLibrary';
import SiteContentManager from '../components/admin/SiteContentManager';
import ApplicationsManager from '../components/admin/ApplicationsManager';
import AnalyticsDashboard from '../components/admin/AnalyticsDashboard';
import ABTestingManager from '../components/admin/ABTestingManager';
import DealsManager from '../components/admin/DealsManager';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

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

  const fetchSubscribers = async () => {
    try {
      const response = await axios.get(`${API}/admin/newsletter`);
      setSubscribers(response.data);
    } catch (error) {
      console.error('Failed to load subscribers', error);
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
      toast.success('Setting updated');
    } catch (error) {
      toast.error('Failed to update setting');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user || !user.is_admin) return null;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'deals', label: 'Deals & Notifications' },
    { id: 'ab-testing', label: 'A/B Testing' },
    { id: 'cards', label: 'Credit Cards' },
    { id: 'articles', label: 'Articles' },
    { id: 'applications', label: 'Applications' },
    { id: 'newsletter', label: 'Newsletter' },
    { id: 'media', label: 'Media Library' },
    { id: 'site-content', label: 'Site Content' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900" data-testid="admin-title">Admin Dashboard</h1>
          <p className="text-slate-600">Manage your BankBuzz content and settings</p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 bg-white rounded-xl p-2 shadow-sm">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2 rounded-full font-medium transition-colors ${
                activeTab === tab.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
              }`}
              data-testid={`${tab.id}-tab`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div data-testid="overview-section">
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <StatCard icon={<CreditCard className="h-6 w-6 text-blue-500" />} label="Total Cards" value={stats?.total_cards || 0} color="blue" />
              <StatCard icon={<Users className="h-6 w-6 text-emerald-500" />} label="Total Users" value={stats?.total_users || 0} color="emerald" />
              <StatCard icon={<TrendingUp className="h-6 w-6 text-purple-500" />} label="Total Reviews" value={stats?.total_reviews || 0} color="purple" />
              <StatCard icon={<FileText className="h-6 w-6 text-orange-500" />} label="Total Articles" value={stats?.total_articles || 0} color="orange" />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Applications</h3>
                {applications.slice(0, 5).map(app => (
                  <div key={app.id} className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
                    <div>
                      <p className="font-medium">{app.full_name}</p>
                      <p className="text-sm text-slate-600">{app.card_name}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      app.status === 'approved' ? 'bg-green-100 text-green-800' :
                      app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>{app.status}</span>
                  </div>
                ))}
                {applications.length === 0 && <p className="text-slate-500 text-center py-4">No applications yet</p>}
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-600">Newsletter Subscribers</span>
                    <span className="font-semibold">{subscribers.length}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-600">Media Files</span>
                    <span className="font-semibold">{mediaFiles.length}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-600">Pending Applications</span>
                    <span className="font-semibold">{applications.filter(a => a.status === 'pending').length}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-slate-600">Featured Cards</span>
                    <span className="font-semibold">{cards.filter(c => c.is_featured).length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <AnalyticsDashboard />
        )}

        {/* Deals & Notifications Tab */}
        {activeTab === 'deals' && (
          <DealsManager />
        )}

        {/* A/B Testing Tab */}
        {activeTab === 'ab-testing' && (
          <ABTestingManager />
        )}

        {/* Other Tabs */}
        {activeTab === 'cards' && (
          <CardManager cards={cards} onRefresh={fetchCards} onStatsRefresh={fetchStats} />
        )}

        {activeTab === 'articles' && (
          <ArticleManager articles={articles} onRefresh={fetchArticles} />
        )}

        {activeTab === 'applications' && (
          <ApplicationsManager applications={applications} onRefresh={fetchApplications} />
        )}

        {activeTab === 'newsletter' && (
          <SubscribersManager subscribers={subscribers} />
        )}

        {activeTab === 'media' && (
          <MediaLibrary files={mediaFiles} onRefresh={fetchMediaFiles} />
        )}

        {activeTab === 'site-content' && (
          <SiteContentManager settings={siteSettings} onUpdate={updateSiteSetting} />
        )}
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white rounded-xl shadow-sm p-6">
    <div className={`w-12 h-12 bg-${color}-100 rounded-full flex items-center justify-center mb-4`}>
      {icon}
    </div>
    <p className="text-2xl font-bold">{value}</p>
    <p className="text-slate-600">{label}</p>
  </div>
);

export default AdminPage;
