'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import StudentDashboardHeader from '../components/StudentDashboardHeader';
import {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '@/lib/services/notifications';
import RatingModal from '@/components/RatingModal';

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
    case 'booking_new': return '📋';
    case 'booking_confirmed': return '✅';
    case 'booking_cancelled': return '❌';
    case 'payment_received': return '💰';
    case 'lesson_completed': return '🎓';
    case 'booking_reminder': return '⏰';
    default: return '🔔';
  }
}

export default function StudentNotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratingNotification, setRatingNotification] = useState(null);

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    async function fetchNotifications() {
      try {
        const items = await getUserNotifications(user.uid, 50);
        setNotifications(items);
      } catch (err) {
        console.error('Error fetching notifications:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchNotifications();
  }, [user]);

  const handleMarkAllRead = async () => {
    if (!user?.uid) return;
    try {
      await markAllAsRead(user.uid);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleNotificationClick = async (n) => {
    if (!n.read) {
      await handleMarkRead(n.id);
    }
    if (n.type === 'lesson_completed' && n.data?.bookingId) {
      setRatingNotification(n);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <main className="student-home-page">
      {ratingNotification && (
        <RatingModal
          bookingId={ratingNotification.data.bookingId}
          teacherId={ratingNotification.data.teacherId}
          teacherName={ratingNotification.data.teacherName}
          onClose={() => setRatingNotification(null)}
          onSubmitted={() => setRatingNotification(null)}
        />
      )}
      <StudentDashboardHeader activePage="notifications" />

      <section style={{ maxWidth: '700px', margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 600 }}>
            შეტყობინებები {unreadCount > 0 && <span style={{ color: '#2a32bf' }}>({unreadCount})</span>}
          </h1>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              style={{
                background: 'none',
                border: '1px solid #2a32bf',
                color: '#2a32bf',
                padding: '6px 14px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '13px',
              }}
            >
              ყველას წაკითხვა
            </button>
          )}
        </div>

        {authLoading || loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>იტვირთება...</div>
        ) : notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#888' }}>
            შეტყობინებები არ არის
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                style={{
                  display: 'flex',
                  gap: '12px',
                  padding: '14px 16px',
                  background: n.read ? '#fff' : '#f0f4ff',
                  borderRadius: '12px',
                  border: n.type === 'lesson_completed' ? '1px solid #fbbf24' : '1px solid #eee',
                  alignItems: 'flex-start',
                  cursor: n.type === 'lesson_completed' ? 'pointer' : 'default',
                }}
              >
                <span style={{ fontSize: '24px', flexShrink: 0 }}>
                  {getNotificationIcon(n.type)}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: n.read ? 400 : 600 }}>{n.title}</div>
                  <div style={{ fontSize: '13px', color: '#555', marginTop: '2px' }}>{n.message}</div>
                  {n.type === 'lesson_completed' && (
                    <div style={{ fontSize: '12px', color: '#d97706', marginTop: '4px', fontWeight: 500 }}>
                      შეფასებისთვის დააჭირეთ →
                    </div>
                  )}
                  <div style={{ fontSize: '12px', color: '#999', marginTop: '4px' }}>{formatTime(n.createdAt)}</div>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(n.id)}
                      title="წაკითხულად მონიშვნა"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', padding: '4px' }}
                    >
                      ✓
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
                    title="წაშლა"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#999', padding: '4px' }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
