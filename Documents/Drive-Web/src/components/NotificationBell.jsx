'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/AuthContext';
import {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from '@/lib/services/notifications';

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22">
      <path
        d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.7 21a2 2 0 0 1-3.4 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function formatTime(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'ახლა';
  if (minutes < 60) return `${minutes} წთ წინ`;
  if (hours < 24) return `${hours} სთ წინ`;
  if (days < 7) return `${days} დღის წინ`;
  return date.toLocaleDateString('ka-GE');
}

function getNotificationIcon(type) {
  switch (type) {
    case 'booking_new':
      return '📋';
    case 'booking_confirmed':
      return '✅';
    case 'booking_cancelled':
      return '❌';
    case 'payment_received':
      return '💰';
    case 'lesson_completed':
      return '🎓';
    case 'booking_reminder':
      return '⏰';
    default:
      return '🔔';
  }
}

export default function NotificationBell({ notificationsHref }) {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch unread count periodically
  useEffect(() => {
    if (!user?.uid) return;

    let mounted = true;

    async function fetchCount() {
      try {
        const count = await getUnreadCount(user.uid);
        if (mounted) setUnreadCount(count);
      } catch (err) {
        console.error('Error fetching notification count:', err);
      }
    }

    fetchCount();
    const interval = setInterval(fetchCount, 30000); // Poll every 30s

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [user]);

  // Fetch notifications when dropdown opens
  useEffect(() => {
    if (!isOpen || !user?.uid) return;

    async function fetchNotifications() {
      setLoading(true);
      try {
        const items = await getUserNotifications(user.uid, 10);
        setNotifications(items);
      } catch (err) {
        console.error('Error fetching notifications:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchNotifications();
  }, [isOpen, user]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    if (!user?.uid) return;
    try {
      await markAllAsRead(user.uid);
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      try {
        await markAsRead(notification.id);
        setUnreadCount((prev) => Math.max(0, prev - 1));
        setNotifications((prev) =>
          prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
        );
      } catch (err) {
        console.error('Error marking notification as read:', err);
      }
    }
  };

  if (!user) return null;

  return (
    <div className="notification-bell-wrapper" ref={dropdownRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="notification-bell-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`შეტყობინებები${unreadCount > 0 ? ` (${unreadCount} წაუკითხავი)` : ''}`}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          position: 'relative',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          color: 'inherit',
        }}
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span
            className="notification-bell-badge"
            style={{
              position: 'absolute',
              top: '-2px',
              right: '-4px',
              background: '#e53e3e',
              color: '#fff',
              borderRadius: '50%',
              minWidth: '18px',
              height: '18px',
              fontSize: '11px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              lineHeight: 1,
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="notification-dropdown"
          style={{
            position: 'fixed',
            top: '60px',
            right: '16px',
            left: 'auto',
            width: '320px',
            maxWidth: 'calc(100vw - 32px)',
            maxHeight: '400px',
            overflowY: 'auto',
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 16px',
              borderBottom: '1px solid #eee',
            }}
          >
            <strong style={{ fontSize: '14px' }}>შეტყობინებები</strong>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2a32bf',
                  cursor: 'pointer',
                  fontSize: '12px',
                }}
              >
                ყველას წაკითხვა
              </button>
            )}
          </div>

          {loading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#888' }}>
              იტვირთება...
            </div>
          ) : notifications.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#888' }}>
              შეტყობინებები არ არის
            </div>
          ) : (
            <div>
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleNotificationClick(n)}
                  style={{
                    display: 'flex',
                    gap: '10px',
                    padding: '12px 16px',
                    background: n.read ? '#fff' : '#f0f4ff',
                    border: 'none',
                    borderBottom: '1px solid #f0f0f0',
                    width: '100%',
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}
                >
                  <span style={{ fontSize: '20px', flexShrink: 0 }}>
                    {getNotificationIcon(n.type)}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '13px', fontWeight: n.read ? 400 : 600 }}>
                      {n.title}
                    </div>
                    <div
                      style={{
                        fontSize: '12px',
                        color: '#666',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {n.message}
                    </div>
                    <div style={{ fontSize: '11px', color: '#999', marginTop: '2px' }}>
                      {formatTime(n.createdAt)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {notificationsHref && (
            <a
              href={notificationsHref}
              style={{
                display: 'block',
                textAlign: 'center',
                padding: '10px',
                color: '#2a32bf',
                fontSize: '13px',
                textDecoration: 'none',
                borderTop: '1px solid #eee',
              }}
            >
              ყველა შეტყობინება
            </a>
          )}
        </div>
      )}
    </div>
  );
}
