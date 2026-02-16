'use client';

import { useState } from 'react';
import NotificationBell from '@/components/NotificationBell';
import SearchBar from '@/components/SearchBar';
import BurgerMenu from '@/components/BurgerMenu';

const ASSETS = {
  logo: "/logo.png"
};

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

export default function TeacherDashboardHeader({ navItems, searchId = "teacher-dashboard-search" }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const actionItems = [
    { label: 'შეტყობინებები', href: '/teacher/notifications', icon: null },
    { label: 'გადახდები', href: '#', icon: CartIcon },
    { label: 'პროფილი', href: '/teacher/profile', icon: UserIcon },
  ];

  return (
    <>
      <header className="teacher-dashboard-topbar">
        <a className="teacher-dashboard-logo" href="/teacher/home">
          <img src={ASSETS.logo} alt="Drive" />
        </a>

        <SearchBar id={searchId} placeholder="ძიება..." />

        <nav className="teacher-dashboard-actions desktop-only" aria-label="User actions">
          <NotificationBell notificationsHref="/teacher/notifications" />
          <a href="#" className="teacher-dashboard-action-link">
            <CartIcon />
            <span>გადახდები</span>
          </a>
          <a href="/teacher/profile" className="teacher-dashboard-action-link">
            <UserIcon />
            <span>პროფილი</span>
          </a>
        </nav>

        <BurgerMenu
          menuItems={navItems.map((item) => ({
            ...item,
            active: item.active || false,
          }))}
          actionItems={actionItems}
          isOpen={menuOpen}
          onToggle={setMenuOpen}
        />
      </header>

      <nav className="teacher-dashboard-nav desktop-only" aria-label="Teacher menu">
        {navItems.map((item) => {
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
