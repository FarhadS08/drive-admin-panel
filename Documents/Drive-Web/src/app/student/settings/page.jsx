"use client";

import { useState } from "react";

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

function GearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.7 5.7l1.6 1.6M16.7 16.7l1.6 1.6M18.3 5.7l-1.6 1.6M7.3 16.7l-1.6 1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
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
      <path d="M12 8v4l2.6 1.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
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
      <path
        d="m9.4 12 1.8 1.8 3.6-3.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="3"
        y="6"
        width="18"
        height="14"
        rx="2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M3 10h18" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M15.5 12.5h5.5V17h-5.5a2.2 2.2 0 1 1 0-4.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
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
  { label: "მთავარი", icon: HomeIcon, href: "/student/home" },
  { label: "გეგმები", icon: BookmarkIcon, href: "/student/plans" },
  { label: "პარამეტრები", icon: GearIcon, href: "/student/settings", active: true },
  { label: "ისტორიები", icon: HistoryIcon, href: "/student/history" },
  { label: "წესები და პირობები", icon: ShieldIcon, href: "/student/terms" }
];

export default function StudentSettingsPage() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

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
            <a
              key={item.label}
              href={item.href}
              className={`student-home-menu-item ${item.active ? "is-active" : ""}`}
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
                <span>შეტყობინებები</span>
                <button
                  type="button"
                  className={`student-settings-switch ${notificationsEnabled ? "is-on" : ""}`}
                  onClick={() => setNotificationsEnabled((value) => !value)}
                  role="switch"
                  aria-checked={notificationsEnabled}
                  aria-label="შეტყობინებები"
                />
              </div>
              <div className="student-settings-item">
                <span>ანგარიშის რედაქტირება</span>
              </div>
              <div className="student-settings-item">
                <span>ენის შეცვლა</span>
              </div>
            </div>
          </div>

          <div className="student-settings-column">
            <h2 className="student-settings-title">ინფორმაციის წყარო:</h2>
            <div className="student-settings-list">
              <div className="student-settings-item">
                <span>ჩვენს შესახებ:</span>
              </div>
              <div className="student-settings-item">
                <span>შენიშვნები</span>
              </div>
            </div>
          </div>
        </div>

        <div className="student-settings-actions">
          <button type="button" className="student-settings-logout">
            ანგარიშიდან გასვლა
          </button>
        </div>
      </section>
    </main>
  );
}
