'use client';

import { useState } from 'react';
import NotificationBell from '@/components/NotificationBell';
import SearchBar from '@/components/SearchBar';
import BurgerMenu from '@/components/BurgerMenu';

const ASSETS = {
  logo: "/logo.png"
};

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 10.7 12 4l8 6.7v8a1 1 0 0 1-1 1h-5v-5.2h-4V20H5a1 1 0 0 1-1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68 1.65 1.65 0 0 0 10 3.17V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M7 3h10a1 1 0 0 1 1 1v16l-6-3.5L6 20V4a1 1 0 0 1 1-1z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4.8 10H2l2.8-2.8V10Zm0 0a8 8 0 1 1-1 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 7v5l3 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3 4.8 6v5.3c0 4.2 2.9 8 7.2 9.6 4.3-1.6 7.2-5.4 7.2-9.6V6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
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

function CalendarCheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16 2v4M8 2v4M3 10h18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="m9 16 2 2 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const MENU_ITEMS = [
  { label: 'მთავარი', icon: HomeIcon, href: '/teacher/home', key: 'home' },
  { label: 'განრიგი', icon: CalendarCheckIcon, href: '/teacher/availability', key: 'availability' },
  { label: 'გეგმები', icon: BookmarkIcon, href: '/teacher/plans', key: 'plans' },
  { label: 'ისტორიები', icon: HistoryIcon, href: '/teacher/history', key: 'history' },
  { label: 'პარამეტრები', icon: GearIcon, href: '/teacher/settings', key: 'settings' },
  { label: 'პოლიტიკა', icon: ShieldIcon, href: '/teacher/terms', key: 'terms' },
];

export default function TeacherDashboardHeader({ activePage, searchId = "teacher-dashboard-search" }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = MENU_ITEMS.map((item) => ({
    ...item,
    active: item.key === activePage,
  }));

  const actionItems = [
    { label: 'შეტყობინებები', href: '/teacher/notifications', icon: null },
    { label: 'გადახდები', href: '/teacher/payments', icon: CartIcon },
    { label: 'პროფილი', href: '/teacher/profile', icon: UserIcon },
  ];
  return (
    <>
      <header className="teacher-dashboard-topbar">
        <BurgerMenu
          menuItems={menuItems}
          actionItems={actionItems}
          isOpen={menuOpen}
          onToggle={setMenuOpen}
        />

        <a className="teacher-dashboard-logo" href="/teacher/home">
          <img src={ASSETS.logo} alt="Drive" />
        </a>

        <SearchBar id={searchId} placeholder="ძიება..." />

        <nav className="teacher-dashboard-actions desktop-only" aria-label="User actions">
          <NotificationBell notificationsHref="/teacher/notifications" />
          <a href="/teacher/payments" className="teacher-dashboard-action-link">
            <CartIcon />
            <span>გადახდები</span>
          </a>
          <a href="/teacher/profile" className="teacher-dashboard-action-link">
            <UserIcon />
            <span>პროფილი</span>
          </a>
        </nav>

        <div className="mobile-notification-bell">
          <NotificationBell notificationsHref="/teacher/notifications" />
        </div>
      </header>

      <nav className="teacher-dashboard-nav desktop-only" aria-label="Teacher menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <a key={item.label} className={`teacher-dashboard-nav-item ${item.active ? "is-active" : ""}`} href={item.href}>
              {Icon ? <Icon /> : null}
              <span>{item.label}</span>
            </a>
          );
        })}
      </nav>
    </>
  );
}
