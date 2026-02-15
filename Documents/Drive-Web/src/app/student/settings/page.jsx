'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import NotificationBell from '@/components/NotificationBell';

const ASSETS = {
  logo: '/logo.png',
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

const MENU_ITEMS = [
  { label: 'მთავარი', icon: HomeIcon, href: '/student/home' },
  { label: 'გეგმები', icon: BookmarkIcon, href: '/student/plans' },
  { label: 'პარამეტრები', icon: GearIcon, href: '/student/settings', active: true },
  { label: 'ისტორიები', icon: HistoryIcon, href: '/student/history' },
  { label: 'წესები და პირობები', icon: ShieldIcon, href: '/student/terms' },
];

export default function StudentSettingsPage() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Load notification preference
  useEffect(() => {
    if (userProfile) {
      setNotificationsEnabled(userProfile.notificationsEnabled !== false);
    }
  }, [userProfile]);

  // Toggle notifications and save to Firebase
  const handleNotificationToggle = async () => {
    const newValue = !notificationsEnabled;
    setNotificationsEnabled(newValue);

    if (user) {
      setSaving(true);
      try {
        await fetch('/api/user/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.uid,
            notificationsEnabled: newValue,
          }),
        });
      } catch (err) {
        console.error('Error saving notification preference:', err);
        // Revert on error
        setNotificationsEnabled(!newValue);
      } finally {
        setSaving(false);
      }
    }
  };

  // Handle logout
  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut(auth);
      router.push('/login');
    } catch (err) {
      console.error('Error logging out:', err);
      setLoggingOut(false);
    }
  };

  return (
    <main className="student-home-page student-settings-page">
      <header className="student-home-topbar">
        <a className="student-home-logo" href="/student/home">
          <img src={ASSETS.logo} alt="Drive" />
        </a>

        <label className="student-home-search" htmlFor="student-settings-search">
          <input id="student-settings-search" type="text" placeholder="ძიება..." />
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

      <section className="student-settings-content" aria-label="Student settings">
        <div className="student-settings-grid">
          <div className="student-settings-column">
            <h2 className="student-settings-title">ანგარიშის მართვა</h2>
            <div className="student-settings-list">
              <div className="student-settings-item student-settings-item-switch">
                <span>შეტყობინებები {saving && '(ინახება...)'}</span>
                <button
                  type="button"
                  className={`student-settings-switch ${notificationsEnabled ? 'is-on' : ''}`}
                  onClick={handleNotificationToggle}
                  role="switch"
                  aria-checked={notificationsEnabled}
                  aria-label="შეტყობინებები"
                  disabled={saving}
                />
              </div>
              <a href="/student/profile/edit" className="student-settings-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span>ანგარიშის რედაქტირება</span>
                <span style={{ color: '#999' }}>→</span>
              </a>
              <div className="student-settings-item" style={{ opacity: 0.5 }}>
                <span>ენის შეცვლა</span>
                <span style={{ color: '#999', fontSize: '12px' }}>მალე</span>
              </div>
            </div>
          </div>

          <div className="student-settings-column">
            <h2 className="student-settings-title">ინფორმაციის წყარო:</h2>
            <div className="student-settings-list">
              <a href="/student/terms" className="student-settings-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span>ჩვენს შესახებ</span>
                <span style={{ color: '#999' }}>→</span>
              </a>
              <a href="mailto:support@drive.ge" className="student-settings-item" style={{ textDecoration: 'none', color: 'inherit' }}>
                <span>შენიშვნები</span>
                <span style={{ color: '#999' }}>→</span>
              </a>
            </div>
          </div>
        </div>

        <div className="student-settings-actions">
          <button
            type="button"
            className="student-settings-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'გამოსვლა...' : 'ანგარიშიდან გასვლა'}
          </button>
        </div>

        {user && (
          <div style={{ textAlign: 'center', marginTop: '24px', color: '#999', fontSize: '12px' }}>
            შესული ხართ: {user.email || user.phoneNumber || user.uid}
          </div>
        )}
      </section>
    </main>
  );
}
