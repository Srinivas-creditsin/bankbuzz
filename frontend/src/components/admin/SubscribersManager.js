import React from 'react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SubscribersManager = ({ subscribers }) => {
  const exportNewsletterEmails = async () => {
    try {
      const response = await axios.get(`${API}/admin/newsletter`);
      const subs = response.data;
      const csvContent = subs.map(sub => sub.email).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `newsletter_subscribers_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success(`Exported ${subs.length} email addresses`);
    } catch (error) {
      toast.error('Failed to export newsletter emails');
    }
  };

  return (
    <div data-testid="newsletter-section">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold">Newsletter Subscribers ({subscribers.length})</h3>
            <p className="text-sm text-slate-600 mt-1">Manage and export subscriber emails</p>
          </div>
          <button onClick={exportNewsletterEmails} className="btn-primary" data-testid="export-emails-btn">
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
                  <tr key={sub.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-4 text-slate-600">{index + 1}</td>
                    <td className="p-4 font-medium">{sub.email}</td>
                    <td className="p-4 text-slate-600">{sub.name || '-'}</td>
                    <td className="p-4 text-slate-600">{new Date(sub.subscribed_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${sub.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {sub.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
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
  );
};

export default SubscribersManager;
