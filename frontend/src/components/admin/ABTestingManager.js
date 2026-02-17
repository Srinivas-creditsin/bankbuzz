import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FlaskConical, Plus, Trash2, BarChart3, Check, X } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ABTestingManager = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    variant_a_algorithm: 'popularity',
    variant_b_algorithm: 'rewards_focused',
    traffic_split: 50,
    is_active: true
  });

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      const response = await axios.get(`${API}/admin/ab-tests`);
      setTests(response.data);
    } catch (error) {
      console.error('Failed to load A/B tests', error);
    } finally {
      setLoading(false);
    }
  };

  const createTest = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/admin/ab-tests`, {
        name: formData.name,
        description: formData.description,
        variant_a: { algorithm: formData.variant_a_algorithm },
        variant_b: { algorithm: formData.variant_b_algorithm },
        traffic_split: formData.traffic_split / 100,
        is_active: formData.is_active
      });
      toast.success('A/B test created');
      setShowForm(false);
      setFormData({
        name: '',
        description: '',
        variant_a_algorithm: 'popularity',
        variant_b_algorithm: 'rewards_focused',
        traffic_split: 50,
        is_active: true
      });
      fetchTests();
    } catch (error) {
      toast.error('Failed to create A/B test');
    }
  };

  const algorithms = [
    { value: 'popularity', label: 'Popularity Based', desc: 'Sort by ratings and review count' },
    { value: 'rewards_focused', label: 'Rewards Focused', desc: 'Prioritize high reward cards' },
    { value: 'low_fee', label: 'Low Fee First', desc: 'Prioritize low/no annual fee' },
    { value: 'balanced', label: 'Balanced', desc: 'Balance between rewards and fees' }
  ];

  const calculateConversionRate = (results) => {
    if (!results || results.impressions === 0) return 0;
    return ((results.conversions / results.impressions) * 100).toFixed(2);
  };

  const calculateCTR = (results) => {
    if (!results || results.impressions === 0) return 0;
    return ((results.clicks / results.impressions) * 100).toFixed(2);
  };

  if (loading) {
    return <div className="animate-pulse bg-slate-200 h-64 rounded-xl"></div>;
  }

  return (
    <div data-testid="ab-testing-section" className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <FlaskConical className="h-6 w-6 text-purple-500" />
              A/B Testing for Recommendations
            </h3>
            <p className="text-sm text-slate-600 mt-1">Test different recommendation algorithms to optimize conversions</p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary flex items-center gap-2"
            data-testid="create-ab-test-btn"
          >
            <Plus className="h-5 w-5" /> New Test
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="bg-slate-50 rounded-xl p-6 mb-6">
            <form onSubmit={createTest} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Test Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    placeholder="e.g., Rewards vs Low Fee"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                    placeholder="What are you testing?"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-blue-50 p-4 rounded-xl">
                  <h4 className="font-semibold text-blue-900 mb-3">Variant A</h4>
                  <select
                    value={formData.variant_a_algorithm}
                    onChange={(e) => setFormData({...formData, variant_a_algorithm: e.target.value})}
                    className="w-full px-4 py-2 border border-blue-200 rounded-lg bg-white"
                  >
                    {algorithms.map(alg => (
                      <option key={alg.value} value={alg.value}>{alg.label}</option>
                    ))}
                  </select>
                  <p className="text-xs text-blue-700 mt-2">
                    {algorithms.find(a => a.value === formData.variant_a_algorithm)?.desc}
                  </p>
                </div>

                <div className="bg-purple-50 p-4 rounded-xl">
                  <h4 className="font-semibold text-purple-900 mb-3">Variant B</h4>
                  <select
                    value={formData.variant_b_algorithm}
                    onChange={(e) => setFormData({...formData, variant_b_algorithm: e.target.value})}
                    className="w-full px-4 py-2 border border-purple-200 rounded-lg bg-white"
                  >
                    {algorithms.map(alg => (
                      <option key={alg.value} value={alg.value}>{alg.label}</option>
                    ))}
                  </select>
                  <p className="text-xs text-purple-700 mt-2">
                    {algorithms.find(a => a.value === formData.variant_b_algorithm)?.desc}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Traffic Split (Variant A: {formData.traffic_split}% | Variant B: {100 - formData.traffic_split}%)
                </label>
                <input
                  type="range"
                  min="10"
                  max="90"
                  value={formData.traffic_split}
                  onChange={(e) => setFormData({...formData, traffic_split: parseInt(e.target.value)})}
                  className="w-full"
                />
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-primary">Create Test</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-outline">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Tests List */}
        {tests.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <FlaskConical className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No A/B tests created yet</p>
            <p className="text-sm">Create a test to start optimizing your recommendations</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tests.map(test => (
              <div key={test.id} className={`border rounded-xl overflow-hidden ${test.is_active ? 'border-green-300 bg-green-50/30' : 'border-slate-200'}`}>
                <div className="p-4">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-lg">{test.name}</h4>
                        {test.is_active ? (
                          <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full flex items-center gap-1">
                            <Check className="h-3 w-3" /> Active
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-full">Paused</span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600">{test.description}</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Variant A Results */}
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h5 className="font-medium text-blue-900 mb-2">Variant A: {test.variant_a?.algorithm}</h5>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-2xl font-bold text-blue-700">{test.results?.variant_a?.impressions || 0}</p>
                          <p className="text-xs text-blue-600">Impressions</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-blue-700">{calculateCTR(test.results?.variant_a)}%</p>
                          <p className="text-xs text-blue-600">CTR</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-blue-700">{calculateConversionRate(test.results?.variant_a)}%</p>
                          <p className="text-xs text-blue-600">Conv. Rate</p>
                        </div>
                      </div>
                    </div>

                    {/* Variant B Results */}
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <h5 className="font-medium text-purple-900 mb-2">Variant B: {test.variant_b?.algorithm}</h5>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-2xl font-bold text-purple-700">{test.results?.variant_b?.impressions || 0}</p>
                          <p className="text-xs text-purple-600">Impressions</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-purple-700">{calculateCTR(test.results?.variant_b)}%</p>
                          <p className="text-xs text-purple-600">CTR</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-purple-700">{calculateConversionRate(test.results?.variant_b)}%</p>
                          <p className="text-xs text-purple-600">Conv. Rate</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-200 flex justify-between items-center text-sm text-slate-500">
                    <span>Traffic Split: {(test.traffic_split * 100).toFixed(0)}% / {((1 - test.traffic_split) * 100).toFixed(0)}%</span>
                    <span>Created: {new Date(test.created_at).toLocaleDateString()}</span>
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

export default ABTestingManager;
