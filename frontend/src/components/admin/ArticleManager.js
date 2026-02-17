import React, { useState } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { ImageUploader } from './ImageUploader';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ArticleManager = ({ articles, onRefresh }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [formData, setFormData] = useState({
    title: '', slug: '', excerpt: '', content: '', category: 'Guide',
    image_url: '', author: 'BankBuzz Team', read_time: 5
  });

  const resetForm = () => {
    setFormData({
      title: '', slug: '', excerpt: '', content: '', category: 'Guide',
      image_url: '', author: 'BankBuzz Team', read_time: 5
    });
  };

  const handleEdit = (article) => {
    setEditingArticle(article);
    setFormData({
      title: article.title, slug: article.slug, excerpt: article.excerpt,
      content: article.content, category: article.category, image_url: article.image_url,
      author: article.author, read_time: article.read_time
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingArticle) {
        await axios.put(`${API}/articles/${editingArticle.id}`, formData);
        toast.success('Article updated successfully');
      } else {
        await axios.post(`${API}/articles`, formData);
        toast.success('Article created successfully');
      }
      setShowForm(false);
      setEditingArticle(null);
      resetForm();
      onRefresh();
    } catch (error) {
      toast.error(`Failed to ${editingArticle ? 'update' : 'create'} article`);
    }
  };

  const handleDelete = async (articleId) => {
    if (!window.confirm('Are you sure you want to delete this article?')) return;
    try {
      await axios.delete(`${API}/articles/${articleId}`);
      toast.success('Article deleted successfully');
      onRefresh();
    } catch (error) {
      toast.error('Failed to delete article');
    }
  };

  return (
    <div data-testid="articles-section">
      <div className="mb-6">
        <button onClick={() => { resetForm(); setEditingArticle(null); setShowForm(true); }}
          className="btn-primary flex items-center gap-2" data-testid="add-article-btn">
          <Plus className="h-5 w-5" /> Add New Article
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6" data-testid="article-form">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">{editingArticle ? 'Edit Article' : 'Add New Article'}</h3>
            <button onClick={() => setShowForm(false)}><X className="h-6 w-6" /></button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Title *</label>
                <input type="text" value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Slug (URL)</label>
                <input type="text" value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-slate-50" readOnly />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Category *</label>
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg">
                  <option value="Guide">Guide</option>
                  <option value="Rewards">Rewards</option>
                  <option value="Travel">Travel</option>
                  <option value="News">News</option>
                  <option value="Tips">Tips</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Author *</label>
                <input type="text" value={formData.author} onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Read Time (minutes) *</label>
                <input type="number" value={formData.read_time} onChange={(e) => setFormData({ ...formData, read_time: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" required min="1" />
              </div>
            </div>

            <ImageUploader label="Article Image *" currentUrl={formData.image_url} onUpload={(url) => setFormData({ ...formData, image_url: url })} />

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Excerpt *</label>
              <textarea value={formData.excerpt} onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg" rows="2" placeholder="Brief summary" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Content *</label>
              <textarea value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg" rows="10" placeholder="Full article content..." required />
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn-primary">{editingArticle ? 'Update Article' : 'Create Article'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditingArticle(null); }} className="btn-outline">Cancel</button>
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
              <div key={article.id} className="border border-slate-200 rounded-lg p-4 flex items-start justify-between">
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
                  <button onClick={() => handleEdit(article)} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(article.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ArticleManager;
