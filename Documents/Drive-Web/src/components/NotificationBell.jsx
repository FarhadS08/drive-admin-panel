'use client';

import { useState, useEffect, useRef } from 'react';
import { collection, query, where, limit, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';
import { markAsRead, markAllAsRead } from '@/lib/services/notifications';
import RatingModal from './RatingModal';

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
  const [ratingNotification, setRatingNotification] = useState(null);
  const dropdownRef = useRef(null);

  // Real-time listener: updates bell badge and dropdown instantly
  useEffect(() => {
    if (!user?.uid) return;

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? a.createdAt?.seconds ?? 0;
          const tb = b.createdAt?.toMillis?.() ?? b.createdAt?.seconds ?? 0;
          return tb - ta;
        });
      setNotifications(items);
      setUnreadCount(items.filter((n) => !n.read).length);
      setLoading(false);
    }, (err) => {
      console.error('Notification listener error:', err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid]);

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

    if (notification.type === 'lesson_completed' && notification.data?.bookingId) {
      setIsOpen(false);
      setRatingNotification(notification);
    }
  };

  if (!user) return null;

  return (
    <>
    {ratingNotification && (
      <RatingModal
        bookingId={ratingNotification.data.bookingId}
        teacherId={ratingNotification.data.teacherId}
        teacherName={ratingNotification.data.teacherName}
        onClose={() => setRatingNotification(null)}
        onSubmitted={() => setRatingNotification(null)}
      />
    )}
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
    </>
  );
}
