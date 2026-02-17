import React from 'react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ApplicationsManager = ({ applications, onRefresh }) => {
  const updateStatus = async (appId, newStatus) => {
    try {
      await axios.put(`${API}/admin/applications/${appId}/status`, { status: newStatus });
      toast.success('Status updated');
      onRefresh();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      'under-review': 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-slate-100 text-slate-800';
  };

  return (
    <div data-testid="applications-section">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-xl font-bold mb-4">Customer Applications ({applications.length})</h3>
        
        {applications.length === 0 ? (
          <p className="text-center py-8 text-slate-600">No applications yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="applications-table">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="text-left p-4 font-semibold">Name</th>
                  <th className="text-left p-4 font-semibold">Mobile</th>
                  <th className="text-left p-4 font-semibold">Email</th>
                  <th className="text-left p-4 font-semibold">Company</th>
                  <th className="text-left p-4 font-semibold">Salary</th>
                  <th className="text-left p-4 font-semibold">Card Applied</th>
                  <th className="text-left p-4 font-semibold">Date</th>
                  <th className="text-left p-4 font-semibold">Status</th>
                  <th className="text-left p-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <tr key={app.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-4 font-medium">{app.full_name}</td>
                    <td className="p-4">{app.mobile_number}</td>
                    <td className="p-4">{app.email || '-'}</td>
                    <td className="p-4">{app.company || '-'}</td>
                    <td className="p-4">₹{app.salary?.toLocaleString() || '-'}</td>
                    <td className="p-4">{app.card_name}</td>
                    <td className="p-4">{new Date(app.created_at).toLocaleDateString()}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <select value={app.status} onChange={(e) => updateStatus(app.id, e.target.value)}
                        className="px-2 py-1 border border-slate-200 rounded text-sm">
                        <option value="pending">Pending</option>
                        <option value="under-review">Under Review</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationsManager;
