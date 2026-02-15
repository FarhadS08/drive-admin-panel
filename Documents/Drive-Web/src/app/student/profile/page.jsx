'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/lib/AuthContext';
import NotificationBell from '@/components/NotificationBell';

const ASSETS = {
  logo: "/logo.png",
  avatar: "/registration/avatar-placeholder.svg"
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
  { label: "მთავარი", icon: HomeIcon, href: "/student/home" },
  { label: "გეგმები", icon: BookmarkIcon, href: "/student/plans" },
  { label: "პარამეტრები", icon: GearIcon, href: "/student/settings" },
  { label: "ისტორიები", icon: HistoryIcon, href: "/student/history" },
  { label: "წესები და პირობები", icon: ShieldIcon, href: "/student/terms" }
];

export default function StudentProfilePage() {
  const { user, userProfile, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const bookingsQuery = query(
          collection(db, 'bookings'),
          where('studentId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(bookingsQuery);

        const fetchedBookings = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setBookings(fetchedBookings);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    }

    if (!authLoading) {
      fetchBookings();
    }
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <main className="student-home-page student-profile-v2-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>იტვირთება...</div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="student-home-page student-profile-v2-page">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>გთხოვთ შეხვიდეთ სისტემაში</p>
          <a href="/login?role=student">შესვლა</a>
        </div>
      </main>
    );
  }

  const displayName = userProfile?.name || user.displayName || 'სტუდენტი';
  const phone = userProfile?.phone || user.phoneNumber || '';
  const photoURL = userProfile?.photoURL || user.photoURL || ASSETS.avatar;

  return (
    <main className="student-home-page student-profile-v2-page">
      <header className="student-home-topbar">
        <a className="student-home-logo" href="/student/home">
          <img src={ASSETS.logo} alt="Drive" />
        </a>

        <label className="student-home-search" htmlFor="student-profile-search">
          <input id="student-profile-search" type="text" placeholder="ძიება..." />
          <SearchIcon />
        </label>

        <nav className="student-home-actions" aria-label="User actions">
          <NotificationBell notificationsHref="/student/notifications" />
          <a href="#" className="student-home-action-link">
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
            <a key={item.label} href={item.href} className="student-home-menu-item">
              <Icon />
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>

      <section className="student-profile-v2-content">
        <div className="student-profile-v2-head">
          <div className="student-profile-v2-avatar-ring">
            <img src={photoURL} alt={displayName} className="student-profile-v2-avatar" />
          </div>
          <h1>{displayName}</h1>
          <p>{phone}</p>
          <a href="/student/profile/edit" className="student-profile-v2-edit">
            რედაქტირება
          </a>
        </div>

        <section className="student-profile-v2-history">
          <div className="student-profile-v2-history-head">
            <h2>
              გაკვეთილების <span>ისტორია:</span>
            </h2>
            <a href="/student/history">სრულად ნახვა</a>
          </div>

          {bookings.length > 0 ? (
            <div className="student-profile-v2-history-grid">
              {bookings.slice(0, 4).map((booking) => (
                <article className="student-profile-v2-history-item" key={booking.id}>
                  <div className="student-profile-v2-history-avatar-wrap">
                    <img src={ASSETS.avatar} alt={booking.teacherName} className="student-profile-v2-history-avatar" />
                  </div>

                  <div className="student-profile-v2-history-copy">
                    <div className="student-profile-v2-history-top">
                      <h3>{booking.teacherName}</h3>
                      <p>{booking.date}</p>
                    </div>

                    <div className="student-profile-v2-history-meta">
                      <p>
                        {booking.city}
                        <PinIcon />
                      </p>
                      <span>{booking.times?.join(', ')}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#888', padding: '2rem' }}>
              ჯერ გაკვეთილები არ გაქვთ დაჯავშნილი
            </p>
          )}
        </section>
      </section>
    </main>
  );
}
