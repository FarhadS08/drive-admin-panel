'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import CarAvatar from '@/components/CarAvatar';
import NotificationBell from '@/components/NotificationBell';

const ASSETS = {
  logo: '/logo.png',
  avatar: '/registration/avatar-placeholder.svg',
  cone: '/traffic-light.png',
  traffic: '/cone.png',
};

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10.7 12 4l8 6.7v8a1 1 0 0 1-1 1h-5v-5.2h-4V20H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 3h10a1 1 0 0 1 1 1v16l-6-3.5L6 20V4a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.7 5.7l1.6 1.6M16.7 16.7l1.6 1.6M18.3 5.7l-1.6 1.6M7.3 16.7l-1.6 1.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.8 10H2l2.8-2.8V10Zm0 0a8 8 0 1 1-1 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 8v4l2.6 1.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3 4.8 6v5.3c0 4.2 2.9 8 7.2 9.6 4.3-1.6 7.2-5.4 7.2-9.6V6z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m9.4 12 1.8 1.8 3.6-3.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="6" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M3 10h18" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 12.5h5.5V17h-5.5a2.2 2.2 0 1 1 0-4.5Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="16.9" cy="14.75" r="0.8" fill="currentColor" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M5 20a7 7 0 0 1 14 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.6a6.3 6.3 0 0 0-6.3 6.2c0 4.7 6.3 10.8 6.3 10.8s6.3-6.1 6.3-10.8A6.3 6.3 0 0 0 12 3.6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="9.8" r="2.1" fill="currentColor" />
    </svg>
  );
}

const MENU_ITEMS = [
  { label: 'მთავარი', icon: HomeIcon, href: '/student/home' },
  { label: 'გეგმები', icon: BookmarkIcon, href: '/student/plans' },
  { label: 'პარამეტრები', icon: GearIcon, href: '/student/settings' },
  { label: 'ისტორიები', icon: HistoryIcon, href: '/student/history', active: true },
  { label: 'წესები და პირობები', icon: ShieldIcon, href: '/student/terms' },
];

export default function StudentHistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchBookings() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/bookings?userId=${user.uid}&role=student`);
        const result = await response.json();

        if (result.success) {
          setBookings(result.bookings);
        }
      } catch (err) {
        console.error('Error fetching bookings:', err);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading) {
      fetchBookings();
    }
  }, [user, authLoading]);

  // Filter bookings based on search
  const filteredBookings = bookings.filter((booking) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      booking.relatedUserName?.toLowerCase().includes(query) ||
      booking.city?.toLowerCase().includes(query) ||
      booking.date?.toLowerCase().includes(query)
    );
  });

  return (
    <main className="student-home-page student-history-page">
      <header className="student-home-topbar">
        <a className="student-home-logo" href="/student/home">
          <img src={ASSETS.logo} alt="Drive" />
        </a>

        <label className="student-home-search" htmlFor="student-history-search">
          <input
            id="student-history-search"
            type="text"
            placeholder="ძიება..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <SearchIcon />
        </label>

        <nav className="student-home-actions" aria-label="User actions">
          <NotificationBell notificationsHref="/student/notifications" />
          <a href="/student/plans" className="student-home-action-link">
            <CartIcon />
            <span>გადახდები</span>
          </a>
          <a href="/student/profile" className="student-home-action-link">
            <UserIcon />
            <span>პროფილი</span>
          </a>
        </nav>
      </header>

      <nav className="student-home-menu" aria-label="Main navigation">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.label}
              href={item.href}
              className={`student-home-menu-item ${item.active ? 'is-active' : ''}`}
            >
              <Icon />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      <section className="student-history-content" aria-label="Lesson history">
        {authLoading || loading ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
        ) : !user ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <p>გთხოვთ შეხვიდეთ სისტემაში</p>
            <a href="/login">შესვლა</a>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📚</div>
            <h2 style={{ margin: '0 0 8px', color: '#333' }}>ჯერ ისტორია არ გაქვთ</h2>
            <p style={{ color: '#666', margin: '0 0 24px' }}>
              {searchQuery ? 'ძიებით არაფერი მოიძებნა' : 'დაჯავშნეთ პირველი გაკვეთილი'}
            </p>
            {!searchQuery && (
              <a
                href="/student/classes/city"
                style={{
                  display: 'inline-block',
                  background: 'var(--brand)',
                  color: 'white',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  textDecoration: 'none',
                }}
              >
                გაკვეთილის დაჯავშნა
              </a>
            )}
          </div>
        ) : (
          <div className="student-history-grid">
            {filteredBookings.map((item) => (
              <article className="student-history-item" key={item.id}>
                <div className="student-history-avatar-wrap">
                  {item.relatedUserPhoto ? (
                    <img src={item.relatedUserPhoto} alt={item.relatedUserName} className="student-history-avatar" />
                  ) : (
                    <div className="student-history-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e0e7ff' }}>
                      <CarAvatar id={item.teacherId || item.id} name={item.relatedUserName} size={50} />
                    </div>
                  )}
                </div>

                <div className="student-history-copy">
                  <div className="student-history-headline">
                    <h3>{item.relatedUserName || item.teacherName || 'ინსტრუქტორი'}</h3>
                    <p>{item.formattedDate || item.date}</p>
                  </div>

                  <div className="student-history-meta">
                    <p className="student-history-city">
                      {item.city || 'არ არის მითითებული'}
                      <PinIcon />
                    </p>
                    <p className="student-history-time">
                      {item.times?.join(', ') || item.time || ''}
                    </p>
                  </div>
                </div>

                <div className="student-history-type" aria-label={item.classType === 'training' ? 'მოედანი' : 'ქალაქი'}>
                  <img src={item.classType === 'training' ? ASSETS.cone : ASSETS.traffic} alt="" aria-hidden="true" />
                </div>
              </article>
            ))}
          </div>
        )}

        {filteredBookings.length > 0 && (
          <div style={{ textAlign: 'center', padding: '16px', color: '#999', fontSize: '14px' }}>
            სულ: {filteredBookings.length} გაკვეთილი
          </div>
        )}
      </section>
    </main>
  );
}
