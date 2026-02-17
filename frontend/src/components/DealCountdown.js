import React, { useState, useEffect } from 'react';
import { Clock, Zap, Tag, AlertTriangle } from 'lucide-react';

const DealCountdown = ({ expiresAt, isExpiringSoon }) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diff = expiry - now;
    
    if (diff <= 0) return { expired: true };
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return { days, hours, minutes, seconds, expired: false };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    
    return () => clearInterval(timer);
  }, [expiresAt]);

  if (timeLeft.expired) {
    return (
      <div className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-1 rounded-full text-sm">
        <AlertTriangle className="h-4 w-4" />
        Expired
      </div>
    );
  }

  const urgencyClass = isExpiringSoon 
    ? 'bg-red-100 text-red-700 animate-pulse' 
    : 'bg-orange-100 text-orange-700';

  return (
    <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${urgencyClass}`} data-testid="deal-countdown">
      <Clock className="h-4 w-4" />
      {timeLeft.days > 0 && <span>{timeLeft.days}d </span>}
      <span>{String(timeLeft.hours).padStart(2, '0')}:</span>
      <span>{String(timeLeft.minutes).padStart(2, '0')}:</span>
      <span>{String(timeLeft.seconds).padStart(2, '0')}</span>
    </div>
  );
};

export const DealCard = ({ deal, onApply }) => {
  return (
    <div 
      className={`bg-white rounded-xl shadow-sm overflow-hidden border-2 transition-all hover:shadow-lg ${
        deal.is_expiring_soon ? 'border-red-300' : 'border-transparent'
      }`}
      data-testid={`deal-card-${deal.id}`}
    >
      {deal.is_expiring_soon && (
        <div className="bg-red-500 text-white text-center py-1 text-sm font-semibold flex items-center justify-center gap-2">
          <Zap className="h-4 w-4" />
          Expiring Soon!
        </div>
      )}
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2 ${
              deal.deal_type === 'flash_sale' ? 'bg-red-100 text-red-700' :
              deal.deal_type === 'limited_time' ? 'bg-orange-100 text-orange-700' :
              'bg-blue-100 text-blue-700'
            }`}>
              {deal.deal_type === 'flash_sale' ? 'Flash Sale' :
               deal.deal_type === 'limited_time' ? 'Limited Time' :
               deal.deal_type === 'bank_specific' ? 'Bank Offer' : 'Special Deal'}
            </span>
            <h3 className="text-xl font-bold text-slate-900">{deal.title}</h3>
          </div>
          <DealCountdown expiresAt={deal.expires_at} isExpiringSoon={deal.is_expiring_soon} />
        </div>
        
        <p className="text-slate-600 mb-4">{deal.description}</p>
        
        <div className="flex flex-wrap gap-3 mb-4">
          {deal.discount_percent && (
            <div className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
              <Tag className="h-4 w-4" />
              {deal.discount_percent}% OFF
            </div>
          )}
          {deal.bonus_points && (
            <div className="flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
              <Zap className="h-4 w-4" />
              {deal.bonus_points.toLocaleString()} Bonus Points
            </div>
          )}
          {deal.promo_code && (
            <div className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm font-mono">
              Code: <span className="font-bold">{deal.promo_code}</span>
            </div>
          )}
        </div>
        
        <button
          onClick={() => onApply?.(deal)}
          className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity"
        >
          Claim This Deal
        </button>
      </div>
    </div>
  );
};

export default DealCountdown;
