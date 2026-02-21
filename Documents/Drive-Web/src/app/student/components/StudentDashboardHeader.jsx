'use client';

import { useState } from 'react';
import SearchBar from '@/components/SearchBar';
import NotificationBell from '@/components/NotificationBell';
import BurgerMenu from '@/components/BurgerMenu';
import {
  HomeIcon,
  BookmarkIcon,
  GearIcon,
  HistoryIcon,
  ShieldIcon,
  CartIcon,
  UserIcon,
} from './NavIcons';

const MENU_ITEMS = [
  { label: 'მთავარი', icon: HomeIcon, href: '/student/home', key: 'home' },
  { label: 'განრიგი', icon: BookmarkIcon, href: '/student/plans', key: 'plans' },
  { label: 'პარამეტრები', icon: GearIcon, href: '/student/settings', key: 'settings' },
  { label: 'ისტორიები', icon: HistoryIcon, href: '/student/history', key: 'history' },
  { label: 'წესები და პირობები', icon: ShieldIcon, href: '/student/terms', key: 'terms' },
];

const ACTION_ITEMS = [
  { label: 'შეტყობინებები', href: '/student/notifications', icon: null },
  { label: 'გადახდები', href: '/student/payments', icon: CartIcon },
  { label: 'პროფილი', href: '/student/profile', icon: UserIcon },
];

export default function StudentDashboardHeader({ activePage }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = MENU_ITEMS.map((item) => ({
    ...item,
    active: item.key === activePage,
  }));

  return (
    <>
      <header className="student-home-topbar">
        <BurgerMenu
          menuItems={menuItems}
          actionItems={ACTION_ITEMS}
          isOpen={menuOpen}
          onToggle={setMenuOpen}
        />

        <a className="student-home-logo" href="/student/home">
          <img src="/logo.png" alt="Drive" />
        </a>

        <SearchBar id={`student-${activePage}-search`} placeholder="ძიება ინსტრუქტორი, ქალაქი..." />

        <nav className="student-home-actions desktop-only" aria-label="User actions">
          <NotificationBell notificationsHref="/student/notifications" />
          <a href="/student/payments" className="student-home-action-link">
            <CartIcon />
            <span>გადახდები</span>
          </a>
          <a href="/student/profile" className="student-home-action-link">
            <UserIcon />
            <span>პროფილი</span>
          </a>
        </nav>

        <div className="mobile-notification-bell">
          <NotificationBell notificationsHref="/student/notifications" />
        </div>
      </header>

      <nav className="student-home-menu desktop-only" aria-label="Main navigation">
        {menuItems.map((item) => {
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
    </>
  );
}
