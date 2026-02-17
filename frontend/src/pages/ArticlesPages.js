import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Clock, User, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const ArticlesPage = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const response = await axios.get(`${API}/articles`);
      setArticles(response.data);
    } catch (error) {
      toast.error('Failed to load articles');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="articles-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-4" data-testid="articles-title">
            Credit Card Guides & Articles
          </h1>
          <p className="text-lg text-slate-600">
            Expert advice to help you make the best credit card decisions
          </p>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl p-6 shimmer h-64"></div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6" data-testid="articles-grid">
            {articles.map(article => (
              <div
                key={article.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all cursor-pointer card-hover overflow-hidden"
                onClick={() => navigate(`/articles/${article.slug}`)}
                data-testid={`article-${article.id}`}
              >
                <img
                  src={article.image_url}
                  alt={article.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <span className="badge-neutral mb-3 inline-block">{article.category}</span>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{article.title}</h3>
                  <p className="text-slate-600 mb-4">{article.excerpt}</p>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {article.author}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {article.read_time} min read
                    </div>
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

export const ArticleDetailPage = () => {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchArticle();
  }, [slug]);

  const fetchArticle = async () => {
    try {
      const response = await axios.get(`${API}/articles/${slug}`);
      setArticle(response.data);
    } catch (error) {
      toast.error('Failed to load article');
      navigate('/articles');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl p-6 shimmer h-96"></div>
        </div>
      </div>
    );
  }

  if (!article) return null;

  return (
    <div className="min-h-screen bg-slate-50 py-8" data-testid="article-detail-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/articles')}
          className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 mb-6"
          data-testid="back-to-articles-btn"
        >
          <ArrowLeft className="h-5 w-5" />
          Back to Articles
        </button>

        <article className="bg-white rounded-xl shadow-sm overflow-hidden">
          <img
            src={article.image_url}
            alt={article.title}
            className="w-full h-96 object-cover"
          />
          <div className="p-8">
            <span className="badge-neutral mb-4 inline-block">{article.category}</span>
            <h1 className="text-4xl font-bold text-slate-900 mb-4" data-testid="article-title">
              {article.title}
            </h1>
            <div className="flex items-center gap-6 text-slate-600 mb-8 pb-8 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5" />
                {article.author}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                {article.read_time} min read
              </div>
              <div>
                {new Date(article.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            </div>
            <div className="prose prose-lg max-w-none" data-testid="article-content">
              {article.content.split('\n').map((paragraph, index) => {
                // Skip empty paragraphs
                if (!paragraph.trim()) return null;
                
                // Check if it's a heading (starts with # or is all caps short line)
                if (paragraph.startsWith('# ')) {
                  return <h2 key={index} className="text-2xl font-bold mt-8 mb-4">{paragraph.replace('# ', '')}</h2>;
                }
                if (paragraph.startsWith('## ')) {
                  return <h3 key={index} className="text-xl font-semibold mt-6 mb-3">{paragraph.replace('## ', '')}</h3>;
                }
                if (paragraph.startsWith('### ')) {
                  return <h4 key={index} className="text-lg font-semibold mt-4 mb-2">{paragraph.replace('### ', '')}</h4>;
                }
                
                // Check if it's a list item
                if (paragraph.trim().startsWith('- ') || paragraph.trim().startsWith('• ')) {
                  return (
                    <li key={index} className="ml-6 mb-2 list-disc">
                      {paragraph.replace(/^[-•]\s*/, '')}
                    </li>
                  );
                }
                
                // Check if it's a numbered list
                if (/^\d+\.\s/.test(paragraph.trim())) {
                  return (
                    <li key={index} className="ml-6 mb-2 list-decimal">
                      {paragraph.replace(/^\d+\.\s*/, '')}
                    </li>
                  );
                }
                
                // Regular paragraph
                return (
                  <p key={index} className="mb-4 text-slate-700 leading-relaxed">
                    {paragraph}
                  </p>
                );
              })}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};