import React, { useState, useEffect, useCallback } from 'react';
import { Bell, BellOff, X } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Browser notification permission and subscription
export const usePushNotifications = () => {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] = useState('default');
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Check notification permission
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
    
    // Check if already subscribed (stored in localStorage)
    const subscribed = localStorage.getItem('push_subscribed') === 'true';
    setIsSubscribed(subscribed);
    
    // Poll for new notifications if subscribed
    if (subscribed) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // Poll every 30 seconds
      return () => clearInterval(interval);
    }
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get(`${API}/push/notifications`);
      const newNotifs = response.data;
      
      // Check for new notifications and show browser notification
      const lastSeenId = localStorage.getItem('last_notification_id');
      const unseenNotifs = newNotifs.filter(n => {
        const notifTime = new Date(n.created_at);
        const lastCheck = localStorage.getItem('last_notification_check');
        return !lastCheck || notifTime > new Date(lastCheck);
      });
      
      if (unseenNotifs.length > 0 && Notification.permission === 'granted') {
        unseenNotifs.forEach(notif => {
          showBrowserNotification(notif);
        });
      }
      
      localStorage.setItem('last_notification_check', new Date().toISOString());
      setNotifications(newNotifs);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    }
  };

  const showBrowserNotification = (notif) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(notif.title, {
        body: notif.body,
        icon: notif.icon || '/favicon.ico',
        tag: notif.id,
        requireInteraction: true
      });
      
      notification.onclick = () => {
        window.focus();
        if (notif.url) {
          window.location.href = notif.url;
        }
        notification.close();
      };
    }
  };

  const subscribe = async () => {
    try {
      // Request notification permission
      if ('Notification' in window) {
        const result = await Notification.requestPermission();
        setPermission(result);
        
        if (result === 'granted') {
          // Register with backend
          await axios.post(`${API}/push/subscribe`, {
            endpoint: `browser-${Date.now()}`,
            keys: { browser: navigator.userAgent }
          });
          
          localStorage.setItem('push_subscribed', 'true');
          setIsSubscribed(true);
          toast.success('You will now receive deal notifications!');
          
          // Start polling
          fetchNotifications();
        } else {
          toast.error('Please allow notifications in your browser settings');
        }
      }
    } catch (error) {
      toast.error('Failed to subscribe to notifications');
    }
  };

  const unsubscribe = async () => {
    try {
      localStorage.removeItem('push_subscribed');
      setIsSubscribed(false);
      toast.success('Unsubscribed from notifications');
    } catch (error) {
      toast.error('Failed to unsubscribe');
    }
  };

  return { isSubscribed, permission, notifications, subscribe, unsubscribe, fetchNotifications };
};

// Notification Bell Component
export const NotificationBell = () => {
  const { isSubscribed, notifications, subscribe, unsubscribe } = usePushNotifications();
  const [showDropdown, setShowDropdown] = useState(false);
  
  const unreadCount = notifications.filter(n => {
    const notifTime = new Date(n.created_at);
    const lastRead = localStorage.getItem('notifications_last_read');
    return !lastRead || notifTime > new Date(lastRead);
  }).length;

  const markAsRead = () => {
    localStorage.setItem('notifications_last_read', new Date().toISOString());
  };

  return (
    <div className="relative">
      <button
        onClick={() => {
          setShowDropdown(!showDropdown);
          if (!showDropdown) markAsRead();
        }}
        className="relative p-2 hover:bg-slate-100 rounded-full transition-colors"
        data-testid="notification-bell"
      >
        {isSubscribed ? (
          <Bell className="h-5 w-5 text-slate-600" />
        ) : (
          <BellOff className="h-5 w-5 text-slate-400" />
        )}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 z-50" data-testid="notification-dropdown">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center">
            <h3 className="font-semibold">Notifications</h3>
            <button onClick={() => setShowDropdown(false)}>
              <X className="h-5 w-5 text-slate-400" />
            </button>
          </div>
          
          {!isSubscribed ? (
            <div className="p-4 text-center">
              <Bell className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-600 mb-3">Get notified about hot deals and exclusive offers</p>
              <button
                onClick={subscribe}
                className="w-full bg-emerald-500 text-white py-2 rounded-lg font-medium hover:bg-emerald-600"
              >
                Enable Notifications
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-slate-500">
              <p>No notifications yet</p>
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              {notifications.map(notif => (
                <div
                  key={notif.id}
                  className="p-4 border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                  onClick={() => notif.url && (window.location.href = notif.url)}
                >
                  <h4 className="font-medium text-sm">{notif.title}</h4>
                  <p className="text-xs text-slate-600 mt-1">{notif.body}</p>
                  <p className="text-xs text-slate-400 mt-2">
                    {new Date(notif.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
          
          {isSubscribed && (
            <div className="p-3 border-t border-slate-200">
              <button
                onClick={unsubscribe}
                className="text-xs text-slate-500 hover:text-red-500"
              >
                Disable notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
