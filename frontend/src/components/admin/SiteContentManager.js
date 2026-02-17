import React from 'react';
import { ImageUploader } from './ImageUploader';

const SiteContentManager = ({ settings, onUpdate }) => {
  return (
    <div data-testid="site-content-section">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="mb-6">
          <h3 className="text-xl font-bold">Site Content Settings</h3>
          <p className="text-sm text-slate-600 mt-1">Manage homepage images, text, and promotional banners</p>
        </div>

        <div className="space-y-8">
          {/* Hero Section */}
          <div className="border-b border-slate-200 pb-8">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600">1</span>
              Hero Section
            </h4>
            <div className="grid gap-4">
              <ImageUploader label="Hero Image (600x400 recommended)" currentUrl={settings.hero_image || ''}
                onUpload={(url) => onUpdate('hero_image', url)} />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Hero Title</label>
                <input type="text" value={settings.hero_title || ''}
                  onChange={(e) => onUpdate('hero_title', e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  placeholder="Find Your Perfect Credit Card" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Hero Subtitle</label>
                <textarea value={settings.hero_subtitle || ''}
                  onChange={(e) => onUpdate('hero_subtitle', e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg" rows="2"
                  placeholder="Compare top credit cards in India..." />
              </div>
            </div>
          </div>

          {/* Deals Banner */}
          <div className="border-b border-slate-200 pb-8">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">2</span>
              Hot Deals Banner
            </h4>
            <div className="grid gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Banner Title</label>
                <input type="text" value={settings.deals_banner_title || ''}
                  onChange={(e) => onUpdate('deals_banner_title', e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  placeholder="Hot Deals on Credit Cards!" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Banner Subtitle</label>
                <input type="text" value={settings.deals_banner_subtitle || ''}
                  onChange={(e) => onUpdate('deals_banner_subtitle', e.target.value)}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                  placeholder="Get welcome bonuses worth up to ₹10,000" />
              </div>
            </div>
          </div>

          {/* Promotional Images */}
          <div className="border-b border-slate-200 pb-8">
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">3</span>
              Promotional Images (Optional)
            </h4>
            <div className="grid md:grid-cols-2 gap-4">
              <ImageUploader label="Promo Image 1" currentUrl={settings.promo_image_1 || ''}
                onUpload={(url) => onUpdate('promo_image_1', url)} />
              <ImageUploader label="Promo Image 2" currentUrl={settings.promo_image_2 || ''}
                onUpload={(url) => onUpdate('promo_image_2', url)} />
            </div>
          </div>

          {/* Footer */}
          <div>
            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-600">4</span>
              Footer Settings
            </h4>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Footer Tagline</label>
              <input type="text" value={settings.footer_tagline || ''}
                onChange={(e) => onUpdate('footer_tagline', e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg"
                placeholder="Your trusted guide to finding the perfect credit card in India." />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteContentManager;
