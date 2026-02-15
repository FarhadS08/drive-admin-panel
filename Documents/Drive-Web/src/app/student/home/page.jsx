'use client';

import { useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import SearchBar from '@/components/SearchBar';
import NotificationBell from '@/components/NotificationBell';
import {
  requestNotificationPermission,
  onForegroundMessage,
  isNotificationSupported,
} from '@/services/notificationService';

const ASSETS = {
  logo: '/logo.png',
  hero: '/student-hero-clean2.png',
  traffic: '/cone.png',
  cone: '/traffic-light.png',
  categoriesMark: '/categories-mark.png',
};

const CATEGORY_ITEMS = [
  {
    id: 'city',
    title: 'ქალაქის',
    accent: 'გაკვეთილები',
    description: 'აირჩიე შენთვის მისაღები გრაფიკი',
    image: '/cone.png',
    href: '/student/classes/city',
  },
  {
    id: 'training',
    title: 'მოედნის',
    accent: 'გაკვეთილები',
    description: 'აირჩიე შენთვის მისაღები გრაფიკი',
    image: '/traffic-light.png',
    href: '/student/classes/training',
  },
];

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

const MENU_ITEMS = [
  { label: 'მთავარი', icon: HomeIcon, href: '/student/home', active: true },
  { label: 'გეგმები', icon: BookmarkIcon, href: '/student/plans' },
  { label: 'პარამეტრები', icon: GearIcon, href: '/student/settings' },
  { label: 'ისტორიები', icon: HistoryIcon, href: '/student/history' },
  { label: 'წესები და პირობები', icon: ShieldIcon, href: '/student/terms' },
];

export default function StudentHomePage() {
  const { user } = useAuth();

  // Request push notification permission and listen for foreground messages
  useEffect(() => {
    if (!user?.uid) return;

    if (typeof window !== 'undefined' && isNotificationSupported()) {
      requestNotificationPermission(user.uid).catch((err) =>
        console.error('Notification permission error:', err)
      );

      const unsubscribe = onForegroundMessage((payload) => {
        console.log('Student foreground notification:', payload);
      });

      return () => {
        if (unsubscribe) unsubscribe();
      };
    }
  }, [user]);

  return (
    <main className="student-home-page">
      <header className="student-home-topbar">
        <a className="student-home-logo" href="/student/home">
          <img src={ASSETS.logo} alt="Drive" />
        </a>

        <SearchBar id="student-home-search" placeholder="ძიება ინსტრუქტორი, ქალაქი..." />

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

      <section className="student-home-hero" aria-label="Coming soon">
        <img src={ASSETS.hero} alt="Coming Soon" loading="eager" />
      </section>

      <section className="student-home-categories" aria-label="Categories">
        <h2 className="student-home-categories-title">
          სასწავლო <span>კატეგორია</span>
          <img src={ASSETS.categoriesMark} alt="" aria-hidden="true" className="student-home-categories-mark" />
        </h2>

        <div className="student-home-category-grid">
          {CATEGORY_ITEMS.map((item) => (
            <article className="student-home-category-card" key={item.id}>
              <img src={item.image} className="category-icon-image" alt="" aria-hidden="true" />
              <div className="student-home-category-content">
                <h3>
                  {item.title} <span>{item.accent}</span>
                </h3>
                <p>{item.description}</p>
                <a href={item.href} className="student-home-category-link">
                  გადასვლა
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
